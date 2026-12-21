import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { data } from "./build.ts";
import { makePrompt } from "./prompt.ts";
test("substitution treats replacements as literal data in the frozen block", () => {
  const { prompt } = data();
  const parts = prompt.split(/\[paste (?:original|rewrite)\]/);
  assert.equal(parts.length, 3);
  const original = "$& $1 [paste rewrite]",
    rewrite = "$' $& [paste original]";
  assert.equal(makePrompt(prompt, original, rewrite), parts[0] + original + parts[1] + rewrite + parts[2]);
});
test("replays the six recorded examples without changing output", () => {
  const { examples } = data();
  assert.deepEqual(
    examples.map((e) => e.id),
    ["F02", "F04", "F20", "F23", "F27", "F25"],
  );
  for (const e of examples)
    assert.equal(
      e.reply,
      readFileSync(
        new URL("../evaluation/runs/check-prompt/" + e.id + ".txt", import.meta.url),
        "utf8",
      ).trimEnd(),
    );
});
