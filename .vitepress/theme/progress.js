export const STORAGE_KEY = 'learnbe-progress-v1'
const HEADINGS_KEY = 'learnbe-headings-v1'

export function getProgress() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}
  } catch {
    return {}
  }
}

export function getHeadingTotals() {
  try {
    return JSON.parse(localStorage.getItem(HEADINGS_KEY)) || {}
  } catch {
    return {}
  }
}

function saveProgress(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

function saveHeadingTotals(totals) {
  localStorage.setItem(HEADINGS_KEY, JSON.stringify(totals))
}

/** Toggle a heading's completion state; returns true when now complete. */
export function toggleHeading(route, id) {
  const state = getProgress()
  const page = state[route] || (state[route] = {})
  let nowDone
  if (page[id]) {
    delete page[id]
    if (Object.keys(page).length === 0) delete state[route]
    nowDone = false
  } else {
    page[id] = true
    nowDone = true
  }
  saveProgress(state)
  window.dispatchEvent(new CustomEvent('learnbe:progress-changed'))
  return nowDone
}

/**
 * Adds a completion toggle button to every markable heading on the current
 * page and records the page's total markable heading count (needed for the
 * per-page completion metric). Idempotent: headings that already have a
 * toggle are skipped.
 */
export function attachHeadingToggles() {
  const doc = document.querySelector('.vp-doc')
  if (!doc) return

  const route = location.pathname
  const state = getProgress()
  const completed = state[route] || {}
  let markableCount = 0

  doc.querySelectorAll('h2, h3').forEach((heading) => {
    // Skip the H1, headings inside the collapsed instructor notes, and
    // headings without an anchor id.
    if (heading.closest('details.instructor-notes')) return
    if (!heading.id) return
    // Count every markable heading on each pass so repeated attaches (the
    // router hook and window load both fire on a full page load) never
    // overwrite the recorded total with a stale zero.
    markableCount++
    if (heading.querySelector('.vp-progress-toggle')) return

    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'vp-progress-toggle'
    btn.setAttribute('aria-label', 'Mark complete')
    btn.setAttribute('aria-pressed', completed[heading.id] ? 'true' : 'false')
    btn.dataset.id = heading.id
    if (completed[heading.id]) {
      heading.classList.add('completed')
      btn.classList.add('checked')
    }
    btn.addEventListener('click', () => {
      const nowDone = toggleHeading(route, heading.id)
      heading.classList.toggle('completed', nowDone)
      btn.classList.toggle('checked', nowDone)
      btn.setAttribute('aria-pressed', nowDone ? 'true' : 'false')
    })
    heading.appendChild(btn)
  })

  const totals = getHeadingTotals()
  if (totals[route] !== markableCount) {
    totals[route] = markableCount
    saveHeadingTotals(totals)
  }
}