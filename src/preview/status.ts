// One place that turns a probe result and the store state into what a pane shows.
// Both panes read this, so they cannot drift apart.
export type ProbeResult =
  | { kind: "ready" }
  | { kind: "pending"; waitedMs: number }
  | { kind: "forbidden" }
  | { kind: "failed"; message: string };

export type PreviewStore = { restartRequested: boolean };

export type PaneState = "ready" | "starting" | "long-wait" | "restarting" | "no-access" | "failed";

export type PaneStatus = {
  state: PaneState;
  title: string;
  detail: string | null;
  action: { kind: "restart" | "retry"; label: string } | null;
  busy: boolean;
};

export const LONG_WAIT_MS = 20_000;

export function describePreview(probe: ProbeResult, store: PreviewStore): PaneStatus {
  if (probe.kind === "ready") return { state: "ready", title: "Preview is running", detail: null, action: null, busy: false };
  if (probe.kind === "forbidden")
    return { state: "no-access", title: "You don't have access to this devbox", detail: "Ask the workspace owner to share it with you.", action: null, busy: false };
  // A restart was asked for and no new answer has come yet. The probe result on hand is the old one,
  // so show "restarting". usePreviewStatus() clears the flag when the next real answer arrives.
  if (store.restartRequested) {
    const slow = probe.kind === "pending" && probe.waitedMs >= LONG_WAIT_MS;
    return slow
      ? { state: "restarting", title: "Restarting the dev server", detail: "This is taking longer than usual.", action: { kind: "retry", label: "Retry" }, busy: true }
      : { state: "restarting", title: "Restarting the dev server", detail: "This usually takes a few seconds.", action: null, busy: true };
  }
  if (probe.kind === "failed")
    return { state: "failed", title: "The dev server failed to start", detail: probe.message, action: { kind: "restart", label: "Restart dev server" }, busy: false };
  if (probe.kind === "pending" && probe.waitedMs >= LONG_WAIT_MS)
    return { state: "long-wait", title: "Preview service is starting in devbox", detail: "This is taking longer than usual.", action: { kind: "retry", label: "Retry" }, busy: true };
  return { state: "starting", title: "Preview service is starting in devbox", detail: null, action: null, busy: true };
}
