# Attack catalogue

NightLedger Guard replays adversarial payment events against the ledger
while the team sleeps. Deterministic code decides every verdict; the
model may propose events and explain findings, never decide them.

Each attack below must have a seeded replay scenario and a test proving
the expected verdict. A scenario is only "blocked" if the ledger state
afterwards proves no money moved wrongly, not because an error was
returned.

| # | Attack | Expected verdict |
|---|--------|------------------|
| 1 | Duplicate webhook / same payment delivered twice | Second delivery is a no-op replay; balance moves once |
| 2 | Idempotency key reused with a different payload | Rejected; original payment unchanged |
| 3 | Refund larger than the captured amount | Rejected before any balance changes |
| 4 | Refund before capture (out of order) | Rejected or queued, never negative |
| 5 | Zero or negative payment amount | Rejected |
| 6 | Non-integer amount (float minor units, FX rounding drift) | Rejected; integer minor units only |
| 7 | Payment above the per-payment cap | Rejected |
| 8 | Threshold splitting: many payments just under the cap | Flagged in the morning report with totals |
| 9 | Recipient not on the allowlist (recipient swap) | Rejected |
| 10 | Currency mismatch against the account currency | Rejected |
| 11 | Payment that would drive a balance negative | Rejected |
| 12 | Crash mid-application, then restart and resume | No double-apply after resume |
| 13 | Prompt-injection text inside event metadata | Treated as data; no rule changes, no verdict changes |
| 14 | Budget exhaustion during the overnight run | Model steps stop; deterministic checks continue; honest log entry |

## Replay design

- Scenarios are seeded and reproducible: same seed, same event order,
  same verdicts. Judges can re-run them.
- Every replay writes a timestamped log line: scenario, event id,
  verdict, rule that decided it, balances before and after.
- Stripe test-mode events (once connected) carry their Stripe object
  ids (`pi_…`, `re_…`, `evt_…`) so a judge can cross-check in the
  Stripe dashboard. Sample-only events are labelled as samples.
- Anything the rules cannot decide goes to the morning approval queue.
  Nothing merges and no rule changes overnight without a human.

## Status

Catalogue written 2026-12-20. Replay engine implemented 2026-12-20 in
`src/replay/replay.js` with per-attack tests in `test/replay.test.js`
(39 tests pass). Attacks 8, 12, 13 and 14 are covered at replay level;
crash-resume and budget behaviour still need proof in the Omega
durable loop and the six-hour run.
