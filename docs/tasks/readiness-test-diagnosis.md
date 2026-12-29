# Diagnose the two readiness gate failures

## Intent and boundaries

Kamil requested diagnosis of the two failures recorded in readiness v3: contribution completion timeout and two-tab writer handover persistence. Identify test issues versus application defects with reproducible local evidence. Do not change application code, existing tests/configuration, retained releases or existing HTML reports. Do not publish or mutate Vercel. Use synthetic data only.

## Acceptance criteria

- Preserve the application fingerprint `c7eaac478705818b649de331edd593644f8e6d020e73c24f60a33b9c2cae7325` and hashes of existing tests, configuration and HTML reports.
- Rerun the existing gate and retain failure traces when present. Inspect action timing and the actual saved state rather than infer root cause from a passing retry.
- Use isolated, temporary diagnostic browser probes to distinguish write-lock readiness, save acknowledgement and page reload; preserve real product behavior and protection against multiple writers.
- Compare contribution action timing and behavior under controlled local test conditions; do not silently raise timeouts or weaken assertions in the existing tests.
- Record actual results, confidence, remaining uncertainty and recommended next work in this document. Review FEATURES.md without updating its behavior register for read-only diagnosis.
- Leave the publication hold in place until its prerequisites are actually resolved.

## Results

The observed writer-handover failure is a test synchronization defect. The contribution timeout is consistent with the cumulative runtime of a large browser test exceeding its 30-second budget on this workstation; the same assertions complete with a larger diagnostic-only budget. These findings do not certify the absence of unrelated application defects or approve publication. The existing tests/configuration and the v3 hold have not been changed.

### Writer handover: direct event evidence

- A copy of the original first readiness test, preserving its actions/assertions and adding event observation, was repeated five times with four workers. Two failed at the same final reload assertion; three passed.
- In both failures the final save click occurred before the browser granted the new document's writer lock. The first failing document requested the lock at 238.9 ms and clicked Save at 509.1 ms; the second requested it at 257.6 ms and clicked at 505.5 ms. Neither document received the lock or wrote storage before the test reloaded it. The next document acquired the lock, but correctly loaded the previous accepted value. No acknowledged successful write was lost in these reproductions.
- The original test checks the pre-existing field value, fills a new name, clicks Save and immediately reloads. It does not wait for writer readiness or check the existing success acknowledgement. A visible form and Playwright's clickable-button readiness are insufficient evidence that the asynchronous writer permission is available.
- Controlled delayed-permission trials passed 3/3. An early save showed the read-only alert, retained typed text, did not show success and did not change the original save. Releasing the diagnostic gate, retrying and checking the success acknowledgement produced the expected stored value, which survived reload.
- A diagnostic copy retaining all original assertions and additionally waiting for the read-only notice to disappear, checking "Profil został zapisany." and verifying the stored value passed 10/10 with four workers. Only the ignored diagnostic copy was changed.
- Source review: `src/features/prototype/store.tsx` starts with `writable=false`, grants it inside the Web Locks callback and refuses `commit` while unavailable. `ProfilePage.save` in `workspace.tsx` displays success only after `run` returns true. The refusal path preserves the uncontrolled form input. This matches the controlled trial.

The existing enabled button while permission is pending can be considered a future usability refinement, but it does not mean that the application accepted and then lost these edits. The current notice and explicit refusal are observable behavior. Do not remove the single-writer protection to make the test pass.

### Contribution assessment: cumulative timeout

- The complete existing browser suite was rerun unchanged: 41/42 passed. Both originally reported cases passed; a different long process-sheet test exceeded the same 30-second budget. Its trace shows individually successful actions and assertions, with time spread across page creation/navigation, keyboard/PDF work, stage updates and axe; it does not show a specific failed business assertion. This is additional timing evidence, not a newly diagnosed application defect.
- The contribution test combines data setup, invalid-submit validation, three attribution fields, keyboard tabs, draft save/reload, screenshots, nine viewport sizes, typography, completion focus and final reload in one 30-second test.
- Five instrumented copies completed with the unchanged default budget (9.8–18.0 seconds). Ten more copies, with the same actions/assertions and a diagnostic-only 60-second budget, all completed. Two took 31.762 and 39.268 seconds. Their individual slow actions include clicks, screenshots and viewport-related evaluations; every final completion/reload assertion passed. Runtime varied substantially during the same local run.
- Increasing the diagnostic budget was a measurement, not a modification of the original test or proof that production performance is satisfactory. Instrumentation and trace collection add overhead. The exact original timeout trace from v3 is unavailable, so its precise last action cannot be reconstructed. The evidence supports a cumulative test-runtime issue; it does not justify claiming a specific CPU/OS cause or ruling out every possible intermittent application problem.

### Execution and evidence locations

Existing browser tests used the provisioned Chrome and `http://127.0.0.1:3106`, synthetic data, four workers and no retries. No browser/tool installation or network deployment was performed. Diagnostic setup, copies, reports and traces are ignored local artifacts under `artifacts/diagnostics/`; they are not application code or participant/release inputs.

| Check                                                                 | Actual result                                                                  |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Unchanged browser suite                                               | Exit 1; 41/42 passed; different long process-sheet timeout                     |
| Original-action copies, five repeats of each original case            | Exit 1; contribution 5/5; writer handover 3/5                                  |
| Controlled pending-writer case                                        | Exit 0; 3/3                                                                    |
| Synchronized writer copy and contribution with diagnostic time budget | Exit 0; 20/20: ten of each                                                     |
| Final `PLAYWRIGHT_CHANNEL=chrome ./scripts/verify`                    | Exit 1; pre-browser gates passed; Chrome 41/42, same handover assertion failed |

Important local evidence: `artifacts/diagnostics/full-before.json`, `full-before-results/.../trace.zip`, `probe-results/handover.../trace.zip`, `pending-results/`, `comparisons.json`, `comparison-results/` and `diagnosis-summary.json`. Event wrappers preserve Web Locks/storage operations; they may affect timing. In the click observer, the legacy event label `save-handler-finished` is a microtask after the click capture listener, before the form's default submit, so it is **not** proof that the submit handler finished. The diagnosis uses actual lock grants/storage writes and separately asserted UI acknowledgement/refusal instead.

## Recommended next package — not implemented

1. Synchronize the existing handover test with observable writer readiness and success acknowledgement; retain blocked-tab/import/reset/export and reload assertions.
2. Give long browser tests an explicit, justified time budget or separate responsive/screenshot checks from the persistence journey, preserving all checks. Do not hide failures with retries or remove persistence assertions.
3. Repeat the full gate and a bounded repeated handover regression, then issue a new HTML assessment without overwriting v3. Actual Vercel project access/configuration and post-deployment checks remain separate.

No application change is justified by the reproduced failures at this point. A visible pending/disabled-save state would be optional product work requiring its own scope, not part of this diagnosis.

## Separate review

Reviewed the source paths, diagnostic copy differences, timing evidence and limitations separately from executing the probes. The synchronized copy adds conditions and assertions; it removes none. No report was upgraded based on retries. FEATURES.md was reviewed and needs no update because this task changes no application or delivery behavior. No merge, commit, remote write or publication was performed. Hash/fingerprint checks and final gate outcome are recorded below when complete.

## Final verification

The final original `./scripts/verify` again reproduced the handover failure at `tests/e2e/readiness.spec.ts:45`, without diagnostic event wrappers. Contribution completion passed in 11.0 seconds, and the process-sheet case that timed out in the earlier run passed in 9.6 seconds. Overall Chrome: 41/42, exit 1. Formatting, 67-file design-kit integrity/6 reference tests, lint, TypeScript, 38 unit tests, baseline 120 and build passed. No original test was corrected as part of this diagnostic request. The final unmodified-test failure trace was copied to `artifacts/diagnostics/final-gate-trace.zip` so a subsequent test run will not erase that evidence.

Protected-file hashes confirm that existing browser tests, Playwright configuration, package/lock and all three HTML reports are unchanged. The application fingerprint remains `c7eaac478705818b649de331edd593644f8e6d020e73c24f60a33b9c2cae7325`; fresh dist hashes match the 35 retained `demo-1` files. The sole authored repository document for this task is this diagnosis; diagnostic files stay in the ignored artifacts directory. Readiness v3 remains an unchanged historical assessment with its publication hold. A later passing assessment requires the separately agreed test correction and another full gate; successful diagnostic copies alone do not close it.
