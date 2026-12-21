# Build log

Milestones are committed separately so progress can be tracked and rolled back safely. Each entry records what changed, what was actually checked, and what remains unverified.

## Milestone 0 — Repository created

- Austin created the public GitHub repository with MIT licence and Node `.gitignore`.
- Repository description: “An overnight watchdog for your payment code. It replays tricky Stripe test scenarios while you sleep, blocks anything that breaks the rules, and leaves clear fixes for you to approve later.”
- Initial commit on `main`: `662391f02863a63192ee3af7e9cdef8b017a7466687207574ad996e8acca931b`.
- Build branch created from `main`: `build/nightledger-guard`.

## Milestone 1 — Scaffold and configuration contract

- Added README with product story, tool roles, proof targets and AI-assistance disclosure.
- Added `.env.example` with variable names only; Stripe test-mode-only rule stated plainly.
- Tightened `.gitignore` for secrets, dependencies, build output and local tool state.
- Added `package.json` and `tsconfig.json` for Node 22.18+ TypeScript work.
- Checks run before commit: JSON validity for `package.json` and `tsconfig.json`; secret-pattern scan over scaffold files; file list review.
- Unverified: Tirion installation/model connection, Omega installation/resume, Stripe test webhook, SonarQube/Vortex availability, Northflank signup/deployment. No account setup has been done in this milestone.
- Next milestone: install/prove Tirion and Omega once Austin confirms model access, then build the payments ledger in its own commit.

## Milestone 2 — Tirion and Omega installed, keyless proof

- Tirion CLI `0.5.0.983` installed from the official SonarSource release; release signature verified by the installer. `tirion doctor` ran: configuration, Git and sandbox checks pass; provider is not configured yet, which is the next human gate.
- Omega pinned exactly: `@future-agi/omega@1.8.1` and `@future-agi/omega-core@1.8.1`. No mid-run upgrades.
- `omega doctor --json`: ok, 10 checks pass, 2 warnings (no model connected yet; local shell sandbox limitation on this machine).
- Keyless Omega echo turn succeeded offline: input `hello nightledger`, output `Echo: hello nightledger`, with run and trace ids returned.
- Unverified: real-model Tirion headless JSON turn, real-model Omega agent, Vortex/SonarQube, Stripe webhook, Northflank deployment.
- Next human gate: Austin confirms which model provider/subscription to connect, with a hard spend cap. Keys never go in chat or in this repository.

## Milestone 3 — GitHub Copilot connected to Tirion and Omega

- Austin has no Claude or ChatGPT access for this build, so GitHub Copilot is the model route. Copilot Free has limited monthly usage and auto model selection only; allowance burn must be watched.
- Tirion `github-copilot` OAuth profile connected after Austin's device authorisation. Account default model: `gpt-4.1`.
- Tirion headless proof passed with `--prompt-permission-mode fail-on-ask` and JSON result format: reply `NightLedger Tirion ready`, 9,481 input tokens and 6 output tokens. The input-token overhead is recorded because it affects Copilot allowance planning.
- Omega `github-copilot` OAuth connected after Austin's device authorisation. `omega doctor --json`: ok, 11 checks pass, 1 warning (local shell sandbox limitation).
- Omega real-model chat proof passed in lean, preaction-deny mode: reply `NightLedger Omega ready.`, 2,363 prompt tokens and 6 completion tokens, no tool calls.
- Important route limit found: `omega agents run --model github-copilot:...` has no Copilot route in Omega 1.8.1. The working Omega Copilot path is `omega chat --backend github-copilot`; the overnight design must use a supported Omega workflow/chat path or a fallback provider for agent-spec runs.
- Unverified: Copilot allowance sufficiency for the full build plus six-hour run, Northflank unattended OAuth portability, Stripe webhook, SonarQube/Vortex, Northflank deployment.
- Next milestone: payments ledger and deterministic invariant engine, built through Tirion in small commits.

## Milestone 4 — Deterministic ledger and invariant engine

- Tirion (GitHub Copilot, `gpt-4.1`) built the first pass: `src/money/ledger/ledger.js`, `invariants.js`, `allowlist.js`, `test/ledger.test.js`, and `package.json` test/check scripts. Plain ESM, no new dependencies.
- Rules enforced in deterministic code: integer minor units only; zero/negative payments rejected; balanced double-entry journal postings; idempotency replay and same-key/different-payload rejection; refunds capped at captured amount; balances cannot go negative; recipient allowlist; per-payment cap; currency match.
- Copilot rate limit hit during this milestone: Tirion stopped with HTTP 429 after 27 model steps (759,992 input tokens reported). Retry was quoted at about 4h 54m. This is a real constraint on Copilot Free as the build/overnight model route and must shape prompt size and call frequency.
- Nonso review fixes after the rate limit, disclosed here: deep-copy account state so tests cannot leak balances; check refund limit before moving money so a rejected refund cannot mutate balances; apply the per-payment cap to refund magnitude; record balanced journal entries.
- Checks: `npm test` — 11 tests pass, 0 fail.
- Unverified: Stripe test-mode integration, Omega durable loop, Northflank deployment, SonarQube gate.

## Milestone 5 — Payments HTTP server (Northflank unblock)

- Northflank verified live on 2026-12-20: project `default`, service `nightledger-payment`, public HTTP port `payment` on internal port 8080, build status SUCCESS, deployment stuck IN_PROGRESS/DEPLOYING because the repository had no HTTP server or start script.
- Added `src/payments/server.js`: plain Node ESM, no new dependencies, does not load Omega, listens on `process.env.PORT || 8080` on `0.0.0.0`. `GET /health` returns JSON ok/service/timestamp. `GET /` returns honest status naming the NightLedger Guard payments service and stating Stripe test mode is not yet connected. `POST /webhooks/stripe` reads the raw body with a 256 KB cap and returns 501 not configured yet; no signature verification is claimed and no body is logged. JSON 404/405 handling, no stack traces.
- Added `start` script (`node src/payments/server.js`) so the Heroku buildpack on Northflank can run the service. Test and check scripts unchanged.
- Authorship disclosure: Tirion hit the Copilot HTTP 429 rate limit during Milestone 4 with retry quoted at about 4h 54m from around 10:06 WAT on 2026-12-20, so this small unblock milestone was written by Nonso (Muse) and is disclosed as such. Tirion remains the main build tool for subsequent code changes and fix dispatch when quota returns.
- Checks: `npm test` — 16 tests pass, 0 fail (11 ledger, 5 server). Local start smoke on a test port with `/health` verified. Secret-pattern scan over changed files clean.
- Unverified: Northflank deployment health after merge (CI redeploy), Stripe test-mode webhook signature verification, Omega durable loop, SonarQube gate.

## Milestone 6 — SonarQube project created, analysis retrigger

- Northflank deployment verified after Austin merged PR #3 on 2026-12-20: build SUCCESS, deployment COMPLETED, deployed SHA `69e31ce1e1bd149c515a97f47e7d217e2de3c2a252d7b627438b1f2540eb37f3`, and the public `/health` endpoint returned `ok: true`.
- Austin created the SonarQube Cloud organisation on the free plan during the hackathon (2026-12-20), installed the GitHub app only on `Anekenonso/NightLedger-Guard`, imported only this repository, left automatic import of new repositories off, and started analysis of the one project.
- First analysis failed: SonarQube reported a communication error with the code repository, described it as often temporary, and asked for a committed code change to trigger a new analysis.
- Added `docs/sonarqube.md` recording the setup: free plan, public repository, `main` must pass the event quality gate and the gate must not be weakened. Organisation key, project key and public project URL are still to be recorded once supplied from the dashboard; nothing is guessed and no badge is shown yet.
- This docs-only commit is the change that retriggers analysis. No code changes, no secrets.
- Unverified: retriggered analysis result and quality-gate status, organisation/project keys and public URL, Vortex availability, Stripe test-mode webhook, Omega durable loop.

## Milestone 7 — CI-based SonarQube scan

- Automatic Analysis failed a second time on 2026-12-20, after PR #4 merged to `main` (head `672663b8055a86f9e7a15919187400cacaddf0bee3d4e729002cc2eff6fa7c61`), with the same repository communication error. Public API at that point: quality gate status `NONE`, zero completed analyses. Organisation key `anekenonso`, project key `Anekenonso_NightLedger-Guard`, project page https://sonarcloud.io/project/configuration?id=Anekenonso_NightLedger-Guard
- Cause unconfirmed. The repository's SHA-256 object format is a hypothesis only, not a proven cause.
- Added `sonar-project.properties` (project key, organisation, `src` sources, `test` tests, node_modules/.omega/docs excluded; no coverage configured or faked) and `.github/workflows/sonar.yml` (push to `main` + pull requests, checkout `fetch-depth: 0`, official `SonarSource/sonarqube-scan-action` pinned at v8.5.1, `SONAR_TOKEN` from Actions secrets, host `https://sonarcloud.io`). The quality gate is not changed or weakened.
- Manual steps still required from Austin before this can run: disable Automatic Analysis in SonarQube Cloud project settings, generate a SonarQube token, and add it as the GitHub Actions secret `SONAR_TOKEN`. Token never goes in chat or in this repository.
- Checks: `npm test` and YAML sanity and secret-pattern scan recorded in the pull request.
- Austin completed the manual steps on 2026-12-20: Automatic Analysis off, token generated via the access-tokens page (current UI has no Security tab), saved as GitHub Actions secret `SONAR_TOKEN`, never in chat. The first PR check failed because it ran before the secret existed; re-running failed jobs after saving the secret made the scan succeed.
- First CI scan result (PR #5, 2026-12-20): zero bugs, zero vulnerabilities, zero code smells, ratings all A, duplication 0.0%, hotspots reviewed 100%. Quality gate FAILED on one condition only: new-code coverage 0.0% vs 80% threshold, because no coverage report was configured.
- Fix, gate unchanged: `npm run coverage` runs the 16 real tests with Node built-in coverage to `coverage/lcov.info` (gitignored), `sonar.javascript.lcov.reportPaths` points SonarQube at it, and the workflow runs coverage before scanning. Local measurement 2026-12-20: 203/233 lines, 54/71 branches, 84.5% combined.
- Austin merged PR #5 on 2026-12-20 (main `1a939585ea971e178f2c3828eda7f46830ec73f60aeac0866a13434ae2c1e2e0`). The main-branch scan then failed in the scanner Git step: JGit DirCache `CorruptObjectException: name contains byte 0x00`, exit code 3, no main analysis landed. Cause confirmed: SHA-256 repository vs JGit SHA-1 assumption, matching a SonarSource community report dated 2026-12-15; documented workaround is disabling SCM collection.
- Fix: `sonar.scm.disabled=true` and `sonar.scm.exclusions.disabled=true` in `sonar-project.properties`, documented in `docs/sonarqube.md`. Gate unchanged.
- Unverified: main-branch gate result after this fix, Vortex availability, Stripe test-mode webhook, Omega durable loop.

## Milestone 8 — Attack catalogue specification

- Added `docs/attacks.md`: 14 named attacks with expected verdicts, seeded replay design, log format, and honest status (attacks 8, 12, 13, 14 need new code).
- SonarQube main-branch quality gate verified OK on 2026-12-20 after Austin's workflow-args fix; coverage 84.5%, all ratings A.
- Next: Tirion implements the seeded replay engine and per-attack tests in a small bounded task after Copilot quota recovery (~15:00 WAT 2026-12-20). Coverage must stay at or above the gate threshold.
- Unverified: replay engine, Stripe test-mode integration, Omega durable loop, Northflank Service 2 and database.

## Milestone 9 — Stripe sandbox and webhook verification

- Nigeria cannot open a standard Stripe account (Stripe routes Nigeria to Paystack), so the external test-mode proof uses a Stripe claimable sandbox created via the Stripe CLI with Austin's approval on 2026-12-20. Sandbox expires 2026-12-27. Test keys live only in a gitignored local `.env` and, next, Northflank secrets. No live keys anywhere.
- Added `src/payments/stripe-webhook.js`: Stripe-Signature verification (HMAC-SHA256 over `t.rawBody`, 300s tolerance, constant-time compare). Server verifies when `STRIPE_WEBHOOK_SECRET` is set, returns 501 honestly when not configured, 400 on bad signature, 200 with event id/type on success. No body or secret logging.
- Authorship disclosed: Nonso-authored while Tirion Copilot quota recovers; Tirion remains main build tool for the replay engine next.
- Checks: `npm test` 22 pass, 0 fail (6 new webhook tests). Coverage script runs clean.
- Unverified: signed webhook from real Stripe sandbox reaching the Northflank service (needs webhook endpoint + secret in Northflank), Omega durable loop, Northflank Service 2 and database.

## Milestone 10 — Attack replay engine (2026-12-20)
- Stripe proof completed: webhook endpoint enabled to the Northflank service, keys placed in Northflank secret group + runtime environment (Owner token required; Project Automation write returned 401), live service reports "test mode webhook configured". Real sandbox payment pi_3UojDw5tQMxkS96d03tJg3xc succeeded; payment_intent.succeeded evt_3UojDw5tQMxkS96d0fxgX5SL delivered with 0 pending webhooks.
- Added `src/replay/replay.js`: all 14 catalogue attacks as seeded scenarios with expected verdicts (applied / replay_noop / blocked / flagged), timestamped log lines with deciding rule and balances before/after. Blocked and replay verdicts must prove no balance moved. Threshold splitting flagged on window total; prompt-injection metadata treated as data; budget exhaustion keeps deterministic checks running.
- Authorship disclosed: Nonso-authored while Tirion Copilot quota recovers (retry ~15:00 WAT); Tirion dispatched next for review/fix work and remains main build tool.
- Checks: `npm test` 39 pass, 0 fail (17 new replay tests). Coverage script runs clean.
- Unverified: Omega durable loop, Northflank Service 2 and database, six-hour run.

## Milestone 11 — Overnight runner core (2026-12-20)
- Added `src/runner/runner.js`: durable checkpoint (processed cycle ids, budget ledger, approval queue), JSONL run log, morning report that reconciles with the log. Crash + resume replays a processed cycle as a no-op, never double-applies. Flagged items queue for morning approval; nothing merges overnight.
- Added `src/runner/main.js` entrypoint for Northflank Service 2 (`npm run runner`), cycle interval/cap via env, state under `/data` (persistent volume/database next).
- Model steps are sparse and budgeted: budget exhaustion stops model steps while deterministic replay continues, logged honestly. Omega chat is the supported Copilot path (agents run has no Copilot route in 1.8.1); wiring the live Omega step into Service 2 is next, with Tirion fix dispatch fail-on-ask.
- Authorship disclosed: Nonso-authored while Tirion Copilot quota recovers.
- Checks: `npm test` 43 pass, 0 fail (4 new runner tests).
- Unverified: Service 2 deployment, persistent state across Northflank restart, live Omega/Tirion steps in the loop, six-hour run.

## Milestone 12 — Runner process fix (2026-12-20)
- Audit found runner deployment stuck IN_PROGRESS: container logs showed `Attempt to start command failed: No such file or directory` for custom process `npm run runner` (npm not on the buildpack runtime path).
- Added `Procfile` with `web` and `runner` process types; runner service custom process set to the `runner` process type.

## Milestone 13 — Database persistence (2026-12-20)
- Step 1 crossed out: runner deployment COMPLETED after custom process set to `worker` (Procfile) via the deployment endpoint with a bare `buildpack` body.
- Runner state mirrored to PostgreSQL `nightledger-db` after every cycle and restored on boot when local files are absent, so a container restart resumes instead of resetting. `pg` pinned exact. 44 tests pass.

## Milestone 14 — Stripe proof per cycle (2026-12-20)
- Step 2 crossed out: PR #12 merged, DATABASE_URL wired into runner runtime environment.
- Each cycle creates one Stripe test-mode PaymentIntent (idempotency key per cycle) and stamps its id/status into every log line for dashboard cross-check.

## Milestone 15 — Live Omega step (2026-12-20)
- Step 3 crossed out: PR #13 merged.
- Omega chat proven live again (run_97df5ae2, Copilot quota recovered). Runner runs one budgeted Omega explanation turn every 6th cycle, stamps omegaStatus/omegaRunId into the log; failure logged, cycle continues.

## Milestone 16 — Tirion dispatch (2026-12-20)
- Step 4 crossed out: PR #14 merged.
- Tirion headless proven live with fail-on-ask (session sess_6ee2b361c14579fb). Runner dispatches Tirion every 12th cycle for a fix proposal note; session id stamped into log; nothing merges overnight.

## Milestone 17 — README sweep (2026-12-20)
- Step 5 crossed out: PR #15 merged. README now matches reality: services live, database wired, six-hour run still labelled planned until its log lands.

## Milestone 18 — Dry run rehearsal (2026-12-20)
- Step 6 crossed out: PR #16 merged.
- Pull-the-plug: runner restarted on Northflank, new container up, payments health ok.
- Local dry run 2 cycles: Omega ran (run_5481e84b), Tirion completed (sess_aecf1ccf), 44 events, report reconciles.
- Dry run caught Stripe proof HTTP 400; fixed payment method params, verified succeeded PaymentIntent.

## Milestone 19 — Six-hour run started (2026-12-20 15:09 WAT)
- Step 7 crossed out: PR #17 merged. Run started early at Austin's call, 37 cycles x 10 minutes.
- First start caught Stripe idempotency-key reuse across runs (HTTP 400); key now run-scoped, restarted clean before cycle 2. Cycle 1: Stripe succeeded, Omega ran, Tirion completed.

## Milestone 20 — Resume after process death (2026-12-20)
- PR #18 merged. Runner process died silently after cycle 2 (host restart suspected, cause unverified); watchdog found it at 15:40 WAT.
- Boot now resumes cycle count from checkpoint file; resumed at cycle 3, Stripe succeeded, no double-apply. Gap disclosed in log timestamps.

## Milestone 21 — Groq on Northflank (2026-12-20)
- Austin saved GROQ_API_KEY in Northflank runner environment (verified by name only).
- Omega step backend/model now env-driven; boot wrapper installs Tirion and writes Groq OpenAI-compatible profile. Fresh continuous Northflank run planned with one planned pull-the-plug restart.
- Run state id env (DB_STATE_ID) for fresh runs; payments service /run-log exports mirrored log for judges.

## Milestone 22 — Proof sweep (2026-12-21)
- Added `docs/proof.md`: Tirion sessions per cycle, SonarQube gate
  refused (PR #5 coverage 0.0% vs 80%; PR #12 coverage climb) then
  passing on main (90.3%), numbers reconciled from the run log.
- Vortex checked live: `tirion vortex status --json` reports
  phase disabled, "Vortex is off." Recorded plainly, not claimed.
- Secrets/numbers/disclosure sweep over tracked files before PR.
