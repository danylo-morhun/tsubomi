<script setup lang="ts">
useHead({ title: 'Тижні · Tsubomi' })
const { ready, weeks, today, progressOf } = useCourse()
await ready

function state(week: number) {
  const { done, total } = progressOf(week)
  if (total && done === total) return 'done' as const
  if (today.value?.week === week) return 'current' as const
  return 'upcoming' as const
}

function caption(week: number) {
  const { done, total } = progressOf(week)
  const count = `${done} з ${total} днів`
  return today.value?.week === week ? `Зараз · ${count}` : count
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
