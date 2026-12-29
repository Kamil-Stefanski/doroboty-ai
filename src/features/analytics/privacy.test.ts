import { afterEach, describe, expect, it, vi } from "vitest";
import { maskReplayAttribute, PRIVATE_REPLAY_SELECTOR, replayPrivacy } from "./privacy";

afterEach(() => vi.unstubAllGlobals());

describe("replay privacy", () => {
  it("masks content and labels, blocks files/media, and drops network details", () => {
    expect(replayPrivacy.maskAllInputs).toBe(true);
    expect(replayPrivacy.maskTextSelector).toBe("*");
    expect(replayPrivacy.maskInputFn?.("PRIVATE_CANARY")).toBe("[ukryte]");
    expect(replayPrivacy.maskTextFn?.("PRIVATE_CANARY")).not.toContain("PRIVATE_CANARY");
    expect(replayPrivacy.selectMaskingFn?.({} as HTMLSelectElement)).toBe("masked");
    expect(replayPrivacy.recordBody).toBe(false);
    expect(replayPrivacy.recordHeaders).toBe(false);
    expect(replayPrivacy.recordCrossOriginIframes).toBe(false);
    expect(replayPrivacy.captureCanvas?.recordCanvas).toBe(false);
    expect(replayPrivacy.maskCapturedNetworkRequestFn?.({} as never)).toBeNull();
    for (const selector of [
      'input[type="file"]',
      "iframe",
      "object",
      "canvas",
      "[contenteditable]",
    ])
      expect(PRIVATE_REPLAY_SELECTOR).toContain(selector);
    for (const attribute of ["value", "name", "id", "title", "aria-label", "data-answer", "style"])
      expect(maskReplayAttribute(attribute, "PRIVATE_CANARY")).toBe("[ukryte]");
  });

  it("retains host styles and static assets without recording arbitrary URLs", () => {
    vi.stubGlobal("window", { location: { origin: "https://example.test" } });
    expect(maskReplayAttribute("class", "prototype-panel")).toBe("prototype-panel");
    expect(maskReplayAttribute("src", "/assets/people.png")).toBe(
      "https://example.test/assets/people.png",
    );
    for (const value of [
      "/#/app/aplikacje/private-id",
      "/assets/file.png?q=private",
      "https://other.test/private.png",
      "/cv/private.pdf",
    ])
      expect(maskReplayAttribute("href", value)).toBe("[ukryte]");
  });
});
