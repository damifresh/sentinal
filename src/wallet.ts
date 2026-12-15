import { Connection, Keypair, LAMPORTS_PER_SOL, PublicKey } from "@solana/web3.js";
import bs58 from "bs58";
import { config } from "./config.ts";
import type { WalletContext } from "./types.ts";

export function getConnection(): Connection {
  return new Connection(config.rpcUrl, "confirmed");
}

export function loadKeypair(): Keypair | null {
  if (!config.privateKey) return null;
  const secret = bs58.decode(config.privateKey.trim());
  return Keypair.fromSecretKey(secret);
}

export async function getWalletContext(): Promise<WalletContext> {
  const conn = getConnection();
  const kp = loadKeypair();
  if (!kp) {
    return { address: "(no wallet configured)", solBalance: 0, network: config.mode };
  }
  try {
    const balance = await conn.getBalance(kp.publicKey);
    return {
      address: kp.publicKey.toBase58(),
      solBalance: balance / LAMPORTS_PER_SOL,
      network: config.mode,
    };
  } catch (err: any) {
    return {
      address: kp.publicKey.toBase58(),
      solBalance: 0,
      network: `${config.mode} (rpc unavailable: ${err.message})`,
    };
  }
}

export function parsePublicKey(value: string): PublicKey {
  return new PublicKey(value);
}
