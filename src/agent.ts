import { getWalletContext } from "./wallet.ts";
import { planGoal } from "./planner.ts";
import { evaluateAction } from "./policy.ts";
import { getBalance, getPortfolio, transferSol, getTokenPrice, simulateSwap, liveQuote } from "./tools/solana.ts";
import { config } from "./config.ts";
import type { Plan, ToolResult, AgentAction } from "./types.ts";

export interface RunOptions {
  confirm?: (action: AgentAction, decisionSummary: string) => Promise<boolean>;
  dryRun?: boolean;
}

export interface AgentReport {
  goal: string;
  plan: Plan;
  context: { address: string; solBalance: number; network: string };
  results: Array<{
    action: AgentAction;
    decision: ReturnType<typeof evaluateAction>;
    result?: ToolResult;
    skipped?: string;
  }>;
}

async function executeAction(action: AgentAction): Promise<ToolResult> {
  switch (action.tool) {
    case "get_balance":
      return getBalance(action.params.address as string | undefined);
    case "get_portfolio":
      return getPortfolio(action.params.address as string | undefined);
    case "get_price":
      return getTokenPrice(String(action.params.symbol || "SOL"));
    case "transfer_sol":
      return transferSol(String(action.params.to), Number(action.params.amountSol));
    case "swap":
      // LIVE PATH GUARD: only fetch a real Jupiter quote when devnet + SENTINEL_LIVE.
      // Swaps always require confirmation (enforced above). QUOTE ONLY — never sends.
      if (config.live && config.mode === "devnet") {
        return liveQuote(
          String(action.params.from || "SOL"),
          String(action.params.to || "USDC"),
          Number(action.params.amount || 0)
        );
      }
      return simulateSwap(
        String(action.params.from || "SOL"),
        String(action.params.to || "USDC"),
        Number(action.params.amount || 0)
      );
    default:
      return { ok: false, tool: action.tool, message: `Unknown tool: ${action.tool}` };
  }
}

export async function runAgent(goal: string, options: RunOptions = {}): Promise<AgentReport> {
  const context = await getWalletContext();
  const plan = await planGoal(goal, context);
  const results: AgentReport["results"] = [];

  for (const action of plan.actions) {
    const decision = evaluateAction(action, context.solBalance);

    if (!decision.allowed) {
      results.push({ action, decision, skipped: `Blocked by policy: ${decision.reasons.join(" ")}` });
      continue;
    }

    if (options.dryRun) {
      results.push({ action, decision, skipped: "Dry run: execution not performed." });
      continue;
    }

    if (decision.requiresConfirmation) {
      const summary = `Action ${action.tool} (${decision.risk}) - ${decision.reasons.join(" ")}`;
      const confirmer = options.confirm || (async () => false);
      const ok = await confirmer(action, summary);
      if (!ok) {
        results.push({ action, decision, skipped: "User did not confirm." });
        continue;
      }
    }

    try {
      const result = await executeAction(action);
      results.push({ action, decision, result });
    } catch (err: any) {
      results.push({
        action,
        decision,
        result: { ok: false, tool: action.tool, message: `Execution error: ${err.message}` },
      });
    }
  }

  return { goal, plan, context, results };
}

export function formatReport(report: AgentReport): string {
  const lines: string[] = [];
  lines.push(`Sentinel Report`);
  lines.push(`Goal: ${report.goal}`);
  lines.push(`Wallet: ${report.context.address} (${report.context.solBalance} SOL, ${report.context.network})`);
  lines.push(`Plan: ${report.plan.summary}`);
  lines.push("");
  for (const [i, r] of report.results.entries()) {
    lines.push(`${i + 1}. ${r.action.tool} [${r.decision.risk}]`);
    lines.push(`   reason: ${r.action.reason}`);
    lines.push(`   policy: ${r.decision.allowed ? "allowed" : "blocked"} - ${r.decision.reasons.join(" ")}`);
    if (r.decision.allowed) lines.push(`   confirmation: ${r.decision.requiresConfirmation ? "required" : "not required"}`);
    if (r.skipped) lines.push(`   result: SKIPPED - ${r.skipped}`);
    if (r.result) {
      lines.push(`   result: ${r.result.ok ? "OK" : "ERROR"} - ${r.result.message}`);
      if (r.result.txSignature) lines.push(`   tx: ${r.result.txSignature}`);
    }
  }
  return lines.join("\n");
}
