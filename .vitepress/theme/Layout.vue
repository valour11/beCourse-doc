<script setup>
import DefaultTheme from 'vitepress/theme'
import ProgressBar from './ProgressBar.vue'

const { Layout } = DefaultTheme
</script>

<template>
  <Layout>
    <template #sidebar-nav-after>
      <ProgressBar />
    </template>
  </Layout>
</template>