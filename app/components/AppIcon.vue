<script setup lang="ts">
import { ICONS, type IconName } from '~/utils/icons'

const props = withDefaults(defineProps<{ name: IconName, size?: number }>(), { size: 20 })
</script>

<template>
  <!-- eslint-disable vue/no-v-html -- markup comes only from the static ICONS map -->
  <svg
    :width="props.size"
    :height="props.size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.75"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    class="shrink-0"
    v-html="ICONS[props.name]"
  />
</template>
