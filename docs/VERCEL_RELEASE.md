# Vercel demonstration releases

The current production version is **posthog-3**, deployment `dpl_7rwCbD2Qfu92k55siEHSSpjNMyMf`, READY at https://doroboty-ai-demo-roan.vercel.app. Source commit `d12b7138964f2a0b21ac18d7f8495f5909bb7025` is on GitHub main. It enables structural autocapture and locally bundled session replay with input/DOM text masking, private attribute filtering, blocked file/media/editable surfaces and replay URL/network redaction. Console, exception and remote extension collection remain disabled. The full gate passed 48 unit tests and 43 Chromium journeys, including real SDK masked transport against an isolated fake host. Anonymous HTTPS hashes match all 35 retained files (16,531,002 bytes), and the public workflow/privacy desktop-mobile smoke passed with PostHog traffic blocked. Real-user ingestion of a new replay awaits a separate visit. See [masked replay implementation and release evidence](tasks/posthog-masked-replay.md).

## Previous PostHog release

The previous production version was **posthog-2**, deployment `dpl_D1chbBgc2rJFkG76HRaVqqmAe2Ev`, READY at https://doroboty-ai-demo-roan.vercel.app. Source commit `7818b8b69f1b14186ccf460d938e370176ddc153` is on GitHub main. It corrects the analytics privacy filter to retain the SDK's public ingestion-routing token; the initial posthog-1 release removed that field and did not establish browser delivery. All 35 served file hashes match the retained posthog-2 bundle. The full gate passed 44 unit tests and 42 browser journeys. PostHog public-origin delivery is confirmed: two pageviews from the stable public address were received on 2026-12-29 at 15:12:05.927 and 15:12:35.830 UTC, for /oferty and /oferty/:slug. See [ingestion correction evidence](tasks/posthog-ingestion-fix.md). The retained demo-1 and posthog-1 copies remain unchanged; [initial PostHog release evidence](tasks/posthog-production-release.md) records the earlier publication separately.

## Historical demo-1 publication and preparation

Current public address: https://doroboty-ai-demo-roan.vercel.app. Production deployment `dpl_6gdjs5b6v2kVSqv9veCUTmM6fP7o` is READY. Kamil authorized this first publication after the target, retained files and available Hobby allowances were checked. Exactly 35 ready static files were uploaded through the authenticated API, with application compilation/install disabled. Anonymous HTTPS hashes and the main browser journey match the selected `demo-1` copy. See [publication evidence](tasks/first-vercel-publication.md) for actual checks and remaining monitoring/recovery gaps. Earlier preparation-only statements below describe prerequisites, not a prohibition against this separately authorized release.

## Agreed operating scope

Kamil is preparing a personal educational assignment as a participant in a paid course. The demonstration is intended to be public by link, serve one group of fewer than 20 participants and use synthetic data only. The chosen plan is Vercel Hobby, with a zero hosting budget and no paid additions. Read-only account inspection confirmed active Hobby billing. The described personal use is not an individual provider eligibility approval.

Operator: **Kamil**. Participants contact him by **private message on the course platform**. Recovery objective: **the next business day**. Participants export after every completed exercise and before reset, retain their JSON locally until assessment, and accept that work since the latest export may need re-entry. Automatic backups are outside the agreed scope. The existing application screens remain unchanged, including their generic course-support text; the named policy is recorded here and in readiness v3.

The selected first application version is the one assessed in `docs/production-readiness-v2.html`, source fingerprint `7abe54d26b8397835733f75e28bfa7245306236c2fd18716428d9669158d212f`. Application-only fingerprint before delivery edits: `c7eaac478705818b649de331edd593644f8e6d020e73c24f60a33b9c2cae7325`. It includes src/public, kit assets, build inputs, lockfile and relevant package fields; it excludes added documentation and release script names. No runtime source, asset, route or domain operation is changed by this preparation.

**Validation:** the diagnosed writer-readiness race was corrected in the test, and only two demonstrated long tests received a 60-second total budget. The latest local gate again passed 42/42 browser journeys and 38 unit tests; the previously repeated handover passed 10/10. No application bytes changed. Readiness v5 remains the preserved preparation assessment; the post-publication assessment records deployed checks separately. Neither a report nor this guide authorizes later changes or publications.

## Confirmed project and release controls

- Account: `kamil-stefanski`; scope: ZaczynAI (`zaczynai`, `team_MHGMvDjhJyAqyDhgiV2LhtiF`). The authenticated account has confirmed OWNER membership in that scope.
- Target: `doroboty-ai-demo`, project ID `prj_OfwgjagpBjZXNoTIZp7xtfh4a5Dw`. The production deployment and stable address above are verified. This is the dedicated teaching project, not the public DoRoboty portal. Deployment readiness, aliases and actual HTTPS responses establish publication; the provider's separate project `live` flag is not used to infer participant use.
- No repository was connected when the empty project was created. This checkout is not linked through `.vercel/project.json`. Do not edit the immutable release manifest to replace its historical null project/team fields; verify the real target separately before transmission.
- Project Vercel Authentication was disabled for the explicitly authorized public demonstration, after the deployment became READY. Anonymous HTTPS access and all file hashes were verified without cookies or credentials. A later login prompt should be diagnosed as an access/configuration issue before assuming data corruption.
- The project default is Node `26.x`; the retained static bundle was built with Node `24.22.3`. The selected prebuilt path uploads those tested files without rebuilding. If a source build is chosen later, configure/verify Node 24 first. Do not rebuild on an unverified runtime as an incident workaround.
- Before an authorized first upload, recheck the target account/project, actual remaining plan usage, retained file hashes and deployment mode. After upload, bind the returned deployment identity to the selected files, test HTTPS/main journey/export/import/two tabs/anonymous access, and verify monitoring and notification before sharing the link.

## Local configuration

`vercel.json` explicitly selects Vite, `npm ci`, `npm run build` and `dist`. Hash routes need no catch-all rewrite. No environment variables, secrets, database, Functions, analytics or paid integrations are required. Use Node 24 if a source-build fallback is later configured. `.vercelignore` allowlists only source-build inputs and the local kit assets; instructor history, task notes, reports and local artifacts are not source-upload inputs. `.vercel/` account/link files are ignored by Git.

The preferred first release is **prebuilt and isolated**. This avoids uploading the repository and ensures the published static files can later match the tested copy. Preparing this directory performs no login, project creation, remote build, deployment, promotion or Git connection.

## Prepare and verify the first release locally

1. Run the full gate: `PLAYWRIGHT_CHANNEL=chrome ./scripts/verify` on the prepared workstation. Other environments need an already provisioned browser. Do not install browsers at app startup.
2. Run `npm run release:prepare -- demo-1`. This creates `artifacts/releases/demo-1/` once; an existing name is an error and is never overwritten.
3. Run `npm run release:verify -- demo-1`. It verifies each file hash, public file boundaries, the absence of Functions/source maps and the minimal Build Output API v3 configuration.
4. Run `npm run release:restore-check -- demo-1`. In a new temporary directory it simulates a broken release with an extra unwanted file, then restores the retained copy into a clean directory and compares every hash. The retained release and original dist are untouched.
5. Preserve the release directory and its `release-manifest.json` outside any future live directory. The manifest records application fingerprint, actual Git commit/dirtiness, Node version, file sizes/hashes and local configuration hashes. A dirty working tree is explicit; no commit or deployment ID is fabricated.

Layout:

```text
artifacts/releases/demo-1/
  release-manifest.json         # local provenance; not a public asset
  .vercel/output/config.json    # { "version": 3 }
  .vercel/output/static/        # only the selected built public files
```

No Vercel CLI, extra dependency or account credential is needed for these local operations. Future releases must use a new name. Changing a retained file invalidates verification.

## Later publication — not authorized by this preparation

The following is an agent/operator procedure for a later explicitly authorized session. Do not execute these steps merely because they are documented.

1. Recheck the confirmed account/Hobby scope and dedicated project IDs above. The project is created, but nothing has been deployed or locally linked. Do not reuse or overwrite the public DoRoboty production portal.
2. In the isolated release directory, link deliberately to the confirmed new project using the current official CLI workflow. Verify the resolved owner/project with `vercel project inspect --non-interactive`. Stop on a mismatch or unresolved target. Do not automatically follow a linking/login suggestion or add a Git integration.
3. Re-run `npm run release:verify -- demo-1` from the repository before transmitting anything. Deploy only that `.vercel/output` using `vercel deploy --prebuilt` from the isolated release directory, with the intended environment and scope explicitly established. Preview deployments are also external publication and require authorization. Never run a bare source deployment from the instructor checkout.
4. Record the returned deployment URL/ID, actual source-to-file mapping, plan, access protection, configuration revision, HTTPS and asset delivery. A `vercel.app` address is sufficient for the assignment; no domain purchase is planned. Project creation or a Git push is not deployment evidence.
5. Before admitting participants, run the smoke procedure in [RELEASE_RUNBOOK.md](RELEASE_RUNBOOK.md), including export/import from the actual origin, correct persona CVs, two-tab behavior, mobile/keyboard and the main journey. Inspect diagnostics and verify the agreed notification path with a safe test; do not induce a real outage or load-test Vercel without authorization.
6. Configure and test availability/error notification to the operator separately. Local fixed-code diagnostics do not provide automatic monitoring of Vercel. Keep the deployment and observation checklist stages open until their own evidence exists.

## Recovery policy for this release

For the **first publication**, there is no previous production deployment. The retained `demo-1` bundle is the restore anchor. If initial smoke fails, stop admission, preserve local participant exports and investigate or re-publish the verified anchor only after authorization. Never claim Instant Rollback has already been tested on Vercel.

Kamil accepted this concrete plan in the chat on 2026-12-13:

1. Pause participant use and communicate through the course platform; preserve unsent text and existing exports. Do not clear browser data or reset the scenario as a first response.
2. Record the address, approximate time, failing action/browser and fixed diagnostic code. Check another browser/device and distinguish provider failure, access protection, missing files, a single local browser problem and an application defect.
3. Verify `demo-1` and the exact target project before any transmission. Restore the retained files to the same project/stable origin after an explicit publishing decision when that addresses the cause. Re-uploading identical files will not repair a code defect; investigate and separately agree any necessary correction instead.
4. Verify the deployed identity, HTTPS/deep link, main exercise, accepted save after reload, export/import and two-tab handover. Do not reopen the group until the checks pass.
5. Participants recover their own latest JSON if needed; site restoration does not restore their browser data. Work since the last export may need re-entry. Kamil communicates recovery with the agreed next-business-day objective.

This accepted walkthrough plus local file/data recovery checks establishes the prepared plan. It is not a remote restore rehearsal: the project has no deployment yet. Actual recovery on the deployed address remains a deployment-stage check.

For a **later change**, retain the previously verified release. On Hobby, Vercel currently permits Instant Rollback to the immediately preceding eligible production deployment. The dashboard path is the project's Production Deployment tile → Instant Rollback; verify the intended project and version before any action. Keep local bundles as an additional recovery path rather than relying on unlimited remote history. A preview that has never served the production domain is not an eligible production rollback target.

Rolling back site files does not reverse localStorage. This preparation preserves the v2 application bytes and version-1 scenario schema. Test representative synthetic exports in the retained application before any later schema/code change. Participants recover their own latest JSON export on the same stable origin; changing domains starts a separate browser store.

If a problem occurs: Kamil receives the course-platform message, asks the participant to preserve unsent text/export or raw recovery data locally, records only the action/browser/fixed diagnostic code, identifies the failing version, restores a verified copy when appropriate, repeats the smoke check and informs affected participants through the course platform. Target restoration is the next business day, not a Vercel service-level guarantee. Do not request CV text, full scenario exports or secrets in support messages.

## Capacity and costs to verify

The audience is fewer than 20 people. Preparation measures the frozen file count/size and estimates the bytes for a single full-file fetch by that group. This is a conservative footprint estimate, not an observed monthly traffic measurement. Vercel currently lists 100 GB Fast Data Transfer and 1,000,000 CDN requests in Hobby; these allowances are shared with other projects in the same scope. Inspect actual remaining usage before publication and monitor it during real use. Do not upgrade, buy extras or promise unlimited service. If limits or account configuration are unsuitable, stop and discuss another plan/host.

## Documentation checked during preparation

- [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite)
- [Project configuration](https://vercel.com/docs/project-configuration/vercel-json)
- [Build Output API](https://vercel.com/docs/build-output-api) and [configuration v3](https://vercel.com/docs/build-output-api/configuration)
- [File upload exclusions](https://vercel.com/docs/deployments/vercel-ignore)
- [Prebuilt deployment](https://vercel.com/docs/cli/deploy)
- [Instant Rollback](https://vercel.com/docs/instant-rollback)
- [Hobby limits](https://vercel.com/docs/plans/hobby) and [personal-use terms, section 4](https://vercel.com/legal/terms)

These references establish the documented procedure, not its execution against the user's future project. Recheck provider steps and terms before publication.
