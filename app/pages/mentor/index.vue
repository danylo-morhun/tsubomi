<script setup lang="ts">
// Mentor overview: the work waiting longest is the one thing to do now; below it,
// what the student did in the last 7 days, all hand-ins and her open answers.
useHead({ title: 'Огляд · Tsubomi' })
const logout = useLogout()
const { ready, days, weeks, today, overall, marksOf } = useCourse()
const { ready: submissionsReady, latest } = useSubmissions()
const overview = useFetch('/api/mentor/overview', {
  key: 'mentor-overview',
  default: () => ({ studentName: '', done: [] as { dayId: string, doneAt: string }[], openAnswers: [] as { questionId: string, week: number, text: string | null, answeredAt: string }[] }),
})
await Promise.all([ready, submissionsReady, overview])

const now = new Date()
const dayById = computed(() => new Map(days.value.map(day => [day.dayId, day])))
const questionById = computed(() => new Map(weeks.value.flatMap(week => (week.quiz ?? []).map(q => [q.id, q.question] as const))))
const currentWeek = computed(() => weeks.value.find(week => week.number === today.value?.week) ?? null)

const queue = computed(() => reviewQueue(latest.value.values()))
const next = computed(() => queue.value[0] ?? null)
const reviewed = computed(() => [...latest.value.values()]
  .filter(item => item.status !== 'SUBMITTED')
  .sort((a, b) => b.createdAt.localeCompare(a.createdAt)))
const recentDone = computed(() => recentFirst(overview.data.value.done, item => item.doneAt, now))
const answers = computed(() => overview.data.value.openAnswers)

const name = computed(() => overview.data.value.studentName || 'Студентка')

function dateOf(value: string) {
  return new Date(value).toLocaleDateString('uk-UA', { day: 'numeric', month: 'long' })
}

function dayLabel(dayId: string) {
  const day = dayById.value.get(dayId)
  return day ? { title: day.title, caption: `Тиждень ${day.week} · ${weekdayName(day.weekday)}` } : { title: dayId, caption: '' }
}
</script>

<template>
  <div>
    <PageHeader
      title="Огляд"
      :chip="currentWeek ? `Тиждень ${currentWeek.number} з ${weeks.length}` : undefined"
      title-in-content
    />

    <LobeField bleed>
      <BudMark
        class="absolute top-4 right-1"
        :openness="overall.total ? overall.done / overall.total : 0"
        :size="78"
        :label="`Бутон курсу: зроблено ${overall.done} з ${overall.total} днів`"
      />
      <h1
        data-large-title
        class="disp mt-[26px] mb-3 max-w-[11ch] text-display"
      >
        {{ next ? 'Чекає на рев’ю' : 'Огляд' }}
      </h1>
      <p class="max-w-[26ch] text-balance">
        <template v-if="next">
          {{ queue.length === 1 ? 'Одна робота' : `Робіт: ${queue.length}` }}. Найдовше чекає «{{ dayLabel(next.dayId).title }}», здано {{ dateOf(next.createdAt) }}.
        </template>
        <template v-else>
          Нових робіт немає. {{ name }}: зроблено {{ overall.done }} з {{ overall.total }} днів курсу.
        </template>
      </p>
      <NuxtLink
        v-if="next"
        :to="`/mentor/submissions/${next.id}`"
        class="mt-6 flex min-h-[60px] items-center justify-between rounded-full bg-ink pr-2 pl-[22px] text-button font-semibold text-on-ink transition-transform duration-400 ease-spring hover:bg-ink/92 active:scale-[.97]"
      >
        Переглянути роботу
        <span class="grid size-11 place-items-center rounded-full bg-pink text-ink">
          <AppIcon name="next" />
        </span>
      </NuxtLink>
      <div
        v-else-if="currentWeek"
        class="mt-6"
      >
        <p class="mb-2.5 text-label font-semibold">
          Зараз · {{ currentWeek.title }}
        </p>
        <WeekTicks :marks="marksOf(currentWeek.number)" />
      </div>
    </LobeField>

    <div class="px-5 pt-1 pb-4 [&>*+*]:border-t [&>*+*]:border-rule [&>*]:py-[18px]">
      <section>
        <h2 class="disp mb-1.5 text-title">
          За останні 7 днів
        </h2>
        <p
          v-if="!recentDone.length"
          class="text-ink-2"
        >
          Нічого не позначено як зроблене.
        </p>
        <ul v-else>
          <li
            v-for="item in recentDone"
            :key="item.dayId"
            class="grid min-h-14 grid-cols-[44px_1fr] items-center gap-3.5 border-rule py-2 [&+&]:border-t"
          >
            <DayStatus
              state="done"
              label=""
            />
            <span class="leading-snug">
              {{ dayLabel(item.dayId).title }}
              <span class="block text-label text-ink-2">{{ dayLabel(item.dayId).caption }} · {{ dateOf(item.doneAt) }}</span>
            </span>
          </li>
        </ul>
      </section>

      <section
        v-for="group in [{ title: 'Чекає на рев’ю', list: queue }, { title: 'Перевірено', list: reviewed }]"
        v-show="group.list.length"
        :key="group.title"
      >
        <h2 class="disp mb-1.5 text-title">
          {{ group.title }}
        </h2>
        <ul>
          <li
            v-for="item in group.list"
            :key="item.id"
            class="border-rule [&+&]:border-t"
          >
            <NuxtLink
              :to="`/mentor/submissions/${item.id}`"
              class="grid min-h-16 grid-cols-[1fr_auto_20px] items-center gap-3 py-2.5"
            >
              <span class="leading-snug">
                {{ dayLabel(item.dayId).title }}
                <span class="block text-label text-ink-2">{{ dayLabel(item.dayId).caption }} · здано {{ dateOf(item.createdAt) }}</span>
              </span>
              <ReviewBadge
                v-if="item.status !== 'SUBMITTED'"
                :status="item.status"
              />
              <span v-else />
              <AppIcon
                name="next"
                class="text-ink-2"
              />
            </NuxtLink>
          </li>
        </ul>
      </section>

      <section>
        <h2 class="disp mb-1.5 text-title">
          Відкриті відповіді
        </h2>
        <p
          v-if="!answers.length"
          class="text-ink-2"
        >
          Відповідей ще немає.
        </p>
        <ul v-else>
          <li
            v-for="item in answers"
            :key="item.questionId"
            class="border-rule py-3.5 [&+&]:border-t"
          >
            <p class="text-label text-ink-2">
              Тиждень {{ item.week }} · {{ dateOf(item.answeredAt) }}
            </p>
            <p class="mt-1 font-semibold leading-snug">
              {{ questionById.get(item.questionId) ?? item.questionId }}
            </p>
            <p class="mt-1.5 whitespace-pre-line text-ink-2">
              {{ item.text }}
            </p>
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
