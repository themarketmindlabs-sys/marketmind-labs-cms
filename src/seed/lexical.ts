/** Minimal helpers to write Lexical rich text from plain strings (used by the seed) */
const text = (t: string, format = 0) => ({ type: 'text', text: t, format, detail: 0, mode: 'normal', style: '', version: 1 })
const block = (type: string, children: any[], extra: Record<string, unknown> = {}) => ({ type, children, direction: 'ltr', format: '', indent: 0, version: 1, ...extra })

export const p = (t: string) => block('paragraph', [text(t)], { textFormat: 0, textStyle: '' })
export const h2 = (t: string) => block('heading', [text(t)], { tag: 'h2' })
export const ul = (items: string[]) =>
  block('list', items.map((t, i) => block('listitem', [text(t)], { value: i + 1 })), { listType: 'bullet', start: 1, tag: 'ul' })

export const doc = (...children: any[]): any => ({ root: block('root', children) })
