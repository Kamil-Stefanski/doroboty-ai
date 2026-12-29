# Static demonstration release and recovery

This runbook covers a synthetic-data AIPH3 demonstration. It does not independently authorize a deployment. Kamil separately authorized the first release after checking the target, package and available Hobby allowances. It is published at https://doroboty-ai-demo-roan.vercel.app as production deployment `dpl_6gdjs5b6v2kVSqv9veCUTmM6fP7o`; anonymous access, exact files and the main browser smoke are verified. The agreed scope remains fewer than 20 participants, zero hosting budget, private course-platform messages to Kamil, recovery by the next business day, and manual exports after completed exercises/before reset. OWNER access and the accepted plan are confirmed. Automatic monitoring/notification, controlled error capture and actual remote/isolated production-copy recovery still need evidence. See [Vercel release](VERCEL_RELEASE.md) and [publication checks](tasks/first-vercel-publication.md). There is no backend, real authentication, email delivery or AI provider.

## Prepare a known version locally

1. Use Node 24 and `npm ci` in the intended source checkout. Record the commit, any uncommitted changes, and the source fingerprint in the readiness report. Preserve existing user work; never use reset/clean to prepare a release.
2. Run `./scripts/verify` (or its exact Windows equivalent, `npm run check`). This checks formatting, the immutable design kit, lint, types, unit tests, baseline material, the build and browser journeys. Browsers must already be provisioned. On this workstation, the existing Chrome is selected with `PLAYWRIGHT_CHANNEL=chrome`; do not install browsers or system packages at app startup.
3. Save the tested `dist/` as an immutable release artifact outside the live directory, with its file SHA-256 manifest, source identity, Node/npm versions and non-secret hosting configuration reference. Keep the prior tested artifact. The rehearsal below demonstrates manifest creation; it does not select an artifact for publication.
4. Run `npm run release:rehearse`. It copies only local `dist` files into a new disposable directory, simulates a broken entry file there and restores the previous copy. It compares every restored file hash and verifies that the original `dist` is unchanged. No hosting credentials or network calls are used. This verifies artifact recovery only; it does not prove hosting rollback or browser-data compatibility with an unknown older release.
5. Export a synthetic scenario, import it in a separate browser context, and verify its profile/application/history. Also check an older version-1 scenario and rejection of unsupported versions without overwriting their raw save. Keep production-address coverage open until an address exists.

## Publish later, after a separate decision

Publish only the selected static artifact, not the repository, docs/source, task history, reports, `.git` or local exports. A participant source package is a different deliverable: use `npm run package:participant -- <empty absolute directory outside the repo>` and inspect its manifest. It must contain baseline only.

After a provider is selected, write provider-specific steps using its current documentation. Record the deployment identifier, exact URL, source-to-artifact mapping and actual non-secret configuration revision. Verify HTTPS, asset paths, cache policy, access logs/retention and restoration rights. Do not guess these settings from local tests.

## Short post-publication smoke check

Use a separate browser and fictional data only. Keep the deployment closed to participants until it passes:

1. Open the HTTPS address and a copied `/#/oferty/ai-product-manager` deep link; reload both.
2. Select a candidate, save a draft, submit an approved answer, switch to the employer, record a decision and reload. Verify the submitted snapshot and history.
3. Export, import into an isolated context and verify the data. Open a second tab: it must be read-only, preserve typed input after a refused save and never overwrite the writer. Close the writer and reload the remaining tab to transfer editing rights.
4. Verify storage-denied/corrupt-save guidance, help, keyboard use and 320/390 px layout. A failed smoke check, broken assets or loss of saved work blocks admitting users; restore the previous artifact or investigate before continuing.
5. Inspect the fixed diagnostic codes without collecting answers/CVs. After separate authorization, test the actual hosting availability check and delivery of a safe alert to the named operator. An installed library or local diagnostic event is not proof of production monitoring.

## Recover without destroying work

- If a tab reports a conflict: copy unsent form text, export its current scenario if needed, close other editing tabs and reload. Never overwrite the newer shared save. No live multi-tab synchronization is promised.
- If storage is unavailable or a browser lacks Web Locks: editing continues in that tab's memory, with a visible warning. Export before closing. Do not promise automatic persistence.
- If the scenario reaches 2 MB: a larger edit is refused before replacing state. Shorten the editable text or preserve the accepted scenario. Save/export/import use the same byte budget; every successful scenario export remains importable by the same version.
- If rendering fails: first download the raw recovery file. It may be invalid and is not promised to be importable. Do not reset or clear site data. Record only the fixed code/time, browser, affected action and release identity; contact the course operator through the agreed course channel. Never send CVs, full exports, free text or secret values as diagnostics.
- If the published files are broken: the authorized operator restores the retained artifact through the chosen provider's documented method, verifies its manifest/version and repeats the smoke check. The exact provider procedure remains unverified until selected and rehearsed safely.
- Rolling back static files does not roll back localStorage. Before deploying or restoring a different schema version, test representative exported copies in an isolated browser. If incompatible, keep the current save untouched and arrange a compatible fix; do not instruct participants to reset as a workaround.
- Communicate the interruption, whether local work is affected, and the next update through private messages on the course platform. Kamil is the operator; the restoration objective is the next business day. Confirm recovery by repeating the main task and checking saved data. Participants retain their manual exports; work since the latest copy may require re-entry. The accepted provider-specific procedure and confirmed project access are recorded in VERCEL_RELEASE.md; actual remote recovery remains unexecuted.

## Observation after admission

Agree a meaningful participant sample and success criteria. Check completed journeys, reported errors, availability, transfer/resource limits and actual hosting cost, including reporting delays. With no users or hosting evidence, these remain open. No universal traffic target or arbitrary observation duration is assumed.
