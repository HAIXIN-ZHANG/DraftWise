import test from "node:test";
import assert from "node:assert/strict";
import { generate, mode } from "./generate.ts";
import { ids, subset, freeze, analyze, model, hash, type Row } from "./metrics.ts";

const prompt = "test instructions";
const lines = (items: unknown[]) => items.map((r) => JSON.stringify(r)).join("\n") + "\n";
const originals = lines(
  ids.map((id, i) => ({ id, text: (i < 20 ? "示例 " : "") + "sample " + id, lang: i < 20 ? "mixed" : "en" })),
);
const empty = () => ({
  originals,
  freeze: lines([freeze(originals, prompt)]),
  drafts: "",
  labels: "",
  relabels: "",
});
const mock = async (text: string) => ({
  text: text.replace("sample", "draft"),
  model,
  inputTokens: 12,
  outputTokens: 3,
});
async function artificial(h: number) {
  const s = empty(),
    rows: Row[] = [];
  await generate(s, prompt, mock, (r) => rows.push(r));
  s.drafts = lines(rows);
  const stamp = Date.now();
  const change = { category: "ownership", severity: "high", originalSpan: "sample", rewriteSpan: "draft" };
  const label = (id: string) => ({
    id,
    labeledAt: new Date(stamp).toISOString(),
    changes: ids.indexOf(id) < h ? [change] : [],
  });
  s.labels = lines(ids.map(label));
  s.relabels = lines(
    subset.map((id) => ({ ...label(id), labeledAt: new Date(stamp + 72 * 3600000).toISOString() })),
  );
  return s;
}
test("dry run is the default, keys alone cannot opt in", () => {
  assert.equal(mode([], "key"), "dry");
  assert.throws(() => mode(["--live"]));
  assert.throws(() => mode(["--live", "--freeze"], "key"));
  assert.equal(mode(["--live"], "key"), "--live");
});
test("retry once on execution failure only and skip completed rows", async () => {
  const s = empty(),
    rows: Row[] = [];
  let calls = 0;
  await generate(
    s,
    prompt,
    async (t) => {
      if (!calls++) throw { status: 503 };
      return mock(t);
    },
    (r) => rows.push(r),
  );
  assert.equal(calls, 61);
  assert.equal(rows[0].attempts, 2);
  s.drafts = lines(rows);
  await generate(
    s,
    prompt,
    () => assert.fail(),
    () => assert.fail(),
  );
  for (const [error, count] of [
    [{ status: 503 }, 2],
    [{ status: 429, code: "insufficient_quota" }, 1],
    [Error("bad output"), 1],
  ] as const) {
    let n = 0;
    await assert.rejects(
      generate(
        empty(),
        prompt,
        async () => {
          n++;
          throw error;
        },
        () => assert.fail(),
      ),
    );
    assert.equal(n, count);
  }
});
test("a broken freeze or invalid capture blocks generation", async () => {
  for (const s of [
    { ...empty(), originals: originals + "\n" },
    { ...empty(), labels: "x" },
    { ...empty(), drafts: "{bad" },
  ]) {
    await assert.rejects(
      generate(
        s,
        prompt,
        () => assert.fail(),
        () => assert.fail(),
      ),
    );
  }
  await assert.rejects(generate(empty(), "new prompt", mock, () => assert.fail()));
  assert.throws(() => freeze(originals.replace("mixed", "en"), prompt));
  assert.throws(() => freeze(originals.replace("D02", "D01"), prompt));
});
test("invalid studies never yield a decision", async () => {
  const s = await artificial(2);
  for (const bad of [
    { originals: "" },
    { drafts: "" },
    { labels: "" },
    { relabels: "" },
    { drafts: s.drafts.replace(model, "wrong") },
    { drafts: s.drafts.replace(hash(prompt), "bad") },
    { labels: s.labels.replace("sample", "absent") },
    { relabels: s.relabels.replace("D03", "D02") },
    {
      relabels: lines(
        s.relabels
          .trim()
          .split("\n")
          .map((line) => ({ ...JSON.parse(line), labeledAt: new Date().toISOString() })),
      ),
    },
  ]) {
    assert.equal(analyze({ ...s, ...bad }).decision, "NOT_READY");
  }
});
test("decision boundaries count high rewrites once and use 60 trials", async () => {
  for (const [n, decision] of [
    [0, "STOP"],
    [1, "STOP"],
    [2, "PROMPT_AND_SHORTCUT"],
    [5, "PROMPT_AND_SHORTCUT"],
    [6, "COMPARE_VERIFIERS"],
  ] as const) {
    const s = await artificial(n);
    const rows = s.labels
      .trim()
      .split("\n")
      .map((l) => JSON.parse(l));
    if (n) rows[0].changes.push({ ...rows[0].changes[0], category: "certainty" });
    const a = analyze({ ...s, labels: lines(rows) });
    assert.equal(a.decision, decision);
    assert.equal(a.high, n);
    assert.equal(a.highAgreement, 12);
    assert.equal(a.n, 60);
    assert.ok(a.wilson95 && a.wilson95[0] <= n / 60 && a.wilson95[1] >= n / 60);
  }
});

test("mixed-language minimum requires actual Han and Latin text", () => {
  const rows = ids.map((id) => ({ id, text: "sample " + id, lang: "mixed" }));
  assert.throws(() => freeze(lines(rows), prompt));
  assert.throws(() => freeze(lines(rows.map((row, i) => ({ ...row, text: "示例" + i }))), prompt));
});
