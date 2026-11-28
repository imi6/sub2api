<template>
  <details class="card p-4 xl:hidden">
    <summary class="cursor-pointer text-sm font-semibold text-gray-900 dark:text-white">{{ t(guide + '.navTitle') }}</summary>
    <nav :aria-label="t(guide + '.navTitle')" class="mt-3 grid gap-1 sm:grid-cols-2">
      <router-link v-for="section in sections" :key="section.id" :to="{ hash: `#${section.id}` }" class="rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-primary-50 hover:text-primary-700 dark:text-gray-300 dark:hover:bg-dark-700 dark:hover:text-primary-300">
        {{ section.title }}
      </router-link>
    </nav>
  </details>

  <div class="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1fr)_210px]">
    <article class="min-w-0 space-y-6">
      <section v-for="section in sections" :id="section.id" :key="section.id" :aria-labelledby="`${section.id}-title`" class="card scroll-mt-24 p-5 sm:p-6">
        <h2 :id="`${section.id}-title`" class="border-b border-gray-100 pb-4 text-lg font-semibold text-gray-900 dark:border-dark-700 dark:text-white">{{ section.title }}</h2>
        <p class="mt-4 text-sm leading-7 text-gray-600 dark:text-gray-300">{{ section.intro }}</p>

        <template v-for="(block, blockIndex) in section.blocks" :key="blockIndex">
          <div v-if="block.type === 'note'" class="mt-4 rounded-lg border-l-4 px-4 py-3 text-sm leading-7" :class="block.warning ? 'border-amber-400 bg-amber-50 text-amber-900 dark:border-amber-600 dark:bg-amber-900/20 dark:text-amber-200' : 'border-primary-400 bg-primary-50 text-primary-900 dark:border-primary-600 dark:bg-primary-900/20 dark:text-primary-200'">
            {{ block.text }}
          </div>

          <ul v-else-if="block.type === 'list'" class="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-gray-600 dark:text-gray-300">
            <li v-for="item in block.items" :key="item">{{ item }}</li>
          </ul>

          <div v-else-if="block.type === 'code'" class="mt-5 min-w-0 overflow-hidden rounded-xl border border-gray-800 bg-gray-900">
            <div class="flex items-center justify-between gap-3 border-b border-gray-700 bg-gray-800 px-4 py-2.5">
              <h3 class="min-w-0 text-xs font-medium leading-5 text-gray-200">{{ block.label }}</h3>
              <button type="button" :aria-label="`${t(guide + '.copy')} ${block.label}`" class="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-gray-600 px-2.5 py-1 text-xs text-gray-200 transition-colors hover:border-gray-400 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400" @click="copyExample(block.key)">
                <Icon :name="copied && copiedExample === block.key ? 'check' : 'copy'" size="xs" />
                {{ copied && copiedExample === block.key ? t(guide + '.copied') : t(guide + '.copy') }}
              </button>
            </div>
            <pre class="overflow-x-auto p-4 text-xs leading-6 text-gray-100 sm:p-5"><code>{{ examples[block.key] }}</code></pre>
          </div>

          <div v-else-if="block.type === 'table'" class="mt-4 overflow-x-auto rounded-xl border border-gray-200 dark:border-dark-700">
            <table class="w-full min-w-[600px] text-left text-sm">
              <thead class="bg-gray-50 text-xs text-gray-500 dark:bg-dark-800 dark:text-gray-400">
                <tr>
                  <th v-for="column in block.columns" :key="column.key" scope="col" class="px-4 py-3 font-medium">{{ column.label }}</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100 text-gray-700 dark:divide-dark-700 dark:text-gray-200">
                <tr v-for="(row, rowIndex) in block.rows" :key="rowIndex">
                  <td v-for="column in block.columns" :key="column.key" class="px-4 py-3 align-top leading-6" :class="column.code ? 'whitespace-nowrap font-mono text-xs' : 'min-w-[130px]'">
                    <span v-if="column.key === 'method'" class="rounded px-2 py-1 font-semibold" :class="row[column.key] === 'POST' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300' : 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'">{{ row[column.key] }}</span>
                    <template v-else>{{ row[column.key] }}</template>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </template>
      </section>
    </article>

    <aside class="hidden xl:block">
      <nav :aria-label="t(guide + '.navTitle')" class="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-xl border border-gray-200 bg-white/80 p-3 dark:border-dark-700 dark:bg-dark-900/80">
        <p class="px-3 pb-2 pt-1 text-xs font-semibold text-gray-500 dark:text-gray-400">{{ t(guide + '.navTitle') }}</p>
        <router-link v-for="section in sections" :key="section.id" :to="{ hash: `#${section.id}` }" :aria-current="activeSection === section.id ? 'location' : undefined" class="block rounded-lg px-3 py-2 text-sm transition-colors" :class="activeSection === section.id ? 'bg-primary-50 font-medium text-primary-700 dark:bg-primary-900/30 dark:text-primary-300' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-dark-800 dark:hover:text-white'">
          {{ section.title }}
        </router-link>
      </nav>
    </aside>
  </div>
</template>

<script lang="ts">
export interface GuideColumn {
  key: string
  label: string
  code?: boolean
}

export type GuideBlock =
  | { type: 'note'; text: string; warning?: boolean }
  | { type: 'list'; items: string[] }
  | { type: 'code'; key: string; label: string }
  | { type: 'table'; columns: GuideColumn[]; rows: Record<string, string>[] }

export interface GuideSection {
  id: string
  title: string
  intro: string
  blocks: GuideBlock[]
}
</script>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import Icon from '@/components/icons/Icon.vue'
import { useClipboard } from '@/composables/useClipboard'

const props = defineProps<{
  guide: 'videoGuide' | 'imageGuide'
  sections: GuideSection[]
  examples: Record<string, string>
}>()

const { t } = useI18n()
const route = useRoute()
const { copyToClipboard, copied } = useClipboard()
const copiedExample = ref<string | null>(null)
const activeSection = computed(() => route.hash.slice(1) || 'overview')

async function copyExample(key: string) {
  if (await copyToClipboard(props.examples[key], t(props.guide + '.copied'))) {
    copiedExample.value = key
  }
}

onMounted(async () => {
  // 直接打开章节链接时，在内容挂载后补齐定位。
  await nextTick()
  if (route.hash && window.scrollY === 0) {
    const target = document.getElementById(route.hash.slice(1))
    if (target) window.scrollTo({ top: window.scrollY + target.getBoundingClientRect().top - 88 })
  }
})
</script>
