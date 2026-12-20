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
