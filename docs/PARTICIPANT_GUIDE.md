# Participant guide

## Start

Use the prepared baseline package and Node.js 24 with npm.

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:3001. If Node or registry access is blocked by your organization, ask your instructor/IT rather than bypassing the policy.

## Try a complete flow

1. Choose Anna Kowalska and browse offers.
2. Save an offer, edit the profile and submit an approved application. Source notes and the editable proposal are separate.
3. Choose Karolina Wiśniewska for BrightLabs and review its candidates.
4. Record review, invitation, conversation and the next decision.
5. Return to Anna and inspect the application history.

Karolina and Tomasz see their respective companies in the interface; this is role simulation. All data is local and synthetic. CVs are prepared text examples, not real uploads. AI proposals and scores simulate the scenario.

## Save, share and recover

Changes survive reload when browser storage and Web Locks are available. Settings can export a JSON file, import a scenario or reset to fixtures. Import/reset asks before replacing state. If a save is incompatible, download the original before resetting. Storage failure or missing Web Locks is shown explicitly; export before closing the tab. Save/export/import share a 2 MB byte limit; larger edits are refused before replacing the accepted scenario.

Use one editing tab. Other tabs cannot overwrite, import or reset the shared scenario. Copy unsent form text before closing/reloading; export the accepted local scenario if needed. Close other tabs and reload the remaining one to resume writing. If rendering fails, use the recovery screen to download the raw save before retrying; this diagnostic file may need repair before import. Settings and the public footer link to help; a named contact remains to be agreed with the course operator.

A URL shares the interface, not your local changes. To transfer a scenario, share the exported file and import it in the other browser. Exports include all personas, applications and notes; never enter real personal data.

## Static build

Run npm run build. Serve dist/ through any static HTTP host. No provider account is needed for local development. Do not open index.html via file://; ES modules need HTTP. Hash links work without route rewrite configuration.

## Verification

Run ./scripts/verify or npm run check. Browser tests require provisioned Playwright Chromium; a missing test browser does not prevent npm run dev. Do not let an agent install system dependencies automatically.

An already installed Chrome can be selected without changing product code: set `PLAYWRIGHT_CHANNEL=chrome` for the verification command. On PowerShell, use `$env:PLAYWRIGHT_CHANNEL='chrome'` before `npm run check`; on Bash, use `PLAYWRIGHT_CHANNEL=chrome ./scripts/verify`. This selects the local test browser and does not install anything. See [release and recovery](RELEASE_RUNBOOK.md) for the local artifact rehearsal; publishing remains a separate decision.
