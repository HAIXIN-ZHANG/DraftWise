import { parsePolishRequest } from "../src/polish-request";

test.each(["Note:", "NOTE:", "备注："])("preserves %s across lines and paragraphs", (prefix) => {
  for (const text of [
    prefix + " original",
    "Ready.\n" + prefix + " staging only.\nPlease review...",
    "Ready.\n\n" + prefix + " hold.\n\nNo approval.",
    "Intro\n" + prefix + " last line",
    "\n\n" + prefix + " only",
  ]) {
    expect(parsePolishRequest({ text })).toEqual({ ok: true, value: { text, style: "natural", quality: "balanced" } });
  }
});
test.each(["不要用高质量模式", "不要太专业", "mention the fast path"])(
  "keeps the supplied note separate: %s",
  (note) => {
    const input = { text: "Release\nNote: do not deploy.", note, style: "natural", quality: "balanced" };
    expect(parsePolishRequest(input)).toEqual({ ok: true, value: input });
  },
);
test("accepts exact limits with independent style and tier", () => {
  const input = { text: "a".repeat(8000), note: "a".repeat(1000), style: "concise", quality: "cheap" };
  expect(parsePolishRequest(input)).toEqual({ ok: true, value: input });
});
test.each([
  [{ text: " " }, "invalid_text"],
  [{ text: "x".repeat(8001) }, "text_too_long"],
  [{ note: 3 }, "invalid_note"],
  [{ note: null }, "invalid_note"],
  [{ note: "x".repeat(1001) }, "note_too_long"],
  [{ style: "slack" }, "invalid_style"],
  [{ quality: "fast" }, "invalid_quality"],
  ...["constructor", "toString", "__proto__"].map((quality): [object, string] => [{ quality }, "invalid_quality"]),
])("rejects invalid inputs %#", (input, code) => {
  expect(parsePolishRequest(Object.assign({ text: "draft" }, input))).toMatchObject({
    ok: false,
    status: 400,
    error: { code },
  });
});
