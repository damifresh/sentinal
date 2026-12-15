# Sentinel — Autonomous Solana AI DeFi Agent

> Built for the **Solana AI Hackathon (SendAI)** — Main Track + DeFi Agents / Trading Agents tracks.

Sentinel is an autonomous, risk-aware AI agent that turns natural-language goals into **policy-checked Solana actions**. It plans, evaluates risk, requires confirmation for sensitive operations, and executes only within configured guardrails.

**Why it wins:** most agents demo "can execute". Sentinel demos "can execute safely" — the missing layer for real DeFi adoption.

## What it does

- **Natural language -> plan**: LLM (or deterministic fallback) converts a goal into structured actions.
- **Policy engine before execution**: every action is scored (low/medium/high/blocked) against limits, allowlists, balance exposure, and address validation.
- **Solana-native execution**: balance/portfolio reads, SOL transfers (devnet), price lookup (Jupiter price API), swap quotes (simulation mode, Jupiter-ready).
- **Human-in-the-loop for risk**: high/medium impact actions require explicit confirmation.
- **Auditable report**: every run outputs plan, policy decisions, and results/tx signatures.

## Tracks (submission positioning)

- **Main Track (overall):** category-defining "safe agent execution" layer.
- **DeFi Agents ($27.5k):** manages DeFi actions with guardrails.
- **Trading Agents ($20k):** swap/trade intent with policy gating and quote flow.

## Architecture

```
User goal
  -> Planner (OpenAI-compatible LLM | rule-based fallback)
  -> Action plan (structured JSON)
  -> Policy engine (limits, allowlist, balance exposure, address/program checks)
  -> Confirmation gate (for risky actions)
  -> Solana tools (@solana/web3.js / Jupiter price API / Jupiter swap-ready)
  -> Auditable execution report
```

## Sponsor / ecosystem integrations

- **Solana**: `@solana/web3.js` for RPC, balances, token accounts, transfers.
- **Jupiter**: price API integration + swap quote/simulation path (ready to wire Quote+Swap API).
- **SendAI / Solana Agent Kit**: designed to map directly onto Solana Agent Kit action/tool patterns (planner -> tool calls). Can be wrapped as a Solana Agent Kit plugin.
- **Open-source**: MIT.

## Quick start

```bash
cd sendai-hackathon-submission
npm install
cp .env.example .env
# optionally set OPENAI_API_KEY and SOLANA_PRIVATE_KEY (devnet)
```

Run the scripted demo (no keys required, dry-run):
```bash
npm run demo
```

Interactive / CLI:
```bash
# read-only / planning
npx ts-node --esm src/index.ts --dry-run "Show my portfolio"
npx ts-node --esm src/index.ts --dry-run "Swap 1 SOL to USDC"

# real devnet execution (requires SOLANA_PRIVATE_KEY funded on devnet)
npx ts-node --esm src/index.ts "Show my portfolio"
npx ts-node --esm src/index.ts "Send 0.01 SOL to <DEVNET_ADDRESS>"
```

## Safety model (differentiator)

| Control | Default |
|---|---|
| Network | devnet only |
| Max per-tx | 0.25 SOL |
| Confirmation | required for medium/high risk or value transfer |
| Program allowlist | system, token, jupiter |
| Address validation | base58 pubkey check |
| Blocked cases | over-limit transfer, unknown program, invalid address, non-devnet execution |

The demo shows a 100 SOL transfer being **blocked by policy** before execution.

## Project structure

```
src/
  index.ts        # CLI entry
  agent.ts        # plan -> policy -> execute orchestrator
  planner.ts      # LLM / rule-based planner
  policy.ts       # risk & guardrail engine
  tools/solana.ts # Solana + Jupiter integrations
  wallet.ts       # wallet/RPC context
  demo.ts         # scripted demo scenarios
docs/
  PITCH.md        # 2-min pitch script
  DECK.md         # 10-slide pitch deck
  SUBMISSION.md   # submission checklist (matches hackathon form)
```

## Judging criteria mapping

- **Product demo/pitch:** runnable CLI + scripted demo + clear pitch.
- **Business viability:** "safe agent execution" is the enterprise/retail trust layer for DeFi agents.
- **AI models used:** LLM planner (OpenAI-compatible) with deterministic fallback; structured action planning.
- **Solana integrations:** web3.js RPC, token accounts, transfers, Jupiter price/quote path.
- **Potential impact:** reduces catastrophic agent mistakes; makes autonomous DeFi usable.
- **Traction/marketing:** open-source, SendAI Agent Kit compatible, devnet-ready demo.
- **Innovation:** policy-gated autonomous execution (agent proposes, policy disposes).

## Roadmap

- Wire Jupiter v6 quote+swap execution behind the same policy gate.
- Add Solana Agent Kit plugin adapter.
- Portfolio risk scoring (concentration, slippage, rug signals).
- On-chain audit log (memo / compressed log) for agent decisions.
- Multi-agent mode: researcher + executor + risk reviewer.

## License

MIT
