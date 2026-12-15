![Node 20+](https://img.shields.io/badge/node-%3E%3D20-brightgreen)
![MIT](https://img.shields.io/badge/license-MIT-blue)
![Hackathon](https://img.shields.io/badge/SendAI-Solana%20AI%20Hackathon-e300aa)

# Sentinel — The Safe Execution Layer for Solana AI Agents

> **One-liner:** most AI agents demo "can execute". **Sentinel demos "can execute safely."**
> Built for the **Solana AI Hackathon (SendAI)** — Main Track + DeFi Agents + Trading Agents.

Sentinel is an autonomous Solana DeFi agent that turns natural-language goals into **policy-checked on-chain actions**. Before anything runs, a deterministic **policy engine** scores each action, enforces limits and allowlists, requires confirmation for risky operations, and produces an **auditable report**. It's the missing trust layer for real DeFi adoption.

---

## Live Demo
Run it anywhere Node 20+ is available — **no wallet, no LLM key, no secrets, no execution**:

```bash
npm install
npm run demo
```

You'll watch the agent:
1. **Portfolio / balance read** → allowed (low risk, no confirmation)
2. **Price lookup** (Jupiter price API) → allowed
3. **Swap 0.1 SOL→USDC** → allowed, **high-risk, confirmation required**
4. **Send 0.1 SOL** → valid, **confirmation required**
5. **Send 100 SOL** → **BLOCKED by policy** (exceeds per-tx limit)

> **The 2-minute judge demo:** run `npm run demo` and narrate each line against the script in [`docs/PITCH.md`](docs/PITCH.md).

---

## Why it wins (win angle)

Every serious DeFi agent needs this. The blocker to agentic DeFi isn't capability — it's **trust**. Sentinel inserts a **policy gate between intent and execution**:

- Structured action plans (not free-form tool calls)
- Pre-execution risk decisions **with reasons**
- Human confirmation for high-impact actions; hard blocks for violations
- Live data path is real (Jupiter quote); execution stays policy-gated

This is the **missing trust primitive** for agentic DeFi.

---

## What it does

- **Natural language → plan**: LLM (OpenAI-compatible) with a deterministic rule-based fallback.
- **Policy engine before execution**: every action scored low/medium/high/blocked against limits, allowlists, balance exposure, and address validation.
- **Solana-native execution**: balance/portfolio reads, SOL transfers (devnet), Jupiter price lookup, swap quote path (live-quote mode, devnet-only).
- **Human-in-the-loop for risk**: high/medium-impact actions require explicit confirmation.
- **Auditable report**: every run outputs plan, policy decisions, and results/tx signatures.

## Tracks (submission positioning)

- **Main Track (overall):** category-defining "safe agent execution" layer.
- **DeFi Agents ($27.5k):** manages DeFi actions with guardrails.
- **Trading Agents ($20k):** swap/trade intent with policy gating and quote flow.

## Architecture

```
 User goal
   │
   ▼
 Planner ──── LLM (OpenAI-compatible)  |  deterministic rule-based fallback
   │
   ▼
 Structured Action Plan (typed JSON)
   │
   ▼
 Policy Engine ── limits • allowlist • balance exposure • address/program checks
   │
   ▼
 Confirmation Gate  (medium/high risk or value transfer)
   │
   ▼
 Solana Tools ──── @solana/web3.js (RPC, balances, token accounts, transfers)
   │                  + Jupiter price API + Jupiter quote path (live, devnet-only)
   ▼
 Auditable Report  (plan + decisions + results/tx)
```

## Sponsor / ecosystem integrations

- **Solana**: `@solana/web3.js` for RPC, balances, token accounts, transfers.
- **Jupiter**: price API + swap quote path; `SENTINEL_LIVE` enables a **live devnet quote** (never sends).
- **SendAI / Solana Agent Kit**: typed tool pattern maps directly to Agent Kit actions; plugin-ready.
- **Open-source**: MIT.

## Quick start

```bash
cd sendai-hackathon-submission
npm install
cp .env.example .env      # optional: OPENAI_API_KEY (planner) + devnet SOLANA_PRIVATE_KEY (execution)
```

**Dry-run demo (no keys needed):**
```bash
npm run demo
```

**Interactive / one-shot CLI:**
```bash
npm run dev -- --dry-run "Show my portfolio"     # planning + policy, no execution
npm run dev -- "Send 0.01 SOL to <DEVNET_ADDRESS>"   # real devnet execution (needs funded devnet key)
```

**Live swap quote (optional, devnet-only, never sends):**
```bash
SENTINEL_LIVE=true npm run dev -- "Swap 0.1 SOL to USDC"
```

## Safety model (the differentiator)

| Control | Default |
|---|---|
| Network | **devnet only** (mainnet hard-blocked by default) |
| Max per-tx | 0.25 SOL |
| Confirmation | required for medium/high risk **or** any value transfer |
| Program allowlist | system, token, jupiter |
| Address validation | base58 pubkey check (transfers require a valid dest) |
| Blocked cases | over-limit transfer • unknown program • invalid address • non-devnet execution |

The demo shows a **100 SOL transfer blocked by policy** before it can run — that's the product.

## Project structure

```
src/
  index.ts        # CLI entry
  agent.ts        # plan -> policy -> confirm -> execute -> report orchestrator
  planner.ts      # LLM / rule-based planner
  policy.ts       # risk & guardrail engine
  tools/solana.ts # Solana + Jupiter integrations (incl. live-quote guard)
  wallet.ts       # wallet/RPC context
  demo.ts         # scripted demo scenarios
docs/
  PITCH.md        # 2-min pitch/demo script (+ live-execution note)
  DECK.md         # 10-slide deck (prose)
  DECK_SLIDES.md  # 10-slide deck (slide-by-slide source, exportable)
  SUBMISSION.md   # submission checklist (matches hackathon form)
  DEPLOY.md       # Docker / Render / Fly.io deploy guide
Dockerfile / docker-compose.yml / render.yaml / fly.toml  # deploy configs
```

## Deploy (one-command)

The demo is a safe, secret-free terminal program — deployable anywhere Node 20+ runs (no ports, no secrets). See [`DEPLOY.md`](DEPLOY.md):

- **Docker:** `docker build -t sentinel-demo . && docker run --rm sentinel-demo`
- **Render:** `render.yaml` declared (web service, read output from console/logs)
- **Fly.io:** `fly launch --no-deploy && fly deploy`

## Judging criteria mapping

| Criterion | How Sentinel scores |
|---|---|
| Product demo/pitch | runnable CLI + scripted 2-min demo + clear pitch |
| Business viability | "safe agent execution" = the enterprise/retail **trust** layer for DeFi agents |
| AI models used | LLM planner (OpenAI-compatible) + deterministic fallback; structured action planning |
| Solana integrations | web3.js RPC, token accounts, transfers, Jupiter price/quote path |
| Potential impact | prevents catastrophic agent mistakes; makes autonomous DeFi usable |
| Traction/marketing | open-source, SendAI Agent Kit compatible, devnet-ready demo |
| Innovation | **policy-gated autonomy** (agent proposes, policy disposes) |

## Roadmap

- Live Jupiter quote→**swap** execution behind the same policy gate (execution stays optional/gated).
- Solana Agent Kit plugin adapter.
- Portfolio/position risk scoring (concentration, slippage, rug signals).
- On-chain decision audit log (memo / compressed).
- Multi-agent mode: researcher + executor + risk reviewer.

## License

[MIT](LICENSE)