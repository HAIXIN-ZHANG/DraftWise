import { addSample, summarize, type Sample } from "../scripts/samples";

const meta = { model: "actual", cacheHit: false, inFlightHit: false, fallbackUsed: false };
test("keeps cache, shared and fallback latencies out of fresh model timings", () => {
  const samples: Sample[] = [];
  addSample(samples, "balanced", meta, 500);
  addSample(samples, "balanced", meta, 300);
  addSample(samples, "balanced", { ...meta, cacheHit: true }, 2);
  addSample(samples, "balanced", { ...meta, inFlightHit: true }, 120);
  addSample(samples, "balanced", { ...meta, model: "other", fallbackUsed: true }, 2000);
  expect(summarize(samples)).toMatchObject([
    { model: "actual", source: "fresh", runs: 2, p50Ms: 300, p90Ms: 500, avgMs: 400 },
    { source: "cache", runs: 1, avgMs: 2 },
    { source: "in-flight", runs: 1, avgMs: 120 },
    { model: "other", source: "fresh", fallback: true, avgMs: 2000 },
  ]);
});
test("rejects missing or contradictory benchmark metadata", () => {
  expect(() => addSample([], "cheap", {}, 1)).toThrow();
  expect(() => addSample([], "cheap", { ...meta, cacheHit: true, inFlightHit: true }, 1)).toThrow();
});
