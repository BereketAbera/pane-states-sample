<script setup lang="ts">
// The user's app as it runs in the devbox: a small sample notes app. Shown when the probe says "ready".
defineProps<{ design?: boolean }>();
const notes = [
  { title: "Release checklist", body: "Tag the build, run the smoke tests, post the notes.", tag: "Work", when: "Today" },
  { title: "Orchard visit", body: "Saturday, 10 am. Bring crates and the long ladder.", tag: "Home", when: "Yesterday" },
  { title: "Ideas for the header", body: "Sticky on scroll. Search stays visible on phones.", tag: "Design", when: "Mon" },
];
</script>

<template>
  <div class="mini" :class="{ 'mini-design': design }">
    <header class="mini-top">
      <span class="mini-logo" aria-hidden="true" /><strong>Orchard Notes</strong>
      <span class="mini-search">Search notes</span>
      <span class="mini-new">New note</span>
    </header>
    <div class="mini-body">
      <article v-for="(n, i) in notes" :key="n.title" class="mini-card" :class="{ selected: design && i === 0 }">
        <span v-if="design && i === 0" class="sel-label">NoteCard</span>
        <div class="mini-meta"><span class="mini-tag">{{ n.tag }}</span><span>{{ n.when }}</span></div>
        <h3>{{ n.title }}</h3>
        <p>{{ n.body }}</p>
      </article>
    </div>
    <aside v-if="design" class="props" aria-label="Selected element">
      <p class="props-title">NoteCard</p>
      <dl>
        <div><dt>Padding</dt><dd>16</dd></div>
        <div><dt>Radius</dt><dd>12</dd></div>
        <div><dt>Fill</dt><dd><span class="swatch" aria-hidden="true" />#FFFFFF</dd></div>
        <div><dt>Text</dt><dd>Inter 14</dd></div>
      </dl>
    </aside>
  </div>
</template>
