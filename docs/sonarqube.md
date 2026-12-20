# SonarQube

NightLedger Guard is analysed by SonarQube Cloud as part of the Night Shift
hackathon quality gate.

## Setup record

- The SonarQube Cloud project was created during the hackathon, on
  2026-12-20.
- Plan: free plan. This repository is public, so public-repository analysis
  is covered without a paid plan or card.
- The SonarQube GitHub app was installed only on this repository
  (`Anekenonso/NightLedger-Guard`), only this repository was imported, and
  automatic import of new repositories was left off.
- Organisation key: `anekenonso`
- Project key: `Anekenonso_NightLedger-Guard`
- Project page: https://sonarcloud.io/project/configuration?id=Anekenonso_NightLedger-Guard
- The `main` branch must pass the event's SonarQube quality gate. The gate
  must not be changed or weakened to make it pass; code changes fix the
  findings instead.

## Automatic Analysis failures

Automatic Analysis failed twice on 2026-12-20 with a communication error
with the code repository. The second failure came after PR #4 was merged to
`main`, which was the change SonarQube itself asked for to trigger a new
analysis. At that point the public API showed quality gate status `NONE`
and zero completed analyses.

The cause is not confirmed. This repository uses SHA-256 object format,
which is one hypothesis for why the automatic scanner cannot read it, but
that has not been proven and is not stated here as fact.

## CI-based scan route

Analysis now runs from GitHub Actions instead, so the scanner reads the
checked-out code in CI and uploads results to SonarQube Cloud:

- `sonar-project.properties` at the repository root carries the project key,
  organisation, sources (`src`), tests (`test`) and the coverage report
  path (`coverage/lcov.info`).
- `.github/workflows/sonar.yml` runs on pushes to `main` and on pull
  requests, checks out with full history (`fetch-depth: 0`), and runs the
  official `SonarSource/sonarqube-scan-action` (pinned, v8.5.1) against
  `https://sonarcloud.io`.
- The token comes only from the GitHub Actions secret `SONAR_TOKEN`. It is
  never committed to this repository and never shared in chat.

## Coverage

The first CI scan (2026-12-20, PR #5) succeeded with zero bugs, zero
vulnerabilities and zero code smells, but the quality gate failed on one
condition only: new-code coverage was 0.0% against an 80% threshold,
because no coverage report was sent. The gate was not weakened. Instead
the workflow now runs the real test suite with Node's built-in coverage
(`npm run coverage`, LCOV output) before scanning, and SonarQube reads
`coverage/lcov.info`. Locally on 2026-12-20 that measured 203/233 lines
and 54/71 branches covered (84.5% combined), from the 16 existing tests.
No coverage number is hand-written anywhere.

## Setup record (completed 2026-12-20)

1. Automatic Analysis disabled in SonarQube Cloud (Administration,
   Analysis Method).
2. Personal token generated at
   https://sonarcloud.io/account/access-tokens and added to GitHub as
   the Actions repository secret `SONAR_TOKEN`. The token value is in
   neither this repository nor chat.
