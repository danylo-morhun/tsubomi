<script setup lang="ts">
// 44px status circle of a day row: pink with a check when done, ink with the day label for the
// current day, a hairline rim for days ahead.
defineProps<{ state: 'done' | 'current' | 'upcoming', label: string }>()
</script>

<template>
  <span
    class="grid size-11 shrink-0 place-items-center rounded-full text-label font-semibold"
    :class="{
      'bg-pink': state === 'done',
      'bg-ink text-on-ink': state === 'current',
      'shadow-[inset_0_0_0_1.5px_var(--color-rule)]': state === 'upcoming',
    }"
  >
    <AppIcon
      v-if="state === 'done'"
      name="check"
    />
    <template v-else>{{ label }}</template>
  </span>
</template>
