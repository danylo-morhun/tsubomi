<script setup lang="ts">
const route = useRoute()
const { ready, days } = useCourse()
await ready

const day = computed(() => days.value.find(d => d.week === Number(route.params.week) && d.weekday === Number(route.params.day)))

if (!day.value) {
  throw createError({ statusCode: 404, message: 'День не знайдено' })
}

const hasBody = computed(() => (day.value?.body?.value?.length ?? 0) > 0)
useHead({ title: () => `${day.value?.title ?? 'День'} · Tsubomi` })
</script>

<template>
  <div v-if="day">
    <PageHeader
      :title="day.title"
      :back="{ to: `/weeks/${day.week}`, label: `Назад до тижня ${day.week}` }"
      :chip="`Тиждень ${day.week} · ${weekdayName(day.weekday)}`"
      title-in-content
    />
    <DayLobe :day="day" />

    <div class="px-5 pt-1 pb-4 [&>*+*]:border-t [&>*+*]:border-rule [&>*]:py-[18px]">
      <HandInSection
        v-if="day.needsDocument"
        :day-id="day.dayId"
      />
      <section v-if="day.fridayPrep">
        <h2 class="disp mb-1.5 text-title">
          До п’ятниці
        </h2>
        <p>{{ day.fridayPrep }}</p>
      </section>
      <ContentRenderer
        v-if="hasBody"
        :value="day"
        class="day-prose"
      />
    </div>
  </div>
</template>
