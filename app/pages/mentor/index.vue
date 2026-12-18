<script setup lang="ts">
// Mentor overview (stage 5 part): hand-ins waiting for review, then the reviewed ones.
useHead({ title: 'Огляд · Tsubomi' })
const { user } = useUserSession()
const logout = useLogout()
const { ready, days } = useCourse()
const { ready: submissionsReady, latest } = useSubmissions()
await Promise.all([ready, submissionsReady])

const rows = computed(() => [...latest.value.values()]
  .map(item => ({ item, day: days.value.find(d => d.dayId === item.dayId) }))
  .sort((a, b) => b.item.createdAt.localeCompare(a.item.createdAt)))
const waiting = computed(() => rows.value.filter(row => row.item.status === 'SUBMITTED'))
const reviewed = computed(() => rows.value.filter(row => row.item.status !== 'SUBMITTED'))
</script>

<template>
  <div>
    <PageHeader title="Огляд" />
    <div class="px-5 pb-4 [&>*+*]:border-t [&>*+*]:border-rule [&>*]:py-[18px]">
      <p class="text-ink-2">
        Вітаю, {{ user?.name }}.
        {{ waiting.length ? `Чекає на рев’ю: ${waiting.length}.` : 'Нових робіт немає.' }}
      </p>
      <section
        v-for="group in [{ title: 'Чекає на рев’ю', list: waiting }, { title: 'Перевірено', list: reviewed }]"
        v-show="group.list.length"
        :key="group.title"
      >
        <h2 class="disp mb-1.5 text-title">
          {{ group.title }}
        </h2>
        <ul>
          <li
            v-for="{ item, day } in group.list"
            :key="item.id"
            class="border-rule [&+&]:border-t"
          >
            <NuxtLink
              :to="`/mentor/submissions/${item.id}`"
              class="grid min-h-16 grid-cols-[1fr_auto_20px] items-center gap-3 py-2.5"
            >
              <span class="leading-snug">
                {{ day?.title ?? item.dayId }}
                <span class="block text-label text-ink-2">
                  {{ day ? `Тиждень ${day.week} · ${weekdayName(day.weekday)}` : '' }}
                </span>
              </span>
              <ReviewBadge :status="item.status" />
              <AppIcon
                name="next"
                class="text-ink-2"
              />
            </NuxtLink>
          </li>
        </ul>
      </section>
      <div class="lg:hidden">
        <button
          type="button"
          class="link-action cursor-pointer"
          @click="logout"
        >
          <AppIcon name="exit" />Вийти
        </button>
      </div>
    </div>
  </div>
</template>
