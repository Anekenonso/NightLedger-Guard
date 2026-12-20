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
  organisation, sources (`src`) and tests (`test`). No coverage report is
  configured yet, and none is faked.
- `.github/workflows/sonar.yml` runs on pushes to `main` and on pull
  requests, checks out with full history (`fetch-depth: 0`), and runs the
  official `SonarSource/sonarqube-scan-action` (pinned, v8.5.1) against
  `https://sonarcloud.io`.
- The token comes only from the GitHub Actions secret `SONAR_TOKEN`. It is
  never committed to this repository and never shared in chat.

## Required setup before this can run

Two manual steps in the dashboards, done by the repository owner:

1. In SonarQube Cloud, disable Automatic Analysis for this project
   (project settings, Analysis Method). CI analysis and Automatic Analysis
   cannot both be active.
2. Generate a SonarQube token (My Account, Security) and add it to GitHub
   as the Actions secret `SONAR_TOKEN` (repository Settings, Secrets and
   variables, Actions).

Until both are done, the workflow will fail honestly rather than report a
gate result it did not earn. The quality gate itself is unchanged.
