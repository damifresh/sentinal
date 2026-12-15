# Sentinel — 10-Slide Pitch Deck (content)

## Slide 1 — Title
**Sentinel: The Safe Execution Layer for Solana AI Agents**
Solana AI Hackathon (SendAI) | Main + DeFi Agents + Trading Agents
Solo builder submission | MIT open-source

## Slide 2 — Problem
AI agents can execute DeFi actions, but they are unsafe by default:
- prompt injection / ambiguous intent
- wrong address / oversized transfers
- no policy, no limits, no audit trail
Result: users can't trust autonomous agents with real funds.

## Slide 3 — Solution
Sentinel = natural-language Solana agent + policy engine.
Flow: Goal -> Plan -> Risk Policy -> Confirm -> Execute -> Audit report.
The agent proposes; policy disposes.

## Slide 4 — Product Demo
CLI agent demo:
- Portfolio/balance read (Solana RPC)
- Price lookup (Jupiter)
- Swap intent (quote/sim path, Jupiter-ready)
- Transfer with confirmation
- Over-limit transfer BLOCKED
Shows real guardrails, not just "agent can click buttons".

## Slide 5 — Technical Architecture
- Planner: LLM (OpenAI-compatible) or deterministic fallback
- Policy engine: risk scoring, amount limits, allowlist, address validation, devnet guard
- Executor: Solana web3.js + Jupiter APIs
- Report: auditable decision/result log
Designed as Solana Agent Kit-compatible tool layer.

## Slide 6 — Solana / Sponsor Integration
- Solana web3.js: RPC, balances, token accounts, transfers
- Jupiter: price API + swap quote/swap execution path
- SendAI Solana Agent Kit: compatible action schema / plugin-ready
- Devnet-first safe demo

## Slide 7 — Innovation
"Policy-gated autonomy":
- Structured action plans
- Pre-execution risk decisions
- Human confirmation for risky actions
- Deterministic fallback when LLM unavailable
This is the missing trust primitive for agentic DeFi.

## Slide 8 — Market / Business Viability
Who needs it: DeFi agent builders, wallets, trading bots, DAO treasuries, consumer copilots.
Model:
- Open-source core (adoption)
- Hosted policy/risk API + team controls (B2B SaaS)
- Premium "safe agent wallet" (B2C)

## Slide 9 — Traction / Go-to-market
- Open-source repo + demo
- Publish as Solana Agent Kit guardrail plugin
- Integrate with SendAI agent ecosystem
- Target DeFi/trading agent teams for default safety layer

## Slide 10 — Roadmap & Ask
Next 30 days:
- Jupiter live swap execution behind policy gate
- Solana Agent Kit plugin adapter
- On-chain audit log (memo/compressed)
- Risk scoring for tokens/positions
Ask: support/pilot with Solana Agent Kit ecosystem; feedback from SendAI/Solana mentors.
