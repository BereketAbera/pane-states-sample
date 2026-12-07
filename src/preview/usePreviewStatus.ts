import { computed, watch, type Ref } from "vue";
import { describePreview, type PreviewStore, type ProbeResult } from "./status";

// The composable both panes use: the status to show, and one place that runs its button.
// In a real codebase restart() and retry() would be the store's existing actions, not callbacks.
export function usePreviewStatus(
  probe: Ref<ProbeResult>,
  store: PreviewStore,
  actions: { restart: () => void; retry: () => void },
) {
  // A new answer that is not "pending" ends the restart: ready, no access, or a second failure.
  // Without this a restart that fails again would sit on "restarting" for good.
  watch(probe, (p) => { if (p.kind !== "pending") store.restartRequested = false; });
  const status = computed(() => describePreview(probe.value, store));
  function run() {
    const a = status.value.action;
    if (!a) return;
    if (a.kind === "restart") { store.restartRequested = true; actions.restart(); }
    else actions.retry();
  }
  return { status, run };
}
