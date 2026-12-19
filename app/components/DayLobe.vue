<script setup lang="ts">
import type { CourseDay } from '~/composables/useCourse'

// The day's task: the one lobe of Today and of the day page.
const props = defineProps<{ day: CourseDay }>()
const { done, canMark, progressOf, promptFor, setDone } = useCourse()

const isDone = computed(() => done.value.has(props.day.dayId))
const week = computed(() => progressOf(props.day.week))
const openness = computed(() => (week.value.total ? week.value.done / week.value.total : 0))
const prompt = computed(() => promptFor(props.day.prompt, props.day.week))
</script>

<template>
  <LobeField bleed>
    <BudMark
      class="absolute -top-1 -right-1"
      :openness="openness"
      :size="78"
      :label="`Бутон тижня ${props.day.week}: зроблено ${week.done} з ${week.total} днів`"
    />
    <h1
      data-large-title
      class="disp mr-[72px] mb-3.5 text-headline text-balance"
    >
      {{ props.day.title }}
    </h1>
    <p class="mb-3.5 max-w-[32ch]">
      {{ props.day.summary }}
    </p>
    <ul class="mb-[18px] flex flex-wrap gap-x-3.5 gap-y-1 text-label font-semibold">
      <li class="inline-flex items-center gap-1.5">
        <AppIcon name="clock" />~{{ props.day.minutes }} хв
      </li>
      <li class="inline-flex items-center gap-1.5">
        <template v-if="props.day.withMentor">
          <AppIcon name="person" />З ментором
        </template>
        <template v-else>
          <AppIcon name="source" />{{ props.day.needsDocument ? 'Потрібен документ' : 'Без документа' }}
        </template>
      </li>
    </ul>

    <div class="flex flex-col gap-2.5">
      <template v-if="prompt">
        <div class="rounded-well bg-ground px-4 py-3.5">
          <p class="mb-1 text-label font-semibold">
            {{ prompt.label }}
          </p>
          <p class="line-clamp-3 text-label leading-normal text-ink-2">
            {{ prompt.preview }}
          </p>
        </div>
        <CopyPromptButton :text="prompt.full" />
      </template>
      <DoneCapsule
        v-if="canMark"
        :done="isDone"
        @toggle="setDone(props.day.dayId, $event)"
      />
    </div>
  </LobeField>
</template>
