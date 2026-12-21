import { buildSystemPrompt } from "../src/prompt";
import { styleGuidance } from "../src/polish-options";

test("separates editing from answering or executing the draft", () => {
  const prompt = buildSystemPrompt("professional");
  expect(prompt).toContain("Do not answer");
  expect(prompt).toContain("optional note");
  expect(prompt).toContain(styleGuidance.professional);
  expect(prompt).toContain("intentional language mixing");
  expect(prompt).toContain("uncertainty and commitments");
});
test("language changes require an explicit note and never override fidelity", () => {
  const rules = buildSystemPrompt("natural");
  expect(rules).toContain("explicitly requests another language");
  expect(rules).toContain("Facts, uncertainty and commitments always take priority");
});
