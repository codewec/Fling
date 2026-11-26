export type TextSegment =
  | { type: 'text'; text: string }
  | { type: 'link'; text: string; url: string }

const URL_RE = /(https?:\/\/[^\s<>"'`]+|www\.[^\s<>"'`]+)/g
const TRAILING_PUNCT = /[.,!?;:)\]}\u00bb\u201d]+$/

export function linkifyText(text: string): TextSegment[] {
  const segments: TextSegment[] = []
  let last = 0
  for (const match of text.matchAll(URL_RE)) {
    let raw = match[0]
    // strip trailing punctuation that almost certainly isn't part of the URL
    const stripped = raw.replace(TRAILING_PUNCT, '')
    const trailing = raw.slice(stripped.length)
    const start = match.index ?? 0
    if (start > last) segments.push({ type: 'text', text: text.slice(last, start) })
    segments.push({
      type: 'link',
      text: stripped,
      url: stripped.startsWith('http') ? stripped : `https://${stripped}`,
    })
    if (trailing) segments.push({ type: 'text', text: trailing })
    last = start + raw.length
  }
  if (last < text.length) segments.push({ type: 'text', text: text.slice(last) })
  return segments
}
