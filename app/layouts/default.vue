<script setup lang="ts">
// Pages with a side column (a day, the meeting) ask for the wide column with `definePageMeta({ wide: true })`.
const route = useRoute()
</script>

<template>
  <div
    class="min-h-dvh overflow-x-clip [container-type:inline-size] [--col-narrow:600px] md:[--col-narrow:46rem] lg:grid lg:grid-cols-[17rem_1fr]"
    :class="route.meta.wide ? '[--col:72rem]' : '[--col:52rem]'"
  >
    <AppSidebar class="hidden lg:block" />
    <div class="relative mx-auto flex min-h-dvh w-full max-w-[600px] flex-col md:max-w-[46rem] lg:max-w-(--col) lg:px-6">
      <main class="flex-1 lg:pb-16">
        <slot />
      </main>
      <AppTabBar class="lg:hidden" />
    </div>
  </div>
</template>
