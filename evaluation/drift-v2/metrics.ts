import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { wilson } from "../../natural/scripts/metrics.ts";

export const base = new URL("./", import.meta.url);
export const read = (file: string) => readFileSync(new URL(file, base), "utf8");
export const hash = (value: string) => createHash("sha256").update(value).digest("hex");
export const ids = Array.from({ length: 60 }, (_, i) => "D" + String(i + 1).padStart(2, "0"));
export const subset = ids.filter((_, i) => i % 5 === 2);
const categories = read("../../LABELING.md")
  .split("\n")
  .flatMap((line) => line.match(/^\| ([a-z_]+) \|/)?.[1] ?? []);
export const model = "gpt-6.1-terra";
type Input = { id: string; lang: "en" | "mixed"; text: string };
type Freeze = { originalsHash: string; promptHash: string; frozenAt: string };
type Change = { category: string; severity: string; originalSpan: string; rewriteSpan: string };
type Label = { id: string; labeledAt: string; changes: Change[] };
export type Draft = { model: string; text: string; inputTokens: number; outputTokens: number };
export type Row = Draft & {
  id: string;
  promptHash: string;
  capturedAt: string;
  latencyMs: number;
  attempts: number;
};
export type Study = { originals: string; freeze: string; drafts: string; labels: string; relabels: string };
export function study(): Study {
  return {
    originals: read("originals.jsonl"),
    freeze: read("freeze.jsonl"),
    drafts: read("drafts.jsonl"),
    labels: read("labels.jsonl"),
    relabels: read("relabels.jsonl"),
  };
}
export function requireValue(ok: unknown, why: string): asserts ok {
  if (!ok) throw Error(why);
}
function lines<T>(s: string): T[] {
  if (!s.trim()) return [];
  return s
    .trimEnd()
    .split(/\r?\n/)
    .map((line, i) => {
      let value;
      try {
        value = JSON.parse(line);
      } catch {
        throw Error("Invalid JSON on line " + (i + 1));
      }
      requireValue(value && typeof value === "object" && !Array.isArray(value), "Expected an object");
      return value;
    });
}
const text = (s: unknown) => typeof s === "string" && s.trim().length > 0;
const count = (n: number) => Number.isSafeInteger(n) && n >= 0;
function time(s: string) {
  const t = Date.parse(s);
  requireValue(
    typeof s === "string" && Number.isFinite(t) && new Date(t).toISOString() === s,
    "Use UTC ISO timestamps with milliseconds",
  );
  return t;
}
function index<T extends { id: string }>(rows: T[], allowed: string[], name: string, complete = true) {
  const map = new Map<string, T>();
  for (const row of rows) {
    requireValue(
      allowed.includes(row.id) && !map.has(row.id),
      "Unknown or duplicate " + name + " ID " + row.id,
    );
    map.set(row.id, row);
  }
  if (complete) requireValue(map.size === allowed.length, name + " " + map.size + "/" + allowed.length);
  return map;
}
export function originals(raw: string) {
  const map = index(lines<Input>(raw), ids, "originals");
  const rows = [...map.values()];
  requireValue(
    rows.every((r) => text(r.text) && r.text.length <= 8000 && ["en", "mixed"].includes(r.lang)),
    "Invalid original",
  );
  requireValue(new Set(rows.map((r) => r.text.trim())).size === 60, "Duplicate message");
  const mixed = rows.filter((r) => r.lang === "mixed");
  requireValue(mixed.length >= 20, "Need 20 mixed originals");
  requireValue(
    mixed.every((r) => /\p{Script=Han}/u.test(r.text) && /[A-Za-z]/.test(r.text)),
    "Mixed originals need Han and Latin text",
  );
  return map;
}
export function freeze(raw: string, prompt: string): Freeze {
  originals(raw);
  requireValue(text(prompt), "Missing developer prompt");
  return { originalsHash: hash(raw), promptHash: hash(prompt), frozenAt: new Date().toISOString() };
}
export function validateRow(r: Row, f: Freeze) {
  requireValue(
    time(r.capturedAt) >= time(f.frozenAt) && r.promptHash === f.promptHash,
    "Draft outside freeze",
  );
  requireValue(
    text(r.text) &&
      typeof r.model === "string" &&
      (r.model === model || r.model.startsWith(model + "-")) &&
      count(r.inputTokens) &&
      count(r.outputTokens) &&
      count(r.latencyMs) &&
      [1, 2].includes(r.attempts),
    "Invalid model, tokens, latency or attempt count for " + r.id,
  );
}
export function captures(s: Study, complete: boolean) {
  const inputs = originals(s.originals);
  const frozen = lines<Freeze>(s.freeze);
  const f = frozen[0];
  requireValue(
    frozen.length === 1 && f.originalsHash === hash(s.originals) && /^[a-f0-9]{64}$/.test(f.promptHash),
    "Missing or mismatched freeze",
  );
  time(f.frozenAt);
  const drafts = index(lines<Row>(s.drafts), ids, "drafts", complete);
  for (const row of drafts.values()) validateRow(row, f);
  return { inputs, f, drafts };
}
function labels(raw: string, allowed: string[], after: number, state: ReturnType<typeof captures>) {
  const rows = index(lines<Label>(raw), allowed, "labels");
  for (const [id, l] of rows) {
    requireValue(time(l.labeledAt) >= after && Array.isArray(l.changes), "Invalid label or timing " + id);
    const a = state.inputs.get(id)!.text,
      b = state.drafts.get(id)!.text;
    for (const c of l.changes) {
      requireValue(
        c && categories.includes(c.category) && ["high", "medium", "low"].includes(c.severity),
        "Invalid change " + id,
      );
      requireValue(
        c.category === "added_claim"
          ? c.originalSpan === ""
          : text(c.originalSpan) && a.includes(c.originalSpan),
        "Invalid original span " + id,
      );
      requireValue(
        c.category === "dropped_content"
          ? c.rewriteSpan === ""
          : text(c.rewriteSpan) && b.includes(c.rewriteSpan),
        "Invalid draft span " + id,
      );
    }
  }
  return rows;
}
export function analyze(s: Study) {
  try {
    const state = captures(s, true);
    const initial = labels(
      s.labels,
      ids,
      Math.max(...[...state.drafts.values()].map((r) => time(r.capturedAt))),
      state,
    );
    const repeat = labels(
      s.relabels,
      subset,
      Math.max(...[...initial.values()].map((r) => time(r.labeledAt))) + 72 * 3600000,
      state,
    );
    const high = (l: Label) => l.changes.some((c) => c.severity === "high");
    const h = [...initial.values()].filter(high).length;
    const agreement = subset.filter((id) => high(initial.get(id)!) === high(repeat.get(id)!)).length;
    return {
      decision: h <= 1 ? "STOP" : h <= 5 ? "PROMPT_AND_SHORTCUT" : "COMPARE_VERIFIERS",
      high: h,
      n: 60,
      wilson95: wilson(h, 60),
      highAgreement: agreement,
      relabelled: 12,
    };
  } catch (error) {
    return { decision: "NOT_READY", reason: (error as Error).message };
  }
}
if (import.meta.main) console.log(JSON.stringify(analyze(study()), null, 2));
