<script setup lang="ts">
import type { CourseDay } from '~/composables/useCourse'

// A day as a chain of steps. The lobe holds the one step to do now; below it the step's example or
// template, the list of steps, the mentor's feedback line and the week's progress.
const props = defineProps<{ day: CourseDay }>()
const emit = defineEmits<{ stepChange: [] }>()
const { days, weeks, done, canMark, progressOf, marksOf, promptFor } = useCourse()
const { doneSteps, tickets, markStep } = useCycle()
const { submissions } = useSubmissions()

const chosen = ref<string>()
watch(() => props.day.dayId, () => (chosen.value = undefined))

const steps = computed(() => props.day.steps)
const index = computed(() => currentStepIndex(steps.value, doneSteps.value, chosen.value))
const step = computed(() => steps.value[index.value]!)
const isLast = computed(() => index.value === steps.value.length - 1)
const dayDone = computed(() => done.value.has(props.day.dayId))
const result = computed(() => dayResult(props.day))
const week = computed(() => weeks.value.find(w => w.number === props.day.week))
const rubric = computed(() => week.value?.artifact?.rubric ?? [])
const prompt = computed(() => promptFor(step.value.prompt, props.day.week))
const section = computed(() => (step.value.section ? sectionOf(props.day.body as never, step.value.section) : null))
const progress = computed(() => progressOf(props.day.week))
const openness = computed(() => (progress.value.total ? progress.value.done / progress.value.total : 0))
const ticket = computed(() => tickets.value.get(props.day.dayId))

/** The newest hand-in of this week's draft day: the one the AI review and the mentor's line belong to. */
const work = computed(() => {
  const draftDay = days.value.find(d => d.week === props.day.week && d.handIn !== 'none')
  return draftDay ? submissions.value.find(s => s.dayId === draftDay.dayId) : undefined
})

const copied = ref(false)
watch(() => step.value.id, () => (copied.value = false))
const sheet = ref<'ticket' | 'handIn' | 'aiReview' | null>(null)

async function next() {
  if (canMark.value) await markStep(step.value.id)
  chosen.value = undefined
  emit('stepChange')
}

function choose(id: string) {
  chosen.value = id
  emit('stepChange')
}

const RESULT_LABEL = {
  ticket: 'Записати й закрити заняття',
  handIn: 'Здати чернетку',
  aiReview: 'Записати, що змінила',
  reflection: 'Написати рефлексію',
} as const

function stepState(id: string, i: number): 'done' | 'current' | 'upcoming' {
  if (i === index.value) return 'current'
  return doneSteps.value.has(id) ? 'done' : 'upcoming'
}
</script>

<template>
  <div>
    <LobeField bleed>
      <BudMark
        class="absolute -top-1 -right-1 lg:top-auto lg:bottom-1 lg:h-[158px] lg:w-[132px]"
        :openness="openness"
        :size="78"
        :label="`Бутон тижня ${props.day.week}: зроблено ${progress.done} з ${progress.total} занять`"
      />
      <p class="mr-[72px] mb-2 text-label font-semibold tabular-nums">
        Крок {{ index + 1 }} з {{ steps.length }} · ~{{ step.minutes }} хв
      </p>
      <h1
        data-large-title
        class="disp mr-[72px] mb-3.5 text-headline text-balance lg:mr-[160px] lg:text-headline-lg"
      >
        {{ step.title }}
      </h1>
      <p class="mb-[18px] max-w-[32ch] lg:max-w-[46ch] lg:text-lead">
        {{ step.text }}
      </p>

      <WarmUp
        v-if="step.type === 'warmup' && canMark && !doneSteps.has(step.id)"
        class="lg:max-w-[30rem]"
        @finished="next"
      />
      <div
        v-else
        class="flex flex-col gap-2.5 lg:max-w-[30rem]"
      >
        <template v-if="prompt">
          <div class="rounded-well bg-ground px-4 py-3.5">
            <p class="text-label font-semibold">
              Що вставити в чат ШІ
            </p>
            <p class="mb-1 text-label text-ink-2">
              {{ canMark ? 'Уже разом зі вступом про тебе й магазин' : 'Студентка копіює цей промпт' }}
            </p>
            <p
              class="text-label leading-normal text-ink-2"
              :class="{ 'line-clamp-3': canMark }"
            >
              {{ prompt.preview }}
            </p>
          </div>
          <CopyPromptButton
            v-if="canMark"
            :text="prompt.full"
            @copied="copied = true"
          />
        </template>
        <a
          v-if="step.link"
          :href="step.link"
          target="_blank"
          rel="noopener noreferrer"
          class="link-action self-start"
        >
          <AppIcon name="source" />Відкрити {{ linkHost(step.link) }}
        </a>
        <ol
          v-if="step.type === 'rubric' && rubric.length"
          class="grid list-decimal gap-2 rounded-well bg-ground py-3.5 pr-4 pl-9 text-body-sm"
          aria-label="Критерії документа тижня"
        >
          <li
            v-for="item in rubric"
            :key="item.id"
          >
            {{ item.text }}
          </li>
        </ol>
        <p
          v-if="section"
          class="text-label font-semibold"
        >
          {{ step.section }} — <span class="xl:hidden">під цим блоком</span><span class="max-xl:hidden">праворуч</span>.
        </p>

        <template v-if="canMark">
          <template v-if="isLast">
            <p
              v-if="dayDone"
              class="text-label font-semibold"
              role="status"
            >
              Заняття зроблено.
            </p>
            <CapsuleButton
              :icon="result === 'handIn' ? 'handIn' : 'check'"
              :variant="dayDone ? 'secondary' : 'primary'"
              @click="sheet = result === 'reflection' ? 'ticket' : result"
            >
              {{ dayDone ? (result === 'handIn' ? 'Здати нову версію' : 'Переписати') : RESULT_LABEL[result] }}
            </CapsuleButton>
          </template>
          <CapsuleButton
            v-else
            icon="next"
            :variant="prompt && !copied ? 'secondary' : 'primary'"
            @click="next"
          >
            Готово, далі
          </CapsuleButton>
        </template>
      </div>
    </LobeField>

    <!-- 390px: one column, the step's example or template right under the lobe.
         Desktop: the example or template sits beside the steps, so it is in view while she works. -->
    <div
      class="flex flex-col px-5 pt-1 pb-4 [&>*]:py-[18px]"
      :class="section ? 'xl:grid xl:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] xl:grid-rows-[auto_1fr] xl:items-start xl:gap-x-16' : 'lg:max-w-[46rem]'"
    >
      <div
        v-if="$slots.default"
        class="empty:hidden xl:col-start-1"
      >
        <slot />
      </div>
      <section
        v-if="section"
        :aria-label="step.section"
        class="border-rule max-xl:border-t xl:sticky xl:top-6 xl:col-start-2 xl:row-span-2 xl:row-start-1 xl:max-h-[calc(100dvh-3rem)] xl:overflow-y-auto"
      >
        <h2 class="disp mb-1.5 text-title">
          {{ step.section }}
        </h2>
        <ContentRenderer
          :value="{ ...props.day, body: section }"
          class="day-prose"
        />
        <button
          v-if="canMark && !isLast"
          type="button"
          class="link-action mt-2 cursor-pointer"
          @click="next"
        >
          <AppIcon name="next" />Готово, далі
        </button>
      </section>
      <div class="py-0! xl:col-start-1 [&>*]:border-rule [&>*]:py-[18px] [&>*+*]:border-t max-xl:[&>*:first-child]:border-t">
        <section
          v-if="work?.mentorComment"
          aria-labelledby="mentor-line"
        >
          <h2
            id="mentor-line"
            class="disp mb-1.5 text-title"
          >
            Відгук ментора
          </h2>
          <p>{{ work.mentorComment }}</p>
        </section>
        <section aria-labelledby="steps-title">
          <h2
            id="steps-title"
            class="disp mb-1.5 text-title"
          >
            Кроки заняття
          </h2>
          <ol>
            <li
              v-for="(item, i) in steps"
              :key="item.id"
            >
              <button
                type="button"
                class="flex min-h-16 w-full cursor-pointer items-center gap-3.5 rounded-full py-2 pr-3 text-left hover:bg-lobe-2"
                :aria-current="i === index ? 'step' : undefined"
                @click="choose(item.id)"
              >
                <DayStatus
                  :state="stepState(item.id, i)"
                  :label="String(i + 1)"
                />
                <span class="leading-snug">
                  {{ item.title }}
                  <span class="block text-label text-ink-2">~{{ item.minutes }} хв</span>
                </span>
              </button>
            </li>
          </ol>
        </section>
        <section aria-label="Прогрес тижня">
          <WeekTicks
            :marks="marksOf(props.day.week)"
            :caption="`${progress.done} з ${progress.total} занять`"
          />
        </section>
        <section
          v-if="week?.realTask"
          aria-labelledby="real-task"
        >
          <h2
            id="real-task"
            class="disp mb-1.5 text-title"
          >
            Справжня справа тижня
          </h2>
          <p class="text-ink-2">
            {{ week.realTask }}
          </p>
        </section>
      </div>
    </div>

    <template v-if="canMark">
      <TicketSheet
        v-if="result === 'ticket' || result === 'reflection'"
        :open="sheet === 'ticket'"
        :day-id="props.day.dayId"
        :result="result"
        :kind="props.day.kind"
        :question="props.day.exitTicket"
        :saved="ticket"
        @update:open="sheet = $event ? 'ticket' : null"
      />
      <HandInSheet
        v-if="result === 'handIn'"
        :open="sheet === 'handIn'"
        :day-id="props.day.dayId"
        :stage="props.day.handIn === 'final' ? 'FINAL' : 'DRAFT'"
        :rubric="rubric"
        :previous-url="work?.url"
        @update:open="sheet = $event ? 'handIn' : null"
      />
      <AiReviewSheet
        v-if="result === 'aiReview'"
        :open="sheet === 'aiReview'"
        :day-id="props.day.dayId"
        :submission-id="work?.id"
        :rubric="rubric"
        :saved="ticket"
        @update:open="sheet = $event ? 'aiReview' : null"
      />
    </template>
  </div>
</template>
