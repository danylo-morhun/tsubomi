<script setup lang="ts">
import { DrawerContent, DrawerDescription, DrawerOverlay, DrawerPortal, DrawerRoot, DrawerTitle } from 'vaul-vue'

// HIG bottom sheet for a modal task: drag down, tap outside or Esc to close.
// A sheet of content, so it is solid ground, never glass. On regular width it rises from the
// bottom edge, centred on the app column (right of the 17rem sidebar).
const props = defineProps<{ title: string, description?: string }>()
const open = defineModel<boolean>('open', { default: false })
</script>

<template>
  <DrawerRoot
    v-model:open="open"
    should-scale-background
  >
    <DrawerPortal>
      <DrawerOverlay class="fixed inset-0 z-40 bg-ink/30" />
      <DrawerContent
        class="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[92dvh] w-full max-w-[600px] flex-col rounded-t-[28px] bg-ground pb-[calc(20px+env(safe-area-inset-bottom))] outline-none lg:left-[17rem] lg:max-w-[34rem] lg:pb-6"
      >
        <div
          class="mx-auto mt-2.5 mb-1 h-1.5 w-10 shrink-0 rounded-full bg-rule"
          aria-hidden="true"
        />
        <div class="overflow-y-auto px-5 pt-3">
          <DrawerTitle class="disp text-headline">
            {{ props.title }}
          </DrawerTitle>
          <DrawerDescription
            v-if="props.description"
            class="mt-2 text-ink-2"
          >
            {{ props.description }}
          </DrawerDescription>
          <div class="mt-5">
            <slot />
          </div>
        </div>
      </DrawerContent>
    </DrawerPortal>
  </DrawerRoot>
</template>
