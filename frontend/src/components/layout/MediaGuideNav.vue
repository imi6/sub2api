<template>
  <nav :aria-label="t('nav.mediaGuides')" class="flex flex-wrap gap-2">
    <router-link
      v-for="guide in guides"
      :key="guide.name"
      :to="{ name: guide.name }"
      class="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:border-primary-300 hover:text-primary-700 dark:border-dark-700 dark:bg-dark-800 dark:text-gray-300 dark:hover:text-primary-300"
      exact-active-class="!border-primary-300 !bg-primary-50 !text-primary-700 dark:!border-primary-700 dark:!bg-primary-900/40 dark:!text-primary-300"
    >
      {{ t(guide.label) }}
    </router-link>
  </nav>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const guides = [
  { name: 'VideoGuide', label: 'nav.videoGuide' },
  { name: 'ImageGuide', label: 'nav.imageGuide' }
]
</script>
