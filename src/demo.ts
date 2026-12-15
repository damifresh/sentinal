import { runAgent, formatReport } from "./agent.ts";

const scenarios = [
  "Show my portfolio",
  "What's the price of SOL?",
  "Swap 0.1 SOL to USDC",
  "Send 0.1 SOL to 11111111111111111111111111111111",
  "Send 100 SOL to 11111111111111111111111111111111", // should be blocked by policy
];

async function main() {
  console.log("Sentinel demo (dry-run, no execution). Shows planning + policy enforcement.\n");
  for (const goal of scenarios) {
    console.log("------------------------------------------------------------");
    const report = await runAgent(goal, { dryRun: true, confirm: async () => false });
    console.log(formatReport(report));
    console.log("");
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
