<script setup lang="ts">
useHead({ title: 'Прогрес · Tsubomi' })
const { ready, weeks, today, overall, progressOf, marksOf } = useCourse()
const logout = useLogout()
await ready

const current = computed(() => today.value?.week ?? null)
const currentWeek = computed(() => weeks.value.find(week => week.number === current.value) ?? null)
const summary = computed(() => {
  const { done, total } = overall.value
  if (total && done === total) return `Курс пройдено: ${done} з ${total} днів.`
  return `Загалом ${percent(overall.value)}% курсу: ${done} з ${total} днів.`
})

function caption(week: number) {
  const progress = progressOf(week)
  return `${progress.done} з ${progress.total} · ${percent(progress)}%`
}
</script>

<template>
  <div>
    <PageHeader
      title="Прогрес"
      :chip="current ? `Тиждень ${current} з ${weeks.length}` : undefined"
      title-in-content
    />

    <LobeField
      shape="week"
      bleed
    >
      <BudMark
        class="absolute top-4 right-1"
        :openness="overall.total ? overall.done / overall.total : 0"
        :size="78"
        :label="`Бутон курсу: зроблено ${overall.done} з ${overall.total} днів`"
      />
      <h1
        data-large-title
        class="disp mt-[26px] mb-3 text-display"
      >
        Прогрес
      </h1>
      <p class="max-w-[24ch] text-balance tabular-nums">
        {{ summary }}
      </p>
      <section
        v-if="currentWeek"
        class="mt-7"
        :aria-label="`Тиждень ${currentWeek.number}`"
      >
        <p class="mb-2.5 text-label font-semibold">
          Зараз · {{ currentWeek.title }}
        </p>
        <WeekTicks
          :marks="marksOf(currentWeek.number)"
          :caption="caption(currentWeek.number)"
          class="[&_small]:min-w-[6.5rem] [&_small]:text-right"
        />
      </section>
    </LobeField>

    <div class="px-5 pt-1 pb-4 [&>*+*]:border-t [&>*+*]:border-rule [&>*]:py-[18px]">
      <section>
        <h2 class="disp mb-1.5 text-title">
          По тижнях
        </h2>
        <ul>
          <li
            v-for="week in weeks"
            :key="week.number"
            class="border-rule [&+&]:border-t"
          >
            <NuxtLink
              :to="`/weeks/${week.number}`"
              class="grid min-h-[4.5rem] grid-cols-[44px_1fr_20px] items-center gap-3.5 py-3"
              :class="{ '-mx-3 rounded-[1.75rem] bg-lobe-2 px-3': current === week.number }"
            >
              <DayStatus
                :state="weekState(progressOf(week.number), current === week.number)"
                :label="String(week.number)"
              />
              <span class="grid gap-2 leading-snug">
                {{ week.title }}
                <WeekTicks
                  :marks="marksOf(week.number)"
                  :caption="caption(week.number)"
                  class="[&_small]:min-w-[6.5rem] [&_small]:text-right"
                />
              </span>
              <AppIcon
                name="next"
                class="text-ink-2"
              />
            </NuxtLink>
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
