<script setup lang="ts">
const route = useRoute()
const number = computed(() => Number(route.params.week))
const { ready, weeks, done, daysOfWeek, progressOf } = useCourse()
const cycle = useCycle()
const work = useSubmissions()
await Promise.all([ready, cycle.ready, work.ready])
const { docs } = useDocs()
const today = cycle.today

const week = computed(() => weeks.value.find(w => w.number === number.value))
const days = computed(() => daysOfWeek(number.value))
const progress = computed(() => progressOf(number.value))
const doc = computed(() => docs.value.get(number.value))
const marks = computed(() => marksByCriterion(doc.value?.latest?.checks ?? []))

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
  const name = `Заняття ${day.weekday}`
  if (done.value.has(day.dayId)) return `${name} · зроблено`
  if (today.value?.dayId === day.dayId) return `${name} · зараз · ~${day.minutes} хв`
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
        class="disp mt-[26px] mb-3 max-w-[8ch] text-display lg:max-w-[16ch]"
      >
        {{ week.title }}
      </h1>
      <p class="max-w-[27ch]">
        {{ week.goal }}
      </p>
      <div
        v-if="doc && week.artifact"
        class="mt-5 mr-[72px] mb-8 rounded-well bg-ground px-4 py-3.5"
      >
        <p class="text-label font-semibold">
          Документ тижня · {{ DOC_STAGE_LABELS[doc.stage] }}
        </p>
        <p class="mb-2.5 leading-snug">
          {{ week.artifact.title }}
        </p>
        <WeekTicks
          v-if="doc.stage !== 'none' && doc.ticks.length"
          :marks="doc.ticks"
          :caption="`${doc.ticks.filter(Boolean).length} з ${doc.ticks.length} критеріїв`"
        />
        <a
          v-if="doc.latest"
          :href="doc.latest.url"
          target="_blank"
          rel="noopener noreferrer"
          class="link-action mt-2.5"
        ><AppIcon name="link" />Відкрити документ</a>
        <p
          v-else
          class="text-label text-ink-2"
        >
          Чернетку пишеш на занятті {{ doc.draftDay?.weekday ?? 2 }}.
        </p>
      </div>
      <BudMark
        class="absolute right-3 -bottom-1"
        :openness="progress.total ? progress.done / progress.total : 0"
        :size="56"
        :label="`Бутон тижня ${week.number}: зроблено ${progress.done} з ${progress.total} занять`"
      />
    </LobeField>

    <div class="px-5 pt-1 pb-4 [&>*+*]:border-t [&>*+*]:border-rule [&>*]:py-[18px]">
      <section>
        <h2 class="disp mb-1.5 text-title">
          Заняття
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
                :label="String(day.weekday)"
              />
              <span class="leading-snug">
                {{ day.title }}
                <span class="block text-label text-ink-2">{{ dayCaption(day) }}</span>
              </span>
            </NuxtLink>
          </li>
        </ul>
      </section>

      <section v-if="week.artifact?.rubric.length">
        <h2 class="disp mb-1.5 text-title">
          Критерії документа
        </h2>
        <ul>
          <li
            v-for="criterion in week.artifact.rubric"
            :key="criterion.id"
            class="border-rule [&+&]:border-t"
          >
            <CriterionMarks
              :text="criterion.text"
              :self="marks.get(criterion.id)?.self"
              :ai="marks.get(criterion.id)?.ai"
              :mentor="marks.get(criterion.id)?.mentor"
            />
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
  </div>
</template>
