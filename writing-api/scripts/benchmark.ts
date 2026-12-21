import { isSupportedQuality, supportedStyles, type PolishStyle } from "../src/polish-options.js";
import { addSample, summarize, type Sample } from "./samples.js";

const endpoint = process.env.POLISH_BENCHMARK_URL ?? "http://127.0.0.1:3000/polish";
const token = process.env.API_TOKEN;
const iterations = Number(process.env.POLISH_BENCHMARK_ITERATIONS ?? "5");
if (!Number.isSafeInteger(iterations) || iterations < 1) throw new Error("Expected a positive iteration count.");
const style = process.env.POLISH_BENCHMARK_STYLE ?? "professional";
if (!supportedStyles.includes(style as PolishStyle)) throw new Error("Unknown benchmark style.");
const qualities = (process.env.POLISH_BENCHMARK_QUALITIES ?? "cheap,balanced,quality").split(",").map((q) => q.trim());
if (!qualities.every(isSupportedQuality)) throw new Error("Unknown benchmark quality.");
const text =
  process.env.POLISH_BENCHMARK_TEXT ??
  "I check this issue and backend not return data yet, maybe frontend need wait for API update.";

if (!token) throw new Error("API_TOKEN is required for benchmark requests.");

const samples: Sample[] = [];
let failures = 0;
for (const quality of qualities) {
  for (let index = 0; index < iterations; index += 1) {
    const startedAt = performance.now();
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-API-Token": token },
        body: JSON.stringify({ text, style, quality }),
        redirect: "error",
        signal: AbortSignal.timeout(35_000),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = (await response.json()) as { meta?: unknown };
      addSample(samples, quality, payload.meta, Math.round(performance.now() - startedAt));
    } catch (error) {
      failures++;
      console.error(`${quality} run ${index + 1} failed`, error instanceof Error ? error.message : "request error");
    }
  }
}
console.table(summarize(samples));
console.log(`${samples.length} successful requests, ${failures} failures`);
if (failures) process.exitCode = 1;
