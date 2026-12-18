<script setup lang="ts">
// Week progress line: one 10px pill per day, pink when that day is done, plus a tabular caption.
const props = defineProps<{ marks: boolean[], caption?: string }>()
const done = computed(() => props.marks.filter(Boolean).length)
const label = computed(() => props.caption ?? `${done.value} з ${props.marks.length} днів`)
</script>

<template>
  <div class="flex items-center gap-3.5">
    <div
      class="grid flex-1 gap-1.5"
      :style="{ gridTemplateColumns: `repeat(${props.marks.length}, 1fr)` }"
      role="img"
      :aria-label="label"
    >
      <i
        v-for="(mark, index) in props.marks"
        :key="index"
        class="h-2.5 rounded-full"
        :class="mark ? 'bg-pink' : 'bg-lobe-2 shadow-[inset_0_0_0_1px_var(--color-rule)]'"
      />
    </div>
    <small
      class="text-label font-semibold whitespace-nowrap tabular-nums"
      aria-hidden="true"
    >{{ label }}</small>
  </div>
</template>
