# Accepted recovery plan and readiness report v5

## Authorized scope

Kamil accepted the first-publication recovery walkthrough and requested an updated checklist in a new HTML file, preserving earlier reports and making the remaining publication checks clear. Update operational documentation and assessment only. Do not change application code, tests, dependencies, local linking, Vercel settings or deployments.

## Acceptance criteria

- Preserve the application fingerprint `c7eaac478705818b649de331edd593644f8e6d020e73c24f60a33b9c2cae7325`, the retained `demo-1` artifact and all four previous HTML reports.
- Recheck the authenticated account, confirmed ownership of ZaczynAI, exact project identity and absence of deployments using read-only connector calls. Record only non-secret facts; never store account email or authentication data in the report.
- Record the accepted recovery path: Kamil coordinates through course-platform private messages, preserves participant work, diagnoses the failure, verifies the retained artifact, restores to the same project/address only after publication authorization, checks the main journey/export/import/two-tab behavior and communicates recovery by the next business day. Re-uploading the same artifact does not fix a code defect. Participant JSON recovery is separate from restoring site files.
- Distinguish current preparation evidence from unexecuted remote recovery, production smoke/HTTPS/configuration/monitoring and real-use observation. Do not describe the empty project as an application deployment or infer source mapping for a nonexistent deployment.
- Make current project protection and the build mode explicit: Vercel Authentication is enabled, no production URL exists, and the project default is Node 26.x while the retained package was built locally with Node 24. Use the retained prebuilt files for the selected release; a later source-build path needs Node 24 verification. Do not change these settings now.
- Run the full local gate and relevant package/restore/dependency checks, then review the assessment separately. Generate `docs/production-readiness-v5.html` with the skill refresh/render workflow and retained history.
- FEATURES.md was reviewed; no behavior-register update is needed for documentation/assessment-only work.

## Observed target and accepted scope

Read-only checks on 2026-12-13 found account `kamil-stefanski`, active Hobby billing, no account soft block, and a confirmed OWNER membership matching that authenticated account in `team_MHGMvDjhJyAqyDhgiV2LhtiF` (ZaczynAI).

The exact target is `prj_OfwgjagpBjZXNoTIZp7xtfh4a5Dw`, `doroboty-ai-demo`, in that scope. `live=false`, `latestDeployment=null`, no domains and zero deployment records. Project settings expose Node `26.x` and Vercel Authentication for `all_except_custom_domains`. This is a read of an empty project's settings, not evidence of serving the selected source version. No repo was connected during project creation; no local `.vercel/project.json` is created by this task.

## Review and validation

Current results are recorded in readiness v5. The acceptance closes preparation of the owner/recovery plan, not a remote restoration trial. The public-link configuration must be applied deliberately and tested anonymously on the eventual address before participants are admitted. No publishing permission is implied by acceptance of the plan or a preparation score.

- Full `PLAYWRIGHT_CHANNEL=chrome ./scripts/verify`: exit 0; formatting, immutable kit (67 files/6 tests), lint, TypeScript, 38 unit tests, baseline 120, build and 42/42 Chrome journeys passed. Four workers, no local retries; browser stage 53.8 seconds.
- Fresh `npm audit --json`: exit 0, zero known vulnerabilities. No dependency installation/update occurred.
- `release:verify -- demo-1` and `release:restore-check -- demo-1`: exit 0; all 35 public files unchanged, deliberate tampering detected and clean restoration verified. A fresh baseline-only participant source package was created outside the repository, excluding Git history/instructor materials.
- Separate review reconciled the two formerly open preparation items with actual OWNER membership/project access and the explicit accepted walkthrough. No result claims a deployed source identity, an executed remote restore, anonymous public access or delivered hosting notification.
- The guide's obsolete v3 hold and missing-project wording were updated; previous HTML reports are untouched historical records. Runtime/test/build settings were not modified. Structural/state/history validation and file identities are checked independently by the report renderer and local inspection script.
