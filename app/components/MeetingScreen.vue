<script setup lang="ts">
import type { CourseDay } from '~/composables/useCourse'

// The meeting day of a week. Before the meeting: what to bring. After the mentor records it:
// the reflection. When both are done: the week is ready.
const props = defineProps<{ day: CourseDay }>()
const { days, weeks, done, canMark, progressOf } = useCourse()
const { tickets, meetings } = useCycle()
const { submissions } = useSubmissions()

const meeting = computed(() => meetings.value.get(props.day.week))
const ticket = computed(() => tickets.value.get(props.day.dayId))
const week = computed(() => weeks.value.find(w => w.number === props.day.week))
const progress = computed(() => progressOf(props.day.week))
const openness = computed(() => (progress.value.total ? progress.value.done / progress.value.total : 0))
const inWeek = computed(() => days.value.filter(d => d.week === props.day.week))
const work = computed(() => {
  const draftDay = inWeek.value.find(d => d.handIn !== 'none')
  return draftDay ? submissions.value.find(s => s.dayId === draftDay.dayId) : undefined
})
const questions = computed(() => {
  const transfer = inWeek.value.find(d => d.kind === 'transfer')
  return transfer ? tickets.value.get(transfer.dayId)?.unclear : undefined
})
const nextWeekStart = computed(() => days.value.find(d => d.week === props.day.week + 1 && d.weekday === 1))
const state = computed(() => (!meeting.value ? 'waiting' : done.value.has(props.day.dayId) ? 'done' : 'reflection'))
const criteria = computed(() => (week.value?.artifact?.rubric ?? []).filter(item => meeting.value?.repeatCriteria.includes(item.id)))
const sheetOpen = ref(false)
</script>

<template>
  <div>
    <LobeField
      bleed
      content-class="lg:*:max-w-[40rem]"
    >
      <BudMark
        class="absolute -top-1 -right-1"
        :openness="openness"
        :size="78"
        :label="`Бутон тижня ${props.day.week}: зроблено ${progress.done} з ${progress.total} занять`"
      />
      <template v-if="state === 'waiting'">
        <h1
          data-large-title
          class="disp mr-[72px] mb-3.5 text-headline text-balance"
        >
          Зустріч з ментором
        </h1>
        <p class="mb-3.5 max-w-[32ch]">
          {{ canMark ? 'Домовся з ментором про зустріч, ~30 хвилин. Що взяти:' : 'Студентка готується до зустрічі. Що вона принесе:' }}
        </p>
        <ul class="mb-[18px] grid gap-2 text-label font-semibold">
          <li>
            <a
              v-if="work"
              :href="work.url"
              target="_blank"
              rel="noopener noreferrer"
              class="link-action"
            ><AppIcon name="link" />Документ тижня: {{ linkHost(work.url) }}</a>
            <span v-else>Документ тижня ще не здано: принеси, що є.</span>
          </li>
          <li v-if="questions">
            Питання до зустрічі: {{ questions }}
          </li>
        </ul>
      </template>
      <template v-else-if="state === 'reflection'">
        <h1
          data-large-title
          class="disp mr-[72px] mb-3.5 text-headline text-balance"
        >
          Ще 10 хвилин: рефлексія
        </h1>
        <p class="mb-[18px] max-w-[32ch]">
          Що вийшло цього тижня, що було важко, що зміниш наступного. Після цього тиждень готовий.
        </p>
        <CapsuleButton
          v-if="canMark"
          icon="check"
          @click="sheetOpen = true"
        >
          Написати рефлексію
        </CapsuleButton>
      </template>
      <template v-else>
        <h1
          data-large-title
          class="disp mr-[72px] mb-3.5 text-headline text-balance"
        >
          Тиждень {{ props.day.week }} готовий
        </h1>
        <p class="max-w-[32ch]">
          {{ week?.artifact ? `«${week.artifact.title}» — у твоєму портфоліо.` : 'Можна йти далі.' }}
        </p>
      </template>
    </LobeField>

    <div class="px-5 pt-1 pb-4 lg:max-w-[46rem] [&>*+*]:border-t [&>*+*]:border-rule [&>*]:py-[18px]">
      <slot />
      <div v-if="!canMark">
        <NuxtLink
          :to="`/mentor/weeks/${props.day.week}`"
          class="link-action"
        >
          <AppIcon name="next" />{{ meeting ? 'Змінити запис зустрічі' : 'Провести зустріч' }}
        </NuxtLink>
      </div>
      <div v-if="state === 'waiting' && canMark && nextWeekStart">
        <NuxtLink
          :to="`/weeks/${nextWeekStart.week}/1`"
          class="link-action"
        >
          <AppIcon name="next" />Почати тиждень {{ nextWeekStart.week }}, поки чекаєш зустрічі
        </NuxtLink>
      </div>
      <section
        v-if="meeting"
        aria-labelledby="meeting-result"
      >
        <h2
          id="meeting-result"
          class="disp mb-1.5 text-title"
        >
          Після зустрічі
        </h2>
        <p>{{ meeting.decision === 'NEXT' ? 'Ментор: можна йти далі.' : 'Ментор просить доробити частину документа.' }}</p>
        <ul
          v-if="criteria.length"
          class="mt-2 list-disc pl-5 text-ink-2"
        >
          <li
            v-for="item in criteria"
            :key="item.id"
          >
            {{ item.text }}
          </li>
        </ul>
        <p
          v-if="meeting.note"
          class="mt-2 text-ink-2"
        >
          {{ meeting.note }}
        </p>
      </section>
      <section aria-labelledby="agenda-title">
        <h2
          id="agenda-title"
          class="disp mb-1.5 text-title"
        >
          Як пройде зустріч
        </h2>
        <ol class="grid gap-3">
          <li
            v-for="item in props.day.steps"
            :key="item.id"
          >
            <strong class="block font-semibold">{{ item.title }} · ~{{ item.minutes }} хв</strong>
            <span class="text-body-sm text-ink-2">{{ item.text }}</span>
          </li>
        </ol>
      </section>
    </div>

    <TicketSheet
      v-if="canMark"
      v-model:open="sheetOpen"
      :day-id="props.day.dayId"
      result="reflection"
      :kind="props.day.kind"
      :saved="ticket"
    />
  </div>
</template>
