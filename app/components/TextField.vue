<script setup lang="ts">
// HIG text field: 48px pill (interactive shapes are round), 16px text so iOS does not zoom,
// label close above its field.
defineOptions({ inheritAttrs: false })
defineProps<{ label: string, invalid?: boolean }>()
const model = defineModel<string>({ default: '' })
const id = useId()
</script>

<template>
  <div>
    <label
      :for="id"
      class="mb-1.5 block px-[22px] text-label font-semibold"
    >{{ label }}</label>
    <input
      :id="id"
      v-model="model"
      v-bind="$attrs"
      :aria-invalid="invalid || undefined"
      class="h-12 w-full rounded-full bg-ground px-[22px] text-body text-ink shadow-[inset_0_0_0_1px_var(--color-rule)] transition-shadow duration-200 hover:shadow-[inset_0_0_0_1.5px_var(--color-ink-2)] aria-invalid:shadow-[inset_0_0_0_1.5px_var(--color-ink)]"
    >
  </div>
</template>
