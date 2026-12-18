<script setup lang="ts">
// Compact width: floating glass capsule at the bottom.
const { tabs, isCurrent } = useNavTabs()
</script>

<template>
  <nav
    aria-label="Основна навігація"
    class="pointer-events-none sticky bottom-0 mt-auto bg-linear-to-t from-ground from-45% to-ground/0 px-4 pt-2 pb-[calc(14px+env(safe-area-inset-bottom))] before:pointer-events-none before:absolute before:inset-x-0 before:bottom-full before:h-10 before:bg-linear-to-t before:from-ground/90 before:to-ground/0"
  >
    <div
      class="glass pointer-events-auto grid rounded-full p-[5px]"
      :style="{ gridTemplateColumns: `repeat(${tabs.length}, 1fr)` }"
    >
      <NuxtLink
        v-for="tab in tabs"
        :key="tab.to"
        :to="tab.to"
        :aria-current="isCurrent(tab.to) ? 'page' : undefined"
        class="flex min-h-[54px] flex-col items-center justify-center gap-px rounded-full text-tab font-semibold tracking-[.01em] text-ink transition-[background-color,transform] duration-300 ease-settle hover:bg-lobe-2 active:scale-[.94] aria-[current=page]:bg-pink/28 aria-[current=page]:shadow-[inset_0_1px_0_rgb(255_255_255/.6)]"
      >
        <AppIcon
          :name="tab.icon"
          :size="22"
        />
        {{ tab.label }}
      </NuxtLink>
    </div>
  </nav>
</template>
