<script setup lang="ts">
import type { QuizQuestion } from '#shared/utils/quiz'

// One self-check question. Test: options as round rows; after the answer the right option fills
// pink with a check, a wrong pick keeps an ink rim, and the explanation opens. No scores.
// Open: her answer in her own words, saved for the mentor, editable.
const props = defineProps<{
  question: QuizQuestion
  number: number
  saved?: { choice: number | null, text: string | null, isCorrect: boolean | null, answeredAt: string } | null
  readonly?: boolean
}>()
const emit = defineEmits<{ answer: [input: QuizAnswerInput] }>()

const text = ref(props.saved?.text ?? '')
const pending = defineModel<boolean>('pending', { default: false })
const answered = computed(() => props.saved?.choice != null)

watch(() => props.saved?.text, (value) => {
  if (value != null) text.value = value
})

function optionState(index: number) {
  if (!answered.value) return 'idle'
  if (index === props.question.answer) return 'right'
  if (index === props.saved?.choice) return 'wrong'
  return 'other'
}

const savedText = computed(() => props.saved?.text ?? '')
const dirty = computed(() => text.value.trim() !== savedText.value)
</script>

<template>
  <section :aria-labelledby="`${props.question.id}-q`">
    <p class="mb-1 text-label font-semibold text-ink-2">
      {{ props.number }} · {{ props.question.type === 'choice' ? 'тест' : 'відкрите питання' }}
    </p>
    <h2
      :id="`${props.question.id}-q`"
      class="disp mb-3.5 text-title leading-[1.25]"
    >
      {{ props.question.question }}
    </h2>

    <div
      v-if="props.question.type === 'choice'"
      role="group"
      :aria-labelledby="`${props.question.id}-q`"
      class="grid gap-2"
    >
      <button
        v-for="(option, index) in props.question.options"
        :key="index"
        type="button"
        class="flex min-h-12 flex-col items-start justify-center gap-0.5 rounded-[24px] px-[22px] py-2.5 text-left transition-colors"
        :class="{
          'cursor-pointer shadow-[inset_0_0_0_1px_var(--color-rule)] hover:bg-lobe-2': optionState(index) === 'idle' && !props.readonly,
          'shadow-[inset_0_0_0_1px_var(--color-rule)]': optionState(index) === 'idle' && props.readonly,
          'bg-pink font-semibold': optionState(index) === 'right',
          'shadow-[inset_0_0_0_1.5px_var(--color-ink)]': optionState(index) === 'wrong',
          'text-ink-2 shadow-[inset_0_0_0_1px_var(--color-rule)]': optionState(index) === 'other',
        }"
        :disabled="answered || props.readonly || pending"
        :aria-pressed="props.saved?.choice === index"
        @click="emit('answer', { questionId: props.question.id, choice: index })"
      >
        <span>{{ option }}</span>
        <span
          v-if="optionState(index) === 'right'"
          class="flex items-center gap-1 text-label"
        >
          <AppIcon
            name="check"
            :size="18"
          />{{ props.saved?.choice === index ? 'Твоя відповідь, правильно' : 'Правильна' }}
        </span>
        <span
          v-else-if="optionState(index) === 'wrong'"
          class="text-label font-semibold"
        >Твоя відповідь</span>
      </button>
      <div
        v-if="answered && props.question.explanation"
        class="mt-2 rounded-[20px] bg-lobe-2 px-[22px] py-3.5"
        role="status"
      >
        <p class="text-label font-semibold">
          Розбір
        </p>
        <p class="mt-0.5">
          {{ props.question.explanation }}
        </p>
      </div>
    </div>

    <template v-else>
      <p
        v-if="props.readonly"
        class="whitespace-pre-line"
        :class="{ 'text-ink-2': !savedText }"
      >
        {{ savedText || 'Ще без відповіді.' }}
      </p>
      <form
        v-else
        class="grid gap-3"
        @submit.prevent="emit('answer', { questionId: props.question.id, text })"
      >
        <TextArea
          v-model="text"
          label="Твоя відповідь"
          :name="props.question.id"
          maxlength="4000"
          rows="4"
        />
        <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-[22px]">
          <span
            class="text-label text-ink-2"
            aria-live="polite"
          >{{ props.saved && !dirty ? 'Збережено. Ментор побачить відповідь.' : '' }}</span>
          <button
            type="submit"
            class="link-action cursor-pointer"
            :disabled="!text.trim() || !dirty || pending"
          >
            {{ props.saved ? 'Оновити відповідь' : 'Зберегти відповідь' }}
          </button>
        </div>
      </form>
    </template>
  </section>
</template>
