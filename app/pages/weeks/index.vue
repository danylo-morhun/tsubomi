<script setup lang="ts">
useHead({ title: 'Тижні · Tsubomi' })
const { ready, weeks, progressOf } = useCourse()
const cycle = useCycle()
const work = useSubmissions()
await Promise.all([ready, cycle.ready, work.ready])
const { docs } = useDocs()
const today = cycle.today

function state(week: number) {
  return weekState(progressOf(week), today.value?.week === week)
}

function caption(week: number) {
  const { done, total } = progressOf(week)
  const count = `${done} з ${total} занять`
  const stage = docs.value.get(week)?.week.artifact ? ` · ${DOC_STAGE_LABELS[docs.value.get(week)!.stage]}` : ''
  return `${today.value?.week === week ? 'Зараз · ' : ''}${count}${stage}`
}
</script>

<template>
  <div>
    <PageHeader title="Тижні" />
    <ul class="px-5 pb-4">
      <li
        v-for="week in weeks"
        :key="week.number"
        class="border-rule [&+&]:border-t"
      >
        <NuxtLink
          :to="`/weeks/${week.number}`"
          class="grid min-h-16 grid-cols-[44px_1fr_20px] items-center gap-3.5 py-2.5"
          :class="{ '-mx-3 rounded-full bg-lobe-2 px-3': state(week.number) === 'current' }"
        >
          <DayStatus
            :state="state(week.number)"
            :label="String(week.number)"
          />
          <span class="leading-snug">
            {{ week.title }}
            <span class="block text-label text-ink-2">{{ caption(week.number) }}</span>
          </span>
          <AppIcon
            name="next"
            class="text-ink-2"
          />
        </NuxtLink>
      </li>
    </ul>
  </div>
</template>
