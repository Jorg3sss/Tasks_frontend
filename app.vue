<script setup lang="ts">
const { theme } = useTheme()
useHead({ htmlAttrs: { class: theme } })
</script>

<template>
  <NuxtPage />
</template>
