import type { SessionRecordingOptions } from "posthog-js";

export const PRIVATE_REPLAY_SELECTOR =
  'input[type="file"], iframe, object, embed, canvas, video, audio, [contenteditable], [data-ph-private]';

const renderAttributes = new Set(["class", "_cssText", "rel", "as", "crossorigin"]);
const booleanAttributes = new Set([
  "aria-hidden",
  "aria-expanded",
  "aria-selected",
  "aria-pressed",
  "aria-disabled",
]);

export function maskReplayAttribute(name: string, value: string): string {
  // Classes and stylesheets are host-owned, never derived from imported scenario text.
  if (renderAttributes.has(name)) return value;
  if (booleanAttributes.has(name) && ["true", "false"].includes(value)) return value;
  if (["width", "height", "viewBox"].includes(name) && /^[\d.\s%-]+$/.test(value)) return value;
  if (["src", "href"].includes(name)) {
    try {
      const url = new URL(value, window.location.origin);
      if (
        url.origin === window.location.origin &&
        !url.search &&
        !url.hash &&
        /^\/(assets|company-logos)\/[a-zA-Z0-9._/-]+\.(css|png|svg|woff2)$/.test(url.pathname)
      )
        return url.href;
    } catch {
      /* Invalid and non-resource URLs are masked. */
    }
  }
  return "[ukryte]";
}

export const replayPrivacy: SessionRecordingOptions = {
  maskAllInputs: true,
  maskTextSelector: "*",
  maskTextFn: (text) => text.replace(/\S/g, "*"),
  maskInputFn: () => "[ukryte]",
  selectMaskingFn: () => "masked",
  maskAttributeFn: maskReplayAttribute,
  blockSelector: PRIVATE_REPLAY_SELECTOR,
  recordHeaders: false,
  recordBody: false,
  recordCrossOriginIframes: false,
  captureCanvas: { recordCanvas: false },
  captureJsonLd: false,
  collectFonts: false,
  slimDOMOptions: { script: true, comment: true },
  // The same hook also redacts snapshot page URLs. No raw URL or network payload leaves the page.
  maskCapturedNetworkRequestFn: () => null,
};
