![Node 20+](https://img.shields.io/badge/node-%3E%3D20-brightgreen)
![MIT](https://img.shields.io/badge/license-MIT-blue)
![Hackathon](https://img.shields.io/badge/SendAI-Solana%20AI%20Hackathon%202026-e300aa)
![Network](https://img.shields.io/badge/Solana-devnet-blue)

# Sentinel — The Safe Execution Layer for Solana AI Agents

> **One-liner:** most AI agents demo "can execute". **Sentinel demos "can execute safely — on-chain, verified, and policy-gated."**
> Built for the **Solana AI Hackathon 2026 (SendAI)** — Main Track + DeFi Agents + Trading Agents.

Sentinel is an autonomous Solana DeFi agent that turns natural-language goals into **policy-checked on-chain actions**. Before anything runs, a deterministic **policy engine** scores each action, enforces limits and allowlists, requires confirmation for risky operations, and produces an **auditable report with a real transaction signature**. It's the missing trust layer for real DeFi adoption.

---

## Live Demo — two modes

### Mode 1: Dry-run (no keys, no network — works anywhere)

```bash
npm install
npm run demo
```

Shows the full agent loop — planning, policy scoring, confirmation gates, and blocking — with no wallet or network. Judges can run this from a fresh clone in 30 seconds.

### Mode 2: Live devnet execution (funded devnet wallet required)

```bash
# Fund your devnet wallet first (see below), then:
export SOLANA_PRIVATE_KEY="<your devnet base58 key>"
export SENTINEL_LIVE=true
npm run demo -- --live
```

Runs **real on-chain transactions on Solana devnet**:
1. **Portfolio read** — live RPC balance + token accounts
2. **SOL price** — Jupiter v2 `/order` API, quote-only
3. **Swap 0.01 SOL → USDC** — Jupiter v2 `/order` + `/execute`, **signed, confirmed, blockchain-verified**
4. **Send 0.01 SOL** — real system program transfer
5. **Send 100 SOL** — **BLOCKED by policy** (exceeds 0.25 SOL per-tx limit) before any code runs

Every executed action prints its **transaction signature** and **Solana Explorer link** so judges can verify on-chain.

#### Fund your devnet wallet (2 min, one-time)

1. Generate a keypair: `solana-keygen new --outfile devnet-key.json` (or generated in this repo's keypair)
2. Fund it: open [faucet.solana.com](https://faucet.solana.com) → paste the pubkey → pick amount → Confirm Airdrop
   - Alternative: [developer.solana.com/faucet](https://explorer.solana.com?cluster=devnet) (the on-page faucet button)
   - Or ask in [Solana Discord](https://discord.gg/solana) `#faucet`
3. Set `SOLANA_PRIVATE_KEY` in `.env` (never commit the real key)

---

## Why it wins

Every serious DeFi agent needs this. The blocker to agentic DeFi isn't capability — it's **trust**. Sentinel inserts a **policy gate between intent and execution**:

- Structured action plans (not free-form tool calls)
- Pre-execution risk decisions **with reasons**
- Human confirmation for high-impact actions; hard blocks for violations
- **Real on-chain execution** (Jupiter v2 order + execute), not a simulation
- Verifiable: every completed action has a tx signature and explorer link

This is the **missing trust primitive** for agentic DeFi.

---

## What it does

- **Natural language → plan**: LLM (OpenAI-compatible) with a deterministic rule-based fallback.
- **Policy engine before execution**: every action scored low/medium/high/blocked against limits, allowlists, balance exposure, and address validation.
- **Real Solana execution**: SOL transfers, Jupiter v2 swaps on devnet, balance/portfolio reads with parsed token accounts.
- **Human-in-the-loop for risk**: high/medium-impact actions require explicit confirmation before signing.
- **Auditable report**: plan + policy decision + tx signature + explorer URL for every action.

## Tracks (submission positioning)

- **Main Track (Best Overall, $60k):** category-defining "safe agent execution" layer for DeFi.
- **DeFi Agents:** manages DeFi actions (swaps, transfers) with deterministic guardrails + real on-chain proof.
- **Trading Agents:** swap/trade intent → Jupiter v2 order/execute → policy-gated confirmation → verified tx.

## Architecture

```
  Natural-language goal
       │
       ▼
  ┌────────────┐
  │  Planner   │  LLM (OpenAI-compatible) or rule-based fallback
  └─────┬──────┘
        │  Structured Action Plan (typed JSON)
        ▼
  ┌────────────────────────┐
  │    Policy Engine       │  limits • allowlist • balance • address • network
  └────────────┬───────────┘
               │
               ▼
  ┌────────────────────────┐     ┌──────────────┐
  │   Confirmation Gate    │────▶│  User / UI   │  (auto-yes in demo; human in prod)
  └────────────┬───────────┘     └──────────────┘
               │ approved
               ▼
  ┌────────────────────────────────────────────────────────┐
  │                   Solana Tools                         │
  │  @solana/web3.js (RPC, balances, token accounts)       │
  │  Jupiter v2 /order + /execute  (real swap, devnet)     │
  │  SystemProgram.transfer (devnet SOL transfers)         │
  └─────────────────────────┬──────────────────────────────┘
                            │
                            ▼
  ┌────────────────────────────────────────────────────────┐
  │              Auditable Report                          │
  │  plan • policy decision • tx signature • explorer URL  │
  └────────────────────────────────────────────────────────┘
```

## Sponsor / ecosystem integrations

- **Solana**: `@solana/web3.js` for RPC, balances, token accounts, system transfers.
- **Jupiter (Meta-Aggregator)**: live `api.jup.ag/swap/v2/order` (quote + signed tx) and `/execute` (managed landing). Real swap, real signature, real explorer link.
- **SendAI / Solana Agent Kit**: typed tool pattern maps directly to Agent Kit actions; plugin architecture ready.
- **Circle**: devnet USDC via Circle's free developer faucet for live swap demos.
- **Open-source**: MIT.

## Quick start

```bash
cd sendai-hackathon-submission
npm install
cp .env.example .env
```

**Dry-run (no setup needed):**
```bash
npm run demo
```

**Live devnet execution (1-time wallet setup):**
```bash
# 1. Fund your devnet wallet (see above)
# 2. Set in .env:
#    SOLANA_PRIVATE_KEY=<base58 devnet key>
#    SENTINEL_LIVE=true
SENTINEL_LIVE=true npm run demo -- --live
```

**One-shot CLI (interactive or scripted):**
```bash
npm run dev -- --dry-run "Show my portfolio"
npm run dev -- "Swap 0.01 SOL to USDC"   # live if SENTINEL_LIVE=true, else dry-run
```

## Safety model (the differentiator)

| Control | Default |
|---|---|
| Network | **devnet only** (mainnet hard-blocked by default) |
| Max per-tx | 0.25 SOL (configurable) |
| Confirmation | required for medium/high risk **or** any value transfer |
| Program allowlist | system, token, jupiter |
| Address validation | base58 pubkey check (transfers require a valid dest) |
| Blocked cases | over-limit transfer • unknown program • invalid address • non-devnet execution • wallet not funded |

The demo shows a **100 SOL transfer blocked by policy before any code runs** — that's the product.

## Project structure

```
src/
  index.ts         # CLI entry point
  agent.ts         # plan → policy → confirm → execute → report orchestrator
  planner.ts       # LLM / rule-based planner
  policy.ts        # risk & guardrail engine
  tools/solana.ts  # Solana RPC + Jupiter v2 (order/execute) + transfers
  wallet.ts        # wallet/RPC context loader
  config.ts        # env config + safe-mode assertion
  types.ts         # shared type definitions
  demo.ts          # 5-scenario demo (dry-run and live modes)
docs/
  PITCH.md         # 3-min pitch/demo script with voice-over
  VIDEO_SCRIPT.md  # 3-min shot-by-shot demo video recording guide
  DECK.md          # 10-slide deck (prose narrative)
  DECK_SLIDES.md   # 10-slide deck (slide-by-slide, exportable)
  SUBMISSION.md    # form field checklist (matches SendAI Typeform)
  DEPLOY.md        # Docker / Render / Fly.io deploy guide
Dockerfile / docker-compose.yml / render.yaml / fly.toml  # deploy configs
```

## Deploy (one-command)

Dry-run demo is a safe, secret-free terminal program — deployable anywhere Node 20+ runs:

- **Docker:** `docker build -t sentinel-demo . && docker run --rm sentinel-demo`
- **Render:** `render.yaml` declared (web service, read stdout)
- **Fly.io:** `fly launch --no-deploy && fly deploy`

## Judging criteria mapping

| Criterion | How Sentinel scores |
|---|---|
| **Product demo & pitch** | Live on-chain devnet swap with verifiable tx signature + 3-min video + clear pitch |
| **Business viability** | "Safe agent execution" = the enterprise/retail **trust** layer for DeFi agents |
| **AI models used** | LLM planner (OpenAI-compatible) + deterministic rule-based fallback |
| **Solana integrations** | `@solana/web3.js` RPC + token accounts + **Jupiter v2 order/execute** (real swap, confirmed tx) |
| **Potential impact** | Prevents catastrophic agent mistakes; makes autonomous DeFi adoption-safe |
| **Traction/marketing** | Open-source MIT, Agent Kit compatible, run-able in 60 seconds from a fresh clone |
| **Innovation** | **Policy-gated on-chain autonomy** — agent proposes, policy disposes, chain verifies |

## Roadmap

- [x] **Live Jupiter v2 swap execution** (devnet) — signed, confirmed, blockchain-verified
- [x] **Policy-gated confirmation** (high-impact requires human yes)
- [x] **Editable policy config** (`.env` — no code changes to tighten limits)
- [ ] Solana Agent Kit plugin adapter
- [ ] Portfolio/position risk scoring (concentration, slippage, rug signals)
- [ ] On-chain decision audit log (memo program)
- [ ] Multi-agent mode: researcher + executor + risk reviewer
- [ ] Web UI with real-time policy dashboard

## License

[MIT](LICENSE)