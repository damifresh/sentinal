# Submission Checklist (SendAI Solana AI Hackathon)

> Note: The hackathon.sendai.fun page lists the 2024 edition (Dec 10-23, 2024). This package is prepared to match its published requirements/format. Verify the active submission form before submitting.

## Form fields / materials (per FAQ)

- **GitHub repository:** publish this folder as a public repo (MIT). Include README, code, demo.
- **2-minute demo/pitch:** see `docs/PITCH.md` (script) + run `npm run demo` for live terminal demo.
- **10-slide pitch deck:** see `docs/DECK.md` (can be exported to slides).
- **Tracks:** Main Track + DeFi Agents + Trading Agents.
- **Team size:** 1 (solo) — allowed per FAQ.
- **Sponsor integrations:** Solana web3.js, Jupiter price/quote path, Solana Agent Kit-compatible tool pattern.

## How to demo (2 min)

1. Show problem: agents can act, but unsafe actions are catastrophic.
2. Run `npm run demo`.
3. Point out: portfolio/price actions allowed (low risk).
4. Point out: swap is simulated/gated; transfer requires confirmation.
5. Point out: 100 SOL transfer is **blocked by policy**.
6. Show code: `policy.ts` + `planner.ts` + `agent.ts`.
7. Close with roadmap: Jupiter execution, Agent Kit plugin, on-chain audit log.

## Compliance notes

- Devnet default. No mainnet execution by default.
- No secrets committed (`.env.example` only).
- Open-source (MIT).
- Existing-project rule (2024 FAQ): "not older than 2 months" — confirm against the active hackathon's rules.
