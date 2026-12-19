<script setup lang="ts">
// The intro after the first sign-in: what the app is for and how a week goes, one slide at a time,
// each with a small working picture. The bud opens as she goes. Reachable again from the menu.
definePageMeta({ layout: 'bare' })
useHead({ title: 'Як це працює · Tsubomi' })

const { user, fetch: refreshSession } = useUserSession()
const { ready, slides } = useIntro()
await ready

const index = ref(0)
const direction = ref<'next' | 'back'>('next')
const slide = computed(() => slides.value[index.value])
const isLast = computed(() => index.value >= slides.value.length - 1)
const openness = computed(() => (slides.value.length > 1 ? index.value / (slides.value.length - 1) : 1))
const pending = ref(false)

function go(step: 1 | -1) {
  const next = index.value + step
  if (next < 0 || next >= slides.value.length) return
  direction.value = step > 0 ? 'next' : 'back'
  index.value = next
}

async function finish() {
  pending.value = true
  try {
    if (user.value?.role === 'STUDENT' && !user.value.onboarded) {
      await $fetch('/api/welcome', { method: 'POST' })
      await refreshSession()
    }
  }
  finally {
    pending.value = false
  }
  await navigateTo(user.value ? homePath(user.value.role) : '/')
}

// Swipe between slides on the phone; arrows on a keyboard.
let startX = 0
function onTouchStart(event: TouchEvent) {
  startX = event.changedTouches[0]?.clientX ?? 0
}
function onTouchEnd(event: TouchEvent) {
  const dx = (event.changedTouches[0]?.clientX ?? 0) - startX
  if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1)
}
function onKey(event: KeyboardEvent) {
  if ((event.target as HTMLElement)?.closest('button, a, input, textarea')) return
  if (event.key === 'ArrowRight') go(1)
  if (event.key === 'ArrowLeft') go(-1)
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div
    class="flex min-h-dvh flex-col"
    @touchstart.passive="onTouchStart"
    @touchend.passive="onTouchEnd"
  >
    <header class="relative z-[2] mx-auto flex w-full max-w-[30rem] items-center justify-between px-5 pt-[calc(18px+env(safe-area-inset-top))] pb-1.5 lg:pt-8">
      <span class="disp text-wordmark">Tsubomi</span>
      <button
        v-if="!isLast"
        type="button"
        class="link-action min-h-11 cursor-pointer text-label"
        :disabled="pending"
        @click="finish"
      >
        Пропустити
      </button>
    </header>

    <LobeField content-class="mx-auto max-w-[30rem] lg:pb-6">
      <BudMark
        class="absolute top-0 right-0 transition-opacity"
        :openness="openness"
        :size="64"
        :label="`Крок ${index + 1} з ${slides.length}`"
      />
      <p
        class="mb-2 text-label font-semibold tabular-nums"
        aria-live="polite"
      >
        {{ index + 1 }} з {{ slides.length }}
      </p>
      <Transition
        :name="`intro-${direction}`"
        mode="out-in"
      >
        <div
          v-if="slide"
          :key="index"
        >
          <h1 class="disp mr-[64px] mb-3 text-headline text-balance">
            {{ slide.title }}
          </h1>
          <p class="mb-5 max-w-[34ch]">
            {{ slide.text }}
          </p>
          <IntroVisual :slide="slide" />
        </div>
      </Transition>
    </LobeField>

    <nav
      class="sticky bottom-0 z-[2] mx-auto mt-auto grid w-full max-w-[30rem] grid-cols-[auto_1fr] items-center gap-3 bg-linear-to-t from-ground from-70% to-ground/0 px-5 pt-6 pb-[calc(20px+env(safe-area-inset-bottom))]"
      aria-label="Слайди"
    >
      <button
        type="button"
        class="grid size-[60px] cursor-pointer place-items-center rounded-full bg-lobe-2 transition-transform duration-400 ease-spring active:scale-[.94] disabled:opacity-40"
        :disabled="index === 0"
        aria-label="Назад"
        @click="go(-1)"
      >
        <AppIcon name="back" />
      </button>
      <CapsuleButton
        v-if="isLast"
        icon="next"
        :disabled="pending"
        @click="finish"
      >
        {{ user?.role === 'MENTOR' ? 'До огляду' : 'Почати перше заняття' }}
      </CapsuleButton>
      <CapsuleButton
        v-else
        icon="next"
        @click="go(1)"
      >
        Далі
      </CapsuleButton>
    </nav>
  </div>
</template>

<style scoped>
.intro-next-enter-active,
.intro-next-leave-active,
.intro-back-enter-active,
.intro-back-leave-active {
  transition: opacity 220ms ease, transform 320ms cubic-bezier(0.34, 1.2, 0.64, 1);
}
.intro-next-enter-from,
.intro-back-leave-to {
  opacity: 0;
  transform: translateX(28px);
}
.intro-next-leave-to,
.intro-back-enter-from {
  opacity: 0;
  transform: translateX(-28px);
}
@media (prefers-reduced-motion: reduce) {
  .intro-next-enter-from,
  .intro-next-leave-to,
  .intro-back-enter-from,
  .intro-back-leave-to {
    transform: none;
  }
}
</style>
