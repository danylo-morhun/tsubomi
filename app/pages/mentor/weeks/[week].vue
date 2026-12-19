<script setup lang="ts">
definePageMeta({ wide: true })
// The weekly meeting, top to bottom in the order it runs: explain without notes, the document
// by its criteria, her questions, the decision. Saving shows her the result.
const route = useRoute()
const { ready, days, weeks } = useCourse()
const cycle = useCycle()
const work = useSubmissions()
await Promise.all([ready, cycle.ready, work.ready])

const week = computed(() => weeks.value.find(w => w.number === Number(route.params.week)))
if (!week.value) throw createError({ statusCode: 404, message: 'Тиждень не знайдено' })

const inWeek = computed(() => days.value.filter(d => d.week === week.value?.number))
const rubric = computed(() => week.value?.artifact?.rubric ?? [])
const draftDay = computed(() => inWeek.value.find(d => d.handIn !== 'none'))
const doc = computed(() => (draftDay.value ? work.submissions.value.find(s => s.dayId === draftDay.value!.dayId) : undefined))
const marks = computed(() => marksByCriterion(doc.value?.checks ?? []))
const questions = computed(() => inWeek.value
  .map(day => ({ day, text: cycle.tickets.value.get(day.dayId)?.unclear }))
  .filter(item => item.text))
const saved = computed(() => cycle.meetings.value.get(week.value!.number))

const EXPLAIN = [
  { id: 'explainTerms', text: 'Терміни вжито правильно' },
  { id: 'explainExample', text: 'Є приклад з магазину' },
  { id: 'explainFollowUp', text: 'Відповіла на уточнювальне питання' },
] as const
const explain = ref<Record<string, boolean>>({
  explainTerms: saved.value?.explainTerms ?? false,
  explainExample: saved.value?.explainExample ?? false,
  explainFollowUp: saved.value?.explainFollowUp ?? false,
})
const mentorMarks = ref<Record<string, boolean | undefined>>(Object.fromEntries(rubric.value.map(item => [item.id, marks.value.get(item.id)?.mentor])))
const decision = ref<'NEXT' | 'REPEAT_PART'>(saved.value?.decision ?? 'NEXT')
const repeat = ref<Record<string, boolean>>(Object.fromEntries((saved.value?.repeatCriteria ?? []).map(id => [id, true])))
const note = ref(saved.value?.note ?? '')
const pending = ref(false)
const status = ref('')

/** Choosing "rework" pre-ticks the criteria the mentor marked as not met. */
watch(decision, (value) => {
  if (value !== 'REPEAT_PART' || Object.values(repeat.value).some(Boolean)) return
  repeat.value = Object.fromEntries(rubric.value.filter(item => mentorMarks.value[item.id] === false).map(item => [item.id, true]))
})

async function save() {
  pending.value = true
  status.value = ''
  try {
    const ticked = rubric.value.filter(item => mentorMarks.value[item.id] !== undefined)
    if (doc.value && ticked.length) {
      await work.saveChecks(doc.value.id, ticked.map(item => ({ criterionId: item.id, met: Boolean(mentorMarks.value[item.id]) })))
    }
    await $fetch(`/api/meetings/${week.value!.number}`, {
      method: 'PUT',
      body: {
        ...explain.value,
        note: note.value,
        decision: decision.value,
        repeatCriteria: decision.value === 'REPEAT_PART' ? Object.keys(repeat.value).filter(id => repeat.value[id]) : [],
      },
    })
    await refreshNuxtData(['cycle', 'progress'])
    status.value = 'Зустріч збережено. Вона побачить результат і напише рефлексію.'
  }
  catch {
    status.value = 'Не вдалося зберегти. Усе заповнене лишилося, спробуй ще раз.'
  }
  finally {
    pending.value = false
  }
}

useHead({ title: () => `Зустріч · тиждень ${week.value?.number} · Tsubomi` })
</script>

<template>
  <div v-if="week">
    <PageHeader
      :title="`Зустріч · тиждень ${week.number}`"
      :back="{ to: '/mentor', label: 'Назад до огляду' }"
      :chip="saved ? 'Записано' : undefined"
      title-in-content
    />
    <LobeField
      bleed
      content-class="lg:*:max-w-[40rem]"
    >
      <p class="mb-2 text-label font-semibold">
        ~30 хв
      </p>
      <h1
        data-large-title
        class="disp mb-3.5 text-headline text-balance"
      >
        Зустріч · тиждень {{ week.number }}
      </h1>
      <template v-if="week.explainCheck">
        <p class="mb-1 text-label font-semibold">
          Пояснення без нотаток, ~5 хв
        </p>
        <p class="mb-3 max-w-[32ch]">
          {{ week.explainCheck.topic }}
        </p>
        <ol class="mb-[18px] grid list-decimal gap-1.5 pl-5 text-body-sm text-ink-2">
          <li
            v-for="question in week.explainCheck.followUps"
            :key="question"
          >
            {{ question }}
          </li>
        </ol>
      </template>
      <RubricChecklist
        v-model="explain"
        :rubric="[...EXPLAIN]"
        legend="Що вийшло в поясненні"
      />
    </LobeField>

    <!-- Desktop: the document on the left, her questions on the right, the decision across both. -->
    <form
      class="px-5 pt-1 pb-4 [&>*]:border-rule [&>*]:py-[18px] [&>*+*]:border-t xl:grid xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:items-start xl:gap-x-12 xl:[&>*:nth-child(2)]:border-t-0"
      @submit.prevent="save"
    >
      <section aria-labelledby="doc-title">
        <h2
          id="doc-title"
          class="disp mb-1.5 text-title"
        >
          Документ
        </h2>
        <template v-if="doc">
          <a
            :href="doc.url"
            target="_blank"
            rel="noopener noreferrer"
            class="link-action"
          ><AppIcon name="link" />{{ week.artifact?.title ?? 'Документ тижня' }}: {{ linkHost(doc.url) }}</a>
          <p class="mt-2 text-label text-ink-2">
            Познач свою оцінку кожного критерію.
          </p>
        </template>
        <p
          v-else
          class="text-ink-2"
        >
          Ще не здано. Зустріч усе одно можна записати.
        </p>
        <ul
          v-if="doc && rubric.length"
          class="mt-1"
        >
          <li
            v-for="criterion in rubric"
            :key="criterion.id"
            class="border-rule [&+&]:border-t"
          >
            <CriterionMarks
              v-model:mentor="mentorMarks[criterion.id]"
              :text="criterion.text"
              :self="marks.get(criterion.id)?.self"
              :ai="marks.get(criterion.id)?.ai"
              editable
            />
          </li>
        </ul>
      </section>

      <section aria-labelledby="questions-title">
        <h2
          id="questions-title"
          class="disp mb-1.5 text-title"
        >
          Її питання
        </h2>
        <p
          v-if="!questions.length"
          class="text-ink-2"
        >
          Питань не записала: спитай, що було найважче.
        </p>
        <ul v-else>
          <li
            v-for="item in questions"
            :key="item.day.dayId"
            class="border-rule py-3 [&+&]:border-t"
          >
            <p class="text-label text-ink-2">
              Заняття {{ item.day.weekday }} · {{ item.day.title }}
            </p>
            <p class="mt-1 whitespace-pre-line">
              {{ item.text }}
            </p>
          </li>
        </ul>
      </section>

      <!-- A fieldset draws its legend into its own border, so the row line sits on a wrapper. -->
      <div class="lg:max-w-[46rem] xl:col-span-2 xl:max-w-none">
        <fieldset class="grid gap-4">
          <legend class="disp mb-3 text-title">
            Рішення
          </legend>
          <div class="flex flex-wrap gap-2">
            <label
              v-for="option in [{ value: 'NEXT', label: 'Далі' }, { value: 'REPEAT_PART', label: 'Доробити частину' }]"
              :key="option.value"
              class="inline-flex min-h-11 cursor-pointer items-center rounded-full px-4 font-semibold transition-colors has-[:checked]:bg-ink has-[:checked]:text-on-ink has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink not-has-[:checked]:shadow-[inset_0_0_0_1px_var(--color-rule)] not-has-[:checked]:hover:bg-lobe-2"
            >
              <input
                v-model="decision"
                type="radio"
                name="decision"
                :value="option.value"
                class="sr-only"
              >
              {{ option.label }}
            </label>
          </div>
          <RubricChecklist
            v-if="decision === 'REPEAT_PART' && rubric.length"
            v-model="repeat"
            :rubric="rubric"
            legend="Що доробити"
          />
          <TextArea
            v-model="note"
            label="Нотатка для неї (необов’язково)"
            name="note"
            maxlength="4000"
          />
          <p
            v-if="status"
            role="status"
            class="-mt-2 px-[22px] text-label font-semibold"
          >
            {{ status }}
          </p>
          <CapsuleButton
            type="submit"
            icon="check"
            :disabled="pending"
          >
            {{ pending ? 'Зберігаю…' : 'Зберегти зустріч' }}
          </CapsuleButton>
        </fieldset>
      </div>
    </form>
  </div>
</template>
