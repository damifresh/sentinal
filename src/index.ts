import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { runAgent, formatReport } from "./agent.ts";
import { config } from "./config.ts";

async function confirmPrompt(action: any, summary: string): Promise<boolean> {
  const rl = readline.createInterface({ input, output });
  const ans = await rl.question(`\nCONFIRM REQUIRED\n${summary}\nParams: ${JSON.stringify(action.params)}\nType 'yes' to proceed: `);
  rl.close();
  return ans.trim().toLowerCase() === "yes";
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  const goal = args.filter((a) => a !== "--dry-run").join(" ").trim();

  console.log("=== Sentinel: Solana AI DeFi Agent (SendAI Hackathon) ===");
  console.log(`Mode: ${config.mode} | RPC: ${config.rpcUrl} | LLM: ${config.openaiApiKey ? config.openaiModel : "rule-based (no key)"}`);
  console.log(`Safety: max ${config.maxSolPerTx} SOL/tx, confirmation=${config.requireConfirmation}, allowlist=${config.allowedPrograms.join(",")}`);
  console.log("");

  if (!goal) {
    const rl = readline.createInterface({ input, output });
    const g = await rl.question("What do you want the agent to do? > ");
    rl.close();
    const report = await runAgent(g, { confirm: confirmPrompt, dryRun });
    console.log("\n" + formatReport(report));
    return;
  }

  const report = await runAgent(goal, { confirm: confirmPrompt, dryRun });
  console.log(formatReport(report));
}

main().catch((err) => {
  console.error("Fatal:", err.message);
  process.exit(1);
});
