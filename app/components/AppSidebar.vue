<script setup lang="ts">
// Regular width (iPad and desktop): the tab bar becomes a floating glass sidebar, as in iPadOS.
const { tabs, isCurrent } = useNavTabs()
const { user } = useUserSession()
const logout = useLogout()
// The content editor exists only when the build named a content repository.
const canEdit = computed(() => user.value?.role === 'MENTOR' && !!useRuntimeConfig().public.studio?.repository?.repo)
</script>

<template>
  <aside class="sticky top-0 z-20 h-dvh p-3">
    <nav
      aria-label="Основна навігація"
      class="glass flex h-full flex-col rounded-panel p-2"
    >
      <span class="disp px-4 pt-4 pb-6 text-wordmark">Tsubomi</span>

      <div class="flex flex-col gap-1">
        <NuxtLink
          v-for="tab in tabs"
          :key="tab.to"
          :to="tab.to"
          :aria-current="isCurrent(tab.to) ? 'page' : undefined"
          class="flex min-h-11 items-center gap-3 rounded-full px-4 font-semibold text-ink transition-colors duration-200 hover:bg-lobe-2 aria-[current=page]:bg-pink/28 aria-[current=page]:shadow-[inset_0_1px_0_rgb(255_255_255/.6)]"
        >
          <AppIcon
            :name="tab.icon"
            :size="22"
          />
          {{ tab.label }}
        </NuxtLink>
      </div>

      <div class="mt-auto border-t border-rule px-4 pt-3 pb-2">
        <p class="truncate text-label font-semibold">
          {{ user?.name }}
        </p>
        <a
          v-if="canEdit"
          href="/api/studio/enter"
          class="link-action mr-4 text-label"
        >
          Редагувати курс
        </a>
        <NuxtLink
          to="/welcome"
          class="link-action mr-4 text-label"
        >
          Як це працює
        </NuxtLink>
        <button
          type="button"
          class="link-action cursor-pointer text-label"
          @click="logout"
        >
          Вийти
        </button>
      </div>
    </nav>
  </aside>
</template>
