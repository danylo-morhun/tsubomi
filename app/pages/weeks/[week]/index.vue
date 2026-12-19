<script setup lang="ts">
const route = useRoute()
const number = computed(() => Number(route.params.week))
const { ready, weeks, today, done, daysOfWeek, progressOf } = useCourse()
await ready

const week = computed(() => weeks.value.find(w => w.number === number.value))
const days = computed(() => daysOfWeek(number.value))
const progress = computed(() => progressOf(number.value))
const quiz = computed(() => quizSummary(week.value?.quiz ?? []))
const { byQuestion } = useQuiz(number)
const answeredCount = computed(() => (week.value?.quiz ?? []).filter(item => byQuestion.value.has(item.id)).length)

if (!week.value) {
  throw createError({ statusCode: 404, message: 'Тиждень не знайдено' })
}

useHead({ title: () => `${week.value?.title ?? 'Тиждень'} · Tsubomi` })

function dayState(dayId: string) {
  if (done.value.has(dayId)) return 'done' as const
  if (today.value?.dayId === dayId) return 'current' as const
  return 'upcoming' as const
}

function dayCaption(day: { dayId: string, weekday: number, minutes: number }) {
  const name = WEEKDAYS_SHORT[day.weekday - 1]
  if (done.value.has(day.dayId)) return `${name} · зроблено`
  if (today.value?.dayId === day.dayId) return `Сьогодні · ~${day.minutes} хв`
  return `${name} · ~${day.minutes} хв`
}
</script>

<template>
  <div v-if="week">
    <PageHeader
      :title="week.title"
      :back="{ to: '/weeks', label: 'Назад до тижнів' }"
      :chip="`Тиждень ${week.number} з ${weeks.length}`"
      title-in-content
    />

    <LobeField
      shape="week"
      bleed
    >
      <span
        class="absolute -top-5 right-0.5 text-numeral leading-none font-semibold tracking-[-.04em] text-pink-text mix-blend-multiply"
        aria-hidden="true"
      >{{ week.number }}</span>
      <h1
        data-large-title
        class="disp mt-[26px] mb-3 max-w-[8ch] text-display"
      >
        {{ week.title }}
      </h1>
      <p class="max-w-[27ch]">
        {{ week.goal }}
      </p>
      <BudMark
        class="absolute right-3 -bottom-1"
        :openness="progress.total ? progress.done / progress.total : 0"
        :size="56"
        :label="`Бутон тижня ${week.number}: зроблено ${progress.done} з ${progress.total} днів`"
      />
    </LobeField>

    <div class="px-5 pt-1 pb-4 [&>*+*]:border-t [&>*+*]:border-rule [&>*]:py-[18px]">
      <section>
        <h2 class="disp mb-1.5 text-title">
          Дні
        </h2>
        <ul>
          <li
            v-for="day in days"
            :key="day.dayId"
            class="border-rule [&+&]:border-t"
          >
            <NuxtLink
              :to="`/weeks/${week.number}/${day.weekday}`"
              class="grid min-h-16 grid-cols-[44px_1fr] items-center gap-3.5 py-2.5"
              :class="{ '-mx-3 rounded-full bg-lobe-2 px-3': dayState(day.dayId) === 'current' }"
            >
              <DayStatus
                :state="dayState(day.dayId)"
                :label="WEEKDAYS_SHORT[day.weekday - 1] ?? ''"
              />
              <span class="leading-snug">
                {{ day.title }}
                <span class="block text-label text-ink-2">{{ dayCaption(day) }}</span>
              </span>
            </NuxtLink>
          </li>
        </ul>
      </section>

      <section v-if="week.terms.length">
        <h2 class="disp mb-1.5 text-title">
          Терміни тижня
        </h2>
        <dl>
          <div
            v-for="item in week.terms"
            :key="item.term"
            class="grid grid-cols-[7.25rem_1fr] gap-3 border-rule py-[11px] [&+&]:border-t"
          >
            <dt class="disp text-body-sm leading-[1.3]">
              {{ item.term }}
            </dt>
            <dd class="text-body-sm text-ink-2">
              {{ item.definition }}
            </dd>
          </div>
        </dl>
      </section>

      <section v-if="week.sources.length">
        <h2 class="disp mb-1.5 text-title">
          Що почитати
        </h2>
        <a
          v-for="item in week.sources"
          :key="item.url"
          :href="item.url"
          target="_blank"
          rel="noopener"
          class="flex min-h-11 gap-3 py-2.5"
        >
          <AppIcon
            name="source"
            class="mt-0.5"
          />
          <span>
            <strong class="block font-semibold">{{ item.title }}</strong>
            <span class="text-label text-ink-2">{{ item.section }}</span>
          </span>
        </a>
      </section>
    </div>

    <section
      v-if="quiz.total"
      class="mx-3 mt-1.5 mb-6 rounded-[30px] bg-lobe px-5 pt-[22px] pb-5"
      aria-labelledby="self-check-title"
    >
      <h2
        id="self-check-title"
        class="disp mb-1 text-[1.3125rem]"
      >
        Самоперевірка
      </h2>
      <p class="mb-3.5">
        {{ quiz.total }} питань: {{ quiz.choice }} тестові з розбором і {{ quiz.open }} відкриті.
        {{ answeredCount ? `Відповіді: ${answeredCount} з ${quiz.total}.` : 'Найкраще — наприкінці тижня.' }}
      </p>
      <NuxtLink
        :to="`/weeks/${week.number}/quiz`"
        class="flex min-h-[60px] items-center justify-between rounded-full bg-ground pr-2 pl-[22px] text-button font-semibold transition-transform duration-400 ease-spring active:scale-[.97]"
      >
        {{ answeredCount === quiz.total ? 'Переглянути відповіді' : answeredCount ? 'Продовжити' : 'Пройти самоперевірку' }}
        <span class="grid size-11 place-items-center rounded-full bg-ink text-on-ink">
          <AppIcon name="quiz" />
        </span>
      </NuxtLink>
    </section>
  </div>
</template>
