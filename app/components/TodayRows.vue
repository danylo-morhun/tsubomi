<script setup lang="ts">
import type { DaysCollectionItem } from '@nuxt/content'

// Quiet rows under Today's lobe: week progress, what to prepare for Friday, the day page.
const props = defineProps<{ day: DaysCollectionItem }>()
const { marksOf } = useCourse()
const marks = computed(() => marksOf(props.day.week))
const dayLink = computed(() => `/weeks/${props.day.week}/${props.day.weekday}`)
</script>

<template>
  <div class="px-5 pt-1 pb-4 [&>*+*]:border-t [&>*+*]:border-rule [&>*]:py-[18px]">
    <slot />
    <section aria-label="Прогрес тижня">
      <WeekTicks :marks="marks" />
    </section>
    <HandInSection
      v-if="props.day.needsDocument"
      :day-id="props.day.dayId"
    />
    <section v-if="props.day.fridayPrep">
      <h2 class="disp mb-1.5 text-title">
        До п’ятниці
      </h2>
      <p>{{ props.day.fridayPrep }}</p>
    </section>
    <div>
      <NuxtLink
        :to="dayLink"
        class="link-action"
      >
        <AppIcon :name="props.day.needsDocument ? 'source' : 'next'" />
        {{ props.day.needsDocument ? 'Шаблон і приклад' : 'Відкрити день' }}
      </NuxtLink>
    </div>
  </div>
</template>
