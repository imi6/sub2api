<template>
  <AppLayout>
    <div data-testid="image-guide-shell" class="mx-auto max-w-7xl space-y-6">
      <MediaGuideNav />
      <header class="card overflow-hidden border-primary-200 bg-gradient-to-br from-primary-50 to-white p-5 dark:border-primary-800/50 dark:from-primary-950/40 dark:to-dark-900 sm:p-8">
        <h2 class="text-2xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-3xl">{{ t('imageGuide.title') }}</h2>
        <p class="mt-3 max-w-3xl text-sm leading-7 text-gray-600 dark:text-gray-300">{{ t('imageGuide.intro') }}</p>

        <dl class="mt-5 grid gap-3 text-sm md:grid-cols-2">
          <div class="min-w-0 rounded-xl border border-primary-100 bg-white/80 p-4 dark:border-dark-700 dark:bg-dark-800/80">
            <dt class="text-xs text-gray-500 dark:text-gray-400">{{ t('imageGuide.baseUrl') }}</dt>
            <dd class="mt-2 break-all font-mono text-gray-900 dark:text-white">{{ baseUrl }}</dd>
          </div>
          <div class="min-w-0 rounded-xl border border-primary-100 bg-white/80 p-4 dark:border-dark-700 dark:bg-dark-800/80">
            <dt class="text-xs text-gray-500 dark:text-gray-400">{{ t('imageGuide.auth') }}</dt>
            <dd class="mt-2 break-all font-mono text-gray-900 dark:text-white">Authorization: Bearer YOUR_API_KEY</dd>
          </div>
        </dl>
        <p class="mt-3 text-xs leading-6 text-gray-500 dark:text-gray-400">{{ t('imageGuide.baseUrlHint') }}</p>
        <div class="mt-4 flex flex-wrap gap-3 text-sm font-medium">
          <router-link to="/keys" class="inline-flex items-center gap-1.5 text-primary-600 hover:underline dark:text-primary-400">
            <Icon name="key" size="sm" />{{ t('imageGuide.keysLink') }}
          </router-link>
          <router-link to="/available-channels" class="inline-flex items-center gap-1.5 text-primary-600 hover:underline dark:text-primary-400">
            <Icon name="grid" size="sm" />{{ t('imageGuide.channelsLink') }}
          </router-link>
        </div>
      </header>

      <MediaGuideSections guide="imageGuide" :sections="sections" :examples="examples" />
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import AppLayout from '@/components/layout/AppLayout.vue'
import MediaGuideNav from '@/components/layout/MediaGuideNav.vue'
import MediaGuideSections, { type GuideBlock, type GuideColumn, type GuideSection } from '@/components/layout/MediaGuideSections.vue'
import Icon from '@/components/icons/Icon.vue'
import { useAppStore } from '@/stores/app'
import { buildImageGuideExamples, type ImageGuideExampleKey } from './imageGuideExamples'

const { t } = useI18n()
const appStore = useAppStore()

// 接受根地址和带 /v1 的配置，确保示例路径只含一份 /v1。
const baseUrl = computed(() => (appStore.apiBaseUrl.trim() || window.location.origin)
  .replace(/\/+$/, '').replace(/\/v1$/i, ''))
const examples = computed(() => buildImageGuideExamples(baseUrl.value))

function code(key: ImageGuideExampleKey): GuideBlock {
  return { type: 'code', key, label: t('imageGuide.examples.' + key) }
}

function note(sectionKey: string, key: string, warning = false): GuideBlock {
  return { type: 'note', text: t('imageGuide.sections.' + sectionKey + '.notes.' + key), warning }
}

function list(sectionKey: string, keys: string[]): GuideBlock {
  return { type: 'list', items: keys.map(key => t('imageGuide.sections.' + sectionKey + '.notes.' + key)) }
}

function column(key: string, isCode = false): GuideColumn {
  return { key, label: t('imageGuide.columns.' + key), code: isCode }
}

function section(id: string, blocks: GuideBlock[]): GuideSection {
  return { id, title: t('imageGuide.sections.' + id + '.title'), intro: t('imageGuide.sections.' + id + '.intro'), blocks }
}

const sections = computed<GuideSection[]>(() => [
  section('overview', [
    list('overview', ['auth', 'sync', 'async', 'models']),
    code('models'),
    { type: 'note', text: t('imageGuide.placeholderHint') },
  ]),
  section('endpoints', [
    {
      type: 'table',
      columns: [column('method', true), column('path', true), column('purpose')],
      rows: [
        ['GET', '/v1/models', 'models'],
        ['POST', '/v1/images/generations', 'generate'],
        ['POST', '/v1/images/edits', 'edits'],
        ['POST', '/v1/images/generations/async', 'asyncGenerate'],
        ['POST', '/v1/images/edits/async', 'asyncEdits'],
        ['GET', '/v1/images/tasks/{task_id}', 'task'],
      ].map(([method, path, key]) => ({ method, path, purpose: t('imageGuide.endpoints.' + key) })),
    },
    note('endpoints', 'separate'),
  ]),
  section('parameters', [
    {
      type: 'table',
      columns: [column('field', true), column('type', true), column('description')],
      rows: [
        ['model', 'string', 'model'], ['prompt', 'string', 'prompt'],
        ['n', 'integer', 'n'], ['size', 'string', 'size'], ['quality', 'string', 'quality'],
        ['response_format', 'string', 'responseFormat'], ['images', 'array', 'images'],
        ['image / image[]', 'file', 'image'], ['stream', 'boolean', 'stream'],
      ].map(([field, type, key]) => ({ field, type, description: t('imageGuide.params.' + key) })),
    },
    list('parameters', ['limits', 'extra']),
  ]),
  section('generate', [
    code('generate'), code('syncResponse'),
    note('generate', 'response'),
    note('generate', 'timeout', true),
  ]),
  section('edits', [
    note('edits', 'json'), code('editsJson'),
    note('edits', 'multipart'), code('editsMultipart'),
    note('edits', 'async'),
  ]),
  section('async', [
    note('async', 'enabled', true),
    code('asyncSubmit'), code('asyncResponse'),
    list('async', ['accepted', 'stream']),
    note('async', 'uncertain', true),
  ]),
  section('polling', [
    code('poll'),
    {
      type: 'table',
      columns: [column('status', true), column('action')],
      rows: ['processing', 'completed', 'failed'].map(status => ({ status, action: t('imageGuide.statuses.' + status) })),
    },
    code('completed'), code('failed'),
    list('polling', ['owner', 'interval', 'retention', 'resume']),
  ]),
  section('results', [
    list('results', ['sync', 'async', 'storage']),
    code('download'),
    note('results', 'failure', true),
    { type: 'note', text: t('imageGuide.pythonHint') },
    code('python'),
  ]),
  section('errors', [
    {
      type: 'table',
      columns: [column('http', true), column('action')],
      rows: [
        ['400', 'badRequest'], ['401', 'unauthorized'], ['403', 'forbidden'],
        ['404', 'notFound'], ['413', 'tooLarge'], ['429', 'rateLimit'],
        ['500 / 502 / 503', 'upstream'], ['504 / 524', 'timeout'],
      ].map(([http, key]) => ({ http, action: t('imageGuide.errors.' + key) })),
    },
    list('errors', ['status', 'billing']),
    note('errors', 'timeout', true),
  ]),
])

onMounted(() => {
  void appStore.fetchPublicSettings().catch((error) => {
    console.error('加载图片文档配置失败：', error)
  })
})
</script>
