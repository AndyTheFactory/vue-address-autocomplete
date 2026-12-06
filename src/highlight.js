const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * Splits `text` into parts, marking case-insensitive matches of any whitespace-separated
 * token of `query`. Longer tokens win when they overlap a shorter one.
 *
 * @param {string} text
 * @param {string} query
 * @returns {{ text: string, match: boolean }[]}
 */
export const highlightParts = (text, query) => {
  const source = text == null ? '' : String(text)
  const tokens = [...new Set(String(query || '').trim().split(/\s+/).filter(Boolean))]
    .sort((a, b) => b.length - a.length)
    .map(escapeRegExp)
  if (!source || !tokens.length) return source ? [{ text: source, match: false }] : []

  const re = new RegExp(`(${tokens.join('|')})`, 'gi')
  const parts = []
  let last = 0
  for (const m of source.matchAll(re)) {
    if (m.index > last) parts.push({ text: source.slice(last, m.index), match: false })
    parts.push({ text: m[0], match: true })
    last = m.index + m[0].length
  }
  if (last < source.length) parts.push({ text: source.slice(last), match: false })
  return parts
}
