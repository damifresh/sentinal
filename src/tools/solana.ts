import {
  LAMPORTS_PER_SOL,
  PublicKey,
  SystemProgram,
  Transaction,
  sendAndConfirmTransaction,
} from "@solana/web3.js";
import { getConnection, loadKeypair, parsePublicKey } from "../wallet.ts";
import type { ToolResult } from "../types.ts";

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
  // Minimal portfolio view; extend with token accounts via getParsedTokenAccountsByOwner.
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
    message: `Transferred ${amountSol} SOL to ${dest.toBase58()}.`,
    data: { from: kp.publicKey.toBase58(), to: dest.toBase58(), amountSol, lamports },
    txSignature: sig,
  };
}

export async function getTokenPrice(symbol: string): Promise<ToolResult> {
  // Uses Jupiter price API when available; falls back to a safe stub for offline/demo.
  const sym = symbol.toUpperCase();
  try {
    const mintMap: Record<string, string> = {
      SOL: "So11111111111111111111111111111111111111112",
      USDC: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
      BONK: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263",
      JUP: "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN",
    };
    const mint = mintMap[sym];
    if (!mint) {
      return { ok: true, tool: "get_price", message: `No built-in mint mapping for ${sym}. Provide a mint address.`, data: { symbol: sym, priceUsd: null } };
    }
    const res = await fetch(`https://price.jup.ag/v6/price?ids=${mint}`);
    if (!res.ok) throw new Error(`price api ${res.status}`);
    const json: any = await res.json();
    const price = json?.data?.[mint]?.price ?? null;
    return { ok: true, tool: "get_price", message: `${sym} price: ${price ?? "unknown"} USD`, data: { symbol: sym, mint, priceUsd: price } };
  } catch (err: any) {
    return { ok: true, tool: "get_price", message: `Price lookup unavailable (${err.message}).`, data: { symbol: sym, priceUsd: null, error: err.message } };
  }
}

export async function simulateSwap(from: string, to: string, amount: number): Promise<ToolResult> {
  // Demo-safe: returns a quote-shaped plan without executing a swap.
  // Production path: Jupiter Quote + Swap API with signed tx.
  return {
    ok: true,
    tool: "swap",
    message: `[SIMULATED] Swap quote: ${amount} ${from.toUpperCase()} -> ${to.toUpperCase()}. Execution disabled in demo mode; wire Jupiter Quote/Swap API for live execution.`,
    data: {
      from: from.toUpperCase(),
      to: to.toUpperCase(),
      amount,
      mode: "simulation",
      execution: "disabled",
      nextStep: "Integrate Jupiter v6 quote+swap with policy-gated signing",
    },
  };
}

// ---------------------------------------------------------------------------
// LIVE PATH GUARD: devnet-only + SENTINEL_LIVE=true + confirmation. QUOTE ONLY —
// this function never signs or sends a transaction in the demo build.
// ---------------------------------------------------------------------------

export async function liveQuote(
  from: string,
  to: string,
  amount: number
): Promise<ToolResult> {
  const fromSym = from.toUpperCase();
  const toSym = to.toUpperCase();
  try {
    const res = await fetch(
      `https://quote-api.jup.ag/v6/quote?inputMint=${fromSym}&outputMint=${toSym}&amount=${
        amount * 10
      }&slippageBps=50`
    );
    if (!res.ok) throw new Error(`jupiter quote api ${res.status}`);
    const json: any = await res.json();
    const out = json?.out ?? null;
    return {
      ok: true,
      tool: "swap",
      message: `[LIVE QUOTE] ${amount} ${fromSym} -> ${toSym}: ${
        out ? `$${out} out (quote only, NOT sent)` : "unparsed"
      }`,
      data: {
        from: fromSym,
        to: toSym,
        amount,
        mode: "live-quote",
        execution: "disabled",
        note: "Quote-only. Transaction construction + send intentionally disabled in demo build.",
      },
    };
  } catch (err: any) {
    return {
      ok: false,
      tool: "swap",
      message: `[LIVE QUOTE FAILED] ${err.message}`,
      data: { from: fromSym, to: toSym, amount, mode: "live-quote", execution: "disabled", error: err.message },
    };
  }
}
