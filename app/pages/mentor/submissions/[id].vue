<script setup lang="ts">
// Mentor reads one hand-in: the document, the criteria as she and the AI marked them,
// what she changed after the AI review, and leaves one feedback line.
const route = useRoute()
const { ready, days, weeks } = useCourse()
const cycle = useCycle()
const { submissions, ready: submissionsReady } = useSubmissions()
await Promise.all([ready, cycle.ready, submissionsReady])

const item = computed(() => submissions.value.find(s => s.id === route.params.id))
if (!item.value) throw createError({ statusCode: 404, message: 'Роботу не знайдено' })

const day = computed(() => days.value.find(d => d.dayId === item.value?.dayId))
const rubric = computed(() => weeks.value.find(w => w.number === day.value?.week)?.artifact?.rubric ?? [])
const marks = computed(() => marksByCriterion(item.value?.checks ?? []))
const changed = computed(() => {
  const reviewDay = days.value.find(d => d.week === day.value?.week && d.kind === 'review')
  return reviewDay ? cycle.tickets.value.get(reviewDay.dayId)?.summary : undefined
})
const history = computed(() => submissions.value.filter(s => s.dayId === item.value?.dayId && s.id !== item.value?.id))
const isFinal = computed(() => item.value?.stage === 'FINAL')

const comment = ref(item.value.mentorComment ?? '')
const pending = ref(false)
const note = ref('')

async function save() {
  if (!item.value) return
  pending.value = true
  note.value = ''
  try {
    // A line on the final version closes the week's document; a draft keeps waiting for the meeting.
    const body = isFinal.value ? { mentorComment: comment.value, status: 'ACCEPTED' } : { mentorComment: comment.value }
    const updated = await $fetch(`/api/submissions/${item.value.id}`, { method: 'PATCH', body })
    submissions.value = submissions.value.map(s => s.id === updated.id ? { ...s, ...updated } as typeof s : s)
    note.value = 'Надіслано. Вона побачить відгук на сторінці заняття.'
  }
  catch {
    note.value = 'Не вдалося надіслати. Спробуй ще раз.'
  }
  finally {
    pending.value = false
  }
}

function dateOf(value: string) {
  return new Date(value).toLocaleDateString('uk-UA', { day: 'numeric', month: 'long' })
}

const title = computed(() => `${isFinal.value ? 'Фінальна версія' : 'Чернетка'} · тиждень ${day.value?.week ?? ''}`)
useHead({ title: () => `${title.value} · Tsubomi` })
</script>

<template>
  <div v-if="item">
    <PageHeader
      :title="title"
      :back="{ to: '/mentor', label: 'Назад до огляду' }"
      :chip="day ? `Тиждень ${day.week} · заняття ${day.weekday}` : undefined"
      title-in-content
    />
    <LobeField bleed>
      <h1
        data-large-title
        class="disp mb-3 text-headline text-balance"
      >
        {{ title }}
      </h1>
      <p class="text-ink-2">
        Здано {{ dateOf(item.createdAt) }}
      </p>
      <p
        v-if="item.comment"
        class="mt-3"
      >
        {{ item.comment }}
      </p>
      <a
        :href="item.url"
        target="_blank"
        rel="noopener noreferrer"
        class="mt-6 flex min-h-[60px] items-center justify-between rounded-full bg-ground pr-2 pl-[22px] text-button font-semibold transition-colors hover:bg-lobe-2"
      >
        <span class="truncate">Відкрити: {{ linkHost(item.url) }}</span>
        <span class="grid size-11 shrink-0 place-items-center rounded-full bg-lobe-2 shadow-[inset_0_0_0_1.5px_var(--color-rule)]">
          <AppIcon name="link" />
        </span>
      </a>
    </LobeField>

    <div class="px-5 pt-1 pb-4 [&>*+*]:border-t [&>*+*]:border-rule [&>*]:py-[18px]">
      <section
        v-if="rubric.length"
        aria-labelledby="criteria-title"
      >
        <h2
          id="criteria-title"
          class="disp mb-1.5 text-title"
        >
          Критерії
        </h2>
        <ul>
          <li
            v-for="criterion in rubric"
            :key="criterion.id"
            class="border-rule [&+&]:border-t"
          >
            <CriterionMarks
              :text="criterion.text"
              :self="marks.get(criterion.id)?.self"
              :ai="marks.get(criterion.id)?.ai"
              :mentor="marks.get(criterion.id)?.mentor"
            />
          </li>
        </ul>
      </section>

      <section
        v-if="changed"
        aria-labelledby="changed-title"
      >
        <h2
          id="changed-title"
          class="disp mb-1.5 text-title"
        >
          Що змінила після ШІ
        </h2>
        <p class="whitespace-pre-line">
          {{ changed }}
        </p>
      </section>

      <form
        class="grid gap-4"
        @submit.prevent="save"
      >
        <TextArea
          v-model="comment"
          label="Рядок відгуку"
          name="mentorComment"
          maxlength="2000"
          placeholder="Одне головне: що вдалося або що доробити"
        />
        <p
          v-if="note"
          role="status"
          class="-mt-2 px-[22px] text-label font-semibold"
        >
          {{ note }}
        </p>
        <CapsuleButton
          type="submit"
          icon="check"
          :disabled="pending"
        >
          {{ pending ? 'Надсилаю…' : 'Надіслати' }}
        </CapsuleButton>
      </form>

      <section v-if="history.length">
        <h2 class="disp mb-1.5 text-title">
          Попередні версії
        </h2>
        <ul>
          <li
            v-for="old in history"
            :key="old.id"
            class="flex min-h-14 items-center border-rule py-2 [&+&]:border-t"
          >
            <a
              :href="old.url"
              target="_blank"
              rel="noopener noreferrer"
              class="link-action"
            >{{ old.stage === 'FINAL' ? 'Фінальна' : 'Чернетка' }} · {{ dateOf(old.createdAt) }} · {{ linkHost(old.url) }}</a>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>
