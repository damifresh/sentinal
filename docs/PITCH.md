# Sentinel — 2-Minute Pitch / Demo Script

## 0:00-0:20 — Hook
"AI agents can already trade on Solana. The problem is trust: one bad prompt or one hallucinated address can move real funds. Sentinel is the safety layer that makes autonomous DeFi agents usable."

## 0:20-0:45 — What it is
"Sentinel is an autonomous Solana AI agent that turns natural language into on-chain actions — but every action passes through a policy engine before execution. It plans, scores risk, enforces limits, requires confirmation, and produces an auditable report."

## 0:45-1:25 — Live demo (terminal)
Run: `npm run demo`

Narrate:
- "Show my portfolio" -> read-only, allowed (low risk).
- "Price of SOL" -> Jupiter price API, allowed.
- "Swap 1 SOL to USDC" -> high-impact action, gated/simulated in demo mode.
- "Send 0.1 SOL..." -> valid but requires confirmation.
- "Send 100 SOL..." -> **BLOCKED** by policy (exceeds per-tx limit). 

"This is the point: the agent understands intent, but policy decides what's allowed."

## 1:25-1:45 — Why it wins / business
"Every DeFi agent needs this. Sentinel can be the default guardrail for Solana Agent Kit agents: wallets, trading bots, DAO treasury agents, consumer copilots. B2B model: SDK/policy API for agent builders; B2C: safe personal DeFi agent."

## 1:45-2:00 — Ask / roadmap
"Built on Solana web3.js, Jupiter, and designed for SendAI's Solana Agent Kit. Next: live Jupiter swap execution behind the same policy gate, Agent Kit plugin, and on-chain decision audit logs. Sentinel makes Solana agents safe to run."

## Live execution (optional) — demo narration
By default the demo is **dry-run**: swaps show a simulation. To show a *real* live data
path (still quote-only, never sends), set `SENTINEL_LIVE=true` in `.env` on **devnet** with a
funded devnet key, then ask "Swap 0.1 SOL to USDC". Sentinel will fetch a **live Jupiter quote**
and display it — while transaction construction/send remain **disabled by design** in this demo
build. This proves the live path is real while keeping the shown execution policy-gated.
