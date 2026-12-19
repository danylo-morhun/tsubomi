<script setup lang="ts">
// The week's criteria as tick rows: a 44px circle, pink with a check when the criterion is met.
const props = defineProps<{ rubric: { id: string, text: string }[], legend: string, readonly?: boolean }>()
const model = defineModel<Record<string, boolean>>({ default: () => ({}) })

function toggle(id: string) {
  if (props.readonly) return
  model.value = { ...model.value, [id]: !model.value[id] }
}
</script>

<template>
  <fieldset>
    <legend class="mb-2 px-[22px] text-label font-semibold">
      {{ props.legend }}
    </legend>
    <ul class="grid gap-1">
      <li
        v-for="item in props.rubric"
        :key="item.id"
      >
        <button
          type="button"
          role="checkbox"
          :aria-checked="Boolean(model[item.id])"
          :disabled="props.readonly"
          class="flex min-h-11 w-full cursor-pointer items-start gap-3 rounded-[20px] px-1 py-1.5 text-left hover:bg-lobe-2 disabled:cursor-default disabled:hover:bg-transparent"
          @click="toggle(item.id)"
        >
          <span
            class="grid size-11 shrink-0 place-items-center rounded-full"
            :class="model[item.id] ? 'bg-pink' : 'shadow-[inset_0_0_0_1.5px_var(--color-rule)]'"
          >
            <AppIcon
              v-if="model[item.id]"
              name="check"
            />
          </span>
          <span class="pt-2.5 text-body-sm leading-snug">{{ item.text }}</span>
        </button>
      </li>
    </ul>
  </fieldset>
</template>
