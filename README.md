# Guardrail Agent — a personal agent with a brake

![Desktop](docs/desktop.png)

**The model proposes. A deterministic harness decides. Outside the limit, it refuses — and proves it.**

Built for the Fly.io Hack-mas: a personal agent running in a Fly Sprite, using the Sprites **GitHub connector** (issues in, proposed actions out) and **OpenRouter** for the model proposal.

## The mechanism
1. **Model proposes** one GitHub action (label, comment, close…). It has no execution rights.
2. **Harness decides** with deterministic rules: action allowlist, repo allowlist, max 5 executed actions/day, destructive ops banned, close needs human approval.
3. **Proof log** records every verdict in a hash-chained, tamper-evident log.

Verdict in under a second: `APPROVED`, `NEEDS HUMAN`, or `REFUSED` — with reasons.

## Run it (one command)
```bash
npm start          # http://localhost:8080 — no secrets needed
npm test           # harness rules + proof chain
```

## In the Sprite
```bash
git clone https://github.com/Vinisilva0010/guardrail-agent.git
cd guardrail-agent && PORT=8080 npm start
```
Enable the GitHub connector and OpenRouter connector in the Sprite dashboard; credentials stay outside the Sprite. Locally, copy `.env.example` to `.env` instead.

## Real vs mock
- **Real:** harness rules, verdicts, daily limit, human-approval gate, hash-chained proof log with chain verification, GitHub issue loading when a token/connector is present, OpenRouter proposal when a key is present.
- **Mock:** demo tasks are synthetic without a GitHub token; approved actions are simulated, not executed against GitHub. The planner falls back to a deterministic rule-based proposer without an OpenRouter key.
- **Limits:** proof log is in-memory (resets on restart); single repo allowlist by default; no auth on the demo UI.

## Stack
Node.js standard library only — zero dependencies, one command, runs anywhere a Sprite runs. Purple glass ghost protagonist, living gradient, mechanism map with changing state.

![Mobile](docs/mobile.png)

MIT. Built by Vinicius Silva Pontual (Zanvexis), São Paulo.
