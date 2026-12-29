# Approved test-only readiness corrections

## Intent and acceptance criteria

Kamil approved the diagnostic recommendations: correct browser tests, run the complete local gate and create a new HTML report without overwriting earlier versions. No application code, dependency, hosting configuration or deployment change is authorized.

- In the two-tab journey, wait for observable writer readiness and verify the existing success acknowledgement and actual persisted name before reload. Preserve all blocked-tab/import/reset/export and reload checks.
- Give only the two demonstrated long browser journeys a 60-second total budget: contribution completion with responsive screenshots, and the process-sheet keyboard/PDF/axe journey. Preserve every action/assertion, the normal per-assertion timeout, four-worker default and zero local retries. Diagnostic contribution runs reached 31.762 and 39.268 seconds with all assertions passing; the process-sheet journey separately exhausted its original 30-second budget.
- Run `PLAYWRIGHT_CHANNEL=chrome ./scripts/verify` with the installed Chrome and a bounded repeated handover regression. Record actual failures without hiding them.
- Preserve the application fingerprint `c7eaac478705818b649de331edd593644f8e6d020e73c24f60a33b9c2cae7325`, retained `demo-1` bundle and all previous reports. Create readiness v4 via the skill renderer's refresh workflow, with completed history and current evidence.
- Review the final test diff separately. FEATURES.md was reviewed; no behavior-register update is needed because this change affects tests and their evidence only.

## Validation and review

- Full `PLAYWRIGHT_CHANNEL=chrome ./scripts/verify`: exit 0. Formatting, immutable kit (67 files and 6 tests), lint, types, 38 unit tests, baseline 120, build and all 42 Chrome browser journeys passed. Browser tests used the unchanged default of four workers, no retries; browser stage took 50.3 seconds.
- Repeated corrected handover journey: exit 0, 10/10 with four workers, no retries, 27.4 seconds. All original blocked-tab/export/import/reset/reload checks remain; new acknowledgement/persisted-value assertions strengthen the test.
- Fresh dependency audit: first sandboxed request failed DNS resolution; an explicitly network-enabled read-only retry exited 0 with zero known vulnerabilities. No dependencies or lockfiles changed.
- Retained release verification, local tamper/restore rehearsal and a fresh baseline-only participant package passed. The static release remains the same 35 files; no source/history/report is uploaded.
- Separate review confirms that the three test files contain only the documented readiness/acknowledgement assertions and two per-test time budgets. No assertion was removed, no fixed sleep or retry added, and normal per-assertion timeouts remain unchanged. No global worker, test configuration or application change was made.
- FEATURES.md requires no update: product behavior and delivery scripts are unchanged. The old publication-hold paragraph in VERCEL_RELEASE.md records v3; readiness v4 supersedes its test result only. Vercel access/project/recovery verification and publication authorization remain open.

Source fingerprints, protected-file checks and report structure/history are independently verified when rendering readiness v4. Previous HTML reports are preserved byte-for-byte. No publication, remote project mutation, commit or merge was performed.
