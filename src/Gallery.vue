<script setup lang="ts">
import { reactive } from "vue";
import PreviewPane from "./panes/PreviewPane.vue";
import DesignPane from "./panes/DesignPane.vue";
import { scenarios } from "./scenarios";
// Each row gets its own copy of the store state, so the rows do not affect each other.
const rows = scenarios.map((s) => ({ ...s, a: reactive({ ...s.store }), b: reactive({ ...s.store }) }));
</script>

<template>
  <h1>Every state, side by side</h1>
  <p class="lead">One row per mocked probe result. Left is the preview pane, right is the design pane. In every row the text and the buttons are the same, which is what the component tests check.</p>
  <div class="gallery">
    <section v-for="r in rows" :key="r.id" class="g-row" :aria-label="r.label">
      <div class="g-label"><strong>{{ r.label }}</strong><code>{{ r.probe.kind }}{{ r.store.restartRequested ? " + restart requested" : "" }}</code></div>
      <PreviewPane :probe="r.probe" :store="r.a" />
      <DesignPane :probe="r.probe" :store="r.b" />
    </section>
  </div>
</template>
