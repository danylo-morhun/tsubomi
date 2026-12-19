<script setup lang="ts">
// Top of a page: wordmark or back button, an optional glass chip, and a large title
// that collapses into a glass bar once it scrolls away (iOS large-title pattern).
const props = defineProps<{
  title: string
  back?: { to: string, label: string }
  chip?: string
  /** The title lives inside a lobe on this page, so only the collapsed bar is rendered here. */
  titleInContent?: boolean
}>()

const titleEl = useTemplateRef<HTMLElement>('titleEl')
const collapsed = ref(false)
let observer: IntersectionObserver | undefined

// The large title may move (own h1 or one inside a lobe), so re-observe whenever it changes.
async function observe() {
  observer?.disconnect()
  await nextTick()
  const target = props.titleInContent ? document.querySelector('[data-large-title]') : titleEl.value
  collapsed.value = false
  if (!target) return
  observer = new IntersectionObserver(
    ([entry]) => { collapsed.value = !!entry && !entry.isIntersecting },
    { rootMargin: '-56px 0px 0px 0px' },
  )
  observer.observe(target)
}

onMounted(observe)
watch(() => [props.titleInContent, props.title], observe)
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div class="sticky top-0 z-10 h-0">
    <div
      class="pointer-events-none absolute inset-x-0 top-0 h-[calc(72px+env(safe-area-inset-top))] bg-linear-to-b from-ground from-55% to-ground/0 transition-opacity duration-250"
      :class="collapsed ? 'opacity-100' : 'opacity-0'"
    />
    <div
      class="glass absolute inset-x-3 top-[calc(8px+env(safe-area-inset-top))] flex h-12 items-center justify-center overflow-hidden rounded-full px-14 text-bar font-bold text-ellipsis whitespace-nowrap transition-[opacity,transform] duration-[250ms,350ms] ease-settle"
      :class="collapsed ? 'opacity-100' : 'pointer-events-none -translate-y-2 scale-[.98] opacity-0'"
      :aria-hidden="!collapsed"
    >
      <NuxtLink
        v-if="props.back"
        :to="props.back.to"
        :aria-label="props.back.label"
        :tabindex="collapsed ? 0 : -1"
        class="absolute top-0.5 left-0.5 grid size-11 place-items-center rounded-full"
      >
        <AppIcon name="back" />
      </NuxtLink>
      <span class="truncate">{{ props.title }}</span>
    </div>
  </div>

  <header
    class="relative z-[2] flex items-center justify-between px-5 pt-[calc(18px+env(safe-area-inset-top))] pb-1.5 lg:absolute lg:inset-x-6 lg:top-8 lg:p-0 lg:px-5"
    :class="{ 'lg:hidden': !props.back && !props.chip }"
  >
    <NuxtLink
      v-if="props.back"
      :to="props.back.to"
      :aria-label="props.back.label"
      class="glass -ml-1 grid size-11 place-items-center rounded-full"
    >
      <AppIcon name="back" />
    </NuxtLink>
    <span
      v-else
      class="disp text-wordmark lg:invisible"
    >Tsubomi</span>
    <span
      v-if="props.chip"
      class="glass glass-chip inline-flex min-h-9 items-center rounded-full px-3.5 text-label font-semibold tabular-nums"
    >{{ props.chip }}</span>
  </header>

  <h1
    v-if="!props.titleInContent"
    ref="titleEl"
    class="disp mt-4 mb-2 max-w-[12ch] px-5 text-display text-balance lg:mt-14"
  >
    {{ props.title }}
  </h1>
</template>
