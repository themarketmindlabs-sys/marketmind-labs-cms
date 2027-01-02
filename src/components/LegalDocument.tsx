import { Breadcrumbs } from '@/components/Breadcrumbs'
import { RichText } from '@/components/RichText'
import './legal-document.css'

type Node = {
  type?: string
  tag?: string
  text?: string
  children?: Node[]
  [key: string]: unknown
}

type Document = {
  root: Node
  [key: string]: unknown
}

type Section = {
  id: string
  title: string
  nodes: Node[]
}

function textOf(node: Node): string {
  return typeof node.text === 'string'
    ? node.text
    : (node.children || []).map(textOf).join('')
}

function organize(data: unknown) {
  if (!data || typeof data !== 'object') return null

  const document = data as Document
  const children = document.root?.children

  if (!Array.isArray(children)) return null

  const intro: Node[] = []
  const sections: Section[] = []
  let current: Section | undefined

  for (const node of children) {
    if (node.type === 'heading' && node.tag === 'h2') {
      current = {
        id: 'legal-section-' + (sections.length + 1),
        title: textOf(node).trim(),
        nodes: [],
      }

      sections.push(current)
    }

    if (current) {
      current.nodes.push(node)
    } else {
      intro.push(node)
    }
  }

  const fragment = (nodes: Node[]) => ({
    ...document,
    root: { ...document.root, children: nodes },
  })

  return {
    introduction: intro.length ? fragment(intro) : null,
    sections: sections.map(section => ({
      id: section.id,
      title: section.title,
      content: fragment(section.nodes),
    })),
  }
}

export function LegalDocument({
  title,
  content,
  base,
  updated,
}: {
  title: string
  content: unknown
  base: string
  updated: string
}) {
  const document = organize(content)
  const sections = document?.sections || []

  return (
    <section className="section mm-legal-page">
      <div className="container">
        <Breadcrumbs items={[{ label: title }]} base={base} />

        <div className={sections.length
          ? 'mm-legal-grid'
          : 'mm-legal-grid mm-legal-single'}>

          {sections.length > 0 && (
            <aside className="mm-legal-sidebar">
              <nav
                className="mm-legal-nav"
                aria-label="Table of contents"
              >
                <h2>Contents</h2>

                <ul>
                  {sections.map(section => (
                    <li key={section.id}>
                      <a href={'#' + section.id}>
                        {section.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </aside>
          )}

          <article
            className="mm-legal-document"
            aria-label={title}
          >
            <div className="mm-legal-date">
              Last updated: {updated}
            </div>

            {document ? (
              <>
                {document.introduction && (
                  <div className="mm-legal-intro">
                    <RichText
                      data={document.introduction}
                      className="prose mm-legal-rich"
                    />
                  </div>
                )}

                {sections.map(section => (
                  <section
                    className="mm-legal-part"
                    id={section.id}
                    key={section.id}
                    aria-label={section.title}
                  >
                    <RichText
                      data={section.content}
                      className="prose mm-legal-rich"
                    />
                  </section>
                ))}
              </>
            ) : (
              <RichText
                data={content}
                className="prose mm-legal-rich"
              />
            )}
          </article>
        </div>
      </div>
    </section>
  )
}
