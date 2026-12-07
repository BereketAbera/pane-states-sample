import type { PreviewStore, ProbeResult } from "./preview/status";

export type Scenario = { id: string; label: string; probe: ProbeResult; store: PreviewStore };

// Mocked probe results, one per state. The tests and the screen both use this list.
export const scenarios: Scenario[] = [
  { id: "starting", label: "Starting", probe: { kind: "pending", waitedMs: 3_000 }, store: { restartRequested: false } },
  { id: "long-wait", label: "Long wait", probe: { kind: "pending", waitedMs: 45_000 }, store: { restartRequested: false } },
  { id: "restarting", label: "Restarting", probe: { kind: "pending", waitedMs: 1_000 }, store: { restartRequested: true } },
  { id: "failed", label: "Failed start", probe: { kind: "failed", message: "Error: listen EADDRINUSE: address already in use :::5173" }, store: { restartRequested: false } },
  { id: "no-access", label: "No access", probe: { kind: "forbidden" }, store: { restartRequested: false } },
  { id: "ready", label: "Ready", probe: { kind: "ready" }, store: { restartRequested: false } },
];
