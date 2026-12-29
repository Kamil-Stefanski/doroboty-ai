# Preserve browser ingestion routing

## Intent and acceptance

The user opened the public deployment and asked to verify the first events. PostHog project 397759 still reports ingested_event false, the taxonomy has no recently observed events, and the health summary has one no_live_events issue. Investigate and repair the existing integration within the already-authorized GitHub/publication scope.

- Preserve the SDK's public project token through the privacy filter, while continuing to remove free text, URLs, record IDs and person properties.
- Add a regression that fails when the SDK's ingestion-routing field is removed, for both supported event names.
- Run ./scripts/verify, review the change separately and push it without force.
- Publish a new immutable static release, verify its served bytes and distinguish successful deployment from actual human-event ingestion.
- Do not create a synthetic first event or disable production bot filtering to claim successful delivery.

## Diagnosis

The outbound property allowlist omitted token. The mocked SDK tests never included the SDK's project-routing property, so the privacy tests passed while requiring an incomplete outgoing payload. The earlier successful build, exact-file and UI checks did not verify event delivery. No UI, domain data or persistent state needs changing.

An isolated browser fixture using the installed SDK confirmed sdkHasToken=true and sanitizedHasToken=false before the fix. It used a fictional token and an invalid host, blocked all non-local requests and returned null from before_send; no event was delivered. Its test-only user-agent setting is confined to the ignored fixture, never product configuration. The new regression also failed before the fix because the token was undefined after filtering.

## Results

- The regression failed before the fix and all six analytics tests passed after it. The isolated installed-SDK fixture now reports sdkHasToken=true and sanitizedHasToken=true; its before_send still returns null and non-local network remains blocked.
- Full ./scripts/verify passed with the real project configuration disabled for automated browser traffic: formatting, immutable kit integrity/six kit tests, lint, types, 44 unit tests, baseline verification, build and all 42 Chromium journeys. Existing Rollup annotation/chunk warnings remain non-fatal.
- Separate review confirmed the only product-code change is retaining the public token. Person properties, raw URLs, free text, unknown event names and disallowed actions are still removed. No screen, route, state schema or production bot-filter setting changed. FEATURES.md SYS-03 records the transport field explicitly.
- Source fix 7818b8b69f1b14186ccf460d938e370176ddc153 was pushed normally to GitHub main and confirmed with git ls-remote. A production-configured build and release verification passed.
- Published immutable posthog-2 as deployment dpl_D1chbBgc2rJFkG76HRaVqqmAe2Ev, READY at https://doroboty-ai-demo-roan.vercel.app. Immutable URL: https://doroboty-ai-demo-4ouxtala1-zaczynai.vercel.app. Source fingerprint: 5eda6a27666a2bca30170826f8006f6e782fde4fa08fed5550dd7321de9a4dd1. Only the new JavaScript bundle and entry HTML needed new uploads; the other content-addressed public files were reused. Retained prior releases remain unchanged.
- Anonymous HTTPS verification matched all 35 files (16,262,511 bytes), root HTML and five non-public 404 paths with normal TLS validation. Evidence: artifacts/publication/posthog2-public-file-check.json.
- PostHog ingested_event became true. Initial raw-record inspection showed five pageviews from http://127.0.0.1:3001, with the expected app and route fields. Those local events were not used as evidence of public delivery. Asked the user to reload the corrected public release after 2026-12-29 15:09:23 UTC.
- Public-origin delivery is now confirmed in project 397759. Following the user's hard reload, a fresh bounded raw-event query at 2026-12-29 15:16:55 UTC returned two $pageview records with app=doroboty-ai: https://doroboty-ai-demo-roan.vercel.app/#/oferty (event 15:12:02.193 UTC, received 15:12:05.927 UTC) and https://doroboty-ai-demo-roan.vercel.app/#/oferty/:slug (event 15:12:32.474 UTC, received 15:12:35.830 UTC). Record identifiers remain replaced by route templates. The earlier query did not yet expose these rows. Inspection of the user's existing Edge window confirmed the public address without navigating or reloading it; no automated production visit or synthetic event was used for this confirmation.

## Durable lesson

An SDK event scrubber must preserve transport/routing fields as well as approved analytics metadata. A privacy-only mocked test, build and UI journey do not prove ingestion. Verify the SDK/filter contract without sending real test events, then separately confirm a human event in the intended project.

For first-event verification, inspect exact source URLs and use fresh explicit UTC ingestion windows. Allow for query visibility delay before treating an initially empty query as a delivery failure. A project-level ingestion flag alone cannot distinguish localhost from production.
