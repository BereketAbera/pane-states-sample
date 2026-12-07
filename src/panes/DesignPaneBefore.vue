<script setup lang="ts">
// The design pane as the post describes it today: it only knows "starting", with a retry.
import MiniApp from "./MiniApp.vue";
import type { ProbeResult } from "../preview/status";
defineProps<{ probe: ProbeResult }>();
defineEmits<{ retry: [] }>();
</script>

<template>
  <section class="pane pane-old" aria-label="Design pane, before">
    <header class="pane-head"><span class="pane-name">Design</span><span class="addr">as it behaves today</span><span class="chip chip-old">before</span></header>
    <div v-if="probe.kind === 'ready'" class="frame frame-design"><MiniApp design /></div>
    <div v-else class="status" role="status">
      <span class="spinner" aria-hidden="true" />
      <p class="title">Preview service is starting in devbox</p>
      <button type="button" class="btn btn-quiet" @click="$emit('retry')">Retry</button>
    </div>
  </section>
</template>
