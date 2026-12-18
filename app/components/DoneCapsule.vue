<script setup lang="ts">
// Secondary capsule that marks the day done. When done the fill turns pink and the round
// chip travels to the leading edge (FLIP), as in DESIGN.md.
const props = withDefaults(defineProps<{ done: boolean, onLobe?: boolean }>(), { onLobe: true })
const emit = defineEmits<{ toggle: [value: boolean] }>()
const chip = useTemplateRef<HTMLElement>('chip')

async function toggle() {
  const from = chip.value?.getBoundingClientRect().left ?? 0
  emit('toggle', !props.done)
  await nextTick()
  const el = chip.value
  if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const dx = from - el.getBoundingClientRect().left
  el.animate([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], {
    duration: 450,
    easing: 'cubic-bezier(.3,1.4,.5,1)',
  })
}
</script>

<template>
  <button
    type="button"
    :aria-pressed="props.done"
    class="flex min-h-[60px] w-full cursor-pointer items-center justify-between rounded-full text-button font-semibold text-ink transition-[transform,background-color] duration-400 ease-spring active:scale-[.97]"
    :class="props.done ? 'flex-row-reverse bg-pink pr-[22px] pl-2' : 'bg-ground pr-2 pl-[22px] hover:bg-lobe-2'"
    @click="toggle"
  >
    <span>{{ props.done ? 'Зроблено' : 'Позначити як зроблено' }}</span>
    <span
      ref="chip"
      class="grid size-11 place-items-center rounded-full"
      :class="props.done ? 'bg-ink text-pink' : 'bg-lobe-2 shadow-[inset_0_0_0_1.5px_var(--color-rule)]'"
    >
      <AppIcon name="check" />
    </span>
  </button>
</template>
