// Synthetic tokens for arithmetic and parser tests only. Never writes to disk.
import type { Study } from '../../scripts/metrics.ts'

const instruction = 'Polish this message for Slack. Keep it in the same language. Return only the edited message.'
const time = (day: number) => `2000-01-0${day}T00:00:00Z`
const change = { category: 'number_unit', severity: 'high', originalSpan: '5s', rewriteSpan: '8s' }

export function artificial() {
  const originals = Array.from({ length: 40 }, (_, i) => ({
    id: 'N' + String(i + 1).padStart(2, '0'),
    channel: ['slack', 'status', 'pr', 'explanation'][i % 4],
    lang: i < 8 ? 'mixed' : 'en',
    text: (i < 8 ? '甲 ' : '') + 'alpha 5s beta 7s',
    writtenAt: time(1),
  }))
  const rewrites = originals.flatMap(row => ['apple', 'chat'].map(suffix => ({
    id: row.id + '-' + suffix, originalId: row.id,
    tool: suffix === 'chat' ? 'chat' : 'apple-professional',
    app: 'test', modelShown: null, osVersion: 'test',
    prompt: suffix === 'chat' ? instruction : null,
    text: row.text, capturedAt: time(2),
  })))
  const labels = rewrites.map((r, i) => {
    const changes = []
    if (i < 8) {
      r.text = r.text.replace('5s', '8s')
      changes.push({ ...change })
    }
    if (i === 0) {
      r.text = r.text.replace('7s', '9s')
      changes.push({ ...change, originalSpan: '7s', rewriteSpan: '9s' })
    }
    return { rewriteId: r.id, labeledAt: time(3), noChange: !changes.length, changes }
  })
  const relabels = structuredClone(labels.filter((_, i) => i % 10 === 4 || i % 10 === 5))
  for (const r of relabels) r.labeledAt = time(6)
  relabels[0].changes[0].severity = 'low'
  relabels[1].changes = []
  relabels[1].noChange = true

  const results = labels.flatMap(({ rewriteId }, i) => ['MG', 'EC'].map(tool => ({
    rewriteId, tool, capturedAt: time(7), rawSummary: 'test',
    caughtChangeIndexes: tool === 'MG' ? (i < 2 ? [0] : []) : (i === 0 ? [0, 1] : i === 2 ? [0] : []),
    falseAlerts: i === 9 && tool === 'MG' ? 2 : 0,
  })))
  return { originals, rewrites, labels, relabels, results, deviations: '' }
}

export function encode(data: ReturnType<typeof artificial>): Study {
  const jsonl = (rows: unknown[]) => rows.map(row => JSON.stringify(row)).join('\n')
  return {
    originals: jsonl(data.originals), rewrites: jsonl(data.rewrites),
    labels: jsonl(data.labels), relabels: jsonl(data.relabels),
    'tool-results': jsonl(data.results), deviations: data.deviations,
  }
}

export function shortened() {
  const data = artificial()
  const id = data.relabels.at(-1)!.rewriteId
  data.relabels.pop()
  data.rewrites = data.rewrites.filter(x => x.id !== id)
  data.labels = data.labels.filter(x => x.rewriteId !== id)
  data.results = data.results.filter(x => x.rewriteId !== id)
  return { files: encode(data), reason: '- Missing ' + id + ' | synthetic omission' }
}
