import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./features/prototype/app";
import { AppErrorBoundary } from "./features/prototype/error-boundary";
import "./app/globals.css";
import { initializeAnalytics } from "./features/analytics/posthog";
initializeAnalytics();
createRoot(document.getElementById("root")!, { onCaughtError: () => undefined }).render(
  <StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </StrictMode>,
);
