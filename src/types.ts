export type RiskLevel = "low" | "medium" | "high" | "blocked";

export interface AgentAction {
  id: string;
  tool: string;
  reason: string;
  params: Record<string, unknown>;
  estimatedRisk: RiskLevel;
}

export interface Plan {
  goal: string;
  summary: string;
  actions: AgentAction[];
}

export interface ToolResult {
  ok: boolean;
  tool: string;
  message: string;
  data?: unknown;
  txSignature?: string;
}

export interface PolicyDecision {
  allowed: boolean;
  risk: RiskLevel;
  reasons: string[];
  requiresConfirmation: boolean;
}

export interface WalletContext {
  address: string;
  solBalance: number;
  network: string;
}
