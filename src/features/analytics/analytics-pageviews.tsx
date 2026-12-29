import { useEffect } from "react";
import { useLocation } from "react-router";
import { trackPageview } from "./posthog";

export function AnalyticsPageviews() {
  const { pathname } = useLocation();
  useEffect(() => trackPageview(pathname), [pathname]);
  return null;
}
