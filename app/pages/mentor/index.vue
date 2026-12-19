<script setup lang="ts">
// Mentor overview: the one thing to do now (a meeting, a draft waiting for a line, a final version),
// then what is unclear to her, where she gets lost, this week's results and all hand-ins.
useHead({ title: 'Огляд · Tsubomi' })
const logout = useLogout()
const { ready, days, weeks, done, overall } = useCourse()
const cycle = useCycle()
const work = useSubmissions()
const overview = useFetch('/api/mentor/overview', {
  key: 'mentor-overview',
  default: () => ({ studentName: '', missed: [] as { cardId: string, misses: number }[] }),
})
await Promise.all([ready, cycle.ready, work.ready, overview])

const dayById = computed(() => new Map(days.value.map(day => [day.dayId, day])))
/** Where she is: the same day her own Today screen shows. */
const today = cycle.today
const name = computed(() => overview.data.value.studentName || 'Студентка')
const latestWorks = computed(() => [...work.latest.value.values()].map(item => ({ ...item, stage: item.stage as 'DRAFT' | 'FINAL' })))
const action = computed(() => mentorNext(
  readyWeeks(days.value, done.value, new Set(cycle.meetings.value.keys())),
  latestWorks.value,
))
const actionWork = computed(() => (action.value.kind === 'draft' || action.value.kind === 'final')
  ? work.submissions.value.find(item => item.id === (action.value as { id: string }).id)
  : undefined)
const actionWeek = computed(() => {
  if (action.value.kind === 'meeting') return action.value.week
  return actionWork.value ? dayById.value.get(actionWork.value.dayId)?.week : undefined
})

const LOBE = {
  meeting: { title: 'Готова до зустрічі', button: 'Відкрити зустріч' },
  draft: { title: 'Чернетка чекає на відгук', button: 'Переглянути роботу' },
  final: { title: 'Фінальна версія чекає', button: 'Переглянути роботу' },
  calm: { title: 'Усе спокійно', button: '' },
} as const
const lobeLink = computed(() => {
  if (action.value.kind === 'meeting') return `/mentor/weeks/${action.value.week}`
  return actionWork.value ? `/mentor/submissions/${actionWork.value.id}` : undefined
})

/** "What is unclear": the optional second answer of her tickets, newest first. */
const unclear = computed(() => [...cycle.tickets.value.values()]
  .filter(ticket => ticket.unclear)
  .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))
  .slice(0, 6))
const missed = computed(() => overview.data.value.missed
  .map(item => ({ ...item, sides: cardSides(weeks.value, item.cardId) }))
  .filter(item => item.sides)
  .slice(0, 5))
const gaps = computed(() => latestWorks.value.flatMap((item) => {
  const week = weeks.value.find(w => w.number === dayById.value.get(item.dayId)?.week)
  const rubric = week?.artifact?.rubric ?? []
  return checkGaps(item.checks).map(id => ({ key: `${item.id}-${id}`, week: week?.number, text: rubric.find(r => r.id === id)?.text ?? id }))
}))
const thisWeek = computed(() => (today.value ? today.value.week : weeks.value.length))
const weekDays = computed(() => days.value
  .filter(day => day.week === thisWeek.value)
  .map(day => ({ day, done: done.value.has(day.dayId), ticket: cycle.tickets.value.get(day.dayId) })))
const allWorks = computed(() => [...work.submissions.value].sort((a, b) => b.createdAt.localeCompare(a.createdAt)))

function dateOf(value: string | Date) {
  return new Date(value).toLocaleDateString('uk-UA', { day: 'numeric', month: 'long' })
}
function workLabel(item: { dayId: string, stage: string }) {
  const day = dayById.value.get(item.dayId)
  return `${day ? `Тиждень ${day.week}` : item.dayId} · ${item.stage === 'FINAL' ? 'фінальна версія' : 'чернетка'}`
}
</script>

<template>
  <div>
    <PageHeader
      title="Огляд"
      :chip="today ? `Тиждень ${today.week} з ${weeks.length}` : undefined"
      title-in-content
    />

    <LobeField bleed>
      <BudMark
        class="absolute top-4 right-1"
        :openness="overall.total ? overall.done / overall.total : 0"
        :size="78"
        :label="`Бутон курсу: зроблено ${overall.done} з ${overall.total} занять`"
      />
      <h1
        data-large-title
        class="disp mt-[26px] mr-[72px] mb-3 max-w-[12ch] text-display"
      >
        {{ LOBE[action.kind].title }}
      </h1>
      <p class="max-w-[28ch] text-balance">
        <template v-if="action.kind === 'meeting'">
          {{ name }} закрила тиждень {{ actionWeek }}. Домовтеся про зустріч, ~30 хвилин.
        </template>
        <template v-else-if="actionWork">
          Тиждень {{ actionWeek }}, здано {{ dateOf(actionWork.createdAt) }}. Потрібен один рядок відгуку.
        </template>
        <template v-else-if="today">
          {{ name }} зараз на тижні {{ today.week }}: «{{ today.title }}», заняття {{ today.weekday }} з 5.
        </template>
        <template v-else>
          {{ name }} пройшла курс до кінця.
        </template>
      </p>
      <NuxtLink
        v-if="lobeLink"
        :to="lobeLink"
        class="mt-6 flex min-h-[60px] items-center justify-between rounded-full bg-ink pr-2 pl-[22px] text-button font-semibold text-on-ink transition-transform duration-400 ease-spring hover:bg-ink/92 active:scale-[.97]"
      >
        {{ LOBE[action.kind].button }}
        <span class="grid size-11 place-items-center rounded-full bg-pink text-ink">
          <AppIcon name="next" />
        </span>
      </NuxtLink>
    </LobeField>

    <div class="px-5 pt-1 pb-4 [&>*+*]:border-t [&>*+*]:border-rule [&>*]:py-[18px]">
      <section aria-labelledby="unclear-title">
        <h2
          id="unclear-title"
          class="disp mb-1.5 text-title"
        >
          Що їй незрозуміло
        </h2>
        <p
          v-if="!unclear.length"
          class="text-ink-2"
        >
          Поки нічого не позначила.
        </p>
        <ul v-else>
          <li
            v-for="ticket in unclear"
            :key="ticket.dayId"
            class="border-rule py-3 [&+&]:border-t"
          >
            <p class="text-label text-ink-2">
              {{ dayById.get(ticket.dayId)?.title ?? ticket.dayId }}
            </p>
            <p class="mt-1 whitespace-pre-line">
              {{ ticket.unclear }}
            </p>
          </li>
        </ul>
      </section>

      <section aria-labelledby="lost-title">
        <h2
          id="lost-title"
          class="disp mb-1.5 text-title"
        >
          Де плутається
        </h2>
        <p
          v-if="!missed.length && !gaps.length"
          class="text-ink-2"
        >
          Сигналів немає: розминку знає, з ШІ щодо критеріїв згодна.
        </p>
        <ul v-else>
          <li
            v-for="item in missed"
            :key="item.cardId"
            class="border-rule py-3 [&+&]:border-t"
          >
            <p class="font-semibold leading-snug">
              {{ item.sides!.front }}
            </p>
            <p class="text-label text-ink-2">
              У розминці «Ні» {{ item.misses }} рази
            </p>
          </li>
          <li
            v-for="gap in gaps"
            :key="gap.key"
            class="border-rule py-3 [&+&]:border-t"
          >
            <p class="leading-snug">
              {{ gap.text }}
            </p>
            <p class="text-label text-ink-2">
              Тиждень {{ gap.week }}: вона й ШІ оцінили по-різному
            </p>
          </li>
        </ul>
      </section>

      <section aria-labelledby="week-title">
        <h2
          id="week-title"
          class="disp mb-1.5 text-title"
        >
          Тиждень {{ thisWeek }}
        </h2>
        <ol>
          <li
            v-for="row in weekDays"
            :key="row.day.dayId"
            class="grid min-h-14 grid-cols-[44px_1fr] items-start gap-3.5 border-rule py-2.5 [&+&]:border-t"
          >
            <DayStatus
              :state="row.done ? 'done' : 'upcoming'"
              :label="String(row.day.weekday)"
            />
            <span class="pt-1 leading-snug">
              {{ row.day.title }}
              <span
                v-if="row.ticket"
                class="mt-1 block text-body-sm whitespace-pre-line text-ink-2"
              >{{ row.ticket.summary }}</span>
            </span>
          </li>
        </ol>
      </section>

      <section
        v-if="allWorks.length"
        aria-labelledby="works-title"
      >
        <h2
          id="works-title"
          class="disp mb-1.5 text-title"
        >
          Роботи
        </h2>
        <ul>
          <li
            v-for="item in allWorks"
            :key="item.id"
            class="border-rule [&+&]:border-t"
          >
            <NuxtLink
              :to="`/mentor/submissions/${item.id}`"
              class="grid min-h-16 grid-cols-[1fr_20px] items-center gap-3 py-2.5"
            >
              <span class="leading-snug">
                {{ workLabel(item) }}
                <span class="block text-label text-ink-2">Здано {{ dateOf(item.createdAt) }}{{ item.mentorComment ? ' · відгук є' : '' }}</span>
              </span>
              <AppIcon
                name="next"
                class="text-ink-2"
              />
            </NuxtLink>
          </li>
        </ul>
      </section>

      <div class="flex flex-wrap gap-x-6 gap-y-2 lg:hidden">
        <NuxtLink
          to="/welcome"
          class="link-action"
        >
          <AppIcon name="today" />Як це працює
        </NuxtLink>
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
