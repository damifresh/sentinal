import OpenAI from "openai";
import { config } from "./config.ts";
import type { Plan, AgentAction } from "./types.ts";

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function ruleBasedPlan(goal: string): Plan {
  const g = goal.toLowerCase();
  const actions: AgentAction[] = [];

  const addrMatch = goal.match(/[1-9A-HJ-NP-Za-km-z]{32,44}/);
  const addr = addrMatch ? addrMatch[0] : undefined;
  const amountMatch = goal.match(/(\d+(?:\.\d+)?)\s*(sol|usdc|bonk|jup)?/i);
  const amount = amountMatch ? Number(amountMatch[1]) : undefined;
  const symbolMatch = goal.match(/\b(sol|usdc|bonk|jup|btc|eth)\b/i);
  const symbol = symbolMatch ? symbolMatch[1].toUpperCase() : "SOL";

  if (/(balance|how much|portfolio|holdings)/.test(g)) {
    actions.push({
      id: uid(),
      tool: "get_portfolio",
      reason: "User asked for balance/portfolio.",
      params: addr ? { address: addr } : {},
      estimatedRisk: "low",
    });
  } else if (/(price|quote|worth|value)/.test(g)) {
    actions.push({
      id: uid(),
      tool: "get_price",
      reason: "User asked for price information.",
      params: { symbol },
      estimatedRisk: "low",
    });
  } else if (/(send|transfer|pay)/.test(g)) {
    actions.push({
      id: uid(),
      tool: "transfer_sol",
      reason: "User asked to transfer SOL.",
      params: { to: addr, amountSol: amount ?? 0, program: "system" },
      estimatedRisk: "high",
    });
  } else if (/(swap|buy|sell|trade)/.test(g)) {
    const parts = g.match(/(sol|usdc|bonk|jup)/gi) || ["SOL", "USDC"];
    actions.push({
      id: uid(),
      tool: "swap",
      reason: "Swap request — route through Jupiter v2. Live execution requires SENTINEL_LIVE=true.",
      params: {
        from: (parts[0] || "SOL").toUpperCase(),
        to: (parts[1] || "USDC").toUpperCase(),
        amount: amount ?? 0,
        program: "jupiter",
      },
      estimatedRisk: "high",
    });
  } else {
    actions.push({
      id: uid(),
      tool: "get_portfolio",
      reason: "Default to safe portfolio overview when intent is unclear.",
      params: {},
      estimatedRisk: "low",
    });
  }

  return { goal, summary: `Rule-based plan with ${actions.length} action(s).`, actions };
}

export async function planGoal(goal: string, context: { address: string; solBalance: number; network: string }): Promise<Plan> {
  if (!config.openaiApiKey) return ruleBasedPlan(goal);

  const client = new OpenAI({ apiKey: config.openaiApiKey, baseURL: config.openaiBaseUrl });
  const system = `You are Sentinel, a Solana DeFi agent planner. Output ONLY JSON.
Return: {"summary": string, "actions": [{"tool": string, "reason": string, "params": object, "estimatedRisk":"low"|"medium"|"high"}]}
Allowed tools: get_portfolio, get_balance, get_price, transfer_sol, swap.
For swaps include params {from,to,amount,program:"jupiter"}. For transfers include {to,amountSol,program:"system"}.
Never invent private keys. Prefer safe/read-only actions when ambiguous.`;
  const user = `Wallet: ${context.address} (${context.solBalance} SOL, ${context.network})\nGoal: ${goal}`;

  try {
    const resp = await client.chat.completions.create({
      model: config.openaiModel,
      temperature: 0.2,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    });
    const text = resp.choices[0]?.message?.content || "{}";
    const json = JSON.parse(text.match(/\{[\s\S]*\}/)?.[0] || "{}");
    const actions: AgentAction[] = (json.actions || []).map((a: any) => ({
      id: uid(),
      tool: a.tool || "get_portfolio",
      reason: a.reason || "",
      params: a.params || {},
      estimatedRisk: a.estimatedRisk || "medium",
    }));
    return { goal, summary: json.summary || "LLM plan", actions: actions.length ? actions : ruleBasedPlan(goal).actions };
  } catch {
    return ruleBasedPlan(goal);
  }
}