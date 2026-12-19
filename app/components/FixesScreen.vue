<script setup lang="ts">
// Fixes the mentor asked for at the meeting: the criteria to rework and the final version to hand in.
const props = defineProps<{ week: number, criteria: string[], note: string | null }>()
const { days, weeks, canMark } = useCourse()
const { submissions } = useSubmissions()

const rubric = computed(() => weeks.value.find(w => w.number === props.week)?.artifact?.rubric ?? [])
const items = computed(() => rubric.value.filter(item => props.criteria.includes(item.id)))
const draftDay = computed(() => days.value.find(d => d.week === props.week && d.handIn !== 'none'))
const work = computed(() => (draftDay.value ? submissions.value.find(s => s.dayId === draftDay.value!.dayId) : undefined))
const sheetOpen = ref(false)
</script>

<template>
  <div>
    <LobeField
      bleed
      content-class="lg:*:max-w-[40rem]"
    >
      <p class="mb-2 text-label font-semibold">
        ~10 хв
      </p>
      <h1
        data-large-title
        class="disp mb-3.5 text-headline text-balance"
      >
        Правки після зустрічі
      </h1>
      <p class="mb-3.5 max-w-[32ch]">
        Дороби в документі тижня {{ props.week }} те, що ментор попросив, і здай фінальну версію.
      </p>
      <ul
        v-if="items.length"
        class="mb-[18px] list-disc pl-5"
      >
        <li
          v-for="item in items"
          :key="item.id"
        >
          {{ item.text }}
        </li>
      </ul>
      <p
        v-if="props.note"
        class="mb-[18px] text-ink-2"
      >
        {{ props.note }}
      </p>
      <CapsuleButton
        v-if="canMark && draftDay"
        icon="handIn"
        @click="sheetOpen = true"
      >
        Здати фінальну версію
      </CapsuleButton>
    </LobeField>
    <div class="px-5 pt-1 pb-4">
      <slot />
    </div>
    <HandInSheet
      v-if="canMark && draftDay"
      v-model:open="sheetOpen"
      :day-id="draftDay.dayId"
      stage="FINAL"
      :rubric="rubric"
      :previous-url="work?.url"
    />
  </div>
</template>
