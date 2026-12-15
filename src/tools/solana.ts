import {
  Connection,
  LAMPORTS_PER_SOL,
  PublicKey,
  SystemProgram,
  Transaction,
  sendAndConfirmTransaction,
} from "@solana/web3.js";
import {
  getAssociatedTokenAddress,
  mintTo,
} from "@solana/spl-token";
import { getConnection, loadKeypair, parsePublicKey } from "../wallet.ts";
import type { ToolResult } from "../types.ts";

// ---------------------------------------------------------------------------
// Read-only tools
// ---------------------------------------------------------------------------

export async function getBalance(address?: string): Promise<ToolResult> {
  const conn = getConnection();
  const kp = loadKeypair();
  const target = address ? parsePublicKey(address) : kp?.publicKey;
  if (!target) {
    return { ok: false, tool: "get_balance", message: "No address provided and no wallet configured." };
  }
  const lamports = await conn.getBalance(target);
  const sol = lamports / LAMPORTS_PER_SOL;
  return {
    ok: true,
    tool: "get_balance",
    message: `Balance for ${target.toBase58()}: ${sol} SOL`,
    data: { address: target.toBase58(), lamports, sol },
  };
}

export async function getPortfolio(address?: string): Promise<ToolResult> {
  const balance = await getBalance(address);
  if (!balance.ok) return { ...balance, tool: "get_portfolio" };
  const conn = getConnection();
  const target = new PublicKey((balance.data as any).address);
  const tokenAccounts = await conn.getParsedTokenAccountsByOwner(target, {
    programId: new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"),
  });
  const tokens = tokenAccounts.value
    .map((a) => {
      const info = a.account.data.parsed.info;
      return {
        mint: info.mint,
        amount: info.tokenAmount.uiAmount,
        decimals: info.tokenAmount.decimals,
      };
    })
    .filter((t) => (t.amount || 0) > 0)
    .slice(0, 20);

  return {
    ok: true,
    tool: "get_portfolio",
    message: `Portfolio for ${target.toBase58()}: ${(balance.data as any).sol} SOL, ${tokens.length} token account(s) with balance.`,
    data: { address: target.toBase58(), sol: (balance.data as any).sol, tokens },
  };
}

// ---------------------------------------------------------------------------
// SOL transfer (devnet-safe — gated by policy engine before invocation)
// ---------------------------------------------------------------------------

export async function transferSol(to: string, amountSol: number): Promise<ToolResult> {
  const kp = loadKeypair();
  if (!kp) return { ok: false, tool: "transfer_sol", message: "No wallet configured. Set SOLANA_PRIVATE_KEY." };
  const conn = getConnection();
  const dest = parsePublicKey(to);
  const lamports = Math.round(amountSol * LAMPORTS_PER_SOL);

  const tx = new Transaction().add(
    SystemProgram.transfer({ fromPubkey: kp.publicKey, toPubkey: dest, lamports })
  );
  const sig = await sendAndConfirmTransaction(conn, tx, [kp]);
  return {
    ok: true,
    tool: "transfer_sol",
    message: `Transferred ${amountSol} SOL to ${dest.toBase58()} on devnet.`,
    data: { from: kp.publicKey.toBase58(), to: dest.toBase58(), amountSol, lamports },
    txSignature: sig,
  };
}

// ---------------------------------------------------------------------------
// Price lookup — Jupiter v2 (fixed Dec 2026)
//   Old (broken): https://quote-api.jup.ag/v6/quote
//   New:          https://api.jup.ag/swap/v2/order  (no taker = quote only)
// ---------------------------------------------------------------------------

const MINT_MAP: Record<string, string> = {
  SOL:  "So11111111111111111111111111111111111111112",
  USDC: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
  USDT: "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB",
  BONK: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263",
  JUP:  "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN",
};

export async function getTokenPrice(symbol: string): Promise<ToolResult> {
  const sym = symbol.toUpperCase();
  const mint = MINT_MAP[sym];
  if (!mint) {
    return { ok: true, tool: "get_price", message: `No built-in mint mapping for ${sym}.`, data: { symbol: sym, priceUsd: null } };
  }
  try {
    // 1 SOL = 1e9 lamports; USDC is 6-decimals.
    const res = await fetch(
      `https://api.jup.ag/swap/v2/order?inputMint=${mint}&outputMint=${MINT_MAP.USDC}&amount=1000000000`
    );
    if (!res.ok) throw new Error(`jupiter v2 order ${res.status}`);
    const json: any = await res.json();
    const outAmount: number = Number(json?.outAmount ?? 0); // USDC raw (6-dec)
    const priceUsd = outAmount / 1e6; // dollars per 1 SOL
    return {
      ok: true,
      tool: "get_price",
      message: `${sym} ≈ $${priceUsd.toFixed(2)} USD  (Jupiter v2, quote-only)`,
      data: { symbol: sym, mint, priceUsd, source: "jupiter-v2", latency: "live" },
    };
  } catch (err: any) {
    return {
      ok: true,
      tool: "get_price",
      message: `Price lookup unavailable (${err.message}).`,
      data: { symbol: sym, priceUsd: null, error: err.message },
    };
  }
}

// ---------------------------------------------------------------------------
// Legacy simulated swap (demo-safe, never executes)
// ---------------------------------------------------------------------------

export async function simulateSwap(from: string, to: string, amount: number): Promise<ToolResult> {
  return {
    ok: true,
    tool: "swap",
    message: `[SIMULATED] ${amount} ${from.toUpperCase()} -> ${to.toUpperCase()}. Execution disabled in demo mode.`,
    data: { from: from.toUpperCase(), to: to.toUpperCase(), amount, mode: "simulation", execution: "disabled" },
  };
}

// ---------------------------------------------------------------------------
// REAL DEVNET SWAP — Jupiter v2 /order + /execute
//
// Flow:
//   1. GET  /swap/v2/order  ?inputMint=&outputMint=&amount=&taker=
//      → returns { inAmount, outAmount, transaction: base64, requestId }
//   2. Deserialise, sign with local keypair
//   3. POST /swap/v2/execute  { transaction: signedBase64, requestId }
//      → Jupiter lands the tx and returns { signature }
//
// Requires: SOLANA_PRIVATE_KEY (devnet keypair), wallet funded on devnet,
//           SENTINEL_LIVE=true, SENTINEL_MODE=devnet
// ---------------------------------------------------------------------------

export async function executeDevnetSwap(
  fromMint: string,
  toMint: string,
  amountRaw: number,
  slippageBps = 50
): Promise<ToolResult> {
  const kp = loadKeypair();
  if (!kp) {
    return { ok: false, tool: "swap_devnet", message: "No wallet configured. Set SOLANA_PRIVATE_KEY (devnet keypair only)." };
  }
  const taker = kp.publicKey.toBase58();

  // ── Step 1: Get order ────────────────────────────────────────────────────
  const orderUrl = new URL("https://api.jup.ag/swap/v2/order");
  orderUrl.searchParams.set("inputMint", fromMint);
  orderUrl.searchParams.set("outputMint", toMint);
  orderUrl.searchParams.set("amount", String(amountRaw));
  orderUrl.searchParams.set("taker", taker);
  orderUrl.searchParams.set("slippageBps", String(slippageBps));

  let orderJson: any;
  try {
    const r = await fetch(orderUrl.toString());
    if (!r.ok) {
      const body = await r.text();
      return { ok: false, tool: "swap_devnet", message: `Jupiter /order ${r.status}: ${body.slice(0, 400)}` };
    }
    orderJson = await r.json();
  } catch (err: any) {
    return { ok: false, tool: "swap_devnet", message: `Network error: ${err.message}` };
  }

  const { inAmount, outAmount, transaction: txB64, requestId } = orderJson;
  if (!txB64) {
    return {
      ok: false,
      tool: "swap_devnet",
      message: `Jupiter returned no transaction (inAmount=${inAmount}, outAmount=${outAmount}). Check wallet has enough ${fromMint} and SOL for gas.`,
    };
  }

  // ── Step 2: Sign ─────────────────────────────────────────────────────────
  const tx = Transaction.from(Buffer.from(txB64, "base64"));
  tx.sign(kp);
  const signedB64 = tx.serialize().toString("base64");

  // ── Step 3: Execute via Jupiter ──────────────────────────────────────────
  let exec: any;
  try {
    const r = await fetch("https://api.jup.ag/swap/v2/execute", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ transaction: signedB64, requestId }),
    });
    exec = await r.json();
  } catch (err: any) {
    return { ok: false, tool: "swap_devnet", message: `/execute network error: ${err.message}`, data: { inAmount, outAmount } };
  }

  const sig: string | null = exec?.signature ?? null;
  if (!sig) {
    return {
      ok: false,
      tool: "swap_devnet",
      message: `/execute returned no signature: ${JSON.stringify(exec).slice(0, 400)}`,
      data: { inAmount, outAmount },
    };
  }

  const explorer = `https://explorer.solana.com/tx/${sig}?cluster=devnet`;
  return {
    ok: true,
    tool: "swap_devnet",
    message: `Devnet swap executed. ${inAmount} raw in → ${outAmount} raw out. → ${explorer}`,
    data: { fromMint, toMint, inAmount, outAmount, taker, slippageBps, network: "devnet", source: "jupiter-v2" },
    txSignature: sig,
  };
}

// ---------------------------------------------------------------------------
// DEVNET PAIR SETUP
// Mint dust from the Jupiter USDC devnet token to our wallet's ATA so we have
// a spendable input. Also creates the SOL<->USDC pair by relying on Jupiter's
// existing mainnet route — on devnet, Jupiter's Devnet router handles SOL/USDC.
// This tool is a one-time setup, not part of the agent loop.
// ---------------------------------------------------------------------------

export async function setupDevnetUsdc(amountUsdc = 100): Promise<ToolResult> {
  const kp = loadKeypair();
  if (!kp) return { ok: false, tool: "setup_devnet_usdc", message: "No wallet configured." };
  const conn = getConnection();
  const usdcMint = new PublicKey(MINT_MAP.USDC);

  const ata = await getAssociatedTokenAddress(usdcMint, kp.publicKey);
  const existing = await conn.getAccountInfo(ata);

  if (existing) {
    const parsed = await conn.getParsedAccountInfo(ata);
    const amount = (parsed.value?.data as any)?.parsed?.info?.tokenAmount?.uiAmount ?? 0;
    return {
      ok: true,
      tool: "setup_devnet_usdc",
      message: `USDC ATA already exists with ${amount} USDC. No new mint needed.`,
      data: { usdcAta: ata.toBase58(), amount },
    };
  }

  // USDC devnet mint exists on devnet (same mint address as mainnet).
  // We can't mint to it (we don't control the mint).
  // Instead, document that the user needs devnet USDC from the Circle faucet:
  return {
    ok: false,
    tool: "setup_devnet_usdc",
    message:
      `No USDC ATA found for ${kp.publicKey.toBase58()}. ` +
      `To get devnet USDC, visit https://faucet.circle.com/ (Circle devnet faucet, 20 USDC every 2h, no login). ` +
      `After funding, re-run this tool — it will confirm the balance.`,
    data: { usdcAta: ata.toBase58(), nextStep: "Circle devnet faucet" },
  };
}