<template>
  <AppLayout>
    <div data-testid="video-guide-shell" class="mx-auto max-w-7xl space-y-6">
      <MediaGuideNav />
      <header class="card overflow-hidden border-primary-200 bg-gradient-to-br from-primary-50 to-white p-5 dark:border-primary-800/50 dark:from-primary-950/40 dark:to-dark-900 sm:p-8">
        <p class="text-xs font-semibold uppercase tracking-widest text-primary-600 dark:text-primary-400">{{ t('videoGuide.eyebrow') }}</p>
        <h2 class="mt-3 text-2xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-3xl">{{ t('videoGuide.title') }}</h2>
        <p class="mt-3 max-w-3xl text-sm leading-7 text-gray-600 dark:text-gray-300">{{ t('videoGuide.intro') }}</p>

        <dl class="mt-5 grid gap-3 text-sm md:grid-cols-2">
          <div class="min-w-0 rounded-xl border border-primary-100 bg-white/80 p-4 dark:border-dark-700 dark:bg-dark-800/80">
            <dt class="text-xs text-gray-500 dark:text-gray-400">{{ t('videoGuide.baseUrl') }}</dt>
            <dd class="mt-2 break-all font-mono text-gray-900 dark:text-white">{{ baseUrl }}</dd>
          </div>
          <div class="min-w-0 rounded-xl border border-primary-100 bg-white/80 p-4 dark:border-dark-700 dark:bg-dark-800/80">
            <dt class="text-xs text-gray-500 dark:text-gray-400">{{ t('videoGuide.auth') }}</dt>
            <dd class="mt-2 break-all font-mono text-gray-900 dark:text-white">Authorization: Bearer YOUR_API_KEY</dd>
          </div>
        </dl>
        <p class="mt-3 text-xs leading-6 text-gray-500 dark:text-gray-400">{{ t('videoGuide.baseUrlHint') }}</p>
        <div class="mt-4 flex flex-wrap gap-3 text-sm font-medium">
          <router-link to="/keys" class="inline-flex items-center gap-1.5 text-primary-600 hover:underline dark:text-primary-400">
            <Icon name="key" size="sm" />{{ t('videoGuide.apiKeyLink') }}
          </router-link>
          <router-link to="/available-channels" class="inline-flex items-center gap-1.5 text-primary-600 hover:underline dark:text-primary-400">
            <Icon name="grid" size="sm" />{{ t('videoGuide.modelsLink') }}
          </router-link>
        </div>
        <ol class="mt-6 grid gap-2 sm:grid-cols-2 2xl:grid-cols-4">
          <li v-for="(step, index) in flow" :key="step" class="flex items-center gap-3 rounded-xl bg-white/70 px-3 py-3 text-sm text-gray-700 dark:bg-dark-800/70 dark:text-gray-200">
            <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary-100 text-xs font-semibold text-primary-700 dark:bg-primary-900/50 dark:text-primary-300">{{ index + 1 }}</span>
            {{ t(`videoGuide.flow.${step}`) }}
          </li>
        </ol>
      </header>

      <MediaGuideSections guide="videoGuide" :sections="sections" :examples="examples" />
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
import { buildVideoGuideExamples, type VideoGuideExampleKey } from './videoGuideExamples'

const { t } = useI18n()
const appStore = useAppStore()
const flow = ['prepare', 'create', 'poll', 'download']

// 兼容后台配置根地址或带 /v1 的地址，确保示例不会重复拼接 /v1。
const baseUrl = computed(() => (appStore.apiBaseUrl.trim() || window.location.origin)
  .replace(/\/+$/, '').replace(/\/v1$/i, ''))
const examples = computed(() => buildVideoGuideExamples(baseUrl.value))

function code(key: VideoGuideExampleKey): GuideBlock {
  return { type: 'code', key, label: t(`videoGuide.examples.${key}`) }
}

function note(section: string, key: string, warning = false): GuideBlock {
  return { type: 'note', text: t(`videoGuide.sections.${section}.notes.${key}`), warning }
}

function list(section: string, keys: string[]): GuideBlock {
  return { type: 'list', items: keys.map(key => t(`videoGuide.sections.${section}.notes.${key}`)) }
}

function column(key: string, isCode = false): GuideColumn {
  return { key, label: t(`videoGuide.columns.${key}`), code: isCode }
}

function section(id: string, blocks: GuideBlock[]): GuideSection {
  return { id, title: t(`videoGuide.sections.${id}.title`), intro: t(`videoGuide.sections.${id}.intro`), blocks }
}

const sections = computed<GuideSection[]>(() => [
  section('overview', [
    list('overview', ['auth', 'models', 'async']),
    code('models'),
    { type: 'note', text: t('videoGuide.placeholderHint') },
  ]),
  section('endpoints', [
    {
      type: 'table', columns: [column('method', true), column('path', true), column('purpose')],
      rows: [
        { method: 'GET', path: '/v1/models', purpose: t('videoGuide.endpointPurpose.models') },
        { method: 'POST', path: '/v1/videos', purpose: t('videoGuide.endpointPurpose.create') },
        { method: 'GET', path: '/v1/videos/{id}', purpose: t('videoGuide.endpointPurpose.status') },
        { method: 'GET', path: '/v1/videos/{id}/content', purpose: t('videoGuide.endpointPurpose.content') },
        { method: 'POST', path: '/v1/videos/generations', purpose: t('videoGuide.endpointPurpose.createAlias') },
      ],
    },
    list('endpoints', ['aliases', 'ownership']),
  ]),
  section('parameters', [
    {
      type: 'table', columns: [column('field', true), column('type', true), column('required'), column('description')],
      rows: [
        ['model', 'model', 'string', 'yes'],
        ['prompt', 'prompt', 'string', 'conditional'],
        ['duration', 'duration', 'number', 'no'],
        ['ratio', 'ratio', 'string', 'no'],
        ['resolution', 'resolution', 'string', 'no'],
        ['firstFrame', 'first_frame', 'string | object', 'no'],
        ['lastFrame', 'last_frame', 'string | object', 'no'],
        ['referenceImages', 'reference_images', 'array', 'no'],
        ['referenceVideos', 'reference_videos', 'array', 'no'],
        ['referenceAudios', 'reference_audios', 'array', 'no'],
        ['seconds', 'seconds', 'number | string', 'no'],
        ['size', 'size', 'string', 'no'],
      ].map(([key, field, type, required]) => ({
        field, type, required: t(`videoGuide.requirements.${required}`), description: t(`videoGuide.params.${key}`),
      })),
    },
    list('parameters', ['aliases', 'conditional', 'limits']),
    { type: 'note', text: t('videoGuide.params.other') },
  ]),
  section('create', [
    code('create'), code('createResponse'),
    list('create', ['saveId', 'response']),
    note('create', 'retry', true),
  ]),
  section('media', [
    note('media', 'urls'),
    code('firstLast'), note('media', 'firstLast'),
    code('references'), note('media', 'references'),
    code('multimodal'), note('media', 'multimodal'),
    note('media', 'upload', true),
  ]),
  section('models', [
    {
      type: 'table', columns: [column('mode'), column('limits')],
      rows: ['text', 'frames', 'references', 'multimodal'].map(key => ({
        mode: t(`videoGuide.modelModes.${key}`), limits: t(`videoGuide.modelLimits.${key}`),
      })),
    },
    list('models', ['catalog', 'capabilities']),
    note('models', 'billing', true),
  ]),
  section('polling', [
    code('polling'), code('pollingResponse'),
    {
      type: 'table', columns: [column('status', true), column('action')],
      rows: [
        ['queued / pending', 'queued'],
        ['processing / in_progress / running', 'processing'],
        ['completed / succeeded / success / done', 'completed'],
        ['failed / error / cancelled / canceled / expired', 'failed'],
      ].map(([status, key]) => ({ status, action: t(`videoGuide.statuses.${key}`) })),
    },
    { type: 'note', text: t('videoGuide.statuses.unknown') },
    {
      type: 'table', columns: [column('field', true), column('description')],
      rows: [
        ['id / task_id / request_id', 'id'], ['status / state', 'status'], ['progress', 'progress'],
        ['url / video.url / content.video_url / output.url', 'result'], ['error / fail_reason', 'error'],
      ].map(([field, key]) => ({ field, description: t(`videoGuide.responses.${key}`) })),
    },
    list('polling', ['interval', 'statuses', 'timeout']),
  ]),
  section('download', [
    note('download', 'archive', true),
    code('download'),
    list('download', ['content', 'url', 'range']),
    note('download', 'stalled', true),
  ]),
  section('python', [
    list('python', ['setup', 'behavior']),
    code('python'),
  ]),
  section('errors', [
    code('error'),
    {
      type: 'table', columns: [column('http', true), column('action')],
      rows: [
        ['400', 'badRequest'], ['401', 'unauthorized'], ['403', 'forbidden'], ['404', 'notFound'],
        ['409', 'conflict'], ['413', 'tooLarge'], ['415', 'unsupported'], ['429', 'rateLimit'],
        ['500 / 502 / 503 / 504', 'upstream'],
      ].map(([http, key]) => ({ http, action: t(`videoGuide.errors.${key}`) })),
    },
    list('errors', ['body', 'trace']),
    note('errors', 'retry', true),
  ]),
  section('compatibility', [list('compatibility', ['protocol', 'fields', 'records'])]),
])

onMounted(() => {
  void appStore.fetchPublicSettings().catch((error) => {
    console.error('Failed to load settings:', error)
  })
})
</script>
