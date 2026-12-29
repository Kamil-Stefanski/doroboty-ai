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
- Publication and actual human-event confirmation are pending.

## Durable lesson

An SDK event scrubber must preserve transport/routing fields as well as approved analytics metadata. A privacy-only mocked test, build and UI journey do not prove ingestion. Verify the SDK/filter contract without sending real test events, then separately confirm a human event in the intended project.
