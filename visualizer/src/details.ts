import { esc } from './dot'
import type { GroomNode } from './types'

// Details-panel HTML for a clicked node. Pure string builders (easy to test); every piece of
// user-authored content goes through esc() before touching innerHTML.

const list = (title: string, items?: string[]): string => {
  if (!items?.length) return ''
  const entries = items.map((it) => `<li>${esc(it)}</li>`).join('')
  return `<h4>${esc(title)}</h4><ul>${entries}</ul>`
}

const para = (label: string, text?: string | null): string =>
  text ? `<p><em>${esc(label)}:</em> ${esc(text)}</p>` : ''

// Unlabelled, unlike para(): a description is the node's own prose, not an annotated field.
// One paragraph per line — the JSON keeps paragraph breaks as newlines.
const lines = (text?: string | null): string[] => (text ?? '').split('\n').filter((l) => l.trim())
const prose = (text?: string | null): string => lines(text).map((l) => `<p>${esc(l)}</p>`).join('')

// Under short titles the story sentence is the description's first line: show the description
// first and the sentence as its own section, like the AC below it.
const storyProse = (text: string | undefined, storyTitles?: string): string => {
  if (storyTitles !== 'short') return prose(text)
  const [first, ...rest] = lines(text)
  if (!first) return ''
  return `${rest.map((l) => `<p>${esc(l)}</p>`).join('')}<h4>User Story</h4><blockquote class="user-story">${esc(first)}</blockquote>`
}

const head = (kind: string, text: string) => `<h2 class="kind kind-${kind}">${text}</h2>`

export function detailsHtml(node: GroomNode, storyTitles?: string): string {
  switch (node.kind) {
    case 'epic':
      return `${head('epic', `${esc(node.id)} · Epic`)}<h3>${esc(node.title)}</h3>${prose(node.description)}${para('Business value', node.businessValue)}${para('Design', node.design)}`
    case 'story':
      return `${head('story', `${esc(node.id)} · Story`)}<h3>${esc(node.title)}</h3>${storyProse(node.description, storyTitles)}${list('Acceptance Criteria', node.acceptanceCriteria)}${list('Test Cases', node.testCases)}${list('Links', node.links)}`
    case 'task': {
      const discipline = node.discipline ? ` <span class="badge">${esc(node.discipline)}</span>` : ''
      const estimate =
        typeof node.estimate === 'number' ? ` <span class="badge est">${node.estimate}</span>` : ''
      return `${head('task', `${esc(node.id)} · Task${discipline}${estimate}`)}<h3>${esc(node.title)}</h3>${list('Implementation', node.implementation)}${list('Done when', node.doneWhen)}`
    }
    case 'bug':
      return `${head('bug', `${esc(node.id)} · Bug`)}<h3>${esc(node.title)}</h3>${para('Repro', node.repro)}${para('Expected', node.expected)}${para('Actual', node.actual)}`
    default: {
      // The JSON is cast, not validated — an unknown kind still gets a minimal, safe card.
      const n = node as { id: string; title?: string }
      const title = n.title ? `<h3>${esc(n.title)}</h3>` : ''
      return `<h2>${esc(n.id)}</h2>${title}`
    }
  }
}
