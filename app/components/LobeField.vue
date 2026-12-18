<script setup lang="ts">
// The one lobe of a screen: pink field running off the top edge, uneven lower coast,
// 6px halftone band just outside the coast.
// The shapes stretch to any width; the dots are a CSS background masked by the band shape,
// so they stay round 6px dots on wide screens.
defineProps<{ contentClass?: string }>()

const LAND = 'M0,40 C40,10 120,30 190,8 C260,-10 330,0 390,0 L390,560 C350,590 280,600 210,585 C150,572 90,598 40,580 C14,570 4,548 0,520 Z'
const BAND = 'M0,548 C40,600 110,610 200,596 C280,584 340,606 390,580 L390,560 C350,590 280,600 210,585 C150,572 90,598 40,580 C14,570 4,548 0,520 Z'

const bandMask = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 390 600' preserveAspectRatio='none'><path d='${BAND}'/></svg>`,
)}") 0 0 / 100% 100% no-repeat`
</script>

<template>
  <section class="relative -mt-14 pt-20 pr-[22px] pb-[34px] pl-5">
    <div
      class="absolute inset-0 bg-[radial-gradient(circle,var(--color-pink)_1.3px,transparent_1.5px)] bg-size-[6px_6px]"
      :style="{ mask: bandMask, WebkitMask: bandMask }"
      aria-hidden="true"
    />
    <svg
      class="absolute inset-0 size-full"
      viewBox="0 0 390 600"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        class="fill-lobe"
        :d="LAND"
      />
    </svg>
    <div
      class="relative"
      :class="contentClass"
    >
      <slot />
    </div>
  </section>
</template>
