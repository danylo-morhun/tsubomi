<script setup lang="ts">
import type { IconName } from '~/utils/icons'

// Full-width pill with a label and a round 44px chip holding an icon.
withDefaults(defineProps<{
  icon: IconName
  variant?: 'primary' | 'secondary'
  type?: 'button' | 'submit'
  disabled?: boolean
}>(), { variant: 'primary', type: 'button', disabled: false })
</script>

<template>
  <button
    :type="type"
    :disabled="disabled"
    class="flex min-h-[60px] w-full cursor-pointer items-center justify-between rounded-full pr-2 pl-[22px] text-button font-semibold transition-transform duration-400 ease-spring active:scale-[.97] disabled:cursor-default disabled:opacity-60"
    :class="variant === 'primary' ? 'bg-ink text-on-ink hover:bg-ink/92' : 'bg-ground text-ink hover:bg-lobe-2'"
  >
    <span><slot /></span>
    <span
      class="grid size-11 place-items-center rounded-full text-ink"
      :class="variant === 'primary' ? 'bg-pink' : 'bg-lobe-2 shadow-[inset_0_0_0_1.5px_var(--color-rule)]'"
    >
      <AppIcon :name="icon" />
    </span>
  </button>
</template>
