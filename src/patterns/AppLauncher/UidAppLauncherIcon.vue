<script setup lang="ts">
import type { UidAppLauncherApp } from './types.js'

withDefaults(defineProps<{ app: UidAppLauncherApp; size?: number }>(), { size: 22 })
</script>

<template>
  <span class="uid-app-launcher__icon">
    <component
      :is="app.icon"
      v-if="app.icon"
      :size="size"
      aria-hidden="true"
    />
    <span
      v-else
      class="uid-app-launcher__letter"
      aria-hidden="true"
    >{{ app.label.charAt(0) }}</span>
  </span>
</template>
