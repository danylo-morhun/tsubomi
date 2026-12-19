<script setup lang="ts">
import { FetchError } from 'ofetch'

// Bottom sheet to add a word or edit one: term, translation, explanation in her own words, week.
const props = defineProps<{
  entry?: { id: string, term: string, translation: string | null, explanation: string | null, week: number | null } | null
  weeks: { number: number, title: string }[]
  defaultWeek: number | null
  /** A week term she chose to add: the term is filled in, the explanation is hers. */
  presetTerm?: string | null
}>()
const open = defineModel<boolean>('open', { default: false })
const { add, update, remove } = useGlossary()

const term = ref('')
const translation = ref('')
const explanation = ref('')
const week = ref<number | null>(null)
const error = ref('')
const pending = ref(false)
const errorId = useId()
const weekId = useId()
const CHEVRON = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='#4b2f3a' stroke-width='1.75' stroke-linecap='round' stroke-linejoin='round'><path d='M6 9l6 6 6-6'/></svg>`,
)}")`

watch(open, (value) => {
  if (!value) return
  term.value = props.entry?.term ?? props.presetTerm ?? ''
  translation.value = props.entry?.translation ?? ''
  explanation.value = props.entry?.explanation ?? ''
  week.value = props.entry ? props.entry.week : props.defaultWeek
  error.value = ''
})

watch(term, () => {
  error.value = ''
})

async function run(action: () => Promise<unknown>) {
  pending.value = true
  error.value = ''
  try {
    await action()
    open.value = false
  }
  catch (cause) {
    error.value = cause instanceof FetchError && cause.statusCode === 409
      ? 'Таке слово вже є у словнику'
      : 'Не вдалося зберегти. Спробуй ще раз.'
  }
  finally {
    pending.value = false
  }
}

function onSubmit() {
  const parsed = (props.entry ? glossaryEntrySchema : glossaryCreateSchema).safeParse({
    term: term.value, translation: translation.value, explanation: explanation.value, week: week.value,
  })
  if (!parsed.success) {
    error.value = parsed.error.issues[0]?.message ?? 'Перевір поля'
    return
  }
  // Empty fields go as '' so an edit clears them; the server stores them as null.
  const input = { term: parsed.data.term, translation: translation.value, explanation: explanation.value, week: week.value }
  const id = props.entry?.id
  return run(() => id ? update(id, input) : add(input))
}

function onRemove() {
  const id = props.entry?.id
  if (id) return run(() => remove(id))
}
</script>

<template>
  <BottomSheet
    v-model:open="open"
    :title="props.entry ? 'Слово' : 'Нове слово'"
  >
    <form
      novalidate
      class="grid gap-4"
      @submit.prevent="onSubmit"
    >
      <TextField
        v-model="term"
        label="Термін"
        name="term"
        autocomplete="off"
        autocapitalize="off"
        enterkeyhint="next"
        maxlength="80"
        :invalid="Boolean(error)"
        :aria-describedby="error ? errorId : undefined"
      />
      <TextField
        v-model="translation"
        label="Переклад"
        name="translation"
        autocomplete="off"
        enterkeyhint="next"
        maxlength="120"
      />
      <TextArea
        v-model="explanation"
        label="Пояснення своїми словами"
        name="explanation"
        maxlength="1000"
      />
      <div>
        <label
          :for="weekId"
          class="mb-1.5 block px-[22px] text-label font-semibold"
        >Тиждень</label>
        <select
          :id="weekId"
          v-model="week"
          name="week"
          class="h-12 w-full cursor-pointer appearance-none rounded-full bg-ground bg-[length:20px] bg-[right_18px_center] bg-no-repeat px-[22px] text-body text-ink shadow-[inset_0_0_0_1px_var(--color-rule)] transition-shadow duration-200 hover:shadow-[inset_0_0_0_1.5px_var(--color-ink-2)]"
          :style="{ backgroundImage: CHEVRON }"
        >
          <option :value="null">
            Без тижня
          </option>
          <option
            v-for="item in props.weeks"
            :key="item.number"
            :value="item.number"
          >
            Тиждень {{ item.number }} · {{ item.title }}
          </option>
        </select>
      </div>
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
        {{ pending ? 'Зберігаю…' : 'Зберегти' }}
      </CapsuleButton>
      <button
        v-if="props.entry"
        type="button"
        class="link-action mx-auto cursor-pointer"
        :disabled="pending"
        @click="onRemove"
      >
        Видалити слово
      </button>
    </form>
  </BottomSheet>
</template>
