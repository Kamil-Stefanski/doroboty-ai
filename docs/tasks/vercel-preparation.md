# Local Vercel release preparation

## Authorized scope

Kamil selected the application assessed in readiness report v2 as the first demonstration release and requested local Vercel configuration plus a new HTML report. Do not deploy, create/link remote projects, connect Git automation, upgrade plans, change application screens or overwrite prior work/reports.

Confirmed decisions in this chat on 2026-12-13:

- Personal course assignment by a participant; public link for one group of fewer than 20 people; synthetic data only.
- Vercel Hobby, using the existing account, with a target hosting budget of zero and no paid additions. Plan suitability is based on the stated personal educational use, not provider approval.
- Operator: Kamil; contact: private message on the course platform. Actual access to a future Vercel project remains a deployment verification.
- Recovery objective: next business day. Participants manually export after each completed exercise and before reset; no automatic backups. Work since the last export may need to be re-entered. This decision does not convert an unknown/failed technical control into a pass.
- Use the tested v2 application without further product changes. Preserve an identified local copy before any future publication.

## Acceptance criteria

- Confirm the starting repository matches the v2 assessment (`7abe54d26b8397835733f75e28bfa7245306236c2fd18716428d9669158d212f`). Record an application-only fingerprint so delivery/documentation changes can be distinguished from product changes.
- Add explicit Vite build/output settings and ignore local Vercel account files. Keep hash routes and all existing runtime code/assets byte-identical.
- Prepare an isolated, non-overwriting release directory containing only static public files under Vercel Build Output API v3, with file hashes and source provenance. No source history, instructor materials, audit reports, secrets, Functions or automatic deployment.
- Add local package verification and rehearse recovery from the retained copy, including a representative synthetic browser export/import. Vercel production rollback remains unverified until an actual project/deployment exists.
- Document the agreed support/recovery/capacity policy, future provider steps and stop conditions in English. Keep current in-app wording unchanged; the existing generic help/contact placeholder is a known optional follow-up.
- Run `./scripts/verify`, package verification, a fresh dependency assessment and a separate review. Do not equate configuration validation or local tests with a deployment.
- Create `docs/production-readiness-v3.html` through schema-2 refresh/render, preserving completed history and original timestamps. Keep v1 and v2 byte-identical.

## Preserved reports

- v1 SHA-256: `8a68909f007277940ab477a1eeac466fb3374e8424f803362108db4eb6e080be`.
- v2 SHA-256: `156328eb07ecef9b6ff7b742235c4df7fe20eafb8b624463b08f0a1455d504d5`.

## Register and review

FEATURES.md was reviewed; only delivery/tooling behavior will be extended under the existing stable IDs. No application-screen changes are in scope. Actual final evidence is recorded in the new readiness report.

Separate review of the completed local delivery changes:

- The v2 application-only fingerprint remains `c7eaac478705818b649de331edd593644f8e6d020e73c24f60a33b9c2cae7325`; no runtime file or asset changed. The first retained bundle is `artifacts/releases/demo-1/`.
- Prepared/verified 35 public static files (15,899,362 bytes total). Twenty complete full-file fetches would be 317,987,240 bytes and 700 file requests; this is a bounded footprint estimate, not a forecast or production load test.
- A repeated prepare refused the existing name without changing its manifest. Local restoration recovered every file into a clean directory, excluding an unwanted extra from the simulated broken copy; deliberate package tampering was rejected. No account commands or deployment code exist in the preparation script.
- A representative ignore-pattern inspection allowed src/public/build files and bundled kit assets while rejecting instructor sources, task notes, reports, .git, local artifacts and .env files.
- Review kept actual Vercel plan/project/access/remaining-usage verification open: the connector exposes the existing scope name but not the caller's role/billing plan. Do not infer permissions from account existence or invent a production URL/configuration ID.
- Current provider documentation limits Hobby Instant Rollback to the immediately previous eligible production deployment. For a first publication the retained local bundle is the restore anchor; no remote rollback is claimed.
- Existing generic in-app help is intentionally frozen with the chosen version. Operator and contact decisions live in the release guide/report; no unrequested screen edit was made.

Final gate results, report lineage, exact assessed source/configuration identities and remaining prerequisites are recorded in `docs/production-readiness-v3.html`. No local check establishes publishing, CI, participant acceptance or production monitoring.

## Actual validation outcome and hold

The full `PLAYWRIGHT_CHANNEL=chrome ./scripts/verify` exited 1. Formatting, kit integrity and its 6 tests, lint, types, 38 unit tests, baseline 120 and build passed. Browser journeys passed 40/42: the contribution completion/reload test exceeded its 30-second limit, and the two-tab handover test read the previous saved name after a final edit/reload. A diagnostic run of `readiness.spec.ts` and `contribution.spec.ts` with `--workers=1` passed 8/8. This narrower rerun does not replace the failed full gate or prove the cause. Do not change product/test behavior or report readiness as passed to hide the result. Publication is on hold pending diagnosis; no runtime or test files were edited in this delivery task.

Independent local package verification and restore rehearsal passed, including tamper detection and non-overwrite checks. Dependency audit reported zero known vulnerabilities. The unchanged app fingerprint and matching built-file hashes identify the candidate, not permission to publish it. Update the report with actual failed/unverified controls and preserve v1/v2 bytes.
