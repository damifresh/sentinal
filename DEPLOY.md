# Sentinel — Terminal Demo Deployment

Three one-command ways to run the **Sentinel terminal demo** (`npm run demo`). The demo is a
**dry-run** (no wallet, no LLM key, no execution) — it runs anywhere Node 20+ is available and
requires no secrets.

> Safety: the demo never sends a transaction. Deploying it is safe on any host.

## 1) Docker (recommended)

```bash
# from the repo root
docker build -t sentinel-demo .
docker run --rm sentinel-demo
```

Or with Compose:

```bash
docker compose up --build
```

- `Dockerfile` → `node:20-alpine`, `npm ci`, `CMD ["npm","run","demo"]`.
- No ports are exposed (terminal demo). No secrets are baked in.

## 2) Render

Deploy as a **Web Service** using the provided `render.yaml`:

- Repo: point Render at your GitHub repo.
- `render.yaml` declares a single service with start command `npm run demo` and a
  healthcheck. Because the demo is a terminal program (it prints and exits), you should:
  - set the healthcheck path to a trivial route, **or**
  - treat Render as a on-demand job and read the demo output from the console/logs.

> Honest note: a pure terminal demo has no persistent HTTP UI. If you want a live web
> console, wrap it in a small Express server (out of scope for this hackathon build) and
> Render will serve it normally.

## 3) Fly.io

```bash
fly launch --no-deploy   # generates/uses fly.toml
fly deploy
```

- `fly.toml` runs `npm run demo` as the app command.
- Fly will keep the app "alive" printing the demo; tail output with `fly logs`.
- No public port is required for a terminal demo.

## Live swap path (optional, off by default)

Set `SENTINEL_LIVE=true` in `.env` **on devnet with a funded devnet key** to have swap
actions fetch a **real Jupiter quote** instead of a simulation. This code path is
**quote-only** — it never signs or sends a transaction in this demo build. See
`docs/PITCH.md` → "Live execution (optional)".

What you must provide: `SENTINEL_LIVE=true`, a devnet `SOLANA_PRIVATE_KEY`, devnet `SENTINEL_MODE`.