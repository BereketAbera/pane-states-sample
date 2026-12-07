<script setup lang="ts">
import { onMounted, onUnmounted, reactive, ref } from "vue";
import Gallery from "./Gallery.vue";
import PreviewPane from "./panes/PreviewPane.vue";
import DesignPane from "./panes/DesignPane.vue";
import DesignPaneBefore from "./panes/DesignPaneBefore.vue";
import { scenarios } from "./scenarios";
import type { ProbeResult } from "./preview/status";

const current = ref("failed");
const probe = ref<ProbeResult>(scenarios.find((s) => s.id === "failed")!.probe);
const store = reactive({ restartRequested: false });
const log = ref<string[]>([]);
const page = ref(location.hash === "#/states" ? "states" : "home");
const onHash = () => { page.value = location.hash === "#/states" ? "states" : "home"; };
onMounted(() => addEventListener("hashchange", onHash));
onUnmounted(() => removeEventListener("hashchange", onHash));
let timer: ReturnType<typeof setTimeout> | undefined;

function pick(id: string) {
  clearTimeout(timer);
  const s = scenarios.find((x) => x.id === id)!;
  current.value = id;
  probe.value = s.probe;
  store.restartRequested = s.store.restartRequested;
}
function restart() {
  log.value.unshift("restart requested (one action, shared by both panes)");
  current.value = "restarting";
  probe.value = { kind: "pending", waitedMs: 0 };
  clearTimeout(timer);
  timer = setTimeout(() => { store.restartRequested = false; probe.value = { kind: "ready" }; current.value = "ready"; log.value.unshift("probe answered: ready"); }, 2600);
}
function retry() {
  log.value.unshift("retry: probe asked again");
  probe.value = { kind: "pending", waitedMs: 0 };
  current.value = "starting";
}
</script>

<template>
  <header class="top">
    <strong>Pane states</strong>
    <nav class="nav"><a href="#/" :aria-current="page === 'home' ? 'page' : undefined">Try it</a><a href="#/states" :aria-current="page === 'states' ? 'page' : undefined">Every state</a><a href="https://github.com/BereketAbera/pane-states-sample">Source</a></nav>
    <span class="badge">Sample · mocked probe results</span>
  </header>
  <main v-if="page === 'states'"><Gallery /></main>
  <main v-else>
    <h1>The design pane now shows the same states as the preview pane</h1>
    <p class="lead">Pick a mocked probe result. Both panes read one composable, so the text and the buttons always match. The third pane is the design pane as it behaves today, for comparison.</p>

    <div class="controls" role="group" aria-label="Mocked probe result">
      <button v-for="s in scenarios" :key="s.id" type="button" class="seg" :aria-pressed="current === s.id" @click="pick(s.id)">{{ s.label }}</button>
    </div>

    <div class="grid">
      <PreviewPane :probe="probe" :store="store" @restart="restart" @retry="retry" />
      <DesignPane :probe="probe" :store="store" @restart="restart" @retry="retry" />
      <DesignPaneBefore :probe="probe" @retry="retry" />
    </div>

    <section class="below">
      <div class="card">
        <h2>What happened</h2>
        <ul v-if="log.length" class="log"><li v-for="(l, i) in log.slice(0, 5)" :key="i">{{ l }}</li></ul>
        <p v-else class="muted">Click "Restart dev server" or "Retry" in either pane.</p>
      </div>
      <div class="card">
        <h2>How it is built</h2>
        <ul class="facts">
          <li><code>describePreview(probe, store)</code> is one pure function that decides the state, the text and the button.</li>
          <li><code>usePreviewStatus()</code> is the composable both panes use, with one restart action.</li>
          <li>In an existing codebase the first pane keeps its markup; only the source of its text moves.</li>
          <li>Component tests mount both panes with the same probe result and store state and compare text and buttons, for every state, plus the restart click.</li>
        </ul>
      </div>
    </section>
  </main>
  <footer>A working sample on mocked data. No real workspace, devbox or user is involved.</footer>
</template>
