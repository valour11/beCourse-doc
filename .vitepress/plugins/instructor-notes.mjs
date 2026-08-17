const INSTRUCTOR_HEADING_RE = /^Instructor Notes$/i

/**
 * markdown-it plugin: wraps the `## Instructor Notes` section (heading through
 * end of document) in a <details class="instructor-notes"> element.
 *
 * Operates at the token level (md.core.ruler): the heading tokens are replaced
 * with programmatic html_block tokens, so content inside the section (code
 * blocks, lists, H3s) is rendered by markdown-it as usual and lands INSIDE the
 * <details> element.
 *
 * Guard: documents without a `## Instructor Notes` heading are left untouched.
 */
export default function instructorNotesPlugin(md) {
  md.core.ruler.push('instructor_notes_details', (state) => {
    const tokens = state.tokens
    let headingIdx = -1

    // Find the FIRST h2 heading whose content is exactly "Instructor Notes".
    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i]
      if (t.type !== 'heading_open' || t.tag !== 'h2') continue
      const inline = tokens[i + 1]
      if (inline && inline.type === 'inline' && INSTRUCTOR_HEADING_RE.test(inline.content.trim())) {
        headingIdx = i
        break
      }
    }

    // Guard: nothing to wrap.
    if (headingIdx === -1) return false

    // Replace the heading_open token with the <details> opener.
    const open = new state.Token('html_block', '', 0)
    open.content = '<details class="instructor-notes"><summary>Instructor Notes</summary>'
    tokens[headingIdx] = open

    // Drop the heading's inline + heading_close tokens.
    tokens.splice(headingIdx + 1, 2)

    // Close the <details> after all remaining content.
    const close = new state.Token('html_block', '', 0)
    close.content = '</details>'
    tokens.push(close)

    return true
  })
}