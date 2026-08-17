import DefaultTheme from 'vitepress/theme'
import MyLayout from './Layout.vue'
import { attachHeadingToggles } from './progress.js'
import './custom.css'

export default {
  extends: DefaultTheme,
  Layout: MyLayout,
  enhanceApp({ router }) {
    // SSR guard: the router hook also fires during the build's static render,
    // where `document` does not exist. Only touch the DOM in the browser.
    const attach = () => {
      if (typeof document !== 'undefined') attachHeadingToggles()
    }
    // Keep any previously registered onAfterRouteChanged handler.
    const orig = router.onAfterRouteChanged
    router.onAfterRouteChanged = (href) => {
      if (orig) orig(href)
      attach()
    }
    // Initial load: headings exist after the page (and async chunks) finish.
    if (typeof window !== 'undefined') {
      window.addEventListener('load', attach)
    }
  }
}