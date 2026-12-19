<script setup lang="ts">
// Today: fixes the mentor asked for come first; otherwise the next day in course order, as steps.
// Once picked, the day stays on screen while she works, so closing it shows the done state;
// the next day comes from the link or a fresh visit.
const { ready, days, weeks, done } = useCourse()
const cycle = useCycle()
const work = useSubmissions()
await Promise.all([ready, cycle.ready, work.ready])

const started = computed(() => new Set(days.value
  .filter(day => day.steps.some(step => cycle.doneSteps.value.has(step.id)) || cycle.tickets.value.has(day.dayId))
  .map(day => day.dayId)))
const meetingWeeks = computed(() => new Set(cycle.meetings.value.keys()))
const today = computed(() => pickCycleDay(days.value, done.value, meetingWeeks.value, started.value))
const fixes = computed(() => {
  const weekOf = new Map(days.value.map(day => [day.dayId, day.week]))
  const finals = work.submissions.value
    .filter(item => item.stage === 'FINAL')
    .map(item => ({ week: weekOf.get(item.dayId) ?? 0, createdAt: item.createdAt }))
  return pendingFixes([...cycle.meetings.value.values()], finals)[0]
})

const pinnedId = ref(today.value?.dayId)
const day = computed(() => days.value.find(d => d.dayId === pinnedId.value) ?? today.value)
const showNext = computed(() => !!day.value && done.value.has(day.value.dayId) && today.value?.dayId !== day.value.dayId)
function goNext() {
  pinnedId.value = today.value?.dayId
  toTop()
}
function toTop() {
  window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
}
const chip = computed(() => (day.value ? `Тиждень ${day.value.week} · заняття ${day.value.weekday}` : undefined))
useHead({ title: () => `${day.value?.title ?? 'Сьогодні'} · Tsubomi` })
</script>

<template>
  <div>
    <PageHeader
      :title="fixes ? 'Правки після зустрічі' : (day?.title ?? 'Сьогодні')"
      :chip="fixes ? `Тиждень ${fixes.week}` : chip"
      :title-in-content="!!fixes || !!day || !!weeks.length"
    />
    <FixesScreen
      v-if="fixes"
      :week="fixes.week"
      :criteria="fixes.repeatCriteria"
      :note="fixes.note ?? null"
    />
    <template v-else-if="day">
      <MeetingScreen
        v-if="day.kind === 'mentor'"
        :day="day"
      />
      <StepScreen
        v-else
        :day="day"
        @step-change="toTop"
      >
        <div v-if="showNext && today">
          <button
            type="button"
            class="link-action cursor-pointer"
            @click="goNext"
          >
            <AppIcon name="next" />Далі: {{ today.title }}
          </button>
        </div>
      </StepScreen>
    </template>
    <LobeField
      v-else-if="weeks.length"
      bleed
    >
      <BudMark
        class="absolute -top-1 -right-1"
        :openness="1"
        :size="78"
        label="Бутон розкрився: усі заняття зроблено"
      />
      <h1
        data-large-title
        class="disp mr-[72px] mb-3.5 text-headline text-balance"
      >
        8 тижнів позаду
      </h1>
      <p class="max-w-[32ch]">
        Курс пройдено до кінця. До будь-якого тижня можна повернутися в розділі «Тижні».
      </p>
    </LobeField>
  </div>
</template>
