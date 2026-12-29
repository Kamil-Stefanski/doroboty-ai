# Approved local release preparation repairs

## Intent and authorization

Kamil approved the five-part repair package on 2026-12-13: dependency fixes, recoverable bounded exports and protection against conflicting tabs, unexpected-error recovery and help, a rehearsed local release/rollback procedure, and a repeatable quality gate. Do not deploy, choose paid services, change authentication, or overwrite unrelated work.

Preserve `docs/production-readiness.html` byte-for-byte (SHA-256 `8a68909f007277940ab477a1eeac466fb3374e8424f803362108db4eb6e080be`). Save the follow-up as `docs/production-readiness-v2.html`, retaining the original completed audit in its history through the skill renderer.

## Acceptance criteria

- Every accepted scenario remains within the shared 2 MB save/export/import limit; a rejected oversized edit preserves prior state and editable input.
- Only one tab can write the scenario at a time. Other tabs explain how to continue without overwriting saved work. Detect external changes before replacing data, including import/reset.
- A recoverable rendering failure preserves browser data, offers a raw recovery download, and exposes only allowlisted diagnostic codes without free text.
- Help is visible in settings, the public footer, and the error fallback. A named contact remains a human decision; do not invent one.
- Update affected behavior-register entries and participant/architecture guidance. Keep synthetic data, version-1 imports, hash routes, and role simulation.
- Update vulnerable development dependencies compatibly and assess a fresh npm audit.
- Add a provider-independent release/smoke/rollback runbook and rehearse artifact and scenario recovery locally. Leave hosting, operator, budget, and outage expectations open.
- Exclude only generated readiness HTML from Prettier, preserve the old report, execute the verification gate, and perform a separate review pass.

## UI composition

Affected surfaces: `/#/app/settings`, persistent storage notices, public footer, and the root error fallback. Reuse Base UI Button/render, PageTitle, Notice, and outlined `prototype-form` surfaces; use local Geist Serif 400, Arial controls, paper/white/ink/pink, and existing radii. Source families C01, C12, C17, and C19 inform anatomy; persistent failure/recovery is a documented host extension, not an established kit error variant. Keep the immutable kit unchanged. Verify desktop 1280, mobile 390/320, keyboard, labels, wrapping, quota failure, corrupt saves, and two-tab behavior.

## Validation and review

Local focused checks before the final gate:

- Compatible dependency repair (`npm audit fix --ignore-scripts`) succeeded; the follow-up `npm audit --json` returned exit 0 with zero reported vulnerabilities. No major-version force update or install script was used.
- Typecheck and lint passed. Unit checks passed with 38 tests after adding canonical-size, oversized-save and stale-write regressions.
- Five focused Chrome browser cases passed: two-tab edit/import/reset refusal and transfer, memory-only fallback, near-limit backup recovery, render failure/raw-save preservation/private-text exclusion, and help/reflow at 1280/390/320px.
- `npm run release:rehearse` restored 35 built files byte-for-byte in isolation and confirmed the original dist was unchanged. The participant package is checked separately by the final validation.
- The source catalog was served at 8952 and compared with the changed settings/help screen on the existing app at 3001. CUA inspection confirmed readable local typography, existing surfaces/contours and the diagnostic disclosure. Focused test captures under `artifacts/readiness/` were visually inspected at 390/320px. Recovery uses wrapped shared buttons and a stable initial heading focus; subsequent actions retain their focus.

Separate review findings and resolutions:

- A first two-tab regression exposed a reload handover race with an immediate lock attempt. Queued Web Locks with an aborted request on cleanup now wait for the prior document to release; the focused browser case passed after the correction.
- Review found compact legacy JSON could fit the input byte limit but exceed the canonical export size. Startup/import now checks both formats and protects the original instead of accepting an unexportable scenario; a unit regression passed.
- Review found the recovery heading ref could steal focus again after a download. Its stable ref now focuses only on mount; the browser regression asserts that the recovery action keeps focus.
- Prior user modifications were retained. The old report remains immutable. No deployment, real data, paid service, authentication change, telemetry or merging was performed.

The final full gate and refreshed version/environment evidence are recorded in `docs/production-readiness-v2.html`. No local result establishes CI, publishing, user acceptance, production monitoring or a named incident owner.
