import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { compare } from "./compare.ts";
import { pilot } from "./pilot.ts";

test("all labelled literals on the development set and no paraphrase flags", () => {
  assert.deepEqual(pilot(), { total: 16, caught: 16, misses: [], negatives: 8, flags: [] });
});
test("all nonempty quotes are verbatim in their own messages", () => {
  for (const row of readFileSync(new URL("../evaluation/fixtures/poc-pairs.jsonl", import.meta.url), "utf8")
    .trim()
    .split("\n")) {
    const p = JSON.parse(row);
    for (const f of compare(p.original, p.rewrite)) {
      assert.ok(f.original || f.rewrite);
      assert.ok(p.original.includes(f.original) && p.rewrite.includes(f.rewrite));
    }
  }
});
test("equivalents, reorder and repeated values", () => {
  assert.deepEqual(
    compare("prod 0.25 seconds 2048 KiB PR #48 1s", "pull request 48 1000ms 250 ms production 2 MiB"),
    [],
  );
  assert.equal(compare("3s, 3s", "3 seconds")[0].rewrite, "");
  assert.equal(compare("1 MiB", "1 MB").length, 1);
  assert.equal(compare("9007199254740992", "9007199254740993").length, 1);
});
test("mixed script, reserved literals and punctuation", () => {
  const findings = compare(
    "在prod用POST /api/v5。见https://x.example/a?b=20。",
    "在QA用GET /api/v7。见https://x.example/a?b=30。",
  );
  assert.deepEqual(
    findings.map((f) => f.original),
    ["prod", "POST", "/api/v5", "https://x.example/a?b=20"],
  );
  assert.equal(compare("2026-07-11 at 9:00 UTC", "2026-07-12 at 9:00 GMT").length, 2);
  assert.equal(compare("工单DX-93，周二", "工单DX-99，周三").length, 2);
  assert.equal(compare("", "DELETE /drafts")[0].original, "");
  assert.equal(compare("Use `port23`.", "Use `port24`.").length, 1);
});
test("semantic drift is outside the literal check", () =>
  assert.deepEqual(compare("We might review.", "They will approve."), []));

test("time and storage equivalents retain case-sensitive bit vs byte distinctions", () => {
  assert.deepEqual(compare("1 millisecond, 1 TiB", "1ms, 1024 GiB"), []);
  assert.equal(compare("8 Mb", "8 MB").length, 1);
  assert.deepEqual(compare("8 Mb", "1 MB"), []);
});
test("ISO timestamps are a single time finding with the exact offset", () => {
  const a = "2026-09-16T08:00:00+08:00",
    b = "2026-09-16T08:00:00Z";
  assert.deepEqual(
    compare("Due " + a, "Due " + b).map((f) => [f.category, f.original, f.rewrite]),
    [["date_time", a, b]],
  );
});
