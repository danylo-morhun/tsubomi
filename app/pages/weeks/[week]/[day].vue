<script setup lang="ts">
definePageMeta({ wide: true })
const route = useRoute()
const { ready, days } = useCourse()
const cycle = useCycle()
const work = useSubmissions()
await Promise.all([ready, cycle.ready, work.ready])
const day = computed(() => days.value.find(d => d.week === Number(route.params.week) && d.weekday === Number(route.params.day)))
if (!day.value) {
  throw createError({ statusCode: 404, message: 'Заняття не знайдено' })
}
useHead({ title: () => `${day.value?.title ?? 'Заняття'} · Tsubomi` })
</script>

<template>
  <div v-if="day">
    <PageHeader
      :title="day.title"
      :back="{ to: `/weeks/${day.week}`, label: `Назад до тижня ${day.week}` }"
      :chip="`Тиждень ${day.week} · заняття ${day.weekday}`"
      title-in-content
    />
    <MeetingScreen
      v-if="day.kind === 'mentor'"
      :day="day"
    />
    <StepScreen
      v-else
      :day="day"
    />
  </div>
</template>
