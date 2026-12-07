<script setup lang="ts">
import { toRef } from "vue";
import PaneStatusView from "./PaneStatusView.vue";
import MiniApp from "./MiniApp.vue";
import { usePreviewStatus } from "../preview/usePreviewStatus";
import type { PreviewStore, ProbeResult } from "../preview/status";

const props = defineProps<{ probe: ProbeResult; store: PreviewStore }>();
const emit = defineEmits<{ restart: []; retry: [] }>();
const { status, run } = usePreviewStatus(toRef(props, "probe"), props.store, {
  restart: () => emit("restart"),
  retry: () => emit("retry"),
});
</script>

<template>
  <section class="pane" aria-label="Design pane">
    <header class="pane-head">
      <span class="pane-name">Design</span>
      <span class="addr"><span class="addr-dot" :data-state="status.state" aria-hidden="true" />devbox-3f2a · localhost:5173</span>
      <span class="chip" :data-state="status.state">{{ status.state }}</span>
    </header>
    <div v-if="status.state === 'ready'" class="frame frame-design" aria-label="Running app"><MiniApp design /></div>
    <PaneStatusView v-else :status="status" @run="run" />
  </section>
</template>
