<script setup lang="ts">
// The one lobe of a screen: pink field running off the top edge, uneven lower coast,
// 6px halftone band just outside the coast.
// The shapes stretch to any width; the dots are a CSS background masked by the band shape,
// so they stay round 6px dots on wide screens.
const props = withDefaults(defineProps<{
  shape?: 'task' | 'week'
  /** Inside the app column on regular width: run the field to the screen edges, under the sidebar. */
  bleed?: boolean
  contentClass?: string
}>(), { shape: 'task', bleed: false })

const SHAPES = {
  task: {
    viewBox: '0 0 390 600',
    land: 'M0,40 C40,10 120,30 190,8 C260,-10 330,0 390,0 L390,560 C350,590 280,600 210,585 C150,572 90,598 40,580 C14,570 4,548 0,520 Z',
    band: 'M0,548 C40,600 110,610 200,596 C280,584 340,606 390,580 L390,560 C350,590 280,600 210,585 C150,572 90,598 40,580 C14,570 4,548 0,520 Z',
  },
  week: {
    viewBox: '0 0 390 360',
    land: 'M0,0 L390,0 L390,300 C340,340 260,356 190,338 C130,322 70,350 0,330 Z',
    band: 'M0,330 C70,372 140,356 200,350 C270,344 340,366 390,320 L390,300 C340,340 260,356 190,338 C130,322 70,350 0,330 Z',
  },
} as const

const shape = computed(() => SHAPES[props.shape])
const bandMask = computed(() => `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${shape.value.viewBox}' preserveAspectRatio='none'><path d='${shape.value.band}'/></svg>`,
)}") 0 0 / 100% 100% no-repeat`)
</script>

<template>
  <section
    class="relative -mt-14 pr-[22px] pl-5"
    :class="[props.shape === 'week' ? 'min-h-[340px] pt-[82px] pb-[34px]' : 'pt-20 pb-[34px]', { 'lobe-bleed': props.bleed }]"
  >
    <div
      class="absolute inset-0 bg-[radial-gradient(circle,var(--color-pink)_1.3px,transparent_1.5px)] bg-size-[6px_6px]"
      :style="{ mask: bandMask, WebkitMask: bandMask }"
      aria-hidden="true"
    />
    <svg
      class="absolute inset-0 size-full"
      :viewBox="shape.viewBox"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        class="fill-lobe"
        :d="shape.land"
      />
    </svg>
    <div
      class="relative"
      :class="props.contentClass"
    >
      <slot />
    </div>
  </section>
</template>
