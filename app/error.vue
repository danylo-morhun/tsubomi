<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const notFound = computed(() => props.error.statusCode === 404)
useHead({ title: () => `${notFound.value ? 'Не знайдено' : 'Помилка'} · Tsubomi` })

function home() {
  clearError({ redirect: '/' })
}
</script>

<template>
  <div class="flex min-h-dvh flex-col">
    <header class="relative z-[2] px-5 pt-[calc(18px+env(safe-area-inset-top))] pb-1.5 lg:pt-8">
      <div class="mx-auto max-w-[27.5rem]">
        <span class="disp text-wordmark">Tsubomi</span>
      </div>
    </header>
    <LobeField content-class="mx-auto max-w-[27.5rem] lg:pt-10 lg:pb-16">
      <BudMark
        class="absolute -top-1 -right-1"
        :openness="0"
        :size="72"
      />
      <h1 class="disp mr-[72px] mb-3 text-headline text-balance">
        {{ notFound ? 'Такої сторінки немає' : 'Щось пішло не так' }}
      </h1>
      <p class="mb-6 max-w-[32ch]">
        {{ notFound ? 'Можливо, посилання застаріло. Повернися на головну й продовж звідти.' : 'Спробуй оновити сторінку. Якщо не допоможе, напиши ментору.' }}
      </p>
      <CapsuleButton
        icon="next"
        @click="home"
      >
        На головну
      </CapsuleButton>
    </LobeField>
  </div>
</template>
