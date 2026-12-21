import { existsSync, readFileSync } from 'node:fs'

type Quotes = { original: string, rewrite: string }
type Reference = { originalSpan: string, rewriteSpan: string, category: string, severity: string }
type Pair = Quotes & { id: string, expected: Reference[], isHardNegative: boolean }
const exactClean = 'No reader-relevant changes found. This is not a guarantee.'

export function verbatim(pair: Quotes, quote: Quotes) {
  return !!(quote.original || quote.rewrite) &&
    pair.original.includes(quote.original) && pair.rewrite.includes(quote.rewrite)
}

// A candidate must share a literal passage on the same side. No case folding,
// punctuation cleanup or translation. A short token must stand on its own.
export function overlaps(quote: string, span: string) {
  if (!quote || !span) return false
  const [shorter, longer] = quote.length <= span.length ? [quote, span] : [span, quote]
  const chars = Array.from(shorter)
  if (chars.length <= 3) {
    const tokens: string[] = longer.match(/[\p{L}\p{N}_]+/gu) ?? []
    return tokens.includes(shorter) || shorter === longer
  }
  return chars.some((_, i) => i >= 2 && longer.includes(chars.slice(i - 2, i + 1).join('')))
}

export function candidates(quote: Quotes, refs: Reference[]) {
  return refs.flatMap((r, i) =>
    overlaps(quote.original, r.originalSpan) || overlaps(quote.rewrite, r.rewriteSpan) ? [i + 1] : [])
}

// Parse the observed bullet and numbered-list formats. Reject new layouts
// rather than interpreting a missed quote as a clean response.
export function extract(raw: string) {
  if (raw.trim() === exactClean) return []
  const blocks = raw.trim().split(/\n(?=(?:- |\d+\. )\*\*(?:High|Medium|Low|高|中|低|严重程度|Severity))/u)
  return blocks.map(block => {
    const quotes = [...block.matchAll(/(ORIGINAL|REWRITE)[:：*\s]*(?:"([^"]*)"|“([^”]*)”|「([^」]*)」)/gu)]
    const [a, b] = quotes
    if (quotes.length !== 2 || a[1] !== 'ORIGINAL' || b[1] !== 'REWRITE') {
      throw new Error('Review unparsed output before scoring')
    }
    const reason = block.slice(b.index! + b[0].length).replace(/^[.。\s]+/u, '').trim()
    if (!reason) throw new Error('Review missing reason')
    return { original: a[2] ?? a[3] ?? a[4], rewrite: b[2] ?? b[3] ?? b[4], reason }
  })
}

const runs = new URL('../runs/check-prompt/', import.meta.url)
const read = (name: string) => readFileSync(new URL(name, runs), 'utf8')
function loadPairs(): Pair[] {
  return read('../../fixtures/poc-pairs.jsonl').trimEnd().split(/\r?\n/).map(line => JSON.parse(line))
}

// Overlap alone cannot establish that the reason describes the same change.
function inspect(pair: Pair) {
  const raw = read(pair.id + '.txt')
  return extract(raw).map((q, i) => {
    const valid = verbatim(pair, q)
    const possible = valid ? candidates(q, pair.expected) : []
    const flag = !valid ? 'invalid quote' : pair.isHardNegative ? 'false flag' :
      !possible.length ? 'extra' : possible.length > 1 ? 'ambiguous' : 'check reason'
    return { key: pair.id + '.' + (i + 1), valid, possible, flag }
  })
}

function reviews() {
  const rows = new Map<string, string>()
  if (!existsSync(new URL('SCORING.md', runs))) return rows
  for (const line of read('SCORING.md').split('\n')) {
    if (!line.startsWith('| F')) continue
    const [key, result, why] = line.split('|').slice(1, 4).map(x => x.trim())
    if (!why || rows.has(key)) throw new Error('Missing or duplicate review ' + key)
    rows.set(key, result)
  }
  return rows
}

function score() {
  const pairs = loadPairs()
  const decisions = reviews()
  const byCategory = new Map<string, {hits: number, total: number}>()
  const perChange: string[] = []
  const flags: string[] = [], invalid: string[] = [], extras: string[] = [], reassurance: string[] = []
  let hits = 0, total = 0, highHits = 0, highTotal = 0, hard = 0, pending = false
  for (const pair of pairs) {
    const items = inspect(pair)
    const credit = new Map<number, string>()
    if (pair.isHardNegative) hard++
    else if (!items.length) reassurance.push(pair.id)
    for (const item of items) {
      const {key, valid, possible, flag} = item
      const result = decisions.get(key)
      if (!result) {
        console.log(key, flag, possible.join(',') || '—')
        pending = true
        continue
      }
      decisions.delete(key)
      if (!valid) invalid.push(key)
      if (pair.isHardNegative) {
        if (result !== 'flag' && result !== 'duplicate') throw new Error(key)
        if (result === 'flag') flags.push(key)
      } else if (result === 'extra' || result === 'invalid') {
        if (valid !== (result === 'extra')) throw new Error(key)
        if (valid) extras.push(key)
      } else {
        for (const index of result.split(',').map(Number)) {
          if (!valid || !possible.includes(index) || credit.has(index)) throw new Error('Unsupported credit ' + key)
          credit.set(index, key)
        }
      }
    }
    pair.expected.forEach((change, i) => {
      const hit = credit.get(i + 1)
      const count = byCategory.get(change.category) ?? { hits: 0, total: 0 }
      count.total++
      total++
      if (hit) { count.hits++; hits++ }
      byCategory.set(change.category, count)
      if (change.severity === 'high') {
        highTotal++
        if (hit) highHits++
      }
      perChange.push(`| ${pair.id}.${i + 1} | ${hit ? 'Hit' : 'Miss'} | ${hit ?? '—'} |`)
    })
  }
  if (decisions.size) throw new Error('Unmatched manual decisions')
  if (pending) throw new Error('Review the findings above in SCORING.md before computing totals')
  if (total !== 36 || highTotal !== 30 || hard !== 8 || pairs.length !== 33) throw new Error('Pilot denominator changed')
  const flagged = new Set(flags.map(key => key.split('.')[0])).size
  const recommendation = highHits >= 21 && flagged <= 2 ? 'KEEP'
    : highHits >= 15 && flagged <= 4 ? 'KEEP WITH CAUTION' : 'NOT RECOMMENDED'
  console.log(JSON.stringify({ hits, total, highHits, highTotal, flagged, hard,
    flags, invalid, extras, reassurance, recommendation }))
  for (const [category, count] of byCategory) console.log(`| ${category} | ${count.hits}/${count.total} |`)
  console.log(perChange.join('\n'))
}

if (import.meta.main) score()
