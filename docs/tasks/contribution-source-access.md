# Visible source evidence and full-context reader

Slug: `contribution-source-access`
Created: 2026-12-12

## Goal and feedback

The human completed a guided Lena rehearsal, then reported all three source-access problems: the source action was hard to notice, the quotation lacked wider context, and moving between card/answer/portfolio was inconvenient. This is one guided rehearsal with supplied attribution answers, not independent research evidence or a measured X06 result.

## Intended change

Replace collapsed source disclosures with visible, labelled quotations and existing outline Buttons. Open the exact full submitted source with the cited fragment highlighted. At >=1200px place a sticky reading region beside the sheet; below 1200px use the existing Base UI Dialog with a named heading, independently scrollable content and retained card-claim context. Closing restores focus to the originating action, or the surviving status if the card tab was left. Preserve form edits, active tabs, completed answers and source-only materials.

Reuse C01 actions, C18 modal behavior, C22 reading typography, the shared record-sheet surface and current host tokens. These are documented host compositions; the immutable 67-file kit stays unchanged. Data still comes from exact source-bound synthetic snapshots. No live AI or new backend is introduced. The intended AI-draft/candidate-approval workflow remains unchanged.

## Acceptance

- [x] Source quotations and their document labels are visible without a click.
- [x] Full source includes text before/after the citation; only the exact quoted fragment is highlighted.
- [x] Card and source are visible together at desktop width without sheet overlap; mobile uses a named, keyboard-closeable dialog.
- [x] Closing preserves the selected material tab, unsaved assessment text and focus.
- [x] Source-only has no card reader; existing trial answers and timestamps are preserved.
- [x] Trial exports distinguish the previous disclosure presentation from this source-context revision; legacy trials retain their original revision.
- [x] Desktop/mobile, keyboard, source switching, long text and source-only regressions pass; run npm run check with the existing installed Chrome channel.

## Verification and handoff

Record actual checks after implementation. Runtime feedback is not proof of better hiring or repeat purchase. Do not combine independent results from different presentation revisions. Prior implementation evidence remains in contribution-card-x06.md.

## Execution evidence and review

On 2026-12-12, npm run check exited 0 with PLAYWRIGHT_CHANNEL=chrome: formatting, immutable 67-file kit/six renderer tests, ESLint, TypeScript, 34 unit tests, baseline packet, static build and 37 browser journeys. Log: artifacts/contribution-source-access-check.log. Three focused contribution journeys also passed separately.

The new browser regression checks visible quotations, complete original document text and exact marked quotation; non-overlapping sheet/reader geometry at 1280px; changing the material tab while a source is open; restoring focus to the surviving status; switching directly to another source; retained unsaved assessment text; and named mobile dialogs at 1199, 850, 390 and 320px with keyboard focus, Tab, Escape and restored trigger focus. Captures: artifacts/contribution-source-access/desktop.png and mobile-390.png. These are full-page captures of sticky/fixed surfaces; the ordinary viewport and assertions establish actual panel geometry.

The initial focused test exposed the shared centered-dialog entrance translation before the compact reader settled. This scoped reader now disables that entrance animation and clears the inherited translation variables, following the existing host filter-dialog approach. The corrected focused run and final full gate passed.

The in-app browser inspected the human's completed Lena trial, confirmed stored choices/justifications remained visible and unavailable for editing, and opened the full answer with its cited text highlighted. The prior guided trial remains a rehearsal, not independent research.

Separate review covered role/source binding, unchanged ownership and stage operations, stable record/form mounting, keyboard close/fallback, reader-only scrolling, legacy presentation defaults, local export metadata, source-only omissions and source-kit integrity. No known scoped implementation blocker remains. Human review on 2026-12-12 accepted the revised source access (response: “Teraz jest ok”). This is interface acceptance, not a measured recruitment improvement.

Files: src/features/prototype/contribution-sources.tsx, contribution-view.tsx, recruiting-application.tsx, application-record.tsx, contribution.ts, model.ts, src/app/contribution.css, focused unit/browser regressions, FEATURES.md and docs/design-system/RECORDS.md. Live AI remains outside this change.
