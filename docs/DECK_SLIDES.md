# Sentinel — Slide Deck Source (exportable)

> 10-slide deck. Each `## Slide N` block is self-contained (title + 3-5 bullets + speaker note).
> Paste each block into a slide; the `> Speaker:` line is your talk track.

---

## Slide 1 — Sentinel: The Safe Execution Layer for Solana AI Agents
- Autonomous Solana DeFi agent, policy-gated before every action
- Main Track + DeFi Agents + Trading Agents
- Solo builder submission • MIT open-source
- SendAI Solana AI Hackathon
> Speaker: Open with the one-liner — everyone's agents can act; ours can act safely.

## Slide 2 — Problem: Agents can act, but they're unsafe by default
- A bad prompt or hallucinated address can move real funds
- No limits, no policy, no audit trail in typical agent stacks
- Users can't trust autonomy with real money
- Adoption of agentic DeFi is gated on trust, not capability
> Speaker: The blocker isn't capability — it's trust.

## Slide 3 — Solution: natural language → policy-checked on-chain actions
- Flow: Goal → Plan → Risk Policy → Confirm → Execute → Audit report
- The agent proposes; policy disposes
- Every action scored low/medium/high/blocked before running
- Human confirmation for risky actions; hard blocks for violations
> Speaker: We inserted a safety gate between intent and execution.

## Slide 4 — Product Demo (terminal)
- Portfolio/balance read — allowed (low risk)
- Price lookup — Jupiter price API, allowed
- Swap 0.1 SOL→USDC — allowed, high-risk, confirmation required
- Send 0.1 SOL — valid, confirmation required
- Send 100 SOL — **BLOCKED by policy** (over limit)
> Speaker: Run `npm run demo` and narrate each line against the screen.

## Slide 5 — Technical Architecture
- Planner: LLM (OpenAI-compatible) with deterministic rule-based fallback
- Policy engine: limits, allowlist, balance exposure, address validation
- Executor: Solana web3.js + Jupiter quote path
- Output: auditable decision/result report
> Speaker: LLM for intent, rules for safety — deterministic by design.

## Slide 6 — Sponsor / Ecosystem Integrations
- Solana web3.js: RPC, balances, token accounts, transfers
- Jupiter: price API + quote path (live-quote mode)
- SendAI Solana Agent Kit: compatible action/tool pattern, plugin-ready
> Speaker: Built on the exact stack the ecosystem is investing in.

## Slide 7 — Innovation: "policy-gated autonomy"
- Structured action plans (not free-form tool calls)
- Pre-execution risk decisions with reasons
- Confirmation gate for high-impact actions
- Live data path is real; execution stays policy-gated
> Speaker: This is the missing trust primitive for agentic DeFi.

## Slide 8 — Market & Business Viability
- Buyers: DeFi agent builders, wallets, trading bots, DAO treasuries
- B2B: hosted policy/risk API + team controls
- B2C: "safe agent wallet"
> Speaker: Every team shipping an agent needs a guardrail layer.

## Slide 9 — Traction / Go-to-Market
- Open-source repo + runnable demo
- Ships as a Solana Agent Kit guardrail plugin
- Integrates into SendAI agent ecosystem
- Target DeFi/trading agent teams for the default safety layer
> Speaker: Adoption via the open-source + Agent Kit channel.

## Slide 10 — Roadmap & Ask
- Live Jupiter swap execution behind the same policy gate
- Solana Agent Kit plugin adapter
- On-chain decision audit log (memo/compressed)
- Token/position risk scoring
- Ask: pilot with the Agent Kit ecosystem + mentor feedback
> Speaker: Close on the gate being the foundation, and the ask.