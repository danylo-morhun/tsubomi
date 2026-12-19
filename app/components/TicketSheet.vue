<script setup lang="ts">
import type { DayResult } from '#shared/utils/cycle'

// Bottom sheet for a day's written result: exit ticket, 5 sentences with questions, reflection.
const props = defineProps<{ dayId: string, result: DayResult, kind: string, question?: string, saved?: { summary: string, unclear: string | null } }>()
const open = defineModel<boolean>('open', { default: false })
const { saveTicket } = useCycle()

const summary = ref('')
const unclear = ref('')
const error = ref('')
const pending = ref(false)
const errorId = useId()

const copy = computed(() => {
  if (props.result === 'reflection') {
    return { title: 'Рефлексія', summary: 'Що вийшло цього тижня, що було важко, що зміниш наступного', unclear: '' }
  }
  if (props.kind === 'transfer') {
    return { title: 'Підсумок заняття', summary: props.question ?? 'П’ять речень своїми словами', unclear: 'Питання до зустрічі (необов’язково)' }
  }
  return { title: 'Вихідний квиток', summary: props.question ?? 'Своїми словами в одному реченні', unclear: 'Що досі незрозуміло (необов’язково)' }
})

watch(open, (value) => {
  if (!value) return
  error.value = ''
  summary.value = props.saved?.summary ?? ''
  unclear.value = props.saved?.unclear ?? ''
})

async function onSubmit() {
  const parsed = ticketSchema.safeParse({ summary: summary.value, unclear: unclear.value })
  if (!parsed.success) {
    error.value = parsed.error.issues[0]?.message ?? 'Напиши хоча б одне речення'
    return
  }
  pending.value = true
  error.value = ''
  try {
    await saveTicket(props.dayId, parsed.data)
    open.value = false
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
  <BottomSheet
    v-model:open="open"
    :title="copy.title"
    description="Це побачить ментор."
  >
    <form
      novalidate
      class="grid gap-4"
      @submit.prevent="onSubmit"
    >
      <TextArea
        v-model="summary"
        :label="copy.summary"
        name="summary"
        maxlength="4000"
        rows="4"
        :invalid="Boolean(error)"
        :aria-describedby="error ? errorId : undefined"
      />
      <TextArea
        v-if="copy.unclear"
        v-model="unclear"
        :label="copy.unclear"
        name="unclear"
        maxlength="2000"
      />
      <p
        v-if="error"
        :id="errorId"
        role="alert"
        class="-mt-2 px-[22px] text-label font-semibold"
      >
        {{ error }}
      </p>
      <CapsuleButton
        type="submit"
        icon="check"
        :disabled="pending"
        class="mt-2"
      >
        {{ pending ? 'Зберігаю…' : 'Зберегти й закрити заняття' }}
      </CapsuleButton>
    </form>
  </BottomSheet>
</template>
