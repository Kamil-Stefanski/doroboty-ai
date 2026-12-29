import posthog, { type CaptureResult, type PostHogConfig } from "posthog-js";
import "posthog-js/dist/posthog-recorder";
import { matchPath } from "react-router";
import { PRIVATE_REPLAY_SELECTOR, replayPrivacy } from "./privacy";

const routes = [
  "/",
  "/oferty",
  "/oferty/:slug",
  "/firmy/:slug",
  "/metodologia",
  "/polityka-prywatnosci",
  "/auth/:mode",
  "/aplikuj/:slug",
  "/app",
  "/app/onboarding",
  "/app/profil",
  "/app/profil/podglad",
  "/app/zapisane",
  "/app/aplikacje",
  "/app/aplikacje/:id",
  "/app/aplikacje/:id/wyslano",
  "/app/oferty",
  "/app/oferty/:id",
  "/app/organizacja",
  "/app/kandydaci",
  "/app/kandydaci/:id",
  "/app/badanie-wkladu",
  "/app/case",
  "/app/settings",
];
const actions = ["toggle_saved", "draft", "submit", "stage", "withdraw", "publish"] as const;
const safeProperties = [
  "token", // Public SDK project routing, required by ingestion.
  "distinct_id",
  "$session_id",
  "$window_id",
  "$device_id",
  "$lib",
  "$lib_version",
  "$browser",
  "$browser_version",
  "$os",
  "$os_version",
  "$device_type",
  "$screen_height",
  "$screen_width",
  "$viewport_height",
  "$viewport_width",
  "$process_person_profile",
  "$is_identified",
  "$config_defaults",
];

export function analyticsRoute(pathname: string): string {
  return routes.find((route) => matchPath(route, pathname)) ?? "/unknown";
}

// Rebuild outbound properties rather than trying to enumerate sensitive fields.
export function sanitizeEvent(event: CaptureResult | null): CaptureResult | null {
  if (
    !event ||
    !["$pageview", "prototype_action", "$autocapture", "$snapshot"].includes(event.event)
  )
    return null;
  const source = event.properties;
  if (event.event === "$snapshot") {
    // rrweb has already applied replayPrivacy. Preserve its protocol payload, not arbitrary event properties.
    event.properties = Object.fromEntries(
      [...safeProperties, "$snapshot_bytes", "$snapshot_data"]
        .filter((key) => key in source)
        .map((key) => [key, source[key]]),
    );
    event.properties.$snapshot_host = window.location.host;
    delete event.$set;
    delete event.$set_once;
    delete event.$unset;
    return event;
  }
  const route = routes.includes(source.route) ? source.route : currentRoute;
  if (event.event === "prototype_action" && !actions.includes(source.action)) return null;
  if (event.event === "$autocapture" && !["click", "change", "submit"].includes(source.$event_type))
    return null;
  event.properties = Object.fromEntries(
    safeProperties.filter((key) => key in source).map((key) => [key, source[key]]),
  );
  Object.assign(event.properties, {
    app: "doroboty-ai",
    route,
    $pathname: route,
    $current_url: `${window.location.origin}/#${route}`,
    $process_person_profile: false,
  });
  if (event.event === "prototype_action") event.properties.action = source.action;
  if (event.event === "$autocapture") {
    event.properties.$event_type = source.$event_type;
    event.properties.$elements = Array.isArray(source.$elements)
      ? source.$elements.slice(0, 20).flatMap((element: Record<string, unknown>) => {
          const tag = element?.tag_name;
          if (
            typeof tag !== "string" ||
            !/^(a|button|input|textarea|select|option|label|form|span|div|p|main|nav|section|article|header|footer|body|html|svg|path|ul|ol|li|h[1-6])$/.test(
              tag,
            )
          )
            return [];
          return [
            {
              tag_name: tag,
              ...Object.fromEntries(
                ["nth_child", "nth_of_type"].flatMap((key) => {
                  const value = element[key];
                  return typeof value === "number" && Number.isInteger(value) && value >= 0
                    ? [[key, value]]
                    : [];
                }),
              ),
            },
          ];
        })
      : [];
  }
  delete event.$set;
  delete event.$set_once;
  delete event.$unset;
  return event;
}

let initialized = false;
let lastPathname: string | undefined;
let currentRoute = "/unknown";

export function initializeAnalytics(
  key = import.meta.env.VITE_PUBLIC_POSTHOG_KEY,
  host = import.meta.env.VITE_PUBLIC_POSTHOG_HOST,
): boolean {
  if (initialized) return true;
  if (!key || !host) return false;
  try {
    const url = new URL(host);
    if (url.protocol !== "https:" || url.username || url.password) return false;
    const config: Partial<PostHogConfig> = {
      api_host: host,
      defaults: "2026-08-30",
      persistence: "memory",
      person_profiles: "never",
      internal_or_test_user_hostname: null,
      autocapture: {
        dom_event_allowlist: ["click", "change", "submit"],
        capture_copied_text: false,
        capture_value_css_selector_allowlist: [],
        css_selector_ignorelist: [
          ".ph-no-autocapture",
          "[data-ph-no-autocapture]",
          PRIVATE_REPLAY_SELECTOR,
        ],
      },
      mask_all_text: true,
      mask_all_element_attributes: true,
      capture_pageview: false,
      capture_pageleave: false,
      capture_exceptions: false,
      capture_performance: false,
      capture_heatmaps: false,
      rageclick: false,
      disable_session_recording: false,
      session_recording: replayPrivacy,
      enable_recording_console_log: false,
      logs: { captureConsoleLogs: false, beforeSend: () => null },
      disable_surveys: true,
      disable_conversations: true,
      disable_web_experiments: true,
      disable_external_dependency_loading: true,
      advanced_disable_feature_flags: true,
      advanced_disable_flags: false,
      get_current_url: () => `${window.location.origin}/`,
      before_send: sanitizeEvent,
    };
    posthog.init(key, config);
    initialized = true;
  } catch {
    // Analytics failure must never interrupt editing or recovery.
  }
  return initialized;
}

export function trackPageview(pathname: string): void {
  currentRoute = analyticsRoute(pathname);
  if (!initialized || lastPathname === pathname) return;
  try {
    posthog.capture("$pageview", { route: currentRoute });
    lastPathname = pathname;
  } catch {
    // Keep navigation usable when analytics is unavailable.
  }
}

export function trackPrototypeAction(action: string): void {
  if (!initialized || !actions.some((allowed) => allowed === action)) return;
  try {
    posthog.capture("prototype_action", { action, route: currentRoute });
  } catch {
    // Telemetry is independent of the successful local operation.
  }
}
