import { readFileSync } from "node:fs";
import { compare, categories } from "./compare.ts";
type Pair = {
  id: string;
  original: string;
  rewrite: string;
  isHardNegative: boolean;
  expected: { category: string; originalSpan: string; rewriteSpan: string }[];
};
export function pilot() {
  const pairs: Pair[] = readFileSync(
    new URL("../evaluation/fixtures/poc-pairs.jsonl", import.meta.url),
    "utf8",
  )
    .trim()
    .split("\n")
    .map((line) => JSON.parse(line));
  const misses: string[] = [],
    flags: string[] = [];
  let total = 0,
    negatives = 0;
  for (const p of pairs) {
    const findings = compare(p.original, p.rewrite);
    if (p.isHardNegative) {
      negatives++;
      if (findings.length) flags.push(p.id);
    }
    for (const change of p.expected) {
      if (!categories.some((c) => c === change.category)) continue;
      total++;
      const hit = findings.findIndex(
        (f) =>
          f.category === change.category &&
          f.original.includes(change.originalSpan) &&
          f.rewrite.includes(change.rewriteSpan),
      );
      if (hit < 0)
        misses.push(p.id + " " + change.category + " " + change.originalSpan + " → " + change.rewriteSpan);
      else findings.splice(hit, 1);
    }
  }
  return { total, caught: total - misses.length, misses, negatives, flags };
}
if (import.meta.main) console.log(JSON.stringify(pilot()));
