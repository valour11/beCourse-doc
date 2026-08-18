import { defineConfig } from 'vitepress'
import instructorNotesPlugin from './plugins/instructor-notes.mjs'

export default defineConfig({
  srcDir: 'tutorial-docs',
  outDir: '.vitepress/dist',
  rewrites: {
    'backend-dev-curriculum.md': 'index.md'
  },
  cleanUrls: true,
  title: 'Backend Development for Beginners',
  description: 'Interactive learning page built from the backend mastery tutorial docs',
  markdown: {
    config(md) {
      md.use(instructorNotesPlugin)
    }
  },
  themeConfig: {
    sidebar: [
      { text: 'Curriculum', link: '/' },
      { text: 'Module 0 — Orientation', link: '/module-0-orientation' },
      { text: 'Module 1 — JavaScript Refresher', link: '/module-1-js-refresher' },
      { text: 'Module 2 — Intro to Node.js', link: '/module-2-intro-to-nodejs' },
      { text: 'Module 3 — Express Fundamentals', link: '/module-3-express-fundamentals' },
      { text: 'Module 4 — Databases Part 1: MongoDB', link: '/module-4-mongodb' },
      { text: 'Module 5 — REST API Design', link: '/module-5-rest-api-design' },
      { text: 'Module 6 — Authentication & Authorization', link: '/module-6-authentication' },
      { text: 'Module 7 — Databases Part 2: PostgreSQL', link: '/module-7-postgresql' },
      { text: 'Module 8 — Moving to Fastify', link: '/module-8-fastify' },
      { text: 'Module 9 — Testing & Debugging', link: '/module-9-testing-debugging' },
      { text: 'Module 10 — Deployment & DevOps', link: '/module-10-deployment' },
      { text: 'Module 11 — Real-Time & Advanced Topics', link: '/module-11-realtime-advanced' },
      { text: 'Module 12 — Capstone Project', link: '/module-12-capstone' }
    ]
  }
})