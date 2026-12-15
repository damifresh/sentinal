import { runAgent, formatReport } from "./agent.ts";
import { config } from "./config.ts";

// ---------------------------------------------------------------------------
// Demo scenarios
//
// Run with:              npm run demo
// Run with live mode:    SENTINEL_LIVE=true npm run demo -- --live
//
// The --live flag actually executes the devnet swap if SENTINEL_LIVE=true.
// Without it, all scenarios run in dry-run (no execution).
// ---------------------------------------------------------------------------

const DRY_SCENARIOS = [
  "Show my portfolio",
  "What's the price of SOL?",
  "Swap 0.1 SOL to USDC",
  "Send 0.1 SOL to 11111111111111111111111111111111",
  "Send 100 SOL to 11111111111111111111111111111111", // blocked by policy (per-tx cap)
];

const LIVE_SCENARIOS = [
  "Show my portfolio",                        // read-only, always allowed
  "What's the price of SOL?",                 // Jupiter v2 live quote
  "Swap 0.01 SOL to USDC",                    // REAL devnet swap (if funded)
  "Send 0.01 SOL to 11111111111111111111111111111111",  // policy: allowed, needs confirm (auto-yes in demo)
  "Send 100 SOL to 11111111111111111111111111111111",   // BLOCKED by policy
];

async function main() {
  const args = process.argv.slice(2);
  const isLive = args.includes("--live") && config.live;

  const scenarios = isLive ? LIVE_SCENARIOS : DRY_SCENARIOS;

  console.log("╔══════════════════════════════════════════════════════════════╗");
  console.log("║  Sentinel — Safe Execution Layer for Solana AI Agents       ║");
  console.log("╚══════════════════════════════════════════════════════════════╝");
  console.log(`  Mode:       ${config.mode}`);
  console.log(`  RPC:        ${config.rpcUrl}`);
  console.log(`  Max SOL/tx: ${config.maxSolPerTx}`);
  console.log(`  Confirm:    ${config.requireConfirmation ? "on" : "off"}`);
  console.log(`  Live:       ${config.live ? "ENABLED (devnet only)" : "disabled (dry-run)"}`);
  console.log(`  LLM:        ${config.openaiApiKey ? config.openaiModel : "rule-based (no key)"}`);
  console.log("");

  for (const goal of scenarios) {
    console.log("─".repeat(60));
    const report = await runAgent(goal, {
      dryRun: !isLive,
      confirm: async () => isLive ? true : false,
    });
    console.log(formatReport(report));
    console.log("");
  }

  if (isLive) {
    console.log(`✓ All ${scenarios.length} scenarios completed in LIVE devnet mode.`);
    console.log(`  Check signatures at: https://explorer.solana.com?cluster=devnet`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});