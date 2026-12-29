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

Pending commit and publication.
