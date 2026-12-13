import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import posthog from "posthog-js";
import { PostHogErrorBoundary, PostHogProvider } from "@posthog/react";
import { App } from "./features/prototype/app";
import "./app/globals.css";

// Read the token without a fallback: when it is missing, skip init and render the app without PostHog.
const posthogToken = import.meta.env.VITE_POSTHOG_PROJECT_TOKEN?.trim();

if (posthogToken) {
  posthog.init(posthogToken, {
    api_host: import.meta.env.VITE_POSTHOG_HOST,
    defaults: "2026-08-30",
    // Autocapture uncaught exceptions and unhandled promise rejections; render errors are caught by PostHogErrorBoundary below.
    capture_exceptions: true,
    // Structured logs go through posthog.logger only; console output is not forwarded.
    logs: {
      serviceName: "doroboty-ai-web",
      environment: import.meta.env.MODE,
    },
  });
  posthog.logger.info("app_started", { mode: import.meta.env.MODE });
} else if (import.meta.env.DEV) {
  console.error(
    "VITE_POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once VITE_POSTHOG_PROJECT_TOKEN is configured",
  );
}

const app = <App />;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {posthogToken ? (
      <PostHogProvider client={posthog}>
        <PostHogErrorBoundary>{app}</PostHogErrorBoundary>
      </PostHogProvider>
    ) : (
      app
    )}
  </StrictMode>,
);
