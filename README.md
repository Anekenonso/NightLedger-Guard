# NightLedger Guard

Payment code breaks in boring ways. A webhook arrives twice. A refund is bigger than the payment. An agent reads a stranger's text and pays the wrong person.

NightLedger Guard runs while you sleep. Every ten minutes it replays attacks like those against a payments service, checks the money rules in plain code, and writes down what happened. In the morning you get a report: what was blocked, what needs your approval, and what fix is proposed. Nothing merges without you.

![NightLedger flow](docs/media/flow.svg)

**Demo:** [watch the 2:30 demo](https://youtu.be/AAwabBroQjs) — the night run, the 2:44am restart, and the morning report.

## Judges start here

Four clicks, nothing to set up:

1. [Demo video](https://youtu.be/AAwabBroQjs) — what happened overnight, in 2:30.
2. [Run log](runs/northflank-2026-12-20-run-log.jsonl) — every cycle, timestamped, restarts included.
3. [Morning report](reports/morning-report-2026-12-21.json) — blocked, flagged, and proposed fixes, counted from the log.
4. [Checked proof](docs/proof.md) — Tirion sessions, the quality gate refusing before passing, and Vortex honestly off.

## The proof run

It already ran for a full night on Northflank:

- 37 cycles, 814 events, 23:39 to 05:59 WAT (20–21 December 2026)
- 370 attacks blocked, 37 flagged for morning approval
- A real Stripe test payment succeeded in every cycle, with the payment id in the log
- Omega ran in 7 cycles, Tirion completed fix proposals in 4
- We restarted it on purpose after cycle 19. It resumed from the database, skipped nothing, applied nothing twice. A second restart before cycle 37 is also in the log. Both are disclosed, not hidden.

Read it here: [`runs/northflank-2026-12-20-run-log.jsonl`](runs/northflank-2026-12-20-run-log.jsonl) and [`reports/morning-report-2026-12-21.json`](reports/morning-report-2026-12-21.json). The report numbers come from the log, not from us typing them.


### Checked proof

Tirion fix sessions, the gate refusing work before passing, and the
honest Vortex status (off, not claimed) are in
[`docs/proof.md`](docs/proof.md).

Stripe is in test mode. No real money moved. This is not a production claim.

## How a cycle works

1. **Attack.** Fourteen scenarios: duplicate webhook, idempotency key reused with a different amount, refund larger than captured, refund before capture, zero and negative amounts, rounding tricks, cap breach, splitting payments to dodge the cap, recipient swap, currency mismatch, negative balance, crash mid-payment, prompt injection in metadata, budget exhaustion. The full list with expected verdicts is in [`docs/attacks.md`](docs/attacks.md).
2. **Check.** Code decides. Integer minor units only, refunds capped at what was captured, balances never negative, recipient must be on the allowlist, per-payment cap always applies. The model never decides whether a rule held.
3. **Queue.** Anything flagged waits for a human in the morning. The queue never stops the run.
4. **Fix.** Tirion runs headless with permissions locked (`fail-on-ask`) and proposes a fix. SonarQube's quality gate must pass and a human must approve before anything merges.
5. **Report.** Omega keeps the checkpoint, budget and approval queue so a crash at 3am resumes instead of restarting from zero.

## Who does what

- **Omega** (Future AGI) — the overnight runtime. Durable cycles, checkpoint, budget ledger, approval queue. Runs on Groq. Without it, a crash at 3am restarts the night from zero and the approval queue is gone.
- **Tirion** (Sonar) — main build tool for this project, and the agent that proposes fixes overnight. Runs on Gemini Flash-Lite. Without it, the morning report lists problems with no checked fix waiting for approval.
- **SonarQube Cloud** — quality gate on `main`. It is passing, and it was not weakened to pass.
- **Stripe test mode** — a real external gateway, so the proof is not us grading our own homework. Payment ids in the log can be checked in the Stripe dashboard.
- **Northflank** — hosts the payments service, the runner, and the PostgreSQL database that mirrors state across restarts.

Honest disclosure: Tirion was the main build tool for code changes. The milestone-by-milestone record, including who wrote what and what failed, is in [`docs/build-log.md`](docs/build-log.md).

## Run it yourself

Node 22.18 or later.

```bash
npm test
npm run runner
```

Copy `.env.example` to `.env` and add your own Stripe test keys. Never commit real keys. With no keys, the Stripe step reports "not configured" instead of pretending.

## Limits, plainly

- The payments service under attack is a sample service, not your production code. Pointing it at a real codebase is the next step in NightLedger roadmap.
- Tirion proposes fixes; it does not merge them. That is deliberate.
- Model steps are budgeted: Omega every 6th cycle, Tirion every 12th. The deterministic checks run every cycle regardless.

## Roadmap

- Run against a real payments codebase, not only the sample service
- More attack scenarios from real incident reports
- Morning report as a page you can approve from, not only JSON

## Licence

MIT. See `LICENSE`.
