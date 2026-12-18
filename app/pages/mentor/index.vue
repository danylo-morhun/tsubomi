<script setup lang="ts">
useHead({ title: 'Огляд · Tsubomi' })
const { user } = useUserSession()
const logout = useLogout()
</script>

<template>
  <div>
    <PageHeader title="Огляд" />
    <SoonRow>Вітаю, {{ user?.name }}. Тут будуть здані роботи й відповіді на питання.</SoonRow>
    <div class="border-t border-rule mx-5 py-[18px]">
      <button
        type="button"
        class="link-action cursor-pointer"
        @click="logout"
      >
        <AppIcon name="exit" />Вийти
      </button>
    </div>
  </div>
</template>
