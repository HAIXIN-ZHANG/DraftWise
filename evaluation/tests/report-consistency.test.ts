import { pilot } from "../../core/pilot.ts"
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const root = new URL('../', import.meta.url)
const read = (path: string) => readFileSync(new URL(path, root), 'utf8')
const report = read('poc-results.md')
const readme = read('README.md')
const validation = report.split('## Check prompt validation\n')[1]
const pct = (n: number, total: number) => ((100 * n) / total).toFixed(1) + '%'
const rate = (n: number, total: number) => `${n}/${total} (${pct(n, total)})`

function checkRow(doc: string, label: string, cells: string[]) {
  const rows = doc.split('\n').filter(line => line.startsWith('| ' + label + ' |'))
  assert.deepEqual(rows, ['| ' + [label, ...cells].join(' | ') + ' |'])
}

// Replay the frozen worksheet. Each partial decision in this pilot identifies
// one change by category in the first sentence of the notes.
type Change = { category: string, severity: string }
type Pair = { id: string, expected: Change[], isHardNegative: boolean }
function webScores() {
  const pairs: Pair[] = read('fixtures/poc-pairs.jsonl').trim().split('\n').map(line => JSON.parse(line))
  const rows = report.split('## Summary')[0].split('\n').filter(line => line.startsWith('| F'))
  assert.equal(rows.length, pairs.length)
  const tools = ['MG', 'EC']
  const counts = [0, 0, 0], high = [0, 0, 0], warned = [0, 0, 0]
  let total = 0, highTotal = 0, negatives = 0
  for (const [i, pair] of pairs.entries()) {
    const [id, , mg, ec, flags, notes] = rows[i].split('|').slice(1).map(x => x.trim())
    assert.equal(id, pair.id)
    if (pair.isHardNegative) {
      negatives++
      const match = flags.match(/^MG (\d+) \/ EC (\d+)$/)
      assert.ok(match, id)
      const a = Number(match[1]) > 0, b = Number(match[2]) > 0
      if (a) warned[0]++
      if (b) warned[1]++
      if (a || b) warned[2]++
      continue
    }
    const hits = [mg, ec].map((decision, j) => {
      if (decision === 'yes') return pair.expected
      if (decision === 'no') return []
      assert.equal(decision, 'partial', id)
      const category = notes.split('.')[0].match(new RegExp(tools[j] + ' ([a-z_]+)'))?.[1]
      const caught = pair.expected.filter(change => change.category === category)
      assert.ok(caught.length === 1 && caught.length < pair.expected.length, id)
      return caught
    })
    total += pair.expected.length
    highTotal += pair.expected.filter(change => change.severity === 'high').length
    // Both arrays refer to the same fixture objects. Deduplicate changes, not pairs.
    const union = [...new Set(hits.flat())]
    for (const [j, changes] of [...hits, union].entries()) {
      counts[j] += changes.length
      high[j] += changes.filter(change => change.severity === 'high').length
    }
  }
  return {counts, high, warned, total, highTotal, negatives}
}

const web = webScores()
const [summary, ...tables] = execFileSync(process.execPath, ['scripts/score-check-runs.ts'], {
  cwd: fileURLToPath(root), encoding: 'utf8',
}).trim().split('\n')
const prompt = JSON.parse(summary)

test('the worked example quotes both sides of F02 in full', () => {
  const example = read('fixtures/poc-pairs.jsonl').trim().split('\n')
    .map(line => JSON.parse(line)).find(pair => pair.id === 'F02')
  assert.ok(example)
  checkRow(readme, 'Original', [example.original])
  checkRow(readme, 'Rewrite', [example.rewrite])
})

test('headline counts agree with the worksheet and offline prompt scorer', () => {
  const {counts, high, warned, total, highTotal, negatives} = web
  assert.equal(prompt.total, total)
  assert.equal(prompt.highTotal, highTotal)
  assert.equal(prompt.hard, negatives)
  checkRow(readme, 'Changes caught', [...counts, prompt.hits].map(n => rate(n, total)))
  checkRow(readme, 'High-severity changes caught', [...high, prompt.highHits].map(n => `${n}/${highTotal}`))
  checkRow(readme, 'Legitimate paraphrases flagged', [...warned, prompt.flagged].map(n => `${n}/${negatives}`))
  checkRow(report, 'All changes', [String(total), ...counts.map(n => `${n} (${pct(n, total)})`)])
  checkRow(report, 'High severity', [String(highTotal), String(high[0]), String(high[1]),
    `${high[2]} (${pct(high[2], highTotal)})`])
  checkRow(validation, 'Labelled changes caught', [rate(prompt.hits, total), rate(counts[2], total)])
  checkRow(validation, 'High-severity changes caught', [rate(prompt.highHits, highTotal), rate(high[2], highTotal)])
  checkRow(validation, 'Hard-negative pairs warned', [`${prompt.flagged}/${negatives}`, `${warned[2]}/${negatives}`])
})

test('sensitivity range includes every documented alternative, including the strictest', () => {
  const n = web.counts[2], d = web.total
  // Remove two disputed hits, retain one, allow two more, or merge three labels.
  const scenarios = [[n - 2, d], [n - 1, d], [n + 2, d], [n, d - 3]]
  const line = report.split('\n').find(s => s.startsWith('- **Robustness.**'))
  assert.ok(line)
  for (const [hits, total] of scenarios) assert.ok(line.includes(rate(hits, total)), rate(hits, total))
  const fractions = scenarios.map(([hits, total]) => hits / total)
  const range = pct(Math.min(...fractions), 1) + ' to ' + pct(Math.max(...fractions), 1)
  assert.ok(line.includes(range), range)
  assert.ok(readme.includes(range), range)
})

test('prompt recommendation and every category and change row match the saved run', () => {
  assert.ok(validation.includes('**' + prompt.recommendation + ' for personal review'))
  assert.ok(read('../prompts/CHECK-PROMPT.md').includes('**Status: ' + prompt.recommendation + '.**'))
  const rows = validation.split('### Hits by category')[1].split('\n')
    .filter(line => line.startsWith('| ') && !/^\| (Category|Change) \|/.test(line))
  assert.deepEqual(rows, tables)
})

test('homepage, prompt and site match the same denominators and decisions', () => {
  const home = read('../README.md')
  const page = read('../site/index.html').split('id="study"')[1].split('</section>')[0]
  const instructions = read('../prompts/CHECK-PROMPT.md').split('```text')[0]
  const literal = pilot()
  const results = [`${prompt.hits}/${prompt.total}`, `${prompt.highHits}/${prompt.highTotal}`, `${prompt.flagged}/${prompt.hard}`]
  const browser = [`${literal.caught}/${literal.total}`, `${literal.flags.length}/${literal.negatives}`]
  const tools = [`${web.counts[2]}/${web.total}`, `${web.high[2]}/${web.highTotal}`, `${web.warned[2]}/${web.negatives}`]
  checkRow(home, 'Browser literals', [browser[0] + ' in six supported categories', '—', browser[1]])
  checkRow(home, 'Review prompt', results)
  checkRow(home, 'Either web tool', tools)
  assert.deepEqual(instructions.match(/\d+\/\d+/g), results)
  assert.deepEqual(page.match(/\d+\/\d+/g), [...browser, ...results, tools[0]])
  const n = read('fixtures/poc-pairs.jsonl').trim().split('\n').length
  for (const doc of [home,page]) assert.ok(doc.includes(`${n} fictional pairs contain ${web.total} deliberate changes`))
  for (const doc of [home,page,readme,validation,instructions]) {
    for (const id of ['F02','F05','F16','F21']) assert.ok(doc.includes(id))
    assert.ok(doc.includes('all eight legitimate pairs'))
  }
})
