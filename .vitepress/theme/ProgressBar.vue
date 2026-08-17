<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { getProgress, getHeadingTotals } from './progress.js'

const MODULE_ROUTES = [
  '/module-0-orientation',
  '/module-1-js-refresher',
  '/module-2-intro-to-nodejs',
  '/module-3-express-fundamentals',
  '/module-4-mongodb',
  '/module-5-rest-api-design',
  '/module-6-authentication',
  '/module-7-postgresql',
  '/module-8-fastify',
  '/module-9-testing-debugging',
  '/module-10-deployment'
]

const pct = ref(0)

function computeProgress() {
  const progress = getProgress()
  const totals = getHeadingTotals()
  let done = 0
  let total = 0
  for (const route of MODULE_ROUTES) {
    const t = totals[route] || 0
    total += t
    done += Math.min(Object.keys(progress[route] || {}).length, t)
  }
  pct.value = total === 0 ? 0 : Math.round((done / total) * 100)
}

function onProgressChanged() {
  computeProgress()
}

onMounted(() => {
  computeProgress()
  window.addEventListener('learnbe:progress-changed', onProgressChanged)
})

onUnmounted(() => {
  window.removeEventListener('learnbe:progress-changed', onProgressChanged)
})
</script>

<template>
  <div class="vp-progress-widget">
    <div class="vp-progress-label">Progress: {{ pct }}%</div>
    <div class="vp-progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" :aria-valuenow="pct">
      <div class="vp-progress-fill" :style="{ width: pct + '%' }" />
    </div>
  </div>
</template>