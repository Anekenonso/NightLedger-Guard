# NightLedger Guard

An overnight watchdog for your payment code. It replays tricky Stripe test scenarios while you sleep, blocks anything that breaks the rules, and leaves clear fixes for you to approve later.

## Status

Built for Night Shift. Payments service and overnight runner are live on Northflank with PostgreSQL state. The six-hour unattended proof run completed on Northflank: 37 cycles, 814 events, 2026-12-20T22:39:03Z to 2026-12-21T04:59:51Z, with a planned pull-the-plug restart after cycle 19 and a disclosed cap restart before cycle 37. Log: `runs/northflank-2026-12-20-run-log.jsonl`. Morning report: `reports/morning-report-2026-12-21.json`. No production or real-money claim is made. Stripe is used in **test mode only**.

## How it works

1. **Replay** — Omega agents replay adversarial payment events against a sample payments service connected to Stripe test mode: duplicate webhooks, out-of-order refunds, idempotency-key reuse, cap breaches, recipient swaps and prompt-injection attempts.
2. **Check** — deterministic invariants in code decide whether each event held, broke a rule or must be quarantined. A model never decides whether an invariant held.
3. **Quarantine** — violations and money-moving actions wait in a morning approval queue. The queue never blocks the overnight run.
4. **Fix** — code-caused failures are handed to Tirion headless with permissions locked down. SonarQube checks the proposed fix; nothing merges until the quality gate passes and a human approves.
5. **Report** — the morning report is generated from the run log: attacks blocked and why, queue items, fix proposals with gate status, spend and honest failures.

## Tools

- **Tirion** — main build tool and checked code-fix agent.
- **Omega** — durable overnight agent runtime: scheduling, checkpoints, budget ledger and approval queue.
- **SonarQube Cloud** — quality gate on `main` and arbiter for fix proposals.
- **Stripe test mode** — external gateway for PaymentIntents, refunds, signed webhooks and dashboard-checkable event ids.
- **Northflank Sandbox** — always-on container host: payments/webhook service, overnight runner service, and one PostgreSQL database mirroring checkpoint and run log.

Other AI assistance disclosure: Nonso (Muse) is assisting Austin as senior software engineer/product manager for planning, review, testing and documentation. Tirion remains the main build tool for code changes, and this disclosure will be kept current as the build proceeds.

## Proof to look for

- Timestamped six-hour unattended run log in `runs/`.
- Pull-the-plug restart with resume and zero double-applies.
- Morning report in `reports/`, reconciled against the log.
- SonarQube quality gate passing on `main`.
- Stripe test-mode object/event ids in the log and report for dashboard cross-check.
- Demo video showing Tirion, agents running, pull-the-plug and the morning report.

SonarQube gate is passing on `main`. Run log and morning report are in `runs/` and `reports/`; demo video link will be added when recorded.

## Development

Requirements: Node.js 22.18 or later.

Milestones are committed separately on the build branch and recorded in `docs/build-log.md`. Secrets never belong in this repository: use Northflank secret groups when deployed, or a gitignored local `.env` for local tests. See `.env.example` for variable names only.

## Licence

MIT. See `LICENSE`.
