# Convert tutorial-docs Markdown to a VitePress Learning Page

## TL;DR
> **Summary**: Turn the 12 existing markdown tutorial files (`tutorial-docs/`) into a VitePress static learning site — no content duplication, source files stay in place. Includes sidebar navigation, dark mode, progress tracking (localStorage), and collapsible Instructor Notes sections.
> **Deliverables**: `package.json`, `.vitepress/config.mjs`, `.vitepress/plugins/instructor-notes.mjs`, `.vitepress/theme/*` (theme extension + progress tracking), working `npm run dev` / `npm run build`.
> **Effort**: Short (6 implementation tasks + final verification wave)
> **Parallel**: YES - 4 waves
> **Critical Path**: T1 scaffold → T2/T3/T4 config+plugin+theme (parallel) → T5 build verify → T6 browser QA → F1-F4 final verification

## Context
### Original Request
"Build a plan to turn the md files in tutorial-docs folder into a simple webpage for learning."

### Interview Summary
- User selected **VitePress** as tech stack (zero custom code for core features, deployable static build).
- Features selected: **sidebar navigation**, **dark mode**, **progress tracking**. Search was offered but explicitly NOT selected — excluded.
- Instructor Notes sections (the final section of every module file) → **collapsible** via `<details>`.
- Environment: greenfield folder (no package.json, no git repo), Windows, Node v22.15.0, npm 10.9.2, Python 3.14.6 available.
- Content: 12 files, 3,397 lines, ~126KB. Consistent per-module structure: `# Module N — Title` → `### Lessons:` → `## Why This Module Exists` → `## Lesson X.Y` → `## Module N Project` → `## Instructor Notes` (always last). ~145 code blocks → Shiki syntax highlighting (VitePress built-in).
- `backend-dev-curriculum.md` references modules 11/12/bonus in prose, but no files exist — site renders exactly the 12 existing files.

### Metis Review
Skipped — user explicitly requested skipping Metis and Oracle consultation.

## Work Objectives
### Core Objective
A working VitePress site where a learner can: browse modules via sidebar, read rendered lessons with highlighted code, collapse instructor notes, toggle dark mode, and track lesson completion (persisted across reloads).

### Deliverables
| File | Purpose |
|------|---------|
| `package.json` | vitepress dependency + dev/build/preview scripts |
| `.vitepress/config.mjs` | srcDir, rewrites, outDir, title, cleanUrls, sidebar (12 items), markdown.config hook |
| `.vitepress/plugins/instructor-notes.mjs` | markdown-it core-ruler plugin: wraps `## Instructor Notes` → EOF in `<details>` |
| `.vitepress/theme/index.js` | Theme entry: `extends: DefaultTheme`, custom Layout, enhanceApp |
| `.vitepress/theme/Layout.vue` | Wraps DefaultTheme Layout, injects `#sidebar-nav-after` slot → ProgressBar |
| `.vitepress/theme/ProgressBar.vue` | Sidebar progress bar reading localStorage, re-renders on progress events |
| `.vitepress/theme/progress.js` | Shared progress state helpers: load/save/toggle, CustomEvent bus |
| `.vitepress/theme/custom.css` | Checkbox toggles on headings, details styling, progress bar styles |
| `tutorial-docs/**` | **UNTOUCHED** — canonical content, rendered in place via `srcDir` |

### Definition of Done (verifiable conditions with commands)
- [ ] `npm run build` exits 0; `.vitepress/dist/` contains HTML for all 12 routes (11 module pages + curriculum as `/`)
- [ ] `npm run dev` serves the site; Playwright loads `/`, `/module-0-orientation.html` (or clean URL variant) successfully
- [ ] Every module page renders all headings; code blocks render as highlighted `<pre><code>` (Shiki)
- [ ] `## Instructor Notes` content renders inside collapsed `<details class="instructor-notes">` with working `<summary>`
- [ ] Clicking a heading toggle marks it complete; progress bar updates; state survives reload and route changes (localStorage `learnbe-progress-v1`)
- [ ] Dark mode toggle (VitePress default) switches theme
- [ ] Sidebar lists all 12 pages in order: Curriculum, Module 0 … Module 10
- [ ] `git diff`-style check: `tutorial-docs/` files byte-identical to before build (content never modified)

### Must Have
- VitePress `^1.6.0` (Node 22 compatible), zero other runtime dependencies
- Explicit `outDir: '.vitepress/dist'` (prevents VitePress writing into `tutorial-docs/.vitepress` when srcDir is customized)
- `rewrites: { 'backend-dev-curriculum.md': 'index.md' }` so curriculum is the landing page
- Progress state schema-versioned key `learnbe-progress-v1`

### Must NOT Have (guardrails, AI slop patterns, scope boundaries)
- Do NOT modify, move, rename, or copy any file in `tutorial-docs/` (canonical content; `srcDir` points at it)
- Do NOT add search (explicitly declined) — note in README/summary that it's a 2-line config addition later
- Do NOT `git init` (no repo requested)
- Do NOT add React/VuePress/Next.js/other frameworks, CDN scripts, or runtime network dependencies
- Do NOT create a custom home page hero — curriculum page renders as a normal doc page
- Do NOT edit the prose of any tutorial content; the site renders it verbatim
- No AI-slop patterns: no unused abstractions, no duplicated config, no over-engineered progress "system" (plain localStorage + CustomEvent is the whole architecture)
- Do NOT re-order or filter content; all 12 files appear in the sidebar

## Verification Strategy
> ZERO HUMAN INTERVENTION - all verification is agent-executed.
- Test decision: **tests-after** via build + browser QA. No unit test framework — this is a static config-driven site; value is in rendered-output verification, not unit tests. Evidence-driven checks below.
- QA policy: Every task has agent-executed scenarios.
- Evidence: `.omo/evidence/task-{N}-{slug}.{ext}`

## Execution Strategy
### Parallel Execution Waves

**Wave 1** (4 tasks, fully parallel — all write distinct files):
1. T1 Scaffold package.json + install VitePress
2. T2 Create `.vitepress/config.mjs`
3. T3 Create instructor-notes markdown-it plugin
4. T4 Create theme extension (index.js, Layout.vue, ProgressBar.vue, progress.js, custom.css)

**Wave 2** (1 task): T5 Build + static verification (depends on T1–T4)

**Wave 3** (1 task): T6 Playwright browser QA (depends on T5)

**Wave 4** (4 tasks, parallel): F1–F4 Final Verification Wave (depends on T6)

### Dependency Matrix (full, all tasks)
| Task | Depends on | Blocks |
|------|-----------|--------|
| T1 | — | T5 |
| T2 | — | T5 |
| T3 | — | T5 |
| T4 | — | T5 |
| T5 | T1, T2, T3, T4 | T6 |
| T6 | T5 | F1–F4 |
| F1–F4 | T6 | — |

### Agent Dispatch Summary
Wave 1: 4 tasks (quick ×3, visual-engineering ×1) | Wave 2: 1 (quick) | Wave 3: 1 (unspecified-high + playwright) | Wave 4: 4 review agents

## TODOs

- [x] 1. Scaffold package.json and install VitePress

  **What to do**: Create `package.json` at project root with `"type": "module"`, dependency `"vitepress": "^1.6.0"`, and scripts: `"dev": "vitepress dev ."`, `"build": "vitepress build ."`, `"preview": "vitepress preview ."`. Then run `npm install` (Node 22.15.0, npm 10.9.2 available). VitePress auto-installs vue as peer. Do NOT create any other files in this task.
  **Must NOT do**: Do not add other dependencies (no marked, no highlight.js — Shiki is built in). Do not run `git init`. Do not scaffold via `npm create vitepress` (interactive template adds boilerplate we don't need).

  **Recommended Agent Profile**:
  - Category: `quick` - Reason: single file + one install command
  - Skills: none
  - Omitted: n/a

  **Parallelization**: Can Parallel: YES | Wave 1 | Blocks: [T5] | Blocked By: —

  **References**:
  - VitePress install docs: https://vitepress.dev/guide/getting-started (npm i -D vitepress)
  - VitePress config reference: https://vitepress.dev/reference/site-config (config file `.vitepress/config.mjs` at root; script `vitepress dev .` works because project root contains `.vitepress/`)

  **Acceptance Criteria** (agent-executable only):
  - [ ] `package.json` exists at root with vitepress ^1.6.0 and the 3 scripts
  - [ ] `npm ls vitepress --depth=0` resolves (installed)
  - [ ] `node_modules/.bin/vitepress --version` prints a 1.x version

  **QA Scenarios**:
  ```
  Scenario: Install succeeds
    Tool: interactive_bash
    Steps: run `npm install` in project root
    Expected: exit code 0, no vulnerabilities ERROR output, node_modules/vitepress exists
    Evidence: .omo/evidence/task-1-install.txt

  Scenario: Scripts registered correctly
    Tool: interactive_bash
    Steps: run `npm run` (prints available scripts)
    Expected: output lists dev, build, preview
    Evidence: .omo/evidence/task-1-scripts.txt
  ```

  **Commit**: NO (no git repo)

- [x] 2. Create `.vitepress/config.mjs`

  **What to do**: Create `.vitepress/config.mjs` with `defineConfig` from 'vitepress'. Exact settings:
  - `srcDir: 'tutorial-docs'` (render files in place)
  - `outDir: '.vitepress/dist'` (explicit — prevents output landing in tutorial-docs/.vitepress)
  - `rewrites: { 'backend-dev-curriculum.md': 'index.md' }` → curriculum becomes `/`
  - `cleanUrls: true`
  - `title: 'Backend Development for Beginners'`, `description: 'Interactive learning page built from the backend mastery tutorial docs'`
  - `markdown: { config(md) { md.use(instructorNotesPlugin) } }` importing the plugin from `./plugins/instructor-notes.mjs`
  - `themeConfig.sidebar`: ONE array with exactly 12 items in order: `{ text: 'Curriculum', link: '/' }`, then `{ text: 'Module 0 — Orientation', link: '/module-0-orientation' }`, `{ text: 'Module 1 — JavaScript Refresher', link: '/module-1-js-refresher' }`, `{ text: 'Module 2 — Intro to Node.js', link: '/module-2-intro-to-nodejs' }`, `{ text: 'Module 3 — Express Fundamentals', link: '/module-3-express-fundamentals' }`, `{ text: 'Module 4 — Databases Part 1: MongoDB', link: '/module-4-mongodb' }`, `{ text: 'Module 5 — REST API Design', link: '/module-5-rest-api-design' }`, `{ text: 'Module 6 — Authentication & Authorization', link: '/module-6-authentication' }`, `{ text: 'Module 7 — Databases Part 2: PostgreSQL', link: '/module-7-postgresql' }`, `{ text: 'Module 8 — Moving to Fastify', link: '/module-8-fastify' }`, `{ text: 'Module 9 — Testing & Debugging', link: '/module-9-testing-debugging' }`, `{ text: 'Module 10 — Deployment & DevOps', link: '/module-10-deployment' }`. Short labels may be trimmed from the H1 titles but links MUST match the exact filenames.
  - Do NOT configure `search` (declined by user). Do NOT add nav, socialLinks, lastUpdated.
  **Must NOT do**: Do not configure `base` (site is served from root). Do not set srcDir to anything else. Do not add a markdown-it plugin inline that you haven't tested (it must import from the plugin file created in T3 — file will exist by build time; T3 is parallel but both complete before T5).

  **Recommended Agent Profile**:
  - Category: `quick` - Reason: single config file with exact spec provided
  - Skills: none
  - Omitted: n/a

  **Parallelization**: Can Parallel: YES | Wave 1 | Blocks: [T5] | Blocked By: —

  **References**:
  - API: `defineConfig` + `srcDir` + `rewrites` — https://vitepress.dev/reference/site-config (verified: rewrites maps `'source/:page' → 'destination/:page'`; srcDir maps files to routes)
  - API: sidebar — https://vitepress.dev/reference/default-theme-config (sidebar items: `{ text, link }`, link paths WITHOUT .html when cleanUrls is on)
  - API: `markdown.config(md)` hook — https://vitepress.dev/guide/markdown#advanced-configuration (`config: (md) => { md.use(plugin) }`)

  **Acceptance Criteria** (agent-executable only):
  - [ ] `.vitepress/config.mjs` exists, imports defineConfig + plugin, exports defineConfig
  - [ ] Sidebar array has exactly 12 entries; all links match `tutorial-docs/*.md` basenames (check: for each sidebar link, `tutorial-docs/{link}.md` exists)
  - [ ] No `search:` key anywhere in the file

  **QA Scenarios**:
  ```
  Scenario: Config loads without error
    Tool: interactive_bash
    Steps: `node -e "import('./.vitepress/config.mjs').then(m=>console.log('config OK', typeof m.default))"`
    Expected: logs 'config OK' and typeof output is 'function' (defineConfig resolves)
    Evidence: .omo/evidence/task-2-config-loads.txt

  Scenario: All sidebar links resolve to real files
    Tool: interactive_bash
    Steps: node one-liner parsing the sidebar links and asserting each `tutorial-docs/{link}.md` exists
    Expected: exit 0, 12/12 files matched
    Evidence: .omo/evidence/task-2-sidebar-links.txt
  ```

  **Commit**: NO (no git repo)

- [x] 3. Create instructor-notes collapsible plugin

  **What to do**: Create `.vitepress/plugins/instructor-notes.mjs`. Export default `instructorNotesPlugin` — a markdown-it plugin registered via `md.core.ruler.push('instructor_notes_details', rule)`. Rule logic (operates on `state.tokens` after parsing):
  1. Find the `heading_open` token whose `tag === 'h2'` and whose inline content is exactly `Instructor Notes` (scan `heading_open` → next token is `inline` with `content` matching `/^Instructor Notes$/i`). Only the FIRST match is processed; subsequent `## Instructor Notes` headings (shouldn't exist) are left alone.
  2. Replace that `heading_open` token with an `html_block` token: `content: '<details class="instructor-notes"><summary>Instructor Notes</summary>'` (keep token type `'html_block'`, level 0).
  3. Delete the following `inline` + `heading_close` tokens (the original heading text/markup).
  4. All subsequent tokens (lesson content, code blocks, H3s, lists) remain untouched — they render INSIDE the open `<details>`.
  5. At the end of the token array, push a final `html_block` token with `content: '</details>'`.
  6. Guard: if no `## Instructor Notes` heading found, do nothing (zero side effects on files without it — e.g., `backend-dev-curriculum.md` which has no such section).
  Programmatically-created `html_block` tokens are emitted raw by markdown-it's renderer — this is the sanctioned way to wrap rendered markdown in block HTML. `markdown-it` block-parse validation does NOT apply to programmatic tokens.
  **Must NOT do**: Do not wrap using string regex on source markdown (breaks fenced code containing the text); do not write an async/vue plugin; do not modify the `tutorial-docs/` files; do not add `<script>` or inline JS to the details.

  **Recommended Agent Profile**:
  - Category: `quick` - Reason: small, fully specified markdown-it core rule (~40 lines)
  - Skills: none
  - Omitted: n/a

  **Parallelization**: Can Parallel: YES | Wave 1 | Blocks: [T5] | Blocked By: —

  **References**:
  - API: markdown-it core ruler + token API — https://github.com/markdown-it/markdown-it/blob/master/docs/architecture.md (tokens: `state.tokens[]`, types `heading_open`/`inline`/`heading_close`/`html_block`; `new state.Token('html_block', '', 0)`)
  - Pattern: heading detection — https://github.com/markdown-it/markdown-it/blob/master/lib/rules_core/heading.js (how heading tokens are structured: heading_open → inline → heading_close)
  - API: VitePress markdown.config hook that will consume this plugin — https://vitepress.dev/guide/markdown#advanced-configuration (`config: (md) => { md.use(plugin) }`)

  **Acceptance Criteria** (agent-executable only):
  - [ ] `.vitepress/plugins/instructor-notes.mjs` exists; default export is a function
  - [ ] Unit-style smoke check: `node -e "import mdit from 'markdown-it'; ..."` renders a test string `## Instructor Notes\n\nsome text\n\n\`\`\`js\ncode\n\`\`\`\n` → output contains `<details class="instructor-notes"><summary>Instructor Notes</summary>` ... `</details>` with the code block rendered INSIDE (order: details > summary > rendered markdown > closing tag)
  - [ ] Rendering a doc WITHOUT `## Instructor Notes` returns unchanged output (guard works)
  - [ ] No changes to `tutorial-docs/` (verify `git status`-equivalent: folder mtimes/contents unchanged — use `ls -la tutorial-docs/` before/after)

  **QA Scenarios**:
  ```
  Scenario: Happy path — notes wrapped
    Tool: interactive_bash
    Steps: run the node smoke script above against module-0 text sample
    Expected: output has exactly one <details> open/close pair; 'Instructor Notes' appears only inside <summary>; fenced code rendered between summary and </details>
    Evidence: .omo/evidence/task-3-wrap.html

  Scenario: Guard — file without the section
    Tool: interactive_bash
    Steps: render '## Other Section\n\nbody' through the plugin
    Expected: output identical to markdown-it default rendering (no <details> injected)
    Evidence: .omo/evidence/task-3-guard.html
  ```

  **Commit**: NO (no git repo)

- [x] 4. Create theme extension with progress tracking

  **What to do**: Create 5 files:
  1. `.vitepress/theme/index.js` — `import DefaultTheme from 'vitepress/theme'`, `export default { extends: DefaultTheme, Layout: MyLayout, enhanceApp({ router }) { /* see progress.js wiring */ } }` where `MyLayout` is imported from `./Layout.vue`. In `enhanceApp`, register a router `onAfterRouteChanged` hook that calls `attachHeadingToggles()` (from `./progress.js`) after each navigation.
  2. `.vitepress/theme/Layout.vue` — `<script setup>` imports `DefaultTheme` from 'vitepress/theme', destructures `{ Layout }`, template: `<Layout><template #sidebar-nav-after><ProgressBar /></template></Layout>`, importing ProgressBar from `./ProgressBar.vue`.
  3. `.vitepress/theme/ProgressBar.vue` — reads progress via `getProgress()` from `./progress.js`, computes overall = average of per-page completion (page = each of the 11 module routes; skip `/`), where per-page = completed headings ÷ total markable headings for that route. Renders: `Progress: {n}%` text + a `<div class="vp-progress-track"><div class="vp-progress-fill" :style="{width: pct + '%'}"/></div>`. Listens for `learnbe:progress-changed` CustomEvent (window listener, added onMounted, removed onUnmounted) to re-render.
  4. `.vitepress/theme/progress.js` — exports: `STORAGE_KEY = 'learnbe-progress-v1'`; `getProgress()` → parses localStorage JSON `{ [route]: { [headingId]: true } }` (null-safe); `toggleHeading(route, id)` → mutate, save, `window.dispatchEvent(new CustomEvent('learnbe:progress-changed'))`; `attachHeadingToggles()` → for each `h2, h3` in `document.querySelector('.vp-doc')` NOT inside a `details.instructor-notes` (check `el.closest('details')`), if no toggle button child yet, append `<button class="vp-progress-toggle" aria-label="Mark complete" data-id="{heading.id}">`; button `click` handler: `toggleHeading(location.pathname, id)`, then toggle `classList.toggle('completed')` on the heading and button (`aria-pressed`). Marked state applied on attach (from storage).
  5. `.vitepress/theme/custom.css` — imported by `index.js` (`import './custom.css'`): `.vp-progress-toggle` absolute-positioned right of heading (h2/h3 get `position: relative`), visible on heading hover, checked state shows ✓; `.vp-progress-track`/`.vp-progress-fill` bar styles (brand color, rounded, transition width .3s); `details.instructor-notes` styling (margin, padding, border, summary cursor:pointer + disclosure triangle); dark-mode-safe colors (use CSS variables from VitePress: `var(--vp-c-brand-1)`, `var(--vp-c-divider)`, `var(--vp-c-bg-soft)` — do NOT hardcode colors).
  **Must NOT do**: Do not override the whole Layout (must `extends` DefaultTheme and wrap). Do not use external state libraries (no Pinia/Vuex), no CDN. Do not break heading anchor links: toggle must be a separate absolutely-positioned button, NOT wrapping the heading text — `:target` anchor scrolling and outline links must keep working. Do not add toggles to `## Instructor Notes` (inside details) or the H1. Do not store progress per-section-of-page beyond heading ids.

  **Recommended Agent Profile**:
  - Category: `visual-engineering` - Reason: Vue components + CSS + DOM interaction; UI-adjacent with styling requirements
  - Skills: none (no skill matches Vue/VitePress theming; task is fully specified)
  - Omitted: n/a

  **Parallelization**: Can Parallel: YES | Wave 1 | Blocks: [T5] | Blocked By: —

  **References**:
  - Pattern: theme extension — https://vitepress.dev/guide/extending-default-theme (exact pattern: `export default { extends: DefaultTheme, Layout: MyLayout }` with `const { Layout } = DefaultTheme` + `<Layout><template #sidebar-nav-after>...`)
  - API: Layout slots list — https://vitepress.dev/guide/extending-default-theme#layout-slots (`sidebar-nav-after` slot confirmed available)
  - API: enhanceApp + router — https://vitepress.dev/guide/custom-theme#theme-interface (`enhanceApp({ app, router, siteData })`; `router.onAfterRouteChanged`)
  - CSS vars: https://vitepress.dev/reference/default-theme-config#css-variables (use `--vp-c-*` variables for dark mode compatibility)

  **Acceptance Criteria** (agent-executable only):
  - [ ] All 5 files exist with exports/imports wired as specified
  - [ ] No hardcoded hex colors in custom.css (grep for `#[0-9a-fA-F]{3,6}` → 0 matches; all colors via `var(--vp-...)`)
  - [ ] progress.js exports STORAGE_KEY 'learnbe-progress-v1', getProgress, toggleHeading, attachHeadingToggles
  - [ ] Layout.vue renders `<template #sidebar-nav-after>` slot injection
  - [ ] `tutorial-docs/` untouched

  **QA Scenarios** (runtime checks happen in T6; static checks here):
  ```
  Scenario: Module loads without import errors
    Tool: interactive_bash
    Steps: `node --check .vitepress/theme/index.js .vitepress/theme/progress.js` (syntax gate for the JS files; .vue files are compiled during T5 build)
    Expected: exit 0 both files
    Evidence: .omo/evidence/task-4-syntax.txt

  Scenario: CSS variable-only colors
    Tool: interactive_bash
    Steps: grep -E '#[0-9a-fA-F]{3,8}' .vitepress/theme/custom.css
    Expected: no matches (0 exit → actually grep exit 1 when no match — assert output empty)
    Evidence: .omo/evidence/task-4-colors.txt
  ```

  **Commit**: NO (no git repo)

- [x] 5. Build and verify static output

  **What to do**: Run `npm run build` (must exit 0 — exercises the full pipeline: config + plugin + theme). Then verify the output in `.vitepress/dist/`:
  1. List the built HTML files — expect `index.html` (curriculum via rewrites) + `module-0-orientation.html` … `module-10-deployment.html` (12 pages total).
  2. Grep `dist/module-0-orientation.html` for `<details class="instructor-notes">` and `</details>` — instructor notes wrapped and present.
  3. Grep for `class="language-` or `shiki` in a code-heavy page (`dist/module-6-authentication.html`) — syntax highlighting active.
  4. Grep `dist/index.html` for the sidebar links (e.g., `module-6-authentication`) — sidebar rendered.
  5. Grep for `learnbe-progress-v1` in any built JS chunk under `dist/assets/*.js` — progress script bundled.
  6. Confirm NO output directory was created inside `tutorial-docs/` (outDir guard worked): `ls tutorial-docs/` shows only the 12 .md files.
  7. Confirm the source files are untouched: record `ls -la tutorial-docs/` mtimes — must be identical to task 1 start (no writes).
  **Must NOT do**: Do not fix build errors by editing `tutorial-docs/` content. If the build fails, the error is in config/plugin/theme files — fix there. Do not commit.

  **Recommended Agent Profile**:
  - Category: `quick` - Reason: single build command + grep-based verification, all fully specified
  - Skills: none
  - Omitted: n/a

  **Parallelization**: Can Parallel: NO | Wave 2 | Blocks: [T6] | Blocked By: [T1, T2, T3, T4]

  **References**:
  - Files under test: `.vitepress/config.mjs`, `.vitepress/plugins/instructor-notes.mjs`, `.vitepress/theme/*` (all created in Wave 1)
  - Output structure: `outDir` — https://vitepress.dev/reference/site-config#outdir
  - Rewrites behavior: https://vitepress.dev/guide/routing#route-rewrites (curriculum → /)

  **Acceptance Criteria** (agent-executable only):
  - [ ] `npm run build` exits 0 with no error output
  - [ ] `dist/` contains exactly 12 HTML pages (index + 11 modules)
  - [ ] `dist/module-0-orientation.html` contains `<details class="instructor-notes">` and `</details>`
  - [ ] `dist/module-6-authentication.html` contains `shiki` or `language-` markup
  - [ ] `dist/index.html` contains `module-6-authentication` (sidebar link)
  - [ ] `tutorial-docs/` contains only the 12 original .md files, mtimes unchanged

  **QA Scenarios**:
  ```
  Scenario: Happy path — full build
    Tool: interactive_bash
    Steps: `npm run build` then the 5 grep checks above
    Expected: exit 0; all greps match; 12 HTML files listed
    Evidence: .omo/evidence/task-5-build.txt, .omo/evidence/task-5-pages.txt

  Scenario: Source immutability
    Tool: interactive_bash
    Steps: `find tutorial-docs -newer package.json -type f` (nothing written after scaffold)
    Expected: empty output — zero files modified in tutorial-docs/
    Evidence: .omo/evidence/task-5-untouched.txt
  ```

  **Commit**: NO (no git repo)

- [x] 6. Browser QA: navigation, notes, progress, dark mode

  **What to do**: Start the preview server (`npm run preview` — serves `dist/`; VitePress preview default port 4173, use `--port 4173` explicitly) and drive a real browser with Playwright:
  1. Load `/` → page title contains "Backend Development"; sidebar contains all 12 items (Curriculum + Module 0 … Module 10 in order).
  2. Navigate to `/module-6-authentication` → H1 "Module 6 — Authentication & Authorization" visible; at least one `details.instructor-notes` element present and COLLAPSED (not open); click `<summary>` → expands, content visible.
  3. Progress: click the heading toggle button next to "Lesson 6.1" heading → heading gets `.completed` class; sidebar progress bar text increases (e.g., from "Progress: 0%" to a nonzero %). Reload the page → toggle state persists (class still applied) and progress bar retains value. Navigate to another module and back → still persisted.
  4. Dark mode: click the appearance toggle in the nav → `document.documentElement` gets `.dark` class; body background changes; progress bar and details still readable (no invisible text).
  5. Code blocks: on `/module-6-authentication`, at least one `<pre>` contains highlighted token markup (spans with class) — Shiki working.
  6. Anchor links: click a heading anchor in the outline (aside) → URL gains `#lesson-6-1-…`-style hash and page scrolls (heading visible in viewport).
  **Must NOT do**: Do not modify content or theme files during QA — if a check fails, record the failure with screenshot evidence and mark the task failed for the final wave to review. Do not test features outside the scope (no search testing).

  **Recommended Agent Profile**:
  - Category: `unspecified-high` - Reason: multi-step browser automation with state assertions
  - Skills: [`playwright`] - browser automation required
  - Omitted: n/a

  **Parallelization**: Can Parallel: NO | Wave 3 | Blocks: [F1–F4] | Blocked By: [T5]

  **References**:
  - Playwright skill: load via skill tool (browser automation patterns)
  - Preview server: https://vitepress.dev/reference/cli#vitepress-preview (`npm run preview` serves the last build)
  - Selectors: VitePress default theme DOM — `.VPNavBar` appearance toggle, `.VPSidebar` nav links, `.vp-doc h2/h3` headings, `details.instructor-notes > summary`
  - Progress internals (from T4): storage key `learnbe-progress-v1`, CustomEvent `learnbe:progress-changed`, toggle class `.completed`

  **Acceptance Criteria** (agent-executable only):
  - [ ] All 6 scenarios pass with evidence screenshots saved to `.omo/evidence/`
  - [ ] localStorage key `learnbe-progress-v1` exists after toggling and contains the toggled heading id
  - [ ] Progress persists across reload AND route change
  - [ ] Dark mode toggles `.dark` class and content remains legible
  - [ ] Every failure captured with screenshot + step log (no silent pass)

  **QA Scenarios**:
  ```
  Scenario: Progress persistence round-trip
    Tool: Playwright
    Steps: goto /module-6-authentication → click toggle on "Lesson 6.1" heading → read localStorage learnbe-progress-v1 → reload → assert .completed class present → goto /module-7-postgresql → back to module-6 → assert .completed still present
    Expected: storage contains route key '/module-6-authentication' with the lesson heading id: true; class persists across both reload and route churn
    Evidence: .omo/evidence/task-6-progress.png, .omo/evidence/task-6-progress-storage.txt

  Scenario: Instructor notes collapsed by default
    Tool: Playwright
    Steps: goto /module-0-orientation → locate details.instructor-notes → assert !open → click summary → assert open and 'Instructor Notes' content visible → screenshot
    Expected: details closed on load, opens on summary click
    Evidence: .omo/evidence/task-6-notes.png

  Scenario: Sidebar order and dark mode
    Tool: Playwright
    Steps: on /, collect sidebar link texts → assert exact order [Curriculum, Module 0 …, Module 10 …] → click appearance toggle → assert html.dark → screenshot
    Expected: 12 items in order; dark class applied; screenshots legible in both themes
    Evidence: .omo/evidence/task-6-sidebar-dark.png
  ```

  **Commit**: NO (no git repo)

## Final Verification Wave (MANDATORY — after ALL implementation tasks)
> 4 review agents run in PARALLEL. ALL must APPROVE. Present consolidated results to user and get explicit "okay" before completing.
> **Do NOT auto-proceed after verification. Wait for the user's explicit approval before marking work complete.**
> **Never mark F1-F4 as checked before getting user's okay.** Rejection or user feedback -> fix -> re-run -> present again -> wait for okay.

- [x] F1. Plan Compliance Audit — `oracle`: verify every TODO in this plan was implemented exactly as specified (files exist with specified contents/imports, config values match, guardrails respected — especially "tutorial-docs untouched" and "no search config"). Verdict APPROVE/REJECT with per-task checklist.
- [x] F2. Code Quality Review — `unspecified-high`: review the 8 source files (package.json, config.mjs, plugin, 5 theme files). Check: no dead code, no AI slop (unused abstractions, over-engineering), correct markdown-it token manipulation, Vue patterns correct (no memory leaks in event listeners), CSS uses only --vp-* variables, accessibility of toggle buttons (aria-labels, keyboard operable). Verdict APPROVE/REJECT with findings.
- [x] F3. Real Manual QA — `unspecified-high` (+ playwright skill): execute the full T6 scenario list fresh in a clean browser context (no pre-seeded localStorage): navigation, notes collapse/expand, progress toggle + persistence, dark mode, code highlighting, anchor scrolling. Verify built `dist/` serves via `npm run preview`. Verdict APPROVE/REJECT with screenshot evidence.
- [x] F4. Scope Fidelity Check — `deep`: confirm ONLY the agreed scope shipped: 12 sidebar items, no search, no content edits, no extra dependencies in package.json, no git repo initialized, no files created outside the agreed list (package.json, .vitepress/*, .omo/evidence/*). Any deviation = REJECT with diff list.

## Commit Strategy
No git repository exists and none was requested — NO commits in any task. If the user later wants version control, `git init` + a single initial commit after F-wave approval is the suggested follow-up (out of scope here).

## Success Criteria
- [ ] `npm run dev` starts a local server; `npm run build` produces a deployable `.vitepress/dist/`
- [ ] All 12 tutorial documents render as navigable pages with working sidebar, in reading order
- [ ] Code blocks syntax-highlighted; instructor notes collapsed with working expansion
- [ ] Progress tracking persists across reloads and route changes; sidebar shows overall completion
- [ ] Dark mode works with all custom UI legible
- [ ] Zero changes to `tutorial-docs/` content
- [ ] User explicitly approves F1–F4 verification results