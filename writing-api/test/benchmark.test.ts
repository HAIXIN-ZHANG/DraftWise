import { addSample, summarize, type Sample } from "../scripts/samples";
test("groups by returned model and fallback and omits tiny-sample percentiles", () => {
  const samples: Sample[] = [];
  for (let i = 1; i <= 20; i++) addSample(samples, "balanced", { model: "actual", fallbackUsed: false }, i);
  addSample(samples, "balanced", { model: "other", fallbackUsed: true }, 500);
  const rows = summarize(samples);
  expect(rows[0]).toMatchObject({ model: "actual", runs: 20, p50Ms: 10, p90Ms: 18 });
  expect(rows[1]).toMatchObject({ model: "other", fallback: true, runs: 1, avgMs: 500 });
  expect(rows[1]).not.toHaveProperty("p50Ms");
  expect(rows[1]).not.toHaveProperty("p90Ms");
});
test("rejects unknown model or fallback", () => {
  for (const meta of [{}, { model: "a" }, { model: "", fallbackUsed: true }])
    expect(() => addSample([], "cheap", meta, 5)).toThrow();
});
