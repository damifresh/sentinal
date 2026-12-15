# Sentinel — 3-Minute Demo Video Script

> **How to record**: Open a terminal, cd into the repo, and run the commands below in order.
> Screen-record the terminal + this script side-by-side, or use a simple screen-recorder (OBS, macOS built-in, etc.).
> Voice-over recommended. Total: **3:00**
> **Publish to YouTube (unlisted) and paste the link in the Typeform's "3-Min Demo" field.**

---

## 0:00 – 0:20 — HOOK (talking head or text on screen)

**Say:**
> "AI agents can already trade on Solana. The problem is trust. One bad prompt, one hallucinated address, and real funds are gone. Sentinel is the safety layer that makes autonomous DeFi agents actually usable — and today I'll show you it executing a real on-chain swap on devnet, with a policy engine deciding what's allowed before anything runs."

**On screen:** Title card "Sentinel — The Safe Execution Layer for Solana AI Agents"

---

## 0:20 – 0:45 — WHAT IT IS (talking head or slides)

**Say:**
> "Sentinel takes a natural language goal — 'swap 0.1 SOL to USDC' — and does two things before executing: first, a **planner** breaks it into actions; second, a **deterministic policy engine** scores each action for risk, checks it against limits (max SOL per tx, program allowlist, devnet-only), and requires confirmation for anything risky. Only then does it sign and send. Every run produces an **auditable report** you can keep."

**On screen:** Show the architecture diagram from README (or a simple 3-box diagram: User → Planner → Policy Engine → Execution)

---

## 0:45 – 2:00 — LIVE DEMO (terminal screen capture)

### Setup (0:45 – 1:00)
**Say:** "Funded the wallet with the Solana devnet faucet, set the key in .env, and running the demo in live mode."

```bash
# Show the .env (redact the actual key on camera if you want, or just show the structure)
cat .env | grep -E "SENTINEL|SOLANA"
```

### Run the full demo live (1:00 – 1:50)
```bash
# This is the exact command to run on camera:
SENTINEL_LIVE=true npm run demo -- --live
```

**Narrate each scenario as it appears:**

1. **"Show my portfolio"** → Read-only, no confirmation needed. "Note: low-risk read operations pass straight through."

2. **"Price of SOL"** → "This hits Jupiter's v2 order API live. Quote only, no wallet involved, no execution. This is the same price layer a real DeFi agent uses."

3. **"Swap 0.01 SOL to USDC"** → "Here's the real exchange. The planner sees a swap intent. The policy engine scores it high-impact, so it asks for confirmation — in production, that's a human approving in the UI. In the demo, I auto-confirm. Watch the transaction go out and land on devnet." *(Wait for the tx signature to print.)* "There's the signature. You can verify it right here on Solana Explorer."

4. **"Send 0.01 SOL"** → "Transfer of 0.01 SOL — also high-impact, also confirmed, also real on-chain."

5. **"Send 100 SOL"** → "Now the guardrail. The policy engine sees 100 SOL exceeds the 0.25 SOL per-transaction limit I set. It's **blocked** before any code runs. No prompt can override that. No LLM hallucination can override that. The policy engine is deterministic and human-configurable."

### Show the explorer (1:50 – 2:00)
Open the explorer URL printed in the terminal:
`https://explorer.solana.com/tx/<signature>?cluster=devnet`

**Say:** "The transaction is confirmed. Anyone can verify it was signed by our key, went through Jupiter's router, and settled. That's the proof."

---

## 2:00 – 2:30 — WHY THIS WINS (talking head / slides)

**Say:**
> "Every AI agent project on Solana solves the 'can it trade' problem. Nobody solves 'can we trust it' at the protocol level. Sentinel is that missing layer. Sell it to DeFi protocols as an off-chain enforcement engine. Sell it to wallets as a risk layer. Sell it to compliance teams as an audit trail. The code is open source, the policy is configurable, and the execution path is real — not simulated."

**On screen:** Show the policy config (3-4 lines from `.env`): `SENTINEL_MAX_SOL_PER_TX`, `SENTINEL_REQUIRE_CONFIRMATION`, `SENTINEL_ALLOWED_PROGRAMS`, `SENTINEL_MODE`

---

## 2:30 – 3:00 — ROADMAP + ASK (talking head)

**Say:**
> "Roadmap: v1 ships the policy engine + Jupiter execution path (what you just saw). v2 adds a self-hosted policy service with per-user ACLs and a web UI for treasury teams. v3 is a Solana program that enforces limits on-chain for any wallet.
>
> What I need from this hackathon: feedback from the Solana team on policy semantics, and a path to get a Jupiter referral code. The code is public — go clone it, run `npm run demo`, and see the guardrails work. Thanks."

**On screen:** GitHub repo URL + "MIT License — go build on this"

---

## Recording Checklist

- [ ] Terminal window is large enough to read
- [ ] Font size is readable (terminal font ≥ 14pt)
- [ ] Devnet wallet is funded with ≥ 0.3 SOL before recording
- [ ] `.env` has `SOLANA_PRIVATE_KEY` set (devnet key, never mainnet)
- [ ] Your browser/terminal shows the devnet RPC, not mainnet
- [ ] Run the demo once before recording to confirm it works
- [ ] After recording: upload to YouTube → set to **Unlisted** → copy link
- [ ] Paste the unlisted YouTube link in the Typeform "3-Min Demo" field