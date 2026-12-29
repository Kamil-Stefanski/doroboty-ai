import posthog, { type CaptureResult, type PostHogConfig } from "posthog-js";
import { matchPath } from "react-router";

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
  if (!event || !["$pageview", "prototype_action"].includes(event.event)) return null;
  const source = event.properties;
  const route = routes.includes(source.route) ? source.route : "/unknown";
  if (event.event === "prototype_action" && !actions.includes(source.action)) return null;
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
      autocapture: false,
      capture_pageview: false,
      capture_pageleave: false,
      capture_exceptions: false,
      capture_performance: false,
      capture_heatmaps: false,
      rageclick: false,
      disable_session_recording: true,
      enable_recording_console_log: false,
      disable_surveys: true,
      disable_external_dependency_loading: true,
      advanced_disable_feature_flags: true,
      advanced_disable_decide: true,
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
