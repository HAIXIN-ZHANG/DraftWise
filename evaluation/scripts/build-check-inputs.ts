import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const read = (file: string) => readFileSync(new URL('../' + file, import.meta.url), 'utf8')
const block = read('../prompts/CHECK-PROMPT.md').match(/^```text\r?\n([\s\S]*?)^```\s*$/m)?.[1]
if (!block || !block.includes('[paste original]') || !block.includes('[paste rewrite]')) {
  throw new Error('Missing check prompt block or input placeholders')
}

const out = mkdtempSync(join(tmpdir(), 'check-inputs-'), { encoding: 'utf8' })
for (const line of read('fixtures/poc-pairs.jsonl').trimEnd().split(/\r?\n/)) {
  const { id, original, rewrite } = JSON.parse(line)
  if (!/^F\d{2}$/.test(id) || typeof original !== 'string' || typeof rewrite !== 'string') {
    throw new Error('Invalid pilot input')
  }
  const input = block.replace(/\[paste (original|rewrite)\]/g, (_, side) =>
    side === 'original' ? original : rewrite)
  writeFileSync(join(out, id + '.txt'), input, { flag: 'wx', mode: 0o600 })
}
console.log(out)
