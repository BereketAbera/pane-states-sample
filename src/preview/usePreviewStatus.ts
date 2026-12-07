import { computed, type Ref } from "vue";
import { describePreview, type PreviewStore, type ProbeResult } from "./status";

// The composable both panes use: the status to show, and the one restart and retry action.
export function usePreviewStatus(
  probe: Ref<ProbeResult>,
  store: PreviewStore,
  actions: { restart: () => void; retry: () => void },
) {
  const status = computed(() => describePreview(probe.value, store));
  function run() {
    const a = status.value.action;
    if (!a) return;
    if (a.kind === "restart") { store.restartRequested = true; actions.restart(); }
    else actions.retry();
  }
  return { status, run };
}
