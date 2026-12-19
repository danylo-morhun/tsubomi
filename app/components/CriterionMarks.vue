<script setup lang="ts">
// One criterion with her mark and the AI's, in words; the mentor's mark is a tick button when editable.
const props = defineProps<{ text: string, self?: boolean, ai?: boolean, editable?: boolean }>()
const mentor = defineModel<boolean | undefined>('mentor')

function word(mark?: boolean) {
  if (mark === undefined) return 'не оцінено'
  return mark ? 'виконано' : 'ні'
}
</script>

<template>
  <div class="flex items-start gap-3 py-3">
    <div class="min-w-0 flex-1">
      <p class="leading-snug">
        {{ props.text }}
      </p>
      <p class="mt-1 text-label text-ink-2">
        Вона: {{ word(props.self) }} · ШІ: {{ word(props.ai) }}<template v-if="!props.editable && mentor !== undefined">
          · Ментор: {{ word(mentor) }}
        </template>
      </p>
    </div>
    <button
      v-if="props.editable"
      type="button"
      role="checkbox"
      :aria-checked="Boolean(mentor)"
      :aria-label="`Виконано: ${props.text}`"
      class="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full"
      :class="mentor ? 'bg-pink' : 'shadow-[inset_0_0_0_1.5px_var(--color-rule)] hover:bg-lobe-2'"
      @click="mentor = !mentor"
    >
      <AppIcon
        v-if="mentor"
        name="check"
      />
    </button>
  </div>
</template>
