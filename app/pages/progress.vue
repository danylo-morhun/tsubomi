<script setup lang="ts">
useHead({ title: 'Прогрес · Tsubomi' })
const logout = useLogout()
</script>

<template>
  <div>
    <PageHeader title="Прогрес" />
    <SoonRow />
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
