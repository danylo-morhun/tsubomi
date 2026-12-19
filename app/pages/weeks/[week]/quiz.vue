<script setup lang="ts">
// End-of-week self-check: test questions with an explanation right after the answer,
// open questions saved for the mentor. Progress is answered ticks, never a score.
const route = useRoute()
const { user } = useUserSession()
const { ready, weeks } = useCourse()
const number = computed(() => Number(route.params.week))
const { ready: quizReady, byQuestion, answer } = useQuiz(number)
await Promise.all([ready, quizReady])

const week = computed(() => weeks.value.find(item => item.number === number.value))
if (!week.value || !week.value.quiz?.length) throw createError({ statusCode: 404, message: 'Самоперевірки немає' })

const questions = computed(() => week.value?.quiz ?? [])
const marks = computed(() => questions.value.map(item => byQuestion.value.has(item.id)))
const readonly = computed(() => user.value?.role !== 'STUDENT')
const pending = ref(false)
const error = ref('')

async function onAnswer(input: QuizAnswerInput) {
  pending.value = true
  error.value = ''
  try {
    await answer(input)
  }
  catch {
    error.value = 'Не вдалося зберегти відповідь. Спробуй ще раз.'
  }
  finally {
    pending.value = false
  }
}

useHead({ title: () => `Самоперевірка · тиждень ${number.value} · Tsubomi` })
</script>

<template>
  <div v-if="week">
    <PageHeader
      title="Самоперевірка"
      :back="{ to: `/weeks/${week.number}`, label: `Назад до тижня ${week.number}` }"
      :chip="`Тиждень ${week.number} з ${weeks.length}`"
      title-in-content
    />
    <LobeField bleed>
      <h1
        data-large-title
        class="disp mb-3 text-display"
      >
        Самоперевірка
      </h1>
      <p class="max-w-[30ch]">
        {{ week.title }}. Відповідай без нотаток: так видно, що вже зрозуміло, а що ні.
      </p>
      <WeekTicks
        :marks="marks"
        :caption="`${marks.filter(Boolean).length} з ${marks.length} відповідей`"
        class="mt-6"
      />
    </LobeField>

    <div class="px-5 pt-1 pb-4 [&>*+*]:border-t [&>*+*]:border-rule [&>*]:py-[22px]">
      <p
        v-if="error"
        role="alert"
        class="text-label font-semibold"
      >
        {{ error }}
      </p>
      <QuizItem
        v-for="(question, index) in questions"
        :key="question.id"
        v-model:pending="pending"
        :question="question"
        :number="index + 1"
        :saved="byQuestion.get(question.id) ?? null"
        :readonly="readonly"
        @answer="onAnswer"
      />
    </div>
  </div>
</template>
