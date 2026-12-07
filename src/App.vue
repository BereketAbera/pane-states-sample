<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref } from "vue";
import Gallery from "./Gallery.vue";
import statusSource from "./preview/status.ts?raw";
import composableSource from "./preview/usePreviewStatus.ts?raw";
import PreviewPane from "./panes/PreviewPane.vue";
import DesignPane from "./panes/DesignPane.vue";
import DesignPaneBefore from "./panes/DesignPaneBefore.vue";
import { scenarios } from "./scenarios";
import { describePreview, type ProbeResult } from "./preview/status";

const current = ref("failed");
const probe = ref<ProbeResult>(scenarios.find((s) => s.id === "failed")!.probe);
const store = reactive({ restartRequested: false });
const log = ref<string[]>([]);
const tab = ref<"status" | "composable">("status");
const criteria: { ask: string; where: string; test: string; pick?: string; href?: string; open?: boolean }[] = [
  { pick: "restarting", ask: "Restarting state in the design pane", where: "Pick \"Restarting\", or click Restart dev server", test: "Restarting: same text and buttons for the same probe result and store state" },
  { pick: "failed", ask: "Failed-start state with the error message and restart button", where: "Pick \"Failed start\"", test: "Failed start: same text and buttons …; a restart that fails again shows the new error and the restart button again" },
  { pick: "no-access", ask: "No-access state", where: "Pick \"No access\"", test: "No access: same text and buttons …; no access offers no button" },
  { ask: "Same texts and the same restart action as the preview pane", where: "One composable runs the button in both panes", test: "a restart click in the preview pane / in the design pane asks for one restart and shows restarting" },
  { href: "#/states", ask: "Same probe result and store state: same text and buttons in both panes", where: "The Every state page", test: "The preview pane is pinned with literal strings first (6 tests); the design pane must equal them (6 tests)" },
  { ask: "Shared logic lives in one composable, not copied", where: "The code below", test: "PreviewPane.vue and DesignPane.vue both call usePreviewStatus()" },
  { href: "#/states", ask: "A screenshot of each state, from mocked probe results", where: "The Every state page", test: "src/scenarios.ts: one mocked result per state, used by the tests too" },
  { open: true, ask: "The existing preview pane's behaviour is unchanged", where: "Not shown here: it needs your code", test: "In your repository: pin today's behaviour with tests first, then extract. The first test block here shows the shape." },
];
const page = ref(location.hash === "#/states" ? "states" : "home");
const onHash = () => { page.value = location.hash === "#/states" ? "states" : "home"; };
onMounted(() => addEventListener("hashchange", onHash));
onUnmounted(() => removeEventListener("hashchange", onHash));
const now = computed(() => describePreview(probe.value, store));
// The old design pane only ever says "starting", so it is right for these states and wrong for the rest.
const beforeIsRight = computed(() => ["starting", "long-wait", "ready"].includes(now.value.state));
const showOld = ref(false);
const logLines = computed(() => {
  const p = probe.value;
  switch (now.value.state) {
    case "ready": return ["$ pnpm dev", "VITE ready in 412 ms", "Local: http://localhost:5173/"];
    case "starting": return ["$ pnpm dev", "starting dev server…"];
    case "long-wait": return ["$ pnpm dev", "starting dev server…", "still waiting for port 5173 (45 s)"];
    case "restarting": return ["restart requested", "stopping dev server…", "$ pnpm dev"];
    case "failed": return ["$ pnpm dev", p.kind === "failed" ? p.message : "", "dev server exited with code 1"];
    default: return ["probe: 403 from the devbox gateway", "this account is not on the devbox access list"];
  }
});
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
function scrollUp() { document.querySelector(".controls")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); }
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
    <p class="lead">A sample workspace with a Preview pane and a Design pane on one devbox. Pick a mocked probe result: both panes read one composable, so their text and buttons always match.</p>
    <p class="proof"><a href="https://github.com/BereketAbera/pane-states-sample/actions">20 component tests, run on every push</a><span aria-hidden="true"> · </span><a href="#/states">every state side by side</a><span aria-hidden="true"> · </span>Vue 3, TypeScript, Vitest</p>

    <div class="shell">
      <div class="shell-top">
        <span class="dots" aria-hidden="true"><i /><i /><i /></span>
        <span class="shell-title">orchard-notes <span class="muted">· main</span></span>
        <span class="shell-devbox"><span class="addr-dot" :data-state="now.state" aria-hidden="true" />devbox-3f2a · {{ now.state }}</span>
      </div>
      <div class="shell-body">
        <aside class="files" aria-label="Project files (sample)">
          <p class="side-h">Files</p>
          <ul>
            <li class="dir">src</li>
            <li class="in">App.vue</li>
            <li class="in active">NoteCard.vue</li>
            <li class="in">Header.vue</li>
            <li class="in">notes.ts</li>
            <li>package.json</li>
            <li>vite.config.ts</li>
          </ul>
        </aside>
        <aside class="chat" aria-label="Assistant session (sample)">
          <p class="side-h">Session</p>
          <p class="msg you">Round the note cards a bit more and tighten the padding.</p>
          <p class="msg bot">Changed <code>NoteCard.vue</code>: radius 12, padding 16. The preview reloads when the dev server picks it up.</p>
          <p class="msg you">Keep the header sticky on scroll.</p>
          <p class="msg bot">Updated <code>Header.vue</code>. Check it in Preview, or select it in Design.</p>
        </aside>
        <div class="work">
          <div class="toolbar">
            <div class="controls" role="group" aria-label="Mocked probe result">
              <span class="ctl-label">Mocked probe result</span>
              <button v-for="s in scenarios" :key="s.id" type="button" class="seg" :aria-pressed="current === s.id" @click="pick(s.id)">{{ s.label }}</button>
            </div>
            <label class="old-toggle"><input v-model="showOld" type="checkbox" /> Show the design pane as it behaves today</label>
          </div>
          <div class="grid" :class="{ 'with-old': showOld }">
            <PreviewPane :probe="probe" :store="store" @restart="restart" @retry="retry" />
            <DesignPane v-if="!showOld" :probe="probe" :store="store" @restart="restart" @retry="retry" />
            <DesignPaneBefore v-else :probe="probe" @retry="retry" />
          </div>
          <p v-if="!showOld" class="verdict ok" role="status"><span><span aria-hidden="true">✓ </span>Preview and Design render the same status: <code>{{ now.state }}</code></span><span class="muted"> · {{ log[0] ?? "click Restart or Retry in either pane" }}</span></p>
          <p v-else class="verdict" :class="beforeIsRight ? 'ok' : 'bad'" role="status"><span><span aria-hidden="true">{{ beforeIsRight ? "✓ " : "✗ " }}</span>{{ beforeIsRight ? "Before the change, the design pane happens to be right for this state" : "Before the change, the design pane still says “starting”" }}</span></p>
          <div class="term" role="region" aria-label="Dev server log (mocked)">
            <p class="side-h">Dev server · devbox-3f2a</p>
            <pre class="term-out" tabindex="0"><code>{{ logLines.join("\n") }}</code></pre>
          </div>
        </div>
      </div>
    </div>

    <section class="below">
      <div class="card">
        <h2>The post's exit criteria, and where each one is shown</h2>
        <p class="muted small" style="margin:-.25rem 0 .5rem">This is a sample built without your code. The texts other than "Preview service is starting in devbox" and the shape of the probe and store are my assumptions.</p>
        <table class="crit">
          <thead><tr><th>From the post</th><th>See it</th><th>Test or file</th></tr></thead>
          <tbody>
            <tr v-for="c in criteria" :key="c.ask"><td><span v-if="c.open" class="tick tick-open" aria-hidden="true">○</span><span v-else class="tick" aria-hidden="true">✓</span>{{ c.ask }}</td><td><button v-if="c.pick" type="button" class="link" @click="pick(c.pick); scrollUp()">{{ c.where }}</button><a v-else-if="c.href" class="link" :href="c.href">{{ c.where }}</a><template v-else>{{ c.where }}</template></td><td class="t">{{ c.test }}</td></tr>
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
      <p class="muted small">This is the file the page itself runs, read at build time. 20 component tests cover it, and they run on every push in the repository.</p>
    </section>
  </main>
  <footer>A working sample on mocked data. No real workspace, devbox or user is involved.</footer>
</template>
