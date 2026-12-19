<script setup lang="ts">
// Personal glossary: words in her own words, and the current week's terms in one tap.
useHead({ title: 'Словник · Tsubomi' })
const { user } = useUserSession()
const { ready, weeks, today } = useCourse()
const { ready: glossaryReady, entries, addWeekTerms } = useGlossary()
await Promise.all([ready, glossaryReady])

const isStudent = computed(() => user.value?.role === 'STUDENT')
const sorted = computed(() => sortGlossary(entries.value))
const currentWeek = computed(() => {
  const number = today.value?.week ?? weeks.value.at(-1)?.number
  return weeks.value.find(week => week.number === number) ?? null
})
const missing = computed(() => missingWeekTerms(currentWeek.value?.terms ?? [], entries.value))
const countLabel = computed(() => `${entries.value.length} ${pluralUk(entries.value.length, ['слово', 'слова', 'слів'])}`)

const sheetOpen = ref(false)
const editing = ref<(typeof entries.value)[number] | null>(null)
const adding = ref<string | null>(null)
const note = ref('')

function openNew() {
  editing.value = null
  sheetOpen.value = true
}

function openEdit(entry: (typeof entries.value)[number]) {
  if (!isStudent.value) return
  editing.value = entry
  sheetOpen.value = true
}

async function addTerms(terms?: string[]) {
  if (!currentWeek.value) return
  adding.value = terms?.[0] ?? '*'
  note.value = ''
  try {
    await addWeekTerms(currentWeek.value.number, terms)
    note.value = terms ? `«${terms[0]}» у словнику.` : 'Терміни тижня у словнику.'
  }
  catch {
    note.value = 'Не вдалося додати. Спробуй ще раз.'
  }
  finally {
    adding.value = null
  }
}
</script>

<template>
  <div>
    <PageHeader
      title="Словник"
      :chip="countLabel"
      title-in-content
    />

    <LobeField bleed>
      <h1
        data-large-title
        class="disp mt-[26px] mb-3 text-display"
      >
        Словник
      </h1>
      <p class="max-w-[30ch]">
        Пиши пояснення своїми словами: так термін запам’ятовується.
      </p>
      <CapsuleButton
        v-if="isStudent"
        icon="plus"
        class="mt-6"
        @click="openNew"
      >
        Додати слово
      </CapsuleButton>
    </LobeField>

    <div class="px-5 pt-1 pb-4 [&>*+*]:border-t [&>*+*]:border-rule [&>*]:py-[18px]">
      <section v-if="isStudent && currentWeek && missing.length">
        <div class="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 class="disp text-title">
            Терміни тижня {{ currentWeek.number }}
          </h2>
          <button
            type="button"
            class="link-action cursor-pointer text-label"
            :disabled="Boolean(adding)"
            @click="addTerms()"
          >
            Додати всі ({{ missing.length }})
          </button>
        </div>
        <ul>
          <li
            v-for="item in missing"
            :key="item.term"
            class="grid grid-cols-[1fr_48px] items-center gap-3.5 border-rule py-3 [&+&]:border-t"
          >
            <div>
              <p class="disp text-[0.9375rem] leading-[1.3]">
                {{ item.term }}
              </p>
              <p class="mt-0.5 text-body-sm text-ink-2">
                {{ item.definition }}
              </p>
            </div>
            <button
              type="button"
              class="grid size-12 cursor-pointer place-items-center rounded-full bg-lobe transition-transform duration-400 ease-spring hover:bg-lobe/80 active:scale-[.94] disabled:opacity-60"
              :aria-label="`Додати «${item.term}» у словник`"
              :disabled="Boolean(adding)"
              @click="addTerms([item.term])"
            >
              <AppIcon name="plus" />
            </button>
          </li>
        </ul>
      </section>

      <p
        v-if="note"
        role="status"
        class="text-label font-semibold"
      >
        {{ note }}
      </p>

      <section>
        <h2 class="disp mb-1.5 text-title">
          Мої слова
        </h2>
        <p
          v-if="!sorted.length"
          class="text-ink-2"
        >
          {{ isStudent ? 'Поки порожньо. Додай перше слово або терміни тижня.' : 'Поки порожньо.' }}
        </p>
        <ul v-else>
          <li
            v-for="entry in sorted"
            :key="entry.id"
            class="border-rule [&+&]:border-t"
          >
            <component
              :is="isStudent ? 'button' : 'div'"
              :type="isStudent ? 'button' : undefined"
              class="grid min-h-16 w-full grid-cols-[1fr_auto] items-center gap-3 py-3 text-left"
              :class="{ 'cursor-pointer': isStudent }"
              :aria-label="isStudent ? `Змінити «${entry.term}»` : undefined"
              @click="openEdit(entry)"
            >
              <span>
                <span class="disp block text-[1.25rem] leading-[1.15]">
                  {{ entry.term }}<span
                    v-if="entry.translation"
                    class="font-normal text-ink-2"
                  > — {{ entry.translation }}</span>
                </span>
                <span
                  v-if="entry.explanation"
                  class="mt-1 block text-body-sm text-ink-2"
                >{{ entry.explanation }}</span>
                <span
                  v-if="entry.week"
                  class="mt-1 block text-label font-semibold"
                >Тиждень {{ entry.week }}</span>
              </span>
              <AppIcon
                v-if="isStudent"
                name="next"
                class="text-ink-2"
              />
            </component>
          </li>
        </ul>
      </section>
    </div>

    <GlossarySheet
      v-if="isStudent"
      v-model:open="sheetOpen"
      :entry="editing"
      :weeks="weeks"
      :default-week="currentWeek?.number ?? null"
    />
  </div>
</template>
