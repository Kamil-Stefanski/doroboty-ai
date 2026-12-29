import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import type { CaptureResult } from "posthog-js";

const sdk = vi.hoisted(() => ({ init: vi.fn(), capture: vi.fn() }));
vi.mock("posthog-js", () => ({ default: sdk }));

beforeEach(() => {
  vi.resetModules();
  sdk.init.mockReset();
  sdk.capture.mockReset();
  vi.stubGlobal("window", { location: { origin: "https://example.test" } });
});
afterEach(() => vi.unstubAllGlobals());

describe("browser analytics boundaries", () => {
  it("preserves SDK project routing while removing private fields for both event types", async () => {
    const { sanitizeEvent } = await import("./posthog");
    for (const name of ["$pageview", "prototype_action"]) {
      const event: CaptureResult = {
        event: name,
        uuid: "wire-contract",
        properties: {
          token: "public-project-token",
          distinct_id: "random-visit-id",
          route: "/oferty",
          action: "submit",
          answer: "private answer",
          $referrer: "https://private.test/?secret=value",
        },
      };
      const result = sanitizeEvent(event);
      expect(result?.properties.token).toBe("public-project-token");
      expect(result?.properties.distinct_id).toBe("random-visit-id");
      expect(result?.properties).not.toHaveProperty("answer");
      expect(result?.properties).not.toHaveProperty("$referrer");
    }
  });

  it("stays off without complete configuration and isolates initialization failure", async () => {
    const analytics = await import("./posthog");
    expect(analytics.initializeAnalytics("", "")).toBe(false);
    expect(analytics.initializeAnalytics("public-token", "")).toBe(false);
    expect(analytics.initializeAnalytics("public-token", "http://example.test")).toBe(false);
    analytics.trackPageview("/");
    analytics.trackPrototypeAction("submit");
    expect(sdk.init).not.toHaveBeenCalled();
    expect(sdk.capture).not.toHaveBeenCalled();
    sdk.init.mockImplementation(() => {
      throw new Error("Unavailable");
    });
    expect(analytics.initializeAnalytics("public-token", "https://example.test")).toBe(false);
  });

  it("initializes once and disables automatic collection and persistent identity", async () => {
    const { initializeAnalytics } = await import("./posthog");
    initializeAnalytics("public-token", "https://example.test");
    initializeAnalytics("public-token", "https://example.test");
    expect(sdk.init).toHaveBeenCalledTimes(1);
    expect(sdk.init).toHaveBeenCalledWith(
      "public-token",
      expect.objectContaining({
        autocapture: false,
        capture_pageview: false,
        capture_exceptions: false,
        disable_session_recording: true,
        persistence: "memory",
        person_profiles: "never",
        disable_external_dependency_loading: true,
        advanced_disable_decide: true,
      }),
    );
  });

  it("deduplicates StrictMode effects while tracking later navigation and back", async () => {
    const analytics = await import("./posthog");
    analytics.initializeAnalytics("public-token", "https://example.test");
    analytics.trackPageview("/oferty");
    analytics.trackPageview("/oferty");
    analytics.trackPageview("/oferty/private-job-id");
    analytics.trackPageview("/oferty");
    expect(sdk.capture.mock.calls).toEqual([
      ["$pageview", { route: "/oferty" }],
      ["$pageview", { route: "/oferty/:slug" }],
      ["$pageview", { route: "/oferty" }],
    ]);
    expect(analytics.analyticsRoute("/unexpected/private-name")).toBe("/unknown");
    expect(analytics.analyticsRoute("/app/aplikacje/private-id/wyslano")).toBe(
      "/app/aplikacje/:id/wyslano",
    );
  });

  it("rebuilds outbound properties without URLs, form text, persona or person data", async () => {
    const { sanitizeEvent } = await import("./posthog");
    const event: CaptureResult = {
      event: "$pageview",
      uuid: "test",
      $set: { email: "private" },
      $set_once: { name: "private" },
      $unset: ["private-property"],
      properties: {
        route: "/oferty/:slug",
        distinct_id: "random-visit-id",
        $session_id: "random-session",
        $current_url: "https://example.test/?email=private#/oferty/my-name?q=private",
        $referrer: "https://private.test/?secret=value",
        $initial_current_url: "private",
        $session_entry_url: "private",
        $set: { email: "private" },
        $set_once: { name: "private" },
        answer: "private answer",
        cv: "private CV",
        activePersonId: "candidate-anna",
      },
    };
    expect(sanitizeEvent(event)?.properties).toEqual({
      route: "/oferty/:slug",
      distinct_id: "random-visit-id",
      $session_id: "random-session",
      app: "doroboty-ai",
      $pathname: "/oferty/:slug",
      $current_url: "https://example.test/#/oferty/:slug",
      $process_person_profile: false,
    });
    expect(event).not.toHaveProperty("$set");
    expect(event).not.toHaveProperty("$set_once");
    expect(event).not.toHaveProperty("$unset");
    expect(sanitizeEvent({ ...event, event: "$exception" })).toBeNull();
    expect(
      sanitizeEvent({
        ...event,
        event: "prototype_action",
        properties: { action: "private text" },
      }),
    ).toBeNull();
    expect(
      sanitizeEvent({ ...event, properties: { route: "/private-name" } })?.properties.route,
    ).toBe("/unknown");
  });

  it("accepts only fixed operation names and never propagates capture failures", async () => {
    const analytics = await import("./posthog");
    analytics.initializeAnalytics("public-token", "https://example.test");
    analytics.trackPrototypeAction("private text");
    expect(sdk.capture).not.toHaveBeenCalled();
    analytics.trackPrototypeAction("submit");
    expect(sdk.capture).toHaveBeenCalledWith("prototype_action", {
      action: "submit",
      route: "/unknown",
    });
    sdk.capture.mockImplementation(() => {
      throw new Error("Blocked");
    });
    expect(() => analytics.trackPrototypeAction("submit")).not.toThrow();
    expect(() => analytics.trackPageview("/app")).not.toThrow();
  });
});
