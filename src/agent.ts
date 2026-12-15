import { getWalletContext } from "./wallet.ts";
import { planGoal } from "./planner.ts";
import { evaluateAction } from "./policy.ts";
import {
  getBalance,
  getPortfolio,
  transferSol,
  getTokenPrice,
  simulateSwap,
  executeDevnetSwap,
} from "./tools/solana.ts";
import { config, assertSafeMode } from "./config.ts";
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

// Jupiter v2 mint map — reuse the same one from tools/solana.ts
const MINT_MAP: Record<string, string> = {
  SOL:  "So11111111111111111111111111111111111111112",
  USDC: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
  USDT: "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB",
  BONK: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263",
  JUP:  "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN",
};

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

    case "swap": {
      const from = String(action.params.from || "SOL").toUpperCase();
      const to   = String(action.params.to   || "USDC").toUpperCase();
      const amount = Number(action.params.amount || 0);
      const program = String(action.params.program || "jupiter").toLowerCase();

      // LIVE PATH: real devnet swap via Jupiter v2
      // Hard-gated: devnet mode + live flag + policy allows it.
      if (program === "jupiter" && config.mode === "devnet" && config.live) {
        assertSafeMode(); // throws if mode != devnet (backstop)
        const fromMint = MINT_MAP[from];
        const toMint   = MINT_MAP[to];
        if (fromMint && toMint) {
          // SOL is 9-decimals; USDC is 6-decimals.
          // amount is in SOL units (e.g. 0.1 = 100_000_000 lamports)
          const amountRaw =
            from === "SOL"
              ? Math.round(amount * 1e9)
              : Math.round(amount * 1e6);
          return executeDevnetSwap(fromMint, toMint, amountRaw, 50);
        }
      }

      // SIM PATH: no live mode or unsupported pair
      return simulateSwap(from, to, amount);
    }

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
      const summary = `Action ${action.tool} [${decision.risk}] — ${decision.reasons.join(" ")}`;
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
    lines.push(`   policy: ${r.decision.allowed ? "ALLOWED" : "BLOCKED"} — ${r.decision.reasons.join(" ")}`);
    if (r.decision.allowed) {
      lines.push(`   confirmation: ${r.decision.requiresConfirmation ? "required" : "not required"}`);
    }
    if (r.skipped) {
      lines.push(`   result: SKIPPED — ${r.skipped}`);
    }
    if (r.result) {
      lines.push(`   result: ${r.result.ok ? "OK" : "ERROR"} — ${r.result.message}`);
      if (r.result.txSignature) {
        lines.push(`   tx signature: ${r.result.txSignature}`);
        lines.push(`   explorer:     https://explorer.solana.com/tx/${r.result.txSignature}?cluster=devnet`);
      }
    }
  }
  lines.push("");
  return lines.join("\n");
}