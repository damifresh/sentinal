import "dotenv/config";

export const config = {
  rpcUrl: process.env.SOLANA_RPC_URL || "https://api.devnet.solana.com",
  privateKey: process.env.SOLANA_PRIVATE_KEY || "",
  openaiApiKey: process.env.OPENAI_API_KEY || "",
  openaiModel: process.env.OPENAI_MODEL || "gpt-4o-mini",
  openaiBaseUrl: process.env.OPENAI_BASE_URL || "https://api.openai.com/v1",
  maxSolPerTx: Number(process.env.SENTINEL_MAX_SOL_PER_TX || "0.25"),
  requireConfirmation: (process.env.SENTINEL_REQUIRE_CONFIRMATION || "true").toLowerCase() === "true",
  allowedPrograms: (process.env.SENTINEL_ALLOWED_PROGRAMS || "system,token,jupiter")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean),
  mode: process.env.SENTINEL_MODE || "devnet",
  // LIVE PATH: devnet-only. When true, swaps fetch a real Jupiter v2 quote
  // AND (with a funded key) sign + submit a real on-chain swap.
  // Never active outside devnet (assertSafeMode throws).
  live: (process.env.SENTINEL_LIVE || "false").toLowerCase() === "true",
};

export function assertSafeMode() {
  if (config.mode !== "devnet") {
    // Hackathon demo defaults to devnet. Mainnet requires explicit opt-in.
    throw new Error(
      `SENTINEL_MODE=${config.mode} is not allowed by default. Use devnet for demo, or explicitly review config before mainnet.`
    );
  }
}
