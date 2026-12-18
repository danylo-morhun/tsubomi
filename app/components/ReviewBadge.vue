<script setup lang="ts">
import type { ReviewStatus } from '#shared/utils/submission'

// Review status in the two inks: a hairline rim while it waits, ink when it needs changes,
// pink with a check when accepted. The label always carries the meaning, not the colour.
const props = defineProps<{ status: ReviewStatus }>()
</script>

<template>
  <span
    class="inline-flex min-h-7 items-center gap-1 rounded-full px-3 text-label font-semibold whitespace-nowrap"
    :class="{
      'text-ink-2 shadow-[inset_0_0_0_1px_var(--color-rule)]': props.status === 'SUBMITTED',
      'bg-ink text-on-ink': props.status === 'NEEDS_CHANGES',
      'bg-pink text-ink': props.status === 'ACCEPTED',
    }"
  >
    <AppIcon
      v-if="props.status === 'ACCEPTED'"
      name="check"
      :size="16"
      class="-ml-1"
    />
    {{ STATUS_LABELS[props.status] }}
  </span>
</template>
