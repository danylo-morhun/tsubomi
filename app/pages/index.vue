<script setup lang="ts">
const { ready, days, weeks, today, done } = useCourse()
await ready

// Today is the first unfinished day. Once picked it stays on screen while the student works,
// so marking it done shows the done state; the next day comes from the link or a fresh visit.
const pinnedId = ref(today.value?.dayId)
const day = computed(() => days.value.find(d => d.dayId === pinnedId.value) ?? today.value)
const showNext = computed(() => !!day.value && done.value.has(day.value.dayId) && today.value?.dayId !== day.value.dayId)

function goNext() {
  pinnedId.value = today.value?.dayId
  window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
}

const chip = computed(() => (day.value ? `Тиждень ${day.value.week} · ${weekdayName(day.value.weekday)}` : undefined))
useHead({ title: () => `${day.value?.title ?? 'Сьогодні'} · Tsubomi` })
</script>

<template>
  <div>
    <PageHeader
      :title="day?.title ?? 'Сьогодні'"
      :chip="chip"
      :title-in-content="!!day || !!weeks.length"
    />

    <template v-if="day">
      <DayLobe :day="day" />
      <TodayRows :day="day">
        <div v-if="showNext && today">
          <button
            type="button"
            class="link-action cursor-pointer"
            @click="goNext"
          >
            <AppIcon name="next" />Далі: {{ today.title }}
          </button>
        </div>
      </TodayRows>
    </template>

    <LobeField
      v-else-if="weeks.length"
      bleed
    >
      <BudMark
        class="absolute -top-1 -right-1"
        :openness="1"
        :size="78"
        label="Бутон розкрився: усі дні зроблено"
      />
      <h1
        data-large-title
        class="disp mr-[72px] mb-3.5 text-headline text-balance"
      >
        Усі дні зроблено
      </h1>
      <p class="max-w-[32ch]">
        Курс пройдено до кінця. До будь-якого тижня можна повернутися в розділі «Тижні».
      </p>
    </LobeField>
  </div>
</template>
