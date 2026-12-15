import { config } from "./config.ts";
import type { AgentAction, PolicyDecision, RiskLevel } from "./types.ts";

const HIGH_RISK_TOOLS = new Set(["transfer_sol", "swap", "stake", "close_account", "unknown"]);
const MEDIUM_RISK_TOOLS = new Set(["create_token_account", "airdrop_request"]);

function levelRank(l: RiskLevel): number {
  return { low: 0, medium: 1, high: 2, blocked: 3 }[l];
}

export function evaluateAction(action: AgentAction, walletSolBalance: number): PolicyDecision {
  const reasons: string[] = [];
  let risk: RiskLevel = action.estimatedRisk || "medium";

  if (HIGH_RISK_TOOLS.has(action.tool)) {
    risk = levelRank(risk) < levelRank("high") ? "high" : risk;
    reasons.push(`Tool '${action.tool}' is classified as high-impact.`);
  } else if (MEDIUM_RISK_TOOLS.has(action.tool)) {
    risk = levelRank(risk) < levelRank("medium") ? "medium" : risk;
  }

  // Amount guard
  const amountSol = Number(action.params.amountSol ?? action.params.amount ?? 0);
  if (amountSol > 0) {
    if (amountSol > config.maxSolPerTx) {
      reasons.push(
        `Requested amount ${amountSol} SOL exceeds per-tx limit ${config.maxSolPerTx} SOL.`
      );
      return { allowed: false, risk: "blocked", reasons, requiresConfirmation: false };
    }
    if (amountSol > walletSolBalance * 0.5 && walletSolBalance > 0) {
      reasons.push(`Amount is >50% of wallet balance (${walletSolBalance} SOL).`);
      risk = "high";
    }
  }

  // Destination guard (for transfers)
  const isTransfer = action.tool === "transfer_sol" || action.tool === "transfer_token";
  const dest = String(action.params.to || action.params.recipient || "");
  if (isTransfer && dest && !/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(dest)) {
    reasons.push("Destination address is not a valid Solana base58 pubkey.");
    return { allowed: false, risk: "blocked", reasons, requiresConfirmation: false };
  }
  if (isTransfer && !dest) {
    reasons.push("Transfer requires a destination address.");
    return { allowed: false, risk: "blocked", reasons, requiresConfirmation: false };
  }

  // Program allowlist
  const program = String(action.params.program || "system").toLowerCase();
  if (!config.allowedPrograms.includes(program) && action.tool !== "get_balance" && action.tool !== "get_price" && action.tool !== "get_portfolio") {
    reasons.push(`Program '${program}' is not in allowlist: ${config.allowedPrograms.join(", ")}.`);
    return { allowed: false, risk: "blocked", reasons, requiresConfirmation: false };
  }

  // Devnet guard
  if (config.mode !== "devnet" && (action.tool === "transfer_sol" || action.tool === "swap")) {
    reasons.push("Execution blocked: non-devnet mode requires manual override.");
    return { allowed: false, risk: "blocked", reasons, requiresConfirmation: false };
  }

  const requiresConfirmation =
    config.requireConfirmation && (risk === "high" || risk === "medium" || amountSol > 0);

  if (reasons.length === 0) reasons.push("Passed policy checks.");
  return { allowed: true, risk, reasons, requiresConfirmation };
}
