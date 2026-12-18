<script setup lang="ts">
import { FetchError } from 'ofetch'

// Bottom sheet to hand in a day's work: a link to the document and a short note.
const props = defineProps<{ dayId: string, again?: boolean }>()
const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{ done: [] }>()
const { submit } = useSubmissions()

const url = ref('')
const comment = ref('')
const error = ref('')
const pending = ref(false)
const errorId = useId()

watch(open, (value) => {
  if (value) error.value = ''
})

async function onSubmit() {
  const parsed = submissionSchema.safeParse({ dayId: props.dayId, url: url.value, comment: comment.value })
  if (!parsed.success) {
    error.value = parsed.error.issues[0]?.message ?? 'Перевір посилання'
    return
  }
  pending.value = true
  error.value = ''
  try {
    await submit(parsed.data)
    url.value = ''
    comment.value = ''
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
    :title="props.again ? 'Здати нову версію' : 'Здати роботу'"
    description="Посилання на документ у Google Docs, Sheets, Jira чи Trello. Відкрий доступ за посиланням."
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
