# Architecture

One React/TypeScript application is built by Vite into static files. HashRouter renders routes under /#/; route parameters created in the browser require no hosting rewrites. The running app currently uses local CSS tokens, Timeless font and Base UI primitives. New and changed UI must follow the accepted Poster People [design system](design-system/README.md), adapted into the existing stack; installing its reference did not convert runtime styles. There is no server data/API layer.

## Data flow

JSON marketplace/person fixtures → initialState → PrototypeProvider → feature views. Local operations go through transition with shared Zod schemas and explicit role/ownership/transition checks for coherent simulation. All roles still have access to the same browser data; these checks are not security.

Candidate source notes, generated draft and approved application are distinct fields. Submission snapshots CV, candidate name, job title, scenario score and summary. Employer stage events are appended, with private-in-the-UI notes. Profile/job edits do not rewrite submitted records.

Storage uses one versioned localStorage key. Import validates schema/version, unique IDs, cross-references and stage history before replacing state. Unreadable/incompatible saves are protected against automatic overwrite; settings can download the original raw save, import a valid file or explicitly reset. Failed/quota-limited persistence leaves the in-memory app usable and offers export. Accepted state, exports and imports share a 2 MB UTF-8 byte budget; oversized edits are refused before state replacement. No binary CV storage.

## Features

src/features/prototype owns model/storage/state and page compositions. src/features/jobs retains reusable presentation/filter/description logic; src/components/ui owns Base UI controls. Keep changes small.

LocalStorage is origin-specific. Reload preserves state; another browser/device/port starts separately. An exclusive Web Lock grants one tab write access; other tabs refuse edits, import and reset without replacing data. The writer also compares the previous raw save before writing and listens for external storage changes. Close other tabs, preserve unsent text and reload to transfer editing rights; there is no live synchronization. Without Web Locks or storage access, edits remain in memory with a visible export warning and never write shared storage. Hash links reference records in the receiving browser, not transferred records.

The root rendering boundary offers retry, settings and raw-save recovery without reset. Only fixed diagnostic codes and timestamps are kept in a bounded in-memory list. Exception messages, stacks, form text and CVs are not recorded or sent to services. Help is available in settings and the public footer; a named course contact is still to be agreed. See [release and recovery runbook](RELEASE_RUNBOOK.md) for local rehearsal and pending hosting/monitoring work.

## Evidence and distribution

The baseline historical CSV and JSON are separate from interactive state. Future evidence must arrive in a separately reviewed package. package:participant copies only explicit allowed files/directories, including the complete docs/design-system guide/kit, and omits docs/source, historical task notes, agent run history and .git. A packet verifier checks the baseline data; packaging also verifies a pristine file/hash manifest. Ordinary checks permit participants to edit code and generate build/test output without invalidating a distribution fingerprint. Instructor repository history is never participant-safe.

## Checks

npm run check and ./scripts/verify run formatting, design-system reference integrity/example checks, lint, types, unit tests, build and Playwright against the static preview. Playwright checks external requests, complete workflows, error/recovery behavior, keyboard controls and mobile layout. No test starts system services. npm run dev only starts Vite.

## Optional analytics boundary

src/features/analytics initializes posthog-js once when both public Vite configuration values exist. A component inside HashRouter tracks pathname navigation, deduplicating repeated effects. Route templates replace record identifiers; query and section changes are not separate pageviews. Successful allowlisted store operations emit only their operation name after local commit. The before_send hook rebuilds an explicit property allowlist for pageviews, operations and structural click/change/submit autocapture, rejecting other event names. Already masked $snapshot protocol fields are separately allowlisted so the event filter does not discard recordings. Autocapture excludes text, input values, arbitrary attributes and clipboard contents. The locally bundled session recorder masks inputs and all DOM text, masks non-rendering attributes, blocks file/media/embed/editable surfaces and drops replay URLs and network details. Only host-owned classes, stylesheet content and local static asset URLs survive attribute filtering. Headers/bodies, console messages, canvas, exceptions and heatmaps are not collected. Remote project configuration is allowed so replay can start; flag evaluation, remote script loading and unrelated products stay disabled. Visitor identity is memory-only and simulated personas are never identified. Missing configuration and SDK failures leave editing/recovery usable. Environment values are build inputs; deployment remains a separate operation.
