# PostHog browser analytics

## Intent

Add the requested browser SDK to the existing Vite/React teaching prototype and configure the connected PostHog project for local use and the dedicated Vercel project. Preserve unrelated work already present in this checkout and the retained demo-1 release.

## Acceptance criteria

- Install posthog-js with npm and initialize it once from public Vite environment configuration; no personal API keys in the frontend.
- Missing configuration leaves the application usable without analytics requests. Participant packages omit local environment values.
- Track initial and subsequent hash-route pageviews once, including back/forward. Remove search values, record identifiers and unknown paths from outgoing URLs.
- Track allowlisted successful local operation names without action payloads, form text, CVs, notes, synthetic persona identities or scenario state.
- Disable autocapture, session recording, exception capture and remote extensions. Keep visitor identifiers in memory and do not identify simulated personas.
- Update the Polish privacy disclosure using existing C22 reading anatomy, typography and layout; no new component or style variant. Review the Poster People guide, host rules/checklist and reference before editing.
- Add meaningful regression coverage for privacy filtering, disabled configuration, duplicate pageviews and analytics failure isolation. Review successful-operation wiring separately.
- Run ./scripts/verify and perform a separate review. Record actual results and delivery/deployment limits here.

## Verification

- Installed posthog-js 1.467.15 using npm on Node 24.22.3. Followed the connected PostHog installation skill and current React/JavaScript SDK documentation. The connected destination is Default project (397759) in Kamil's Organization, with EU ingestion. No pre-existing token or host was replaced.
- Wrote public configuration to ignored .env.local and verified the Vercel production/preview/development variables on doroboty-ai-demo in zaczynai. The empty .env.example is tracked and explicitly included in participant source packaging; the local configuration remains excluded.
- Created and verified an isolated participant source package under the task's visualization workspace. Confirmed it includes .env.example and excludes .env.local, docs/source and .git; its pristine manifest passed.
- ./scripts/verify passed through Git Bash with PLAYWRIGHT_CHANNEL=chrome and both Vite analytics values explicitly empty. Formatting, immutable design kit integrity (67 files, six tests), lint, types, 43 unit tests, baseline verification, static build and all 42 Chromium journeys passed. Existing journeys cover mobile/desktop, keyboard, validation, storage denial, import/reset/recovery and two-tab behavior. No analytics bot-filter bypass or synthetic event delivery was used.
- The initial sandboxed Git Bash invocation failed with NtCreateDirectoryObject access denied; the same gate ran successfully outside the sandbox with the provisioned Chrome. No browsers or system dependencies were installed.
- A separate npm run build with actual local configuration passed. Verified that the output contains the public configuration and no source maps. Rollup reported its chunk-size warning and removed two unsupported pure annotations in zod; these were warnings, not gate failures.
- npm install reported three dependency audit findings (two moderate, one critical). No unrelated dependency remediation was performed; the installation summary does not establish their provenance or exploitability.
- Started the design-system reference server. The privacy change adds one Polish paragraph to the existing C22 reading composition; no styles, layout, controls or kit files changed. The full application's prior visual acceptance is not reasserted by this copy change or the existing browser journeys.

## Separate review

Reviewed initialization and routing, outbound property reconstruction (including top-level person-property removal), fixed operation names and failure isolation after implementation. Confirmed that store.run emits only after commit returns true, rejected actions emit nothing, and no action payload reaches the tracker. A successful operation can be memory-only; the event does not promise durable storage. Query/section changes are intentionally not pageviews. Simulated persona selection is never identify(). The fixed route list must be reviewed when adding routes; unknown routes intentionally become /unknown.

Reviewed FEATURES.md and updated SYS-03, related infrastructure limits and the local-diagnostics distinction. Existing changes in this dirty checkout were preserved. No commit, push, merge, GitHub PR or deployment was performed. The retained demo-1 bundle and current public deployment were not modified; updating Vercel environment values does not rebuild that static release.

## First-event confirmation

The first sandboxed development server did not respond to browser requests. Stopped that process and restarted Vite outside the sandbox; verified HTTP 200 and the expected loaded environment configuration. The user confirmed the page works after refresh. Project ingestion remained false during subsequent checks; requested one visit from an ordinary Chrome/Edge browser outside the Codex preview with blocking disabled. Delivery is not yet confirmed. Automated test passes are not ingestion evidence.

The user subsequently authorized GitHub delivery and production publication. The PostHog-enabled static version is now published; the source and release-evidence commits are now on GitHub main after Git authentication. See [production release evidence](posthog-production-release.md) for deployment identity, exact-file and browser checks, and remaining ingestion confirmation. The no-publication statements above describe the initial setup task only.
