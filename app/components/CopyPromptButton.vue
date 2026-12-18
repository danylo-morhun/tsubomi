<script setup lang="ts">
// Primary capsule: copies context + task prompt as one text.
const props = defineProps<{ text: string }>()
const copied = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

async function copy() {
  try {
    await navigator.clipboard.writeText(props.text)
  }
  catch {
    // Older Safari without clipboard permission: fall back to a hidden textarea.
    const area = document.createElement('textarea')
    area.value = props.text
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.append(area)
    area.select()
    document.execCommand('copy')
    area.remove()
  }
  copied.value = true
  clearTimeout(timer)
  timer = setTimeout(() => (copied.value = false), 1800)
}

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <button
    type="button"
    class="flex min-h-[60px] w-full cursor-pointer items-center justify-between rounded-full bg-ink pr-2 pl-[22px] text-button font-semibold text-on-ink transition-transform duration-400 ease-spring hover:bg-ink/92 active:scale-[.97]"
    @click="copy"
  >
    <span aria-live="polite">{{ copied ? 'Скопійовано' : 'Скопіювати промпт' }}</span>
    <span
      class="grid size-11 place-items-center rounded-full bg-pink text-ink transition-transform duration-400 ease-spring"
      :class="{ '-rotate-12 scale-106': copied }"
    >
      <AppIcon :name="copied ? 'check' : 'copy'" />
    </span>
  </button>
</template>
