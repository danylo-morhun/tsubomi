<script setup lang="ts">
const props = defineProps<{ done: number, total: number }>()
const label = computed(() => `${props.done} з ${props.total} днів`)
</script>

<template>
  <div class="flex items-center gap-3.5">
    <div
      class="grid flex-1 gap-1.5"
      :style="{ gridTemplateColumns: `repeat(${props.total}, 1fr)` }"
      role="img"
      :aria-label="label"
    >
      <i
        v-for="n in props.total"
        :key="n"
        class="h-2.5 rounded-full"
        :class="n <= props.done ? 'bg-pink' : 'bg-lobe-2 shadow-[inset_0_0_0_1px_var(--color-rule)]'"
      />
    </div>
    <small
      class="text-label font-semibold whitespace-nowrap tabular-nums"
      aria-hidden="true"
    >{{ label }}</small>
  </div>
</template>
