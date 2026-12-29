# Separate the prototype checkout from Second Brain

Created: 2026-12-13

## Goal

Move the complete existing checkout to `C:/Users/Kamil/Documents/Code - Projects/Prototype-DorobotyAI`, preserving Git history, all working changes, dependencies and local artifacts. Keep research, decisions and concise project records in Second Brain, with links to the external checkout.

## Acceptance criteria

- Preserve every existing tracked and untracked source file, Git HEAD and pre-existing working-tree changes.
- Move publication media and capture tooling under the ignored `artifacts/publication/` directory in the checkout.
- Leave no second editable application checkout or media-generation scripts in the Second Brain project.
- Verify the application from its new working directory and retain the localhost origin and port so browser-local data remains available.
- Record the new code/media paths in Second Brain. The existing Codex project source-folder entry must be updated through the app UI; filesystem relocation alone does not update it.

## Scope

No product behavior changes. FEATURES.md was reviewed and does not need a behavior-register update for this relocation. The existing project evidence and append-only log retain their historical meaning.

## Verification

Completed 2026-12-13. Preserved and SHA-256 verified all 19,688 checkout files (including Git and ignored files), then removed the old checkout. Git HEAD remains 81682a8; Git connectivity checks passed and all existing working changes remain. Moved and verified 217 publication files under artifacts/publication. The first Windows Move-Item attempt moved only some files; the verified merge-copy recovered the complete checkout before cleanup.

The full npm run check gate passed from the new directory using PLAYWRIGHT_CHANNEL=chrome: formatting, immutable design-system checks and six kit tests, lint, TypeScript, 34 unit tests, baseline packaging, build and 37 browser tests. The development server uses the same http://127.0.0.1:3001 origin. Existing browser state was not reset.

Project context stays in [Second Brain](C:/Users/Kamil/Documents/super-brain-main/3-Projects/doroboty-ai/prototypes/README.md). After the user updated Edit project, the Codex project entry was checked on 2026-12-13: its primary and only source folder is C:/Users/Kamil/Documents/Code - Projects/Prototype-DorobotyAI, and the project is in AI Heros. The old source-folder reference has been removed. A fresh HTTP check returned 200 for both the app and its main source module.
