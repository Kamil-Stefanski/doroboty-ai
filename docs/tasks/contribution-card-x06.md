# Contribution card and recruiter task (X06)

Slug: `contribution-card-x06`
Created: 2026-12-12

## Goal

Implement the accepted O01 → I01 → X06 scope: a recruiter attributes a candidate's work using either the submitted sources or the same sources plus a contribution card. This is a functional prototype walkthrough, not a completed customer experiment.

## Context

Reuse `/#/app/kandydaci`, `ApplicationDetail` company checks, `RecruitingApplication`, `ApplicationRecord`, `RecordSheet`, `CvAttachment`, Button, FormSelect, Textarea, PageTitle and local Zod/state/storage operations. Existing fixtures cover product roles; add a separate, opt-in synthetic Build recruitment at BrightLabs, with Karolina as recruiter. Preserve all existing records and baseline historical evidence.

Poster People sources: C01 actions, C02/C03 labelled controls, C19 status, C22 reading content and the existing host record/tabs recipe. New card, source disclosures and attribution form are scoped host compositions: Geist Serif 400, paper/white/ink/pink, one contour/r24, existing control/focus behavior. Keep the 67-file kit immutable. Compare the reference catalog on 8952 with the app on 3001.

## Plan

- [x] Review routes, snapshots, domain operations and design-system guides.
- [x] Add additive scenario preparation, source-bound cards, fixed trial variants and validated local answers/timing.
- [x] Integrate the card into the authorized employer record; preserve ordinary candidate/employer flows.
- [x] Add focused domain/browser regressions and run verification.
- [x] Walk through the task as Karolina on desktop/mobile; document actual evidence and limitations.

## Acceptance Criteria

- [x] Two synthetic Build applications cover explicit ownership and genuinely missing ownership information.
- [x] Both variants have identical role/CV/answer/portfolio/tasks; source-only does not mount the card.
- [x] Every card claim points to an exact submitted source; mismatched snapshots cannot reuse the card.
- [x] A recruiter chooses candidate/team/unknown for each activity and supplies a basis; incomplete submission explains the error and retains work.
- [x] Drafts, variant, timestamps and final answers survive reload and export/import. Completed answers cannot be silently replaced.
- [x] Other companies and candidates cannot mutate employer trials. Scenario preparation is opt-in and idempotent, without replacing existing work.
- [x] Keyboard tabs/disclosures/selects, source visibility, focus after save, long text and 1280/390/320px layouts are checked.
- [x] Run `./scripts/verify` / its Windows equivalent `npm run check`; report actual browser provisioning limitations if present.

## Files / Areas

`src/features/prototype/`, `src/app/contribution.css`, `FEATURES.md`, focused unit and browser tests, this task record and moderator scenario guide.

## Risks

The card organizes declarations; it does not authenticate experience or recommend hiring. Prepared examples and a coding-agent walkthrough do not establish research effectiveness. Do not expose the answer key or import instructor discovery history into the runtime. Browser role selection is a simulation.

## Handoff Notes

Current X06 cards are manually curated from fictional source packets. **The intended product will use AI responses to prepare the card draft**, then the candidate reviews, edits and explicitly approves what is shared. No live AI is wired in this task, no API key is stored in the frontend, and X06 does not measure AI output quality. A later integration must validate structured output, bind every claim to a source, preserve unknowns and require candidate approval. Candidate review is the separate X07 scope.

## Executed verification and separate review

On 2026-12-12, the complete Windows equivalent of scripts/verify passed with PLAYWRIGHT_CHANNEL=chrome and Node 24.22.3/npm 11.19.1: formatting, immutable 67-file kit verification and six renderer tests, lint, types, 33 unit tests, baseline packet verification, static build and 36 browser journeys. The installed Chrome was used without installing browser binaries or OS dependencies. The optional channel environment setting preserves default Playwright Chromium behavior when unset.

The initial Chrome gate passed 34/36 journeys; the two existing PDF tests counted Chrome's bundled PDF viewer URLs as external traffic. Their detector now excludes only that known local extension and chrome://resources/; real remote requests remain failures. The final full gate exited 0. Logs: artifacts/contribution-x06-check-final.log.

Focused journeys exercise both variants, exact source disclosure, incomplete completion, keyboard Home/End, material/form retention, explicit draft/reload, original timing, completion focus/immutability, export and other-company denial. Widths checked: 1280, 1100, 951, 950, 850, 701, 700, 600, 390 and 320px. Tab bounding boxes are checked in addition to document overflow. Card H3 is Geist Serif, 26px/400. Captures: artifacts/contribution-x06/desktop.png and mobile-320.png.

A separate review inspected domain ownership, legacy state/defaults, exact source binding, participant variant consistency, score/stage omissions and shared candidate/employer consumers. Scoped findings are closed by the executed checks. The immutable reference catalog was opened on 8952 before implementation; source control/type/surface roles were compared with the existing host record and final desktop/mobile captures. This is a host composition, not a new canonical source-kit screen or a full WCAG audit. Existing unrelated company-page findings in STATUS.md remain open.

The Codex in-app browser walkthrough used Karolina, prepared the scenario, opened Lena's card, expanded a source, attributed the three activities, saved a draft, reloaded and completed the assessment. The saved rehearsal is labelled PROBA-CODEX-KARTA. Focus moved to the completed heading and the answers became unavailable for editing. One stale browser tab stopped responding; creating a fresh tab in the same browser restored the walkthrough. No customer session was conducted.

The moderator protocol and runtime-excluded scoring key are in contribution-card-x06-scenario.md. Live AI generation/candidate approval remain future product work as described above.
