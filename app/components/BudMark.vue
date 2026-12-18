<script setup lang="ts">
// The progress mark: overprinted pink petals with an off-register ink pass.
// `openness` runs from 0 (closed) to 1 (open) and equals progress.
const props = withDefaults(defineProps<{ openness: number, size?: number, label?: string }>(), { size: 78 })

const petals = computed(() => {
  const t = Math.min(1, Math.max(0, props.openness))
  const a = 8 + t * 30
  const L = 40 + t * 6
  const W = 11 + t * 9
  const d = `M0,0 C${W},${-L * 0.25} ${W * 0.85},${-L * 0.8} 0,${-L} C${-W * 0.85},${-L * 0.8} ${-W},${-L * 0.25} 0,0Z`
  const list: { angle: number, back: boolean }[] = []
  if (t > 0.05) list.push({ angle: -a * 2, back: true }, { angle: a * 2, back: true })
  list.push({ angle: -a, back: false }, { angle: a, back: false }, { angle: 0, back: false })
  return list.map(p => ({ ...p, d, transform: `translate(50 74) rotate(${p.angle})` }))
})
</script>

<template>
  <svg
    viewBox="0 0 100 120"
    :width="props.size"
    :height="props.size * 1.2"
    :role="props.label ? 'img' : undefined"
    :aria-label="props.label"
    :aria-hidden="props.label ? undefined : 'true'"
  >
    <path
      d="M50,118 C51,104 49,90 50,76"
      fill="none"
      class="stroke-ink"
      stroke-width="2"
      stroke-linecap="round"
    />
    <path
      d="M50,100 C60,96 66,90 68,84 C60,84 53,90 50,100Z"
      class="fill-ink"
    />
    <path
      d="M50,76 C44,74 40,68 41,63 C45,66 48,70 50,76Z"
      class="fill-ink"
    />
    <path
      d="M50,76 C56,74 60,68 59,63 C55,66 52,70 50,76Z"
      class="fill-ink"
    />
    <path
      v-for="(p, i) in petals"
      :key="`p${i}`"
      :d="p.d"
      :transform="p.transform"
      :class="p.back ? 'fill-lobe' : 'fill-pink mix-blend-multiply'"
    />
    <g transform="translate(1.3 -1)">
      <path
        v-for="(p, i) in petals"
        :key="`o${i}`"
        :d="p.d"
        :transform="p.transform"
        fill="none"
        class="stroke-ink"
        stroke-width="1.2"
        stroke-linejoin="round"
      />
    </g>
  </svg>
</template>
