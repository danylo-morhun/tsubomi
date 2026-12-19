<script setup lang="ts">
// Warm-up inside the lobe: one card at a time. She recalls the answer, opens it and says how well she knew it.
const emit = defineEmits<{ finished: [] }>()
const { weeks } = useCourse()
const { recall, answerCard } = useCycle()

const revealed = ref(false)
const pending = ref(false)
const error = ref('')
const cardId = computed(() => recall.value.cardIds[0])
const sides = computed(() => (cardId.value ? cardSides(weeks.value, cardId.value) : null))
const position = computed(() => recall.value.answeredNow + 1)
const total = computed(() => recall.value.answeredNow + recall.value.cardIds.length)

const ANSWERS = [
  { result: 'KNEW', label: 'Знала' },
  { result: 'PARTLY', label: 'Частково' },
  { result: 'NO', label: 'Ні' },
] as const

async function answer(result: 'KNEW' | 'PARTLY' | 'NO') {
  if (!cardId.value) return
  pending.value = true
  error.value = ''
  try {
    await answerCard(cardId.value, result)
    revealed.value = false
    if (!recall.value.cardIds.length) emit('finished')
  }
  catch {
    error.value = 'Не вдалося зберегти. Спробуй ще раз.'
  }
  finally {
    pending.value = false
  }
}
</script>

<template>
  <div class="flex flex-col gap-2.5">
    <template v-if="sides">
      <div class="rounded-well bg-ground px-4 py-3.5">
        <p class="mb-1 text-label font-semibold text-ink-2 tabular-nums">
          Картка {{ position }} з {{ total }}
        </p>
        <p class="font-semibold leading-snug">
          {{ sides.front }}
        </p>
        <p
          v-if="revealed"
          class="mt-2.5 border-t border-rule pt-2.5 text-ink-2"
        >
          {{ sides.back }}
        </p>
      </div>
      <CapsuleButton
        v-if="!revealed"
        icon="next"
        @click="revealed = true"
      >
        Показати відповідь
      </CapsuleButton>
      <div
        v-else
        class="grid grid-cols-3 gap-2"
        role="group"
        aria-label="Наскільки добре знала"
      >
        <button
          v-for="item in ANSWERS"
          :key="item.result"
          type="button"
          :disabled="pending"
          class="min-h-[60px] cursor-pointer rounded-full bg-ground text-button font-semibold transition-transform duration-400 ease-spring hover:bg-lobe-2 active:scale-[.97] disabled:opacity-60"
          @click="answer(item.result)"
        >
          {{ item.label }}
        </button>
      </div>
      <p
        v-if="error"
        role="alert"
        class="px-[22px] text-label font-semibold"
      >
        {{ error }}
      </p>
    </template>
    <template v-else>
      <p class="max-w-[32ch]">
        Карток на зараз немає: усе, що вивчила, ще свіже.
      </p>
      <CapsuleButton
        icon="next"
        @click="emit('finished')"
      >
        Далі
      </CapsuleButton>
    </template>
  </div>
</template>
