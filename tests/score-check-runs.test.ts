import test from 'node:test'
import assert from 'node:assert/strict'
import { candidates, extract, overlaps, verbatim } from '../scripts/score-check-runs.ts'

test('overlap is case-sensitive and can be internal to both passages', () => {
  assert.ok(overlaps('xABCy', 'zABCw'))
  assert.ok(!overlaps('xABCy', 'zAbCw'))
  assert.ok(!overlaps('xABy', 'zABw'))
  assert.ok(overlaps('甲乙丙丁', '乙丙丁戊'))
  assert.ok(!overlaps('', ''))
})

test('short tokens must match completely', () => {
  assert.ok(overlaps('try PUT now', 'PUT'))
  assert.ok(!overlaps('INPUT', 'PUT'))
  assert.ok(overlaps('on', 'switch on.'))
  assert.ok(!overlaps('off', 'off_line'))
  assert.ok(!overlaps('x1', 'x12'))
})

test('every supplied quote must be literal and on its own side', () => {
  const pair = { original: 'A kite might fly.', rewrite: 'A kite flies today.' }
  const quote = { original: 'might fly', rewrite: 'flies' }
  assert.ok(verbatim(pair, quote))
  assert.ok(!verbatim(pair, { ...quote, rewrite: 'flies.' }))
  assert.ok(!verbatim(pair, { ...quote, original: 'Might fly' }))
  assert.ok(!verbatim(pair, { original: 'flies', rewrite: 'might fly' }))
  assert.ok(verbatim(pair, { original: '', rewrite: 'today' }))
  assert.ok(verbatim(pair, { original: 'might', rewrite: '' }))
  assert.ok(!verbatim(pair, { original: '', rewrite: '' }))
})

test('a candidate can match either side, with all competing matches retained', () => {
  const ref = { category: 'synthetic', severity: 'low' }
  const refs = [
    { ...ref, originalSpan: 'amber', rewriteSpan: 'purple' },
    { ...ref, originalSpan: 'violet', rewriteSpan: 'green' },
    { ...ref, originalSpan: 'green', rewriteSpan: 'amber' },
  ]
  assert.deepEqual(candidates({ original: 'amber', rewrite: 'green' }, refs), [1, 2])
})

test('list items preserve quotes and reasons, including empty sides', () => {
  const reports = extract('- **High** ORIGINAL: “red” REWRITE: "". Lost hue.\n' +
    '- **中** ORIGINAL「」 REWRITE「蓝色」。多了颜色。')
  assert.deepEqual(reports, [
    { original: 'red', rewrite: '', reason: 'Lost hue.' },
    { original: '', rewrite: '蓝色', reason: '多了颜色。' },
  ])
  assert.deepEqual(extract('No reader-relevant changes found. This is not a guarantee.\n'), [])
  assert.throws(() => extract('Nothing to see here.'))
  assert.throws(() => extract('ORIGINAL: "unpaired"'))
})
