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
- The `main` branch must pass the event's SonarQube quality gate. The gate
  must not be changed or weakened to make it pass; code changes fix the
  findings instead.
- Organisation key, project key and the public project URL are still to be
  recorded here once they are supplied from the SonarQube dashboard. They
  are deliberately not guessed, and no badge is shown until the real keys
  are known.

## First analysis

The first analysis on 2026-12-20 failed. SonarQube reported a communication
error with the code repository, described it as often temporary, and asked
for a code change to be committed and pushed to trigger a new analysis.

This document and the matching build-log entry are that change: a small,
meaningful commit that records the setup honestly and retriggers analysis.
Whether the retriggered analysis passes the quality gate is unverified
until SonarQube reports the result.
