# Enable masked browser capture and replay

## Intent

The user explicitly requested enabling autocapture and session replay in the application, masking form contents, pushing the change to GitHub and deploying it to the existing public Vercel project. Both project switches are already enabled; application SDK opt-outs currently prevent capture.

## Acceptance criteria

- Enable click/change/submit autocapture while excluding element text, input values, arbitrary attributes and clipboard contents from event payloads. Preserve public token/session routing and existing explicit operation events.
- Enable session recording with input and DOM text masking. Mask potentially sensitive attributes, block file inputs and embedded CV/media/editable content, and redact replay/network URLs. Do not capture network headers/bodies, console messages, canvas or exception text.
- Bundle the recorder locally. Keep unrelated remote extensions, surveys, exceptions, heatmaps and web experiments disabled; do not identify simulated personas or persist visitor identifiers.
- Verify actual installed-SDK autocapture and recorder masking using synthetic canary strings and an isolated fake ingestion host. No automated test may send to the real project.
- Update the Polish privacy paragraph using its existing C22 reading composition; no new styles or kit changes. Read the required Poster People/host guidance and compare relevant privacy-page desktop/mobile behavior.
- Update FEATURES.md SYS-03 and related documentation, run ./scripts/verify, perform a separate review, push without force and deploy a new immutable static release.
- Verify production file identity and distinguish enabled recording from confirmed real-user replay ingestion.

## Privacy decisions

Mask all DOM text, not just live inputs, because submitted answers, CVs and notes are also displayed as ordinary page text. Preserve only structural autocapture element metadata. Recorded file/media/embed surfaces are blocked. Remote project defaults must not silently enable console or payload collection. The test fixture may bypass bot filtering only with its fake host and token; product bot filtering remains unchanged.

## Results

- Enabled masked click/change/submit capture and locally bundled replay. Preserved already-masked $snapshot protocol fields in the event allowlist; the previous filter would otherwise discard recordings. No operation, persistence schema, role or route changes.
- The installed-SDK Chromium test uses a fake key and an intercepted posthog.invalid host. It checks decompressed initial pageviews, structural autocapture, full snapshots and input mutations. Synthetic canaries in input/textarea/password/selection text, displayed notes, attributes, file name, console, query/hash and record path are absent from transport. Recorder startup and nonempty snapshot delivery are required assertions, not inferred from config. No test data reaches the real project.
- Full ./scripts/verify passed with public analytics env values empty: formatting, unchanged 67-file kit integrity and six renderer tests, lint, types, 48 unit tests, baseline packet validation, production build and 43 Chromium journeys. Node 24.22.3 and provisioned Chrome. Build reports the existing Zod annotation warnings and the larger bundled-recorder chunk warning; neither is a failed check.
- Separate review: checked the outbound event/snapshot allowlists, memory identity, static-only preserved rendering attributes, blocked file/media/editable surfaces, remote extension/log suppression and public-only release boundary. Imported scenario data does not supply classes or stylesheets. The privacy paragraph retains existing C22 markup/styles; FEATURES.md PUB-09/SYS-03 and engineering docs reflect the behavior.
- Rechecked project 397759: autocapture_opt_out=false and session_recording_opt_in=true. These existing project-wide switches were not changed.
- Source commit d12b7138964f2a0b21ac18d7f8495f5909bb7025 was pushed to GitHub main. A fresh build used the existing project 397759 public key and EU host. The immutable posthog-3 copy contains 35 static files, 16,531,002 bytes; release:verify passed. Historical copies were preserved. The manifest's dirty flag reflects unrelated pre-existing untracked readiness HTML reports; those files were neither committed nor deployed.
- Production deployment dpl_7rwCbD2Qfu92k55siEHSSpjNMyMf is READY. Stable address: https://doroboty-ai-demo-roan.vercel.app; immutable deployment: https://doroboty-ai-demo-19g72zxhy-zaczynai.vercel.app. Only changed public JS/HTML blobs were uploaded; compilation/install were disabled on Vercel and the existing content-addressed public assets reused.
- Anonymous HTTPS verification matched all 35 file hashes (and root HTML) and confirmed five non-public paths return 404. Public smoke passed home/deep link, draft/submit/employer-stage persistence, keyboard tab, export/import and two-tab handover without page errors. Privacy text was checked at 1280/390/320px without horizontal overflow; desktop and narrow screenshots were separately reviewed. Evidence stays in ignored artifacts/publication/posthog3-public-file-check.json, posthog3-smoke.json and posthog3-privacy-*.png.
- Public automated smoke blocked all PostHog traffic and did not seed real analytics. A real user's first new autocapture/replay ingestion remains a separate check after reloading the public site. Enabled SDK settings, fake-host transport verification and real-project ingestion are distinct evidence.

## References

- [PostHog replay privacy controls](https://posthog.com/docs/session-replay/privacy)
- [Installed JavaScript SDK configuration contract](https://posthog.com/docs/libraries/js/1.x.x)
- [Replay status troubleshooting](https://posthog.com/docs/session-replay/troubleshooting)
