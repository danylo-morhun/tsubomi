<script setup lang="ts">
import type { ReviewStatus } from '#shared/utils/submission'

// Mentor reviews one hand-in: open the work, set the status, leave a comment.
const route = useRoute()
const { ready, days } = useCourse()
const { submissions, ready: submissionsReady } = useSubmissions()
await Promise.all([ready, submissionsReady])

const item = computed(() => submissions.value.find(s => s.id === route.params.id))
if (!item.value) throw createError({ statusCode: 404, message: 'Роботу не знайдено' })

const day = computed(() => days.value.find(d => d.dayId === item.value?.dayId))
const history = computed(() => submissions.value.filter(s => s.dayId === item.value?.dayId && s.id !== item.value?.id))

const status = ref<ReviewStatus>(item.value.status === 'SUBMITTED' ? 'ACCEPTED' : item.value.status)
const comment = ref(item.value.mentorComment ?? '')
const pending = ref(false)
const note = ref('')

const OPTIONS: ReviewStatus[] = ['ACCEPTED', 'NEEDS_CHANGES', 'SUBMITTED']

async function save() {
  if (!item.value) return
  pending.value = true
  note.value = ''
  try {
    const updated = await $fetch(`/api/submissions/${item.value.id}`, {
      method: 'PATCH',
      body: { status: status.value, mentorComment: comment.value },
    })
    submissions.value = submissions.value.map(s => s.id === updated.id ? { ...s, ...updated } as typeof s : s)
    note.value = 'Збережено. Відгук з’явився на сторінці дня.'
  }
  catch {
    note.value = 'Не вдалося зберегти. Спробуй ще раз.'
  }
  finally {
    pending.value = false
  }
}

function dateOf(value: string) {
  return new Date(value).toLocaleDateString('uk-UA', { day: 'numeric', month: 'long' })
}

useHead({ title: () => `Рев’ю · ${day.value?.title ?? 'робота'} · Tsubomi` })
</script>

<template>
  <div v-if="item">
    <PageHeader
      :title="day?.title ?? 'Робота'"
      :back="{ to: '/mentor', label: 'Назад до огляду' }"
      :chip="day ? `Тиждень ${day.week} · ${weekdayName(day.weekday)}` : undefined"
      title-in-content
    />
    <LobeField bleed>
      <h1
        data-large-title
        class="disp mb-3 text-display"
      >
        {{ day?.title ?? 'Робота' }}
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
      <form
        class="grid gap-5"
        @submit.prevent="save"
      >
        <fieldset>
          <legend class="disp mb-3 text-title">
            Статус
          </legend>
          <div class="flex flex-wrap gap-2">
            <label
              v-for="option in OPTIONS"
              :key="option"
              class="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-4 font-semibold transition-colors has-[:checked]:bg-ink has-[:checked]:text-on-ink has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink not-has-[:checked]:shadow-[inset_0_0_0_1px_var(--color-rule)] not-has-[:checked]:hover:bg-lobe-2"
            >
              <input
                v-model="status"
                type="radio"
                name="status"
                :value="option"
                class="sr-only"
              >
              {{ STATUS_LABELS[option] }}
            </label>
          </div>
        </fieldset>
        <TextArea
          v-model="comment"
          label="Відгук"
          name="mentorComment"
          maxlength="2000"
          placeholder="Що вдалося, що доробити"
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
          {{ pending ? 'Зберігаю…' : 'Зберегти рев’ю' }}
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
            class="flex min-h-14 items-center justify-between gap-3 border-rule py-2 [&+&]:border-t"
          >
            <a
              :href="old.url"
              target="_blank"
              rel="noopener noreferrer"
              class="link-action"
            >{{ dateOf(old.createdAt) }} · {{ linkHost(old.url) }}</a>
            <ReviewBadge :status="old.status" />
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>
