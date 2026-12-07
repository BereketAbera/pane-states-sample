<script setup lang="ts">
import { onMounted, onUnmounted, reactive, ref } from "vue";
import Gallery from "./Gallery.vue";
import statusSource from "./preview/status.ts?raw";
import composableSource from "./preview/usePreviewStatus.ts?raw";
import PreviewPane from "./panes/PreviewPane.vue";
import DesignPane from "./panes/DesignPane.vue";
import DesignPaneBefore from "./panes/DesignPaneBefore.vue";
import { scenarios } from "./scenarios";
import type { ProbeResult } from "./preview/status";

const current = ref("failed");
const probe = ref<ProbeResult>(scenarios.find((s) => s.id === "failed")!.probe);
const store = reactive({ restartRequested: false });
const log = ref<string[]>([]);
const tab = ref<"status" | "composable">("status");
const criteria = [
  { ask: "Restarting state in the design pane", where: "Pick \"Restarting\", or click Restart dev server", test: "the design pane shows restarting, failed start and no access" },
  { ask: "Failed-start state with the error message and restart button", where: "Pick \"Failed start\"", test: "the design pane shows restarting, failed start and no access" },
  { ask: "No-access state", where: "Pick \"No access\"", test: "no access offers no restart" },
  { ask: "Same texts and the same restart action as the preview pane", where: "One composable, one restart action", test: "a restart click in the design pane asks for one restart and shows restarting" },
  { ask: "Same probe result and store state: same text and buttons in both panes", where: "The Every state page", test: "show the same text and buttons when the probe says: … (6 tests, one per state)" },
  { ask: "Shared logic lives in one composable, not copied", where: "The code below", test: "PreviewPane.vue and DesignPane.vue both call usePreviewStatus()" },
  { ask: "A screenshot of each state, from mocked probe results", where: "The Every state page", test: "src/scenarios.ts: one mocked result per state, used by the tests too" },
];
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
        <h2>Your exit criteria, and where each one is shown</h2>
        <table class="crit">
          <thead><tr><th>From the post</th><th>See it</th><th>Test or file</th></tr></thead>
          <tbody>
            <tr v-for="c in criteria" :key="c.ask"><td><span class="tick" aria-hidden="true">✓</span>{{ c.ask }}</td><td>{{ c.where }}</td><td class="t">{{ c.test }}</td></tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="card code-card">
      <div class="code-head">
        <h2>The shared logic both panes read</h2>
        <div class="controls" role="group" aria-label="File">
          <button type="button" class="seg" :aria-pressed="tab === 'status'" @click="tab = 'status'">status.ts</button>
          <button type="button" class="seg" :aria-pressed="tab === 'composable'" @click="tab = 'composable'">usePreviewStatus.ts</button>
        </div>
      </div>
      <pre tabindex="0"><code>{{ tab === "status" ? statusSource : composableSource }}</code></pre>
      <p class="muted small">This is the file the page itself runs, read at build time. 9 component tests cover it; they also run on every push in the repository.</p>
    </section>
  </main>
  <footer>A working sample on mocked data. No real workspace, devbox or user is involved.</footer>
</template>
