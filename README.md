# DoRoboty.ai — AIPH3 prototype

A frontend-only job marketplace for participants to extend and test. Built with React, TypeScript and Vite, using Base UI components. The required visual direction for new and changed screens is the accepted Poster People design system.

## Design system — start here for UI work

Read [project integration instructions](docs/design-system/README.md), [host implementation rules](docs/design-system/IMPLEMENTATION.md) and [application acceptance checklist](docs/design-system/VERIFICATION.md), then [design.md](docs/design-system/agent-kit/design.md), [component API](docs/design-system/agent-kit/components/API.md) and the relevant [human documentation](docs/design-system/agent-kit/reference/index.html). The complete 67-file kit is stored under docs/design-system/agent-kit, including reusable CSS/JS, component states, listing/offer examples, screenshots, Geist Serif with license and illustration. No other chat or global skill is required.

```sh
npm run design-system:check
npm run design-system:dev
```

With Node 24, the first command verifies the preserved kit and examples; the second serves a separate local preview at http://127.0.0.1:8952/. No kit installation is needed. The main app uses port 3001 as below.

Build UI from this system, adapting its anatomy and visual roles into the existing React/Base UI components and host tokens. Preserve application behavior and hash routing; do not replace product state with the standalone demo fixtures/controllers. The application has a host adaptation. For every UI task, compare the affected anatomy, type roles, state and keyboard behavior with the reference; passing kit checks alone does not establish visual acceptance. See the integration guide for exact reading order, assets, React mapping, responsive rules and verification. AGENTS.md and CLAUDE.md enforce the same direction.

## Run

Requirements: **Node.js 24 and npm**.

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:3001. No environment file, account, database or additional service is required. Package installation requires access to the npm registry.

Select Anna or Marek as a candidate, Karolina or Tomasz as an employer, or the instructor. Publish a job, apply, switch person and record the employer decision. Changes survive reload in this browser; settings provide export, import and reset. AI and scores simulate prepared scenarios. Use example CVs only.

## Optional browser analytics

PostHog is opt-in per build: copy .env.example to .env.local and set VITE_PUBLIC_POSTHOG_KEY and VITE_PUBLIC_POSTHOG_HOST from the intended PostHog project. These are public browser configuration, never a personal or secret API key. Leave either value empty for no analytics requests. Set the same values in Vercel before building a new release; environment changes do not update an existing static deployment.

The SDK tracks sanitized route templates and successful save/draft/submit/stage/withdraw/publish operation names. It enables structural click/change/submit autocapture and locally bundled session replay. Input values and all displayed text are masked; potentially sensitive attributes are masked, files/media/embedded or editable content are blocked, and replay URLs/network details are dropped. Event URLs contain only route templates. Console logs, exceptions, heatmaps and remote extensions remain disabled. It excludes form text, CVs, notes, search values, record IDs and persona identification. Visit identifiers are kept in memory and change on reload. Browser delivery needs a human visit and separate confirmation in PostHog Activity. Participant packages include only the empty example, never .env.local.

When running the verification gate with a configured local environment, explicitly set both VITE_PUBLIC_POSTHOG_KEY and VITE_PUBLIC_POSTHOG_HOST to empty strings in the command environment so browser journeys do not send events to the real project. No SDK bot-filter bypass is used.

## Build and verify

```sh
npm run build
npm run preview
./scripts/verify
```

The static output is dist/. Browser checks require an already provisioned Playwright Chromium; starting the app never installs it. See [participant guide](docs/PARTICIPANT_GUIDE.md), [architecture](docs/architecture.md), [current features](FEATURES.md) and [case protocol](docs/case/CASE_PROTOCOL.md).

Local Vercel preparation is documented in [the release guide](docs/VERCEL_RELEASE.md). The selected demonstration can be retained with `npm run release:prepare -- demo-1`, verified with `npm run release:verify -- demo-1` and recovered in an isolated local trial with `npm run release:restore-check -- demo-1`. These commands never deploy or link an account; publishing remains a separate authorized step.

To distribute a baseline participant package, run npm run package:participant -- /absolute/output/directory. This excludes Git history and instructor source material. Never distribute this repository’s history as a stage-safe packet.

## Local project context

This checkout is developed in C:/Users/Kamil/Documents/Code - Projects/Prototype-DorobotyAI. Discovery, decisions and research summaries live separately in [Second Brain](C:/Users/Kamil/Documents/super-brain-main/3-Projects/doroboty-ai/prototypes/README.md). Publication media are local, ignored files under artifacts/publication/2026-12-12. See [the relocation record](docs/tasks/local-folder-relocation.md). These local links describe this workstation; they are not required to build or run the app on another computer.
