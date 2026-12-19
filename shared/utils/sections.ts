// A day's markdown body arrives as a minimark tree: [tag, props, ...children] nodes.
// A step shows one section of it: from its "## Heading" up to the next "##".

type Node = string | [string, Record<string, unknown>, ...Node[]]

export interface MinimarkBody {
  type: string
  value: Node[]
  [key: string]: unknown
}

function text(node: Node): string {
  if (typeof node === 'string') return node
  return node.slice(2).map(child => text(child as Node)).join('')
}

function isH2(node: Node): node is [string, Record<string, unknown>, ...Node[]] {
  return Array.isArray(node) && node[0] === 'h2'
}

/** The section under the heading, without the heading itself; null when the body has no such heading. */
export function sectionOf(body: MinimarkBody | undefined, heading: string): MinimarkBody | null {
  if (!body?.value) return null
  const start = body.value.findIndex(node => isH2(node) && text(node).trim() === heading)
  if (start < 0) return null
  const rest = body.value.slice(start + 1)
  const end = rest.findIndex(isH2)
  return { ...body, value: end < 0 ? rest : rest.slice(0, end) }
}
