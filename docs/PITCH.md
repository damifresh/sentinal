# Sentinel — 3-Minute Pitch / Demo Script

> Use this for the Typeform "3-Min Demo" video AND to prepare your live Q&A answers.
> Follow `docs/VIDEO_SCRIPT.md` for the shot-by-shot recording guide.

## 0:00 – 0:20 — Hook

"AI agents can already trade on Solana. The problem is trust: one bad prompt or one hallucinated address can move real funds. Sentinel is the safety layer that makes autonomous DeFi agents actually usable — and today I'll prove it with a real on-chain swap on devnet."

## 0:20 – 0:45 — What it is

"Sentinel takes a natural language goal and does two things before executing: first, a planner breaks it into typed actions; second, a deterministic policy engine scores each action for risk, checks it against your limits, and requires confirmation for anything high-impact. Only then does it sign, send, and report the transaction signature for you to verify on the block explorer."

## 0:45 – 2:00 — Live demo (terminal)

Run: `SENTINEL_LIVE=true npm run demo -- --live` (wallet pre-funded with devnet SOL)

Narrate as each scenario appears:

- **"Show my portfolio"** → "Read-only. Low risk, no confirmation. Fetches live balance and token accounts from Solana devnet."
- **"What's the SOL price?"** → "Jupiter v2 quote API — same price layer production DeFi apps use. Quote only, no wallet."
- **"Swap 0.01 SOL to USDC"** → "The planner sees swap intent. The policy engine scores it high-impact: confirmation required. I confirm. Watch the tx go out — **signed, confirmed, and verifiable on devnet.**" *(Let the tx signature + explorer URL print.)*
- **"Send 0.01 SOL"** → "Same flow for transfers. Policy-gated, confirmed, real on-chain."
- **"Send 100 SOL"** → "This is the product. 100 SOL exceeds my 0.25 SOL per-tx limit. **The policy engine blocks it before any code runs.** No prompt can override that. No LLM hallucination can override that. The policy is deterministic and I set it."

Open the explorer link for the swap tx. "This is the proof."

## 2:00 – 2:30 — Why it wins

"Every DeFi agent project solves the 'can it trade' problem. Nobody solves 'can we trust it' at the protocol level. Sentinel is that missing layer — sell it to DeFi protocols, to wallets as a risk layer, to compliance teams as an audit trail. MIT-licensed, 60-second setup, Agent Kit compatible."

## 2:30 – 3:00 — Roadmap + ask

"Roadmap: v1 is what you just saw — policy engine + Jupiter v2 execution on devnet. v2: self-hosted policy service with per-user ACLs and a dashboard. v3: a Solana program that enforces limits on-chain for any wallet.

What I need from this hackathon: Solana team feedback on the policy semantics, and a Jupiter referral code path.

Code is public. Clone it, run `npm run demo`, and see the guardrails work. Thanks."

---

## Typeform field answers (drafted for paste-in)

Fill in the Typeform at https://form.typeform.com/to/QPMRcP4l — deadline **Dec 23, 2026, 11:59 PM EST**.

### 1. Project Name
```
Sentinel
```

### 2. Elevator Pitch (<280 chars)
```
Sentinel is the safe execution layer for Solana AI agents. Natural-language goals become policy-checked on-chain actions: every swap, transfer, and stake is risk-scored, limit-checked, and human-confirmed before execution — with a verifiable tx signature. Live devnet demo: swap 0.01 SOL→USDC, verified on Solana Explorer.
```
*(278 chars — verify before paste)*

### 3. Tracks (pick 2)
```
DeFi Agents
Trading Agents
```
*(Main Track is auto-eligible per form terms — you get it by default.)*

### 4. How exactly did you integrate Solana?
```
Three integrations, all live on devnet:
1. @solana/web3.js Connection — balance reads, parsed token accounts, getPortfolio, system-program SOL transfers (Policy-gated, signature verified on explorer).
2. Jupiter Swap API v2 — GET /swap/v2/order returns a routed quote + assembled transaction; local keypair signs it; POST /swap/v2/execute lands it through Jupiter's managed pipeline. Returns the real tx signature.
3. SPL Token — @solana/spl-token for parsing token accounts (getParsedTokenAccountsByOwner) and associated token address management.

All execution is devnet-gated by config; mainnet is hard-blocked by the policy engine.
```

### 5. How exactly did you integrate AI?
```
Two-layer planner (src/planner.ts):
1. LLM path — OpenAI-compatible API (GPT-4o-mini default) receives the user goal + wallet context, returns a structured action plan as JSON: [{tool, reason, params, estimatedRisk}]. Temperature 0.2 for determinism.
2. Rule-based fallback — regex-driven pattern matching for balance/portfolio/price/transfer/swap intents; no API key required; used in the judge demo so it runs with zero configuration.

The LLM never touches execution. It outputs a plan. The policy engine — a deterministic TypeScript module with no AI — scores the plan against limits before any tool is called. The AI proposes; the policy disposes.
```

### 6. GitHub Repository
*(Paste your public repo URL after pushing — e.g. `https://github.com/YOURUSER/sentinel`)*

### 7. Product / Website Link
*(Options — pick one before submitting:)*
- **Best:** a short Render/Fly.io deployed page that runs `npm run demo` and streams output (see DEPLOY.md)
- **Good:** your GitHub repo README (demos are inline)
- **Minimum:** a Loom/OBS screen recording of the dry-run (paste in the Demo field, not here)

### 8. 3-Minute Demo Link
*(Upload the video per docs/VIDEO_SCRIPT.md, set to YouTube Unlisted, paste the link.)*

### 9. Project/Agent Twitter X
*(Your X/Twitter handle for this project or you personally — create one if needed: 2 min.)*

### 10. Twitter/X Post Link
*(Post the launch tweet — use the draft below, paste the tweet URL.)*

**Tweet draft:**
```
Built @sentinel — the safe execution layer for #Solana AI agents.

Natural language → planner → policy engine → real on-chain swap (devnet) → verifiable tx signature.

The AI proposes. The policy disposes. The chain verifies.

Repo: [github link]
Demo: [video link]

#SendAI #SolanaAIHackathon #DeFi #AIagents
```

### 11. Have you launched a token?
```
No
```

### 12. Token Mint Address
```
N/A — no token launched. Sentinel is a safety layer, not a token.
```

### 13. Email
*(Your email — the one you registered the hackathon with.)*

### 14. Telegram
*(Optional — your Telegram handle if you have one; otherwise skip / "N/A".)*

### 15. Country
*(Your country.)*