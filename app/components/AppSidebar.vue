<script setup lang="ts">
// Regular width (iPad and desktop): the tab bar becomes a floating glass sidebar, as in iPadOS.
const { tabs, isCurrent } = useNavTabs()
const { user } = useUserSession()
const logout = useLogout()
// The content editor exists only when the build named a content repository.
const canEdit = computed(() => user.value?.role === 'MENTOR' && !!useRuntimeConfig().public.studio?.repository?.repo)
const initial = computed(() => user.value?.name?.trim().charAt(0).toUpperCase() ?? '')
const roleLabel = computed(() => (user.value?.role === 'MENTOR' ? 'Ментор' : 'Студентка'))
const action = 'flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-full px-4 text-body-sm font-semibold text-ink-2 transition-colors duration-200 hover:bg-lobe-2 hover:text-ink'
</script>

<template>
  <aside class="sticky top-0 z-20 h-dvh p-3">
    <nav
      aria-label="Основна навігація"
      class="glass flex h-full flex-col rounded-panel p-2"
    >
      <span class="disp flex items-center gap-1.5 px-4 pt-3.5 pb-5 text-wordmark">
        <BudMark
          :openness="0.6"
          :size="18"
        />Tsubomi
      </span>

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

      <div class="mt-auto border-t border-rule px-1.5 pt-3 pb-1">
        <div class="flex items-center gap-3 px-2 pt-1.5 pb-2.5">
          <span
            class="grid size-10 shrink-0 place-items-center rounded-full bg-lobe font-extrabold"
            aria-hidden="true"
          >{{ initial }}</span>
          <span class="min-w-0 leading-tight">
            <span class="block truncate font-bold">{{ user?.name }}</span>
            <span class="text-label text-ink-2">{{ roleLabel }}</span>
          </span>
        </div>
        <a
          v-if="canEdit"
          href="/api/studio/enter"
          :class="action"
        >
          <AppIcon name="edit" />Редагувати курс
        </a>
        <NuxtLink
          to="/welcome"
          :class="action"
        >
          <AppIcon name="help" />Як це працює
        </NuxtLink>
        <button
          type="button"
          :class="action"
          @click="logout"
        >
          <AppIcon name="exit" />Вийти
        </button>
      </div>
    </nav>
  </aside>
</template>
