<script setup lang="ts">
import type { PaneStatus } from "../preview/status";
defineProps<{ status: PaneStatus }>();
defineEmits<{ run: [] }>();
</script>

<template>
  <div class="status" :data-state="status.state" role="status" aria-live="polite">
    <span v-if="status.busy" class="spinner" aria-hidden="true" />
    <span v-else class="dot" aria-hidden="true" />
    <p class="title">{{ status.title }}</p>
    <p v-if="status.detail" class="detail" :class="{ mono: status.state === 'failed' }">{{ status.detail }}</p>
    <button v-if="status.action" type="button" class="btn" @click="$emit('run')">{{ status.action.label }}</button>
  </div>
</template>
