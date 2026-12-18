<script setup lang="ts">
// Multi-line sibling of TextField: same rim, text and inset; 20px corners since a pill
// cannot hold several lines.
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
    <textarea
      :id="id"
      v-model="model"
      v-bind="$attrs"
      :aria-invalid="invalid || undefined"
      rows="3"
      class="block min-h-24 w-full resize-y rounded-[20px] bg-ground px-[22px] py-3 text-body text-ink shadow-[inset_0_0_0_1px_var(--color-rule)] transition-shadow duration-200 hover:shadow-[inset_0_0_0_1.5px_var(--color-ink-2)] aria-invalid:shadow-[inset_0_0_0_1.5px_var(--color-ink)]"
    />
  </div>
</template>
