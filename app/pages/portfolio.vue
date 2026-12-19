<script setup lang="ts">
// Portfolio: progress is the documents she made, not percentages. The lobe holds the current
// week's document; below, one row per week with its stage and criteria ticks.
useHead({ title: 'Портфоліо · Tsubomi' })
const logout = useLogout()
const { ready, weeks } = useCourse()
const cycle = useCycle()
const work = useSubmissions()
await Promise.all([ready, cycle.ready, work.ready])
const { docs } = useDocs()

const currentNumber = computed(() => cycle.today.value?.week ?? null)
const current = computed(() => (currentNumber.value ? docs.value.get(currentNumber.value) : undefined))
const finals = computed(() => [...docs.value.values()].filter(doc => doc.stage === 'final').length)

function rowState(stage: string, week: number) {
  if (stage === 'final') return 'done' as const
  return week === currentNumber.value ? 'current' as const : 'upcoming' as const
}
function ticksCaption(ticks: boolean[]) {
  return `${ticks.filter(Boolean).length} з ${ticks.length} критеріїв`
}
</script>

<template>
  <div>
    <PageHeader
      title="Портфоліо"
      :chip="`${finals} з ${weeks.length} документів`"
      title-in-content
    />

    <LobeField bleed>
      <BudMark
        class="absolute top-4 right-1"
        :openness="weeks.length ? finals / weeks.length : 0"
        :size="78"
        :label="`Бутон курсу: готово ${finals} з ${weeks.length} документів`"
      />
      <h1
        data-large-title
        class="disp mt-[26px] mr-[72px] mb-3 text-display"
      >
        Портфоліо
      </h1>
      <template v-if="current && current.stage !== 'none'">
        <p class="mb-1 text-label font-semibold">
          Тиждень {{ current.week.number }} · {{ DOC_STAGE_LABELS[current.stage] }}
        </p>
        <p class="mb-4 max-w-[28ch] text-balance">
          {{ current.week.artifact?.title ?? current.week.title }}
        </p>
        <WeekTicks
          v-if="current.ticks.length"
          :marks="current.ticks"
          :caption="ticksCaption(current.ticks)"
        />
        <a
          v-if="current.latest"
          :href="current.latest.url"
          target="_blank"
          rel="noopener noreferrer"
          class="link-action mt-4"
        ><AppIcon name="link" />Відкрити документ</a>
      </template>
      <p
        v-else-if="currentNumber"
        class="max-w-[28ch] text-balance"
      >
        Тут збиратимуться твої {{ weeks.length }} документів. Наступний — після заняття 2 тижня {{ currentNumber }}.
      </p>
      <p
        v-else
        class="max-w-[28ch] text-balance"
      >
        Курс пройдено: {{ finals }} з {{ weeks.length }} документів готові.
      </p>
    </LobeField>

    <div class="px-5 pt-1 pb-4 [&>*+*]:border-t [&>*+*]:border-rule [&>*]:py-[18px]">
      <section aria-labelledby="docs-title">
        <h2
          id="docs-title"
          class="disp mb-1.5 text-title"
        >
          Документи тижнів
        </h2>
        <ul>
          <li
            v-for="doc in docs.values()"
            :key="doc.week.number"
            class="border-rule [&+&]:border-t"
          >
            <NuxtLink
              :to="`/weeks/${doc.week.number}`"
              class="grid min-h-[4.5rem] grid-cols-[44px_1fr_20px] items-center gap-3.5 py-3"
            >
              <DayStatus
                :state="rowState(doc.stage, doc.week.number)"
                :label="String(doc.week.number)"
              />
              <span class="grid gap-2 leading-snug">
                <span>
                  {{ doc.week.artifact?.title ?? doc.week.title }}
                  <span class="block text-label text-ink-2">{{ DOC_STAGE_LABELS[doc.stage] }}</span>
                </span>
                <WeekTicks
                  v-if="doc.stage !== 'none' && doc.ticks.length"
                  :marks="doc.ticks"
                  :caption="ticksCaption(doc.ticks)"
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
      <SoonRow class="px-0!">
        Після 8 тижня тут з’являться показ «чернетка → фінал» і рядок для резюме.
      </SoonRow>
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
