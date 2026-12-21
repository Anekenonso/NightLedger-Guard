# Proof, checked

Everything below can be checked without trusting us. Numbers come from
`runs/northflank-2026-12-20-run-log.jsonl` (814 lines) and
`reports/morning-report-2026-12-21.json`, which reconciles with the log.

## The night run

- 37 cycles, 814 events, 23:39–05:59 WAT, 20–21 December 2026
- Verdicts: 370 blocked, 37 flagged, 333 applied, 74 replay_noop
- Stripe test payment succeeded in all 37 cycles; payment ids are in the log
- Omega ran cycles 1, 7, 13, 19, 25, 31, 37
- Two restarts, both disclosed: planned pull-the-plug after cycle 19
  (resumed cycle 20, nothing skipped, nothing applied twice) and a second
  restart before cycle 37

## Tirion fix proposals (headless, fail-on-ask)

| Cycle | Session | Proposal (first line, full text in log) |
|---|---|---|
| 1 | `sess_95b2077bec6819e1` | Automated review service to pre-classify flagged events |
| 13 | `sess_4edff3ce5bce284a` | Tighten threshold-splitting heuristic in `src/replay/replay.js` |
| 25 | `sess_7b0a08d1dc452968` | Tighten `splitWindowTotal` limit / lower per-payment cap |
| 37 | `sess_7993e251835d4d61` | Tighten `splitWindowTotal` limit in `runScenario` |

Tirion proposes only. Nothing it proposed merged overnight; a human
approves every merge.

## SonarQube gate: refused, then passing

The gate was never weakened. It refused work more than once:

- PR #5 first scan: gate FAILED, new-code coverage 0.0% against the 80%
  threshold. Fix was real coverage from the real test suite, not a
  lowered threshold.
- PR #12: gate failed during development (coverage 31% → 50% → 69.6%)
  and only passed at 92.0% after tests were added.

Passing now: `main` quality gate OK, new-code coverage 90.3%, all
ratings A. Check it live:
https://sonarcloud.io/api/qualitygates/project_status?projectKey=Anekenonso_NightLedger-Guard

## Vortex status, honestly

Checked 21 December 2026 with Tirion 0.5.0.983:

```
$ tirion vortex status --json
{"phase": "disabled", "message": "Vortex is off.", "available_tools": []}
```

Vortex is off for this project. We do not claim it. The checked-fix
story above runs on Tirion headless proposals plus the SonarQube
quality gate in CI, which is what the log and gate history prove.

## Disclosure

Tirion was the main build tool. Other AI assistance is disclosed
milestone by milestone in `docs/build-log.md`, including who wrote
what and what failed. Stripe is test mode; no real money moved. The
payments service under attack is a sample service, not production code.
