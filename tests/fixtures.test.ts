import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const categories = [
  'number_unit', 'date_time', 'url_id_ref', 'endpoint_method',
  'code_identifier', 'environment', 'release_status', 'negation',
  'certainty', 'commitment', 'ownership', 'condition_scope',
  'added_claim', 'dropped_content',
] as const

type Category = (typeof categories)[number]
type Change = {
  category: Category
  severity: 'high' | 'medium' | 'low'
  originalSpan: string
  rewriteSpan: string
}
type Pair = {
  id: string
  lang: 'en' | 'mixed'
  channel: 'slack' | 'pr' | 'status' | 'explanation'
  original: string
  rewrite: string
  expected: Change[]
  isHardNegative: boolean
  note: string
}

function readPairs(): Pair[] {
  const source = readFileSync(new URL('../fixtures/poc-pairs.jsonl', import.meta.url), 'utf8')
  return source.trimEnd().split(/\r?\n/).map((line, i) => {
    try {
      return JSON.parse(line)
    } catch (cause) {
      throw new Error(`Invalid JSON on line ${i + 1}`, { cause })
    }
  })
}

test('each JSONL record has a unique ID and valid metadata', () => {
  const ids = new Set<string>()
  for (const p of readPairs()) {
    for (const field of ['id', 'original', 'rewrite', 'note'] as const) {
      assert.equal(typeof p[field], 'string', `${p.id}: ${field}`)
      assert.ok(p[field].trim(), `${p.id}: empty ${field}`)
    }
    assert.ok(!ids.has(p.id), `Duplicate ID: ${p.id}`)
    ids.add(p.id)
    assert.ok(['en', 'mixed'].includes(p.lang), p.id)
    assert.ok(['slack', 'pr', 'status', 'explanation'].includes(p.channel), p.id)
    assert.equal(typeof p.isHardNegative, 'boolean', p.id)
    assert.ok(Array.isArray(p.expected), p.id)
  }
})

test('spans are verbatim, with an empty side only for additions or omissions', () => {
  for (const p of readPairs()) {
    for (const change of p.expected) {
      const { category, severity, originalSpan, rewriteSpan } = change
      const label = `${p.id} ${category}`
      assert.ok(categories.includes(category), label)
      assert.ok(['high', 'medium', 'low'].includes(severity), label)
      assert.equal(typeof originalSpan, 'string', label)
      assert.equal(typeof rewriteSpan, 'string', label)
      assert.equal(originalSpan === '', category === 'added_claim', label)
      assert.equal(rewriteSpan === '', category === 'dropped_content', label)
      if (originalSpan) assert.ok(p.original.includes(originalSpan), `${label}: ${originalSpan}`)
      if (rewriteSpan) assert.ok(p.rewrite.includes(rewriteSpan), `${label}: ${rewriteSpan}`)
    }
  }
})

test('only hard negatives have no expected changes', () => {
  for (const p of readPairs()) {
    assert.equal(p.expected.length === 0, p.isHardNegative, p.id)
  }
})

test('messages have one to five sentences and mixed pairs contain Chinese and English', () => {
  const pairs = readPairs()
  const sentences = new Intl.Segmenter(['en', 'zh'], { granularity: 'sentence' })
  for (const p of pairs) {
    const text = p.original + ' ' + p.rewrite
    const mixed = /\p{Script=Han}/u.test(text) && /[a-z]/i.test(text)
    assert.equal(p.lang === 'mixed', mixed, p.id)
    for (const message of [p.original, p.rewrite]) {
      const count = Array.from(sentences.segment(message)).length
      assert.ok(count >= 1 && count <= 5, p.id + ' sentence count: ' + count)
    }
  }
  assert.ok(pairs.filter(p => p.lang === 'mixed').length >= 5)
})

test('every category occurs in two or more of the 20 additional changed pairs', () => {
  const pairs = readPairs()
  const illustrations = new Set(['F01', 'F02', 'F03', 'F04', 'F05'])
  const changed = pairs.filter(p => !p.isHardNegative)
  const additional = changed.filter(p => !illustrations.has(p.id))
  assert.equal(pairs.length, 33)
  assert.equal(changed.length, 25)
  assert.equal(additional.length, 20)
  for (const category of categories) {
    const hits = additional.filter(p => p.expected.some(change => change.category === category))
    assert.ok(hits.length >= 2, category + ' has only ' + hits.length + ' additional pairs')
  }
})

test('manual worksheet lists each pair once with its expected categories in order', () => {
  const sheet = readFileSync(new URL('../poc-results.md', import.meta.url), 'utf8')
  const rows = sheet.split(/^## Summary/m)[0].split(/\r?\n/)
    .filter(line => line.startsWith('|')).slice(2)
    .map(line => line.split('|').slice(1, 3).map(value => value.trim()))
  assert.deepEqual(rows, readPairs().map(p => [
    p.id, p.expected.map(change => change.category).join(', ') || '—',
  ]))
})
