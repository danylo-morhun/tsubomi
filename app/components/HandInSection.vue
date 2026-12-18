<script setup lang="ts">
// "Робота" row group of a day that needs a document: the newest hand-in with its review,
// and the action to hand in (student) or review (mentor).
const props = defineProps<{ dayId: string }>()
const { user } = useUserSession()
const { latest } = useSubmissions()
const item = computed(() => latest.value.get(props.dayId) ?? null)
const isStudent = computed(() => user.value?.role === 'STUDENT')
const sheetOpen = ref(false)
const sentNote = ref(false)

const when = computed(() => item.value
  ? new Date(item.value.createdAt).toLocaleDateString('uk-UA', { day: 'numeric', month: 'long' })
  : '')
</script>

<template>
  <section aria-labelledby="hand-in-title">
    <h2
      id="hand-in-title"
      class="disp mb-2.5 text-title"
    >
      Робота
    </h2>

    <template v-if="item">
      <div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <a
          :href="item.url"
          target="_blank"
          rel="noopener noreferrer"
          class="link-action"
        >
          <AppIcon name="link" />{{ linkHost(item.url) }}
        </a>
        <ReviewBadge :status="item.status" />
      </div>
      <p class="mt-1.5 text-label text-ink-2">
        Здано {{ when }}<template v-if="item.comment">
          · {{ item.comment }}
        </template>
      </p>
      <blockquote
        v-if="item.mentorComment"
        class="mt-3.5 border-l-2 border-pink pl-3.5"
      >
        <p class="text-label font-semibold">
          Відгук ментора
        </p>
        <p class="mt-0.5">
          {{ item.mentorComment }}
        </p>
      </blockquote>
    </template>
    <p
      v-else
      class="text-ink-2"
    >
      {{ isStudent ? 'Коли документ буде готовий, здай посилання на нього.' : 'Ще не здано.' }}
    </p>

    <p
      v-if="sentNote"
      role="status"
      class="mt-3 text-label font-semibold"
    >
      Здано. Ментор перегляне й залишить відгук.
    </p>

    <div class="mt-4">
      <button
        v-if="isStudent"
        type="button"
        class="link-action cursor-pointer"
        @click="sheetOpen = true"
      >
        <AppIcon name="handIn" />{{ item ? 'Здати нову версію' : 'Здати роботу' }}
      </button>
      <NuxtLink
        v-else-if="item"
        :to="`/mentor/submissions/${item.id}`"
        class="link-action"
      >
        <AppIcon name="next" />Переглянути й оцінити
      </NuxtLink>
    </div>

    <HandInSheet
      v-if="isStudent"
      v-model:open="sheetOpen"
      :day-id="props.dayId"
      :again="Boolean(item)"
      @done="sentNote = true"
    />
  </section>
</template>
