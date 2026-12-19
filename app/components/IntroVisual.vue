<script setup lang="ts">
import type { IntroSlide } from '~/composables/useIntro'

// The small working picture of one intro slide: she tries each part of the app before using it.
const props = defineProps<{ slide: IntroSlide }>()

// hello / start: the bud opens a little with every tap.
const bloom = ref(0.15)
const pulse = ref(0)
function tapBud() {
  bloom.value = bloom.value >= 1 ? 0.15 : Math.min(1, bloom.value + 0.3)
  pulse.value++
}

// week: tap a session to read it; read ones fill in.
const picked = ref(0)
const seen = ref(new Set([0]))
function pick(index: number) {
  picked.value = index
  seen.value = new Set([...seen.value, index])
}

// steps: "done, next" ticks the steps one by one.
const stepsDone = ref(0)

// ai: a pretend copy (nothing goes to the clipboard).
const copied = ref(false)

// card: recall, open, answer.
const revealed = ref(false)
const answer = ref<'KNEW' | 'PARTLY' | 'NO' | null>(null)
const AFTER = {
  KNEW: 'Ця картка повернеться нескоро.',
  PARTLY: 'Ця картка повернеться трохи раніше.',
  NO: 'Ця картка повернеться вже на наступному занятті.',
} as const

// criteria: three marks per criterion; where they differ, there is something to talk about.
const WHO = ['Ти', 'ШІ', 'Ментор'] as const
const marks = ref<boolean[][]>([[true, true, true], [true, false, true], [false, false, false]])
function toggle(row: number, col: number) {
  marks.value = marks.value.map((r, i) => (i === row ? r.map((m, j) => (j === col ? !m : m)) : r))
}
const differs = (row: boolean[]) => row.some(m => m !== row[0])

watch(() => props.slide, () => {
  copied.value = false
  revealed.value = false
  answer.value = null
  stepsDone.value = 0
})
</script>

<template>
  <div class="intro-visual">
    <!-- hello and start: the bud -->
    <div
      v-if="slide.kind === 'hello' || slide.kind === 'start'"
      class="grid place-items-center py-2"
    >
      <button
        type="button"
        class="grid size-[11rem] cursor-pointer place-items-center rounded-full bg-ground/70 transition-transform duration-400 ease-spring active:scale-[.96]"
        :aria-label="slide.kind === 'start' ? 'Бутон розкрився' : 'Розкрити бутон'"
        @click="tapBud"
      >
        <BudMark
          :key="pulse"
          class="bud-pop"
          :openness="slide.kind === 'start' ? 1 : bloom"
          :size="110"
        />
      </button>
    </div>

    <!-- week: five sessions -->
    <div v-else-if="slide.kind === 'week'">
      <div
        class="mb-3 grid grid-cols-5 gap-2"
        role="tablist"
        aria-label="Заняття тижня"
      >
        <button
          v-for="(item, i) in slide.items"
          :key="item.label"
          type="button"
          role="tab"
          :aria-selected="picked === i"
          :aria-label="`Заняття ${i + 1}: ${item.label}`"
          class="grid size-11 cursor-pointer place-items-center justify-self-center rounded-full font-semibold tabular-nums transition-colors"
          :class="picked === i ? 'bg-ink text-on-ink' : seen.has(i) ? 'bg-pink' : 'shadow-[inset_0_0_0_1.5px_var(--color-rule)] hover:bg-lobe-2'"
          @click="pick(i)"
        >
          {{ i + 1 }}
        </button>
      </div>
      <Transition
        name="intro-fade"
        mode="out-in"
      >
        <div
          :key="picked"
          class="rounded-well bg-ground px-4 py-3.5"
          role="tabpanel"
        >
          <p class="font-semibold">
            Заняття {{ picked + 1 }} · {{ slide.items[picked]?.label }}
          </p>
          <p class="mt-1 text-body-sm text-ink-2">
            {{ slide.items[picked]?.text }}
          </p>
        </div>
      </Transition>
    </div>

    <!-- steps: a tiny day -->
    <div
      v-else-if="slide.kind === 'steps'"
      class="rounded-well bg-ground px-4 py-3"
    >
      <ol>
        <li
          v-for="(item, i) in slide.items"
          :key="item.label"
          class="flex min-h-12 items-center gap-3"
        >
          <DayStatus
            :state="i < stepsDone ? 'done' : i === stepsDone ? 'current' : 'upcoming'"
            :label="String(i + 1)"
          />
          <span :class="{ 'text-ink-2': i > stepsDone }">{{ item.label }}</span>
        </li>
      </ol>
      <p
        v-if="stepsDone >= slide.items.length"
        class="mt-2 text-label font-semibold"
        role="status"
      >
        Заняття зроблено.
        <button
          type="button"
          class="link-action ml-1 cursor-pointer"
          @click="stepsDone = 0"
        >
          Ще раз
        </button>
      </p>
      <CapsuleButton
        v-else
        icon="next"
        variant="secondary"
        class="mt-2 bg-lobe!"
        @click="stepsDone++"
      >
        Готово, далі
      </CapsuleButton>
    </div>

    <!-- ai: the prompt well and the copy button -->
    <div
      v-else-if="slide.kind === 'ai'"
      class="grid gap-2.5"
    >
      <div class="rounded-well bg-ground px-4 py-3.5">
        <p class="text-label font-semibold">
          Що вставити в чат ШІ
        </p>
        <p class="mt-1 text-label leading-normal text-ink-2">
          {{ slide.front }}
        </p>
      </div>
      <CapsuleButton
        :icon="copied ? 'check' : 'copy'"
        :variant="copied ? 'secondary' : 'primary'"
        @click="copied = true"
      >
        {{ copied ? 'Скопійовано' : 'Скопіювати для чату ШІ' }}
      </CapsuleButton>
      <p
        v-if="copied"
        class="px-[22px] text-label text-ink-2"
        role="status"
      >
        Далі ти встав би це в новий чат ШІ й повернулася сюди.
      </p>
    </div>

    <!-- card: a warm-up card -->
    <div
      v-else-if="slide.kind === 'card'"
      class="grid gap-2.5"
    >
      <div class="rounded-well bg-ground px-4 py-3.5">
        <p class="mb-1 text-label font-semibold text-ink-2">
          Картка 1 з 3
        </p>
        <p class="font-semibold leading-snug">
          {{ slide.front }}
        </p>
        <Transition name="intro-fade">
          <p
            v-if="revealed"
            class="mt-2.5 border-t border-rule pt-2.5 text-ink-2"
          >
            {{ slide.back }}
          </p>
        </Transition>
      </div>
      <CapsuleButton
        v-if="!revealed"
        icon="next"
        @click="revealed = true"
      >
        Показати відповідь
      </CapsuleButton>
      <div
        v-else
        class="grid grid-cols-3 gap-2"
        role="group"
        aria-label="Наскільки добре знала"
      >
        <button
          v-for="item in [{ r: 'KNEW', l: 'Знала' }, { r: 'PARTLY', l: 'Частково' }, { r: 'NO', l: 'Ні' }] as const"
          :key="item.r"
          type="button"
          :aria-pressed="answer === item.r"
          class="min-h-[60px] cursor-pointer rounded-full text-button font-semibold transition-transform duration-400 ease-spring active:scale-[.97]"
          :class="answer === item.r ? 'bg-ink text-on-ink' : 'bg-ground hover:bg-lobe-2'"
          @click="answer = item.r"
        >
          {{ item.l }}
        </button>
      </div>
      <p
        v-if="answer"
        class="px-[22px] text-label font-semibold"
        role="status"
      >
        {{ AFTER[answer] }}
      </p>
    </div>

    <!-- criteria: her, the AI's and the mentor's marks -->
    <div
      v-else-if="slide.kind === 'criteria'"
      class="rounded-well bg-ground px-4 py-3"
    >
      <div
        class="grid grid-cols-[1fr_repeat(3,2.75rem)] items-center gap-x-2 pb-1 text-center text-label font-semibold text-ink-2"
        aria-hidden="true"
      >
        <span />
        <span
          v-for="who in WHO"
          :key="who"
        >{{ who }}</span>
      </div>
      <div
        v-for="(item, row) in slide.items"
        :key="item.label"
        class="grid grid-cols-[1fr_repeat(3,2.75rem)] items-center gap-x-2 border-rule py-2 [&+&]:border-t"
      >
        <span class="text-body-sm leading-snug">
          {{ item.label }}
          <span
            v-if="marks[row] && differs(marks[row]!)"
            class="block text-label font-semibold"
          >Є що обговорити</span>
        </span>
        <button
          v-for="(who, col) in WHO"
          :key="who"
          type="button"
          role="checkbox"
          :aria-checked="Boolean(marks[row]?.[col])"
          :aria-label="`${who}: ${item.label}`"
          class="grid size-11 cursor-pointer place-items-center rounded-full transition-colors"
          :class="marks[row]?.[col] ? 'bg-pink' : 'shadow-[inset_0_0_0_1.5px_var(--color-rule)] hover:bg-lobe-2'"
          @click="toggle(row, col)"
        >
          <AppIcon
            v-if="marks[row]?.[col]"
            name="check"
          />
        </button>
      </div>
    </div>

    <p
      v-if="slide.hint"
      class="mt-3 text-label text-ink-2"
    >
      {{ slide.hint }}
    </p>
  </div>
</template>

<style scoped>
.bud-pop {
  animation: bud-pop 600ms cubic-bezier(0.34, 1.56, 0.64, 1);
}
@keyframes bud-pop {
  from { transform: scale(0.86); opacity: 0.6; }
  to { transform: scale(1); opacity: 1; }
}
.intro-fade-enter-active,
.intro-fade-leave-active {
  transition: opacity 200ms ease;
}
.intro-fade-enter-from,
.intro-fade-leave-to {
  opacity: 0;
}
@media (prefers-reduced-motion: reduce) {
  .bud-pop {
    animation: bud-fade 300ms ease;
  }
  @keyframes bud-fade {
    from { opacity: 0.6; }
    to { opacity: 1; }
  }
}
</style>
