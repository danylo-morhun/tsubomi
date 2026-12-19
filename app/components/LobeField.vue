<script setup lang="ts">
// The one lobe of a screen: a pink field running off the top edge that ends in a double-petal coast,
// a pale underlayer with its own swing peeking out below the field.
// The coast is a fixed-height strip, so its curves keep their shape at any width.
const props = withDefaults(defineProps<{
  shape?: 'task' | 'week'
  /** Inside the app column: full width on iPad, a panel beside the sidebar on regular width. */
  bleed?: boolean
  contentClass?: string
}>(), { shape: 'task', bleed: false })

const COAST = {
  under: 'M0,0 L1000,0 L1000,58 C900,80 780,82 660,66 C560,52 470,74 360,80 C250,86 140,70 70,58 C40,53 18,52 0,56 Z',
  over: 'M0,0 L1000,0 L1000,30 C920,52 820,58 720,44 C620,30 520,50 410,56 C300,62 190,40 110,34 C60,30 25,34 0,40 Z',
}
</script>

<template>
  <section
    class="relative -mt-14"
    :class="{ 'lobe-bleed': props.bleed }"
  >
    <div
      class="lobe-body relative bg-lobe pr-[22px] pb-2.5 pl-5 before:absolute before:inset-x-0 before:bottom-full before:h-[50vh] before:bg-lobe"
      :class="props.shape === 'week' ? 'min-h-[300px] pt-[82px]' : 'pt-20'"
    >
      <div
        class="relative"
        :class="props.contentClass"
      >
        <slot />
      </div>
    </div>
    <svg
      class="block h-16 w-full lg:h-[84px]"
      viewBox="0 0 1000 84"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        class="fill-lobe-2"
        :d="COAST.under"
      />
      <path
        class="fill-lobe"
        :d="COAST.over"
      />
    </svg>
  </section>
</template>
