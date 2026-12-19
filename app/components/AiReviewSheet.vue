<script setup lang="ts">
// After the AI review: which criteria the AI counts as met (on her newest draft) and what she changed.
const props = defineProps<{ dayId: string, submissionId?: string, rubric: { id: string, text: string }[], saved?: { summary: string } }>()
const open = defineModel<boolean>('open', { default: false })
const { saveChecks } = useSubmissions()
const { saveTicket } = useCycle()

const ticks = ref<Record<string, boolean>>({})
const summary = ref('')
const error = ref('')
const pending = ref(false)
const errorId = useId()

watch(open, (value) => {
  if (!value) return
  error.value = ''
  summary.value = props.saved?.summary ?? ''
})

async function onSubmit() {
  const parsed = ticketSchema.safeParse({ summary: summary.value })
  if (!parsed.success) {
    error.value = 'Напиши, що змінила, хоча б одним реченням'
    return
  }
  pending.value = true
  error.value = ''
  try {
    if (props.submissionId) {
      await saveChecks(props.submissionId, props.rubric.map(item => ({ criterionId: item.id, met: Boolean(ticks.value[item.id]) })), 'AI')
    }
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
    title="Після перевірки ШІ"
    description="Це побачить ментор: так видно, де ти, ШІ й ментор бачите документ по-різному."
  >
    <form
      novalidate
      class="grid gap-4"
      @submit.prevent="onSubmit"
    >
      <RubricChecklist
        v-if="props.submissionId && props.rubric.length"
        v-model="ticks"
        :rubric="props.rubric"
        legend="Що ШІ вважає виконаним"
      />
      <TextArea
        v-model="summary"
        label="Що змінила"
        name="summary"
        maxlength="4000"
        :invalid="Boolean(error)"
        :aria-describedby="error ? errorId : undefined"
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
