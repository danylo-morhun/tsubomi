<script setup lang="ts">
import { FetchError } from 'ofetch'

// Bottom sheet to hand in the week's document: a link, her own view of the criteria, a short note.
// A draft first; the final version after the mentor's feedback.
const props = defineProps<{ dayId: string, stage: 'DRAFT' | 'FINAL', rubric: { id: string, text: string }[], previousUrl?: string }>()
const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{ done: [] }>()
const { submit } = useSubmissions()

const url = ref('')
const comment = ref('')
const ticks = ref<Record<string, boolean>>({})
const error = ref('')
const pending = ref(false)
const errorId = useId()

watch(open, (value) => {
  if (!value) return
  error.value = ''
  if (!url.value && props.previousUrl) url.value = props.previousUrl
})

async function onSubmit() {
  const parsed = submissionSchema.safeParse({ dayId: props.dayId, url: url.value, comment: comment.value, stage: props.stage })
  if (!parsed.success) {
    error.value = parsed.error.issues[0]?.message ?? 'Перевір посилання'
    return
  }
  pending.value = true
  error.value = ''
  try {
    const checks = props.rubric.map(item => ({ criterionId: item.id, met: Boolean(ticks.value[item.id]) }))
    await submit({ ...parsed.data, checks })
    comment.value = ''
    ticks.value = {}
    open.value = false
    emit('done')
  }
  catch (cause) {
    error.value = cause instanceof FetchError && cause.statusCode === 400
      ? 'Перевір посилання'
      : 'Не вдалося здати. Спробуй ще раз.'
  }
  finally {
    pending.value = false
  }
}
</script>

<template>
  <BottomSheet
    v-model:open="open"
    :title="props.stage === 'FINAL' ? 'Здати фінальну версію' : 'Здати чернетку'"
    description="Посилання на документ у Google Docs чи Sheets. Відкрий доступ «Усі, хто має посилання, можуть коментувати»."
  >
    <form
      novalidate
      class="grid gap-4"
      @submit.prevent="onSubmit"
    >
      <TextField
        v-model="url"
        label="Посилання"
        name="url"
        type="url"
        inputmode="url"
        autocomplete="url"
        placeholder="https://"
        enterkeyhint="next"
        :invalid="Boolean(error)"
        :aria-describedby="error ? errorId : undefined"
      />
      <RubricChecklist
        v-if="props.rubric.length"
        v-model="ticks"
        :rubric="props.rubric"
        legend="Що, на твою думку, вже виконано"
      />
      <TextArea
        v-model="comment"
        label="Коментар (необов’язково)"
        name="comment"
        maxlength="1000"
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
        icon="handIn"
        :disabled="pending"
        class="mt-2"
      >
        {{ pending ? 'Здаю…' : 'Здати' }}
      </CapsuleButton>
    </form>
  </BottomSheet>
</template>
