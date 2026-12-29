# Publish the PostHog-enabled prototype

## Authorization and scope

The user explicitly requested pushing the changes to Kamil-Stefanski/doroboty-ai and publishing a new production version in zaczynai/doroboty-ai-demo so the public site can send browser events. This supersedes the earlier preparation-only boundary for this release. No paid integration, new project, Git connection, domain or plan change is needed.

The repository's main branch is behind the already-published application's source: the retained demo-1 bundle includes contribution and recovery flows that remain uncommitted locally. Preserve those existing product flows in the source commit together with analytics. Include implementation, tests and reproducibility documentation, keeping local environment values, generated reports, artifacts and instructor source changes out of this commit. No unrelated files are deleted or reverted.

## Acceptance criteria

- Confirm the GitHub remote/main revision and exact Vercel team/project/production target.
- Commit and push the tested application source without force-pushing or exposing credentials. Review the staged changes before committing.
- Retain a new immutable static release with PostHog configuration compiled in; preserve demo-1 unchanged. Bind the release to the pushed source revision.
- Deploy only verified public static files through the authenticated Vercel API, with install/build disabled and Node 24 selected explicitly.
- Confirm READY, anonymous HTTPS, served file hashes, the public PostHog configuration and key application/recovery behavior. No synthetic events or bot-filter bypass may be used as evidence of human event delivery.
- Record the resulting GitHub commit, deployment, tests, public address and actual ingestion status. Project configuration or successful HTTP alone does not establish PostHog event ingestion.

## Preflight evidence

- GitHub default branch main, repository 1494024602; connected account has push permission. Fetch confirmed HEAD and origin/main both at 81682a8 before the release commit.
- Vercel project prj_OfwgjagpBjZXNoTIZp7xtfh4a5Dw in team_MHGMvDjhJyAqyDhgiV2LhtiF; previous production dpl_6gdjs5b6v2kVSqv9veCUTmM6fP7o remains READY with public domains and protection disabled.
- Existing same-session ./scripts/verify passed: 43 unit tests, 42 Chromium journeys, formatting, six immutable-kit tests, lint, types, baseline verification and build. A subsequent production-configured build also passed. Source has not changed since those checks; deployment documentation is additional.

## Results

- Source commit: 67a6d5dcbd10df57ae2129d6dd3d76cc94c7661e, tree 5e1832caaecf1b8b7299a642a39347776b25de9b. The staged review checked product/storage/analytics changes, task evidence and public-file boundaries; no environment values, generated reports, artifacts, new instructor sources or credential-shaped content were included. The local Git author was unset; the commit uses the authenticated GitHub account's public noreply identity, scoped to that command.
- GitHub delivery completed after Git Credential Manager device authentication. The first device code expired; a fresh login succeeded for Kamil-Stefanski. A normal fast-forward push advanced main from 81682a81c186e9065ec8fab4d7bd368556fdfe6a to b26372472c6b57ccae1b4ccca415a7c4f912a98e, including source commit 67a6d5dcbd10df57ae2129d6dd3d76cc94c7661e and the first release-evidence commit. git ls-remote confirmed the exact remote head. No force push, branch protection change or password/token in chat was needed. Earlier connected-integration HTTP 403 was bypassed using the user-authorized standard Git login.
- Retained release: artifacts/releases/posthog-1, source fingerprint 3d7794321ab2cf728843c03c1f86bb2c1f9fbbc2cc002f150ac072530e3b1cd7, built with Node 24.22.3. Its dirty flag records local generated reports outside the commit; application source matches the committed tree. All 35 files and the isolated restore/tamper check passed. demo-1 remains unchanged. The retained manifest's preparation-time not_deployed fields were not rewritten.
- Published production deployment dpl_BJCp4Mk8XaeAPWpi6g1xGYrgSKZK on 2026-12-29, READY. Stable URL: https://doroboty-ai-demo-roan.vercel.app. Immutable URL: https://doroboty-ai-demo-lmtnmd4my-zaczynai.vercel.app. Vercel reports 6.193 seconds between buildingAt and ready. The authenticated API received 35 public file references with explicit static settings (framework null, empty install/build commands, output '.', Node 24.x). Existing content-addressed file blobs were reusable; no repository sources were uploaded or Git connection added. The project default remains Node 26.x and is not used to compile this prebuilt artifact.
- Anonymous HTTPS with normal TLS validation verified every served SHA-256 and length: 35 matching files, 16,262,503 bytes. Root HTML matched; five non-public paths returned 404. The first bulk read timed out; a second check with two workers and a longer network timeout passed. Evidence: artifacts/publication/posthog-public-file-check.json.
- Isolated production browser smoke passed: landing and offer deep-link reload; candidate draft/reload/submission; employer review-stage change/reload; keyboard CV selection; export and re-import; second-tab read-only and writer handover; privacy copy at 1280/390/320px without horizontal overflow. Zero page errors. The smoke's first export assertion used the wrong enum name (review instead of reviewed); corrected the script, then the whole smoke passed. Application code was unchanged. Outbound PostHog requests were blocked in the automated context, so this is not event-ingestion evidence. Evidence: artifacts/publication/posthog-smoke.json.
- Post-deploy runtime query for this deployment at error/fatal level over 30 minutes returned no records. No log drains exist. This static app has no function logs and exception capture remains disabled; these results do not prove browser error monitoring. PostHog project ingestion remains unconfirmed and requires a human visit to the public site.

## Separate release review

Checked that the READY deployment and both production aliases belong to the intended project/team, every public byte matches the retained artifact, the privacy disclosure describes the shipped collection boundary, and excluded source/report paths are unavailable. Confirmed no application changes followed the successful gate. Publishing adds no new route or data behavior beyond SYS-03 already recorded in FEATURES.md; the register was reviewed without another behavioral update. GitHub delivery is confirmed. Remaining work is actual human-event confirmation. A subsequent PostHog project check still reported ingested_event false; the READY deployment and both public aliases were reconfirmed. The GitHub workflow lookup returned no runs for the first pushed head, so no remote CI pass is asserted.
