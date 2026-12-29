export type DiagnosticCode = "render-failed" | "save-failed" | "storage-conflict";
const recent: { code: DiagnosticCode; at: string }[] = [];

// Keep only fixed codes and timestamps, in memory. Never accept exception messages or form text.
export function recordDiagnostic(code: DiagnosticCode) {
  recent.push({ code, at: new Date().toISOString() });
  if (recent.length > 10) recent.shift();
}
export function diagnosticSummary() {
  return (
    recent.map(({ code, at }) => `${at} ${code}`).join("\n") || "Brak zarejestrowanych zdarzeń."
  );
}
