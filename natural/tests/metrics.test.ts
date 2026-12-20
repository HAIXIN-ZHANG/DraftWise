import assert from 'node:assert/strict'
import { test } from 'node:test'
import { analyze, decision, wilson } from '../scripts/metrics.ts'
import { artificial, encode, shortened } from './fixtures/artificial.ts'

test('two-sided Wilson 95% interval including zero, full and empty samples', () => {
  assert.equal(wilson(0, 0), null)
  for (const [h, n, lower, upper] of [
    [0, 10, 0, 0.2775328],
    [5, 10, 0.2365931, 0.7634069],
    [10, 10, 0.7224672, 1],
  ]) {
    const [lo, hi] = wilson(h, n)!
    assert.ok(Math.abs(lo - lower) < 1e-6 && Math.abs(hi - upper) < 1e-6)
  }
})

test('decision boundaries use affected rewrites for H and individual changes for coverage', () => {
  assert.equal(decision(false, 80, 4, 4, 0), 'NOT_READY')
  assert.equal(decision(true, 0, 0, 0, 0), 'NOT_READY')
  assert.equal(decision(true, 80, 0, 0, 0), 'STOP_RARE')
  assert.equal(decision(true, 80, 4, 7, 7), 'STOP_RARE')
  assert.equal(decision(true, 80, 5, 5, 4), 'STOP_COVERED')
  assert.equal(decision(true, 80, 8, 10, 5), 'CONTINUE')
  assert.equal(decision(true, 80, 8, 10, 6), 'INCONCLUSIVE')
  assert.equal(decision(true, 80, 7, 7, 0), 'INCONCLUSIVE')
})

test('scaled thresholds use exact proportions without rounding', () => {
  assert.equal(decision(true, 40, 2, 2, 0), 'STOP_RARE')
  assert.equal(decision(true, 39, 2, 2, 2), 'STOP_COVERED')
  assert.equal(decision(true, 40, 4, 4, 2), 'CONTINUE')
  assert.equal(decision(true, 41, 4, 4, 2), 'INCONCLUSIVE')
})

test('complete synthetic study deduplicates hits and counts unchanged alerts', () => {
  const result = analyze(encode(artificial()))
  assert.deepEqual(result.errors, [])
  assert.equal(result.outcome, 'CONTINUE')
  for (const fragment of [
    'Overall H: 8/80', 'apple-professional H: 4/40', 'chat H: 4/40',
    'number_unit (9 changes) H: 8/80', 'MG caught: 2/9', 'EC caught: 3/9',
    'Either caught: 4/9', 'Both missed: 5/9', 'MG: 2 alerts on 72 observed',
  ]) assert.ok(result.report.includes(fragment), fragment)
})

test('relabel agreement compares high presence and category presence independently', () => {
  const { report } = analyze(encode(artificial()))
  assert.match(report, /High presence: 14\/16/)
  assert.match(report, /number_unit: 15\/16/)
  assert.match(report, /ownership: 16\/16/)
})

test('partial collections do not silently become reduced samples', () => {
  const { files, reason } = shortened()
  assert.equal(analyze(files).outcome, 'NOT_READY')
  files.deviations = reason
  const result = analyze(files)
  assert.deepEqual(result.errors, [])
  assert.match(result.report, /Overall H: 8\/79/)
  assert.match(result.report, /relabels.jsonl  15\/15/)
  assert.equal(result.outcome, 'CONTINUE')
  files['tool-results'] = ''
  assert.equal(analyze(files).outcome, 'NOT_READY')
  files.labels = ''
  assert.match(analyze(files).report, /Overall H: pending/)
})

test('verbatim spans are case sensitive on each side', () => {
  const data = artificial()
  data.labels[0].changes[0].originalSpan = '5S'
  data.relabels[0].changes[0].rewriteSpan = ''
  const result = analyze(encode(data))
  assert.match(result.report, /invalid originalSpan/)
  assert.match(result.report, /invalid rewriteSpan/)
  assert.equal(result.outcome, 'NOT_READY')
})

test('bad categories, inconsistent flags, unknown IDs, duplicate indexes and malformed rows are reported', () => {
  const data = artificial()
  data.labels[0].changes[0].category = 'invalid'
  data.labels[1].noChange = true
  data.results[5].caughtChangeIndexes = [0, 0]
  data.results[6].rewriteId = 'invalid'
  const files = encode(data)
  files.originals += '\n{'
  const r = analyze(files)
  for (const problem of ['unknown category', 'noChange', 'unknown or unlabelled', 'invalid caughtChangeIndexes', 'invalid JSON']) {
    assert.ok(r.report.includes(problem), problem)
  }
  assert.equal(r.outcome, 'NOT_READY')
})

test('blinding checks both label passes against the earliest observation, regardless of file order', () => {
  for (const pass of ['labels', 'relabels'] as const) {
    const data = artificial()
    data.results.at(-1)!.capturedAt = '2000-01-07T07:59:59+08:00'
    data[pass][0].labeledAt = '2000-01-07T00:00:00Z'
    const r = analyze(encode(data))
    assert.match(r.report, /Blinding .*FAIL/)
    assert.equal(r.outcome, 'NOT_READY')
  }
})

test('a relabel one second before the 72-hour boundary blocks a decision', () => {
  const data = artificial()
  data.relabels[0].labeledAt = '2000-01-05T23:59:59Z'
  const r = analyze(encode(data))
  assert.match(r.report, /less than 72 hours/)
  assert.equal(r.outcome, 'NOT_READY')
})

test('empty study has no estimate or verdict, and no spurious validation errors', () => {
  const result = analyze({
    originals: '', rewrites: '', labels: '', relabels: '', 'tool-results': '', deviations: '',
  })
  assert.equal(result.outcome, 'NOT_READY')
  assert.deepEqual(result.errors, [])
  assert.match(result.report, /Overall H: n\/a/)
  assert.match(result.report, /Blinding .*PENDING/)
  assert.doesNotMatch(result.report, /NaN|Infinity/)
})
