import { readFileSync } from 'node:fs'

const base = new URL('../', import.meta.url)
const read = (name: string) => readFileSync(new URL(name, base), 'utf8')
export const categories = read('../LABELING.md').split(/\r?\n/)
  .flatMap(line => line.match(/^\| ([a-z_]+) \|/)?.[1] ?? [])
const severities = ['high', 'medium', 'low']
const channels = ['slack', 'status', 'pr', 'explanation']
const writers = ['apple-professional', 'chat']
const reviewers = ['MG', 'EC']
const prompt = read('PROTOCOL.md').match(/^\s*> (Polish this message.*)$/m)?.[1]
const subset = read('relabel-subset.txt').split(/\r?\n/).filter(s => s && !s.startsWith('#'))
const originalIds = Array.from({ length: 40 }, (_, i) => 'N' + String(i + 1).padStart(2, '0'))
const rewriteIds = originalIds.flatMap(id => [id + '-apple', id + '-chat'])
const fixedSubset = rewriteIds.filter(id => Number(id.slice(1, 3)) % 5 === 3)
if (!prompt || categories.length !== 14 || subset.join() !== fixedSubset.join()) {
  throw new Error('Check the protocol prompt, LABELING.md table and fixed subset.')
}

type Original = { id: string, channel: string, lang: string, text: string, writtenAt: string }
type Rewrite = {
  id: string, originalId: string, tool: string, app: string, osVersion: string,
  modelShown: string | null, prompt: string | null, text: string, capturedAt: string
}
type Change = { category: string, severity: string, originalSpan: string, rewriteSpan: string }
type Label = { rewriteId: string, labeledAt: string, noChange: boolean, changes: Change[] }
type Observation = {
  rewriteId: string, tool: string, capturedAt: string, caughtChangeIndexes: number[],
  falseAlerts: number, rawSummary: string
}
export const filenames = ['originals', 'rewrites', 'labels', 'relabels', 'tool-results'] as const
type FileName = typeof filenames[number]
export type Study = Record<FileName | 'deviations', string>

export function wilson(h: number, n: number): [number, number] | null {
  if (!n) return null
  const z = 1.959963984540054
  const p = h / n
  const middle = p + z * z / (2 * n)
  const margin = z * Math.sqrt((p * (1 - p) + z * z / (4 * n)) / n)
  const scale = 1 + z * z / n
  return [h === 0 ? 0 : (middle - margin) / scale, h === n ? 1 : (middle + margin) / scale]
}

export function decision(ready: boolean, n: number, h: number, high: number, caught: number) {
  if (!ready || !n) return 'NOT_READY'
  if (20 * h <= n) return 'STOP_RARE'
  if (5 * caught >= 4 * high) return 'STOP_COVERED'
  if (10 * h >= n && 2 * (high - caught) >= high) return 'CONTINUE'
  return 'INCONCLUSIVE'
}

const nonempty = (x: unknown) => typeof x === 'string' && !!x.trim()
const percent = (p: number) => (100 * p).toFixed(1) + '%'
const ratio = (x: number, n: number) => n ? `${x}/${n} (${percent(x / n)})` : 'n/a (0/0)'
const hasHigh = (l: Label) => l.changes.some(c => c.severity === 'high')
const hasCategory = (l: Label, cat: string) => l.changes.some(c => c.category === cat)

function timestamp(value: string): number {
  if (typeof value !== 'string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,3})?(?:Z|[+-]\d\d:\d\d)$/.test(value)) return NaN
  const day = new Date(value.slice(0, 10))
  if (!Number.isFinite(+day) || day.toISOString().slice(0, 10) !== value.slice(0, 10)) return NaN
  return Date.parse(value)
}

export function analyze(files: Study) {
  const errors: string[] = []
  const pending: string[] = []
  const counts = new Map<FileName, number>()
  const times = new Map<FileName, number[]>()
  function collect<T>(name: FileName, timeKey: keyof T, validate: (row: T, fail: (why: string) => void) => string) {
    const rows = new Map<string, T>()
    const stamps: number[] = []
    times.set(name, stamps)
    const lines = files[name].split(/\r?\n/)
    if (lines.at(-1) === '') lines.pop()
    counts.set(name, lines.length)
    lines.forEach((line, i) => {
      const start = errors.length
      const fail = (why: string) => { errors.push(`${name}.jsonl:${i + 1} ${why}`) }
      let row: T
      try { row = JSON.parse(line) } catch { return fail('invalid JSON') }
      if (!row || typeof row !== 'object' || Array.isArray(row)) return fail('expected an object')
      const time = timestamp(row[timeKey] as string)
      if (Number.isFinite(time)) stamps.push(time)
      else fail('invalid timestamp ' + String(timeKey))
      const key = validate(row, fail)
      if (rows.has(key)) fail('duplicate ' + key)
      if (errors.length === start) rows.set(key, row)
    })
    return rows
  }

  const originals = collect<Original>('originals', 'writtenAt', (x, fail) => {
    if (!originalIds.includes(x.id)) fail('unknown original ID ' + x.id)
    if (!channels.includes(x.channel) || !['en', 'mixed'].includes(x.lang)) fail('invalid channel or lang')
    if (!nonempty(x.text)) fail('missing text')
    return x.id
  })
  const rewrites = collect<Rewrite>('rewrites', 'capturedAt', (x, fail) => {
    if (!originals.has(x.originalId)) fail('unknown originalId ' + x.originalId)
    const apple = x.tool === 'apple-professional'
    if (!writers.includes(x.tool) || x.id !== x.originalId + (apple ? '-apple' : '-chat')) fail('unknown or mismatched rewrite ID ' + x.id)
    if (![x.app, x.osVersion, x.text].every(nonempty) || !(x.modelShown === null || nonempty(x.modelShown))) fail('missing capture metadata or text')
    if (x.prompt !== (apple ? null : prompt)) fail('prompt differs from protocol')
    return x.id
  })

  const missing = new Set<string>()
  for (const line of files.deviations.split(/\r?\n/)) {
    if (!line.startsWith('- Missing ')) continue
    const id = line.match(/^- Missing (N\d{2}-(?:apple|chat)) \| \S.*$/)?.[1]
    if (!id || !rewriteIds.includes(id) || rewrites.has(id) || missing.has(id)) {
      errors.push('DEVIATIONS.md requires a unique uncaptured ID and a reason for each missing capture')
    } else missing.add(id)
  }
  const eligible = subset.filter(id => !missing.has(id))

  function labelPass(name: 'labels' | 'relabels') {
    return collect<Label>(name, 'labeledAt', (x, fail) => {
      const rewrite = rewrites.get(x.rewriteId)
      if (!rewrite) fail('unknown rewriteId ' + x.rewriteId)
      if (name === 'relabels' && !subset.includes(x.rewriteId)) fail('outside fixed subset ' + x.rewriteId)
      if (!Array.isArray(x.changes)) {
        fail('changes must be an array')
        return x.rewriteId
      }
      if (x.noChange !== (x.changes.length === 0)) fail('noChange conflicts with changes')
      x.changes.forEach((c, i) => {
        if (!c || !categories.includes(c.category)) return fail(`changes[${i}] unknown category`)
        if (!severities.includes(c.severity)) fail(`changes[${i}] invalid severity`)
        if (!rewrite) return
        const original = originals.get(rewrite.originalId)!
        for (const [field, text, absent] of [
          ['originalSpan', original.text, c.category === 'added_claim'],
          ['rewriteSpan', rewrite.text, c.category === 'dropped_content'],
        ] as const) {
          const span = c[field]
          if (absent ? span !== '' : !nonempty(span) || !text.includes(span)) fail(`changes[${i}] invalid ${field}`)
        }
      })
      return x.rewriteId
    })
  }
  const labels = labelPass('labels')
  const relabels = labelPass('relabels')
  const results = collect<Observation>('tool-results', 'capturedAt', (x, fail) => {
    const label = labels.get(x.rewriteId)
    if (!label) fail('unknown or unlabelled rewriteId ' + x.rewriteId)
    if (!reviewers.includes(x.tool)) fail('unknown comparison tool')
    const indexes = x.caughtChangeIndexes
    if (!Array.isArray(indexes) || new Set(indexes).size !== indexes.length ||
        indexes.some(k => !Number.isInteger(k) || k < 0 || k >= (label?.changes.length ?? 0))) fail('invalid caughtChangeIndexes')
    if (!Number.isSafeInteger(x.falseAlerts) || x.falseAlerts < 0 || !nonempty(x.rawSummary)) fail('invalid falseAlerts or rawSummary')
    return x.rewriteId + '/' + x.tool
  })

  const first = (f: FileName) => Math.min(...times.get(f)!)
  const last = (f: FileName) => Math.max(...times.get(f)!)
  if (first('rewrites') < last('originals')) errors.push('rewriting began before originals were finished')
  if (first('labels') < last('rewrites')) errors.push('labelling began before capture was finished')
  if (first('relabels') < last('labels') + 72 * 3600_000) errors.push('relabelled less than 72 hours after initial labels')
  const leak = Math.max(last('labels'), last('relabels')) > first('tool-results')
  if (leak) errors.push('label or relabel later than earliest tool result')
  const target = rewriteIds.length - missing.size
  const progress = [
    ['originals', originals.size, originalIds.length],
    ['rewrites', rewrites.size, target],
    ['labels', labels.size, target],
    ['relabels', relabels.size, eligible.length],
    ['tool-results', results.size, 2 * target],
  ] as const
  const lines = ['Completeness (valid unique / required, input rows)']
  for (const [name, have, need] of progress) {
    lines.push(`${name}.jsonl  ${have}/${need} (${counts.get(name)} rows)`)
    if (have !== need) pending.push(name)
  }
  const inputs = [...originals.values()]
  const mixed = inputs.filter(x => x.lang === 'mixed').length
  const absent = channels.filter(channel => !inputs.some(x => x.channel === channel))
  if (mixed < 8) pending.push('at least 8 mixed originals')
  if (absent.length) pending.push('missing channels ' + absent.join(', '))
  if (!target) pending.push('no captures')
  lines.push(`Mixed originals: ${mixed}. Logged omissions: ${[...missing].join(', ') || 'none'}`)
  const comparable = Number.isFinite(first('tool-results')) && !errors.length &&
    labels.size === target && relabels.size === eligible.length && target > 0
  const blind = leak ? 'FAIL' : comparable ? 'PASS' : 'PENDING'
  lines.push('Blinding (timestamps only): ' + blind, 'Validation errors: ' + errors.length, ...errors)
  if (pending.length) lines.push('Pending: ' + pending.join(', '))

  // Missing labels contribute neither positives nor negatives.
  const primary = [...labels.values()]
  const captures = [...rewrites.values()]
  function prevalence(name: string, n: number, sample: Label[], category?: string) {
    const h = sample.filter(l => l.changes.some(c =>
      c.severity === 'high' && (!category || c.category === category))).length
    const interval = wilson(h, n)
    const estimate = sample.length !== n
      ? `pending (${h} known high, ${sample.length}/${n} labelled)`
      : ratio(h, n) + (interval ? '  Wilson 95% [' + interval.map(percent).join(', ') + ']' : '')
    lines.push(`${name} H: ${estimate}`)
    return h
  }

  lines.push('', 'High-severity rewrites by capture source')
  const h = prevalence('Overall', captures.length, primary)
  for (const writer of writers) {
    const sample = primary.filter(l => rewrites.get(l.rewriteId)!.tool === writer)
    prevalence(writer, captures.filter(r => r.tool === writer).length, sample)
  }
  const changes = primary.flatMap(l => l.changes.map((change, index) => ({
    ...change, index, id: l.rewriteId,
  })))
  lines.push('', 'Initial changes by severity')
  for (const level of severities) lines.push(`${level}: ${changes.filter(c => c.severity === level).length}`)
  lines.push('', 'Changes and high-severity rewrites by category')
  for (const cat of categories) {
    const count = changes.filter(c => c.category === cat).length
    prevalence(`${cat} (${count} changes)`, captures.length, primary, cat)
  }

  const high = changes.filter(c => c.severity === 'high')
  const observed = (id: string, tool: string) => results.get(id + '/' + tool)
  const unchanged = primary.filter(l => l.noChange)
  lines.push('', `High changes: ${high.length}. Coverage uses observed comparisons only.`)
  for (const tool of reviewers) {
    const seen = high.filter(c => observed(c.id, tool))
    const caught = seen.filter(c => observed(c.id, tool)!.caughtChangeIndexes.includes(c.index))
    lines.push(tool + ' caught: ' + ratio(caught.length, seen.length))
  }
  const both = high.filter(c => reviewers.every(tool => observed(c.id, tool)))
  const either = both.filter(c => reviewers.some(tool => observed(c.id, tool)!.caughtChangeIndexes.includes(c.index)))
  lines.push('Either caught: ' + ratio(either.length, both.length),
    'Both missed: ' + ratio(both.length - either.length, both.length))

  lines.push('', `Alerts on ${unchanged.length} unchanged rewrites`)
  for (const tool of reviewers) {
    const alerts = unchanged.flatMap(l => observed(l.rewriteId, tool)?.falseAlerts ?? [])
    const total = alerts.reduce((a, b) => a + b, 0)
    const mean = alerts.length ? (total / alerts.length).toFixed(3) : 'n/a'
    lines.push(`${tool}: ${total} alerts on ${alerts.length} observed, mean ${mean}, affected ${ratio(alerts.filter(Boolean).length, alerts.length)}`)
  }

  const matched = eligible.filter(id => labels.has(id) && relabels.has(id))
  function agreement(present: (l: Label) => boolean) {
    const same = matched.filter(id => present(labels.get(id)!) === present(relabels.get(id)!))
    return ratio(same.length, matched.length)
  }
  lines.push('', `Relabel agreement (${matched.length}/${eligible.length} eligible pairs)`,
    'High presence: ' + agreement(hasHigh))
  for (const cat of categories) lines.push(cat + ': ' + agreement(l => hasCategory(l, cat)))

  const ready = !errors.length && !pending.length
  const outcome = decision(ready, captures.length, h, high.length, either.length)
  lines.push('', 'Decision: ' + outcome)
  if (outcome === 'INCONCLUSIVE') lines.push('Default action: stop.')
  return { outcome, errors, report: lines.join('\n') }
}

if (import.meta.main) {
  const study = { deviations: read('DEVIATIONS.md') } as Study
  for (const f of filenames) study[f] = read(f + '.jsonl')
  const result = analyze(study)
  console.log(result.report)
  if (result.errors.length) process.exitCode = 1
}
