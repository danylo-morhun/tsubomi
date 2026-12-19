<script setup lang="ts">
definePageMeta({ layout: 'bare' })
useHead({ title: 'Вхід · Tsubomi' })

const { fetch: refreshSession, user } = useUserSession()

const email = ref('')
const password = ref('')
const pending = ref(false)
const error = ref('')
// Until the page is interactive, text typed or autofilled would be wiped when it becomes interactive,
// and a submit would be a native form post. Fields and button wait for it.
const hydrated = ref(false)
onMounted(() => {
  hydrated.value = true
})

async function submit() {
  error.value = ''
  pending.value = true
  try {
    await $fetch('/api/auth/login', {
      method: 'POST',
      body: { email: email.value, password: password.value },
    })
    await refreshSession()
    if (user.value) await navigateTo(startPath(user.value))
  }
  catch (e: unknown) {
    const status = (e as { statusCode?: number }).statusCode
    error.value = status === 429
      ? 'Забагато спроб. Спробуй ще раз за 15 хвилин.'
      : status === 401 || status === 400
        ? 'Невірний email або пароль.'
        : 'Не вдалося увійти. Перевір з’єднання й спробуй ще раз.'
  }
  finally {
    pending.value = false
  }
}
</script>

<template>
  <div>
    <header class="relative z-[2] px-5 pt-[calc(18px+env(safe-area-inset-top))] pb-1.5 lg:pt-8">
      <div class="mx-auto max-w-[27.5rem]">
        <span class="disp text-wordmark">Tsubomi</span>
      </div>
    </header>

    <LobeField content-class="mx-auto max-w-[27.5rem] lg:pt-10 lg:pb-16">
      <BudMark
        class="absolute -top-1 -right-1"
        :openness="0.08"
        :size="72"
      />
      <h1 class="disp mr-[72px] mb-3 text-headline text-balance">
        Вхід
      </h1>
      <p class="mb-6 max-w-[32ch]">
        Увійди своїм email і паролем.
      </p>

      <form
        method="post"
        novalidate
        @submit.prevent="submit"
      >
        <div class="flex flex-col gap-5">
          <TextField
            v-model="email"
            label="Email"
            type="email"
            name="email"
            :disabled="!hydrated"
            autocomplete="username"
            inputmode="email"
            enterkeyhint="next"
            autocapitalize="off"
            spellcheck="false"
            required
            :invalid="!!error"
            aria-describedby="login-error"
          />
          <TextField
            v-model="password"
            label="Пароль"
            type="password"
            name="password"
            :disabled="!hydrated"
            autocomplete="current-password"
            enterkeyhint="go"
            required
            :invalid="!!error"
            aria-describedby="login-error"
          />
        </div>
        <p
          v-if="error"
          id="login-error"
          role="alert"
          class="mt-2 px-[22px] text-label font-semibold"
        >
          {{ error }}
        </p>
        <CapsuleButton
          type="submit"
          icon="next"
          class="mt-7"
          :disabled="pending || !hydrated"
        >
          {{ pending ? 'Входимо…' : 'Увійти' }}
        </CapsuleButton>
      </form>
    </LobeField>
  </div>
</template>
