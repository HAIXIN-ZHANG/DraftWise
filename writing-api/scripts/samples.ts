import type { PolishQuality } from "../src/polish-options.js";

export type Sample = {
  quality: PolishQuality;
  model: string;
  source: "cache" | "in-flight" | "fresh";
  fallback: boolean;
  elapsed: number;
};

export function addSample(samples: Sample[], quality: PolishQuality, meta: unknown, elapsed: number) {
  if (
    !meta ||
    typeof meta !== "object" ||
    !("model" in meta) ||
    typeof meta.model !== "string" ||
    !meta.model ||
    !("fallbackUsed" in meta) ||
    typeof meta.fallbackUsed !== "boolean" ||
    !("cacheHit" in meta) ||
    typeof meta.cacheHit !== "boolean" ||
    !("inFlightHit" in meta) ||
    typeof meta.inFlightHit !== "boolean" ||
    (meta.cacheHit && meta.inFlightHit)
  ) {
    throw new Error("Missing or inconsistent response metadata.");
  }
  const source = meta.cacheHit ? "cache" : meta.inFlightHit ? "in-flight" : "fresh";
  samples.push({ quality, model: meta.model, source, fallback: meta.fallbackUsed, elapsed });
}

export function summarize(samples: Sample[]) {
  const groups = new Map<string, Sample[]>();
  for (const sample of samples) {
    const { quality, model, source, fallback } = sample;
    const key = JSON.stringify([quality, model, source, fallback]);
    const group = groups.get(key) ?? [];
    group.push(sample);
    groups.set(key, group);
  }
  return Array.from(groups.values(), (group) => {
    const { quality, model, source, fallback } = group[0];
    const times = group.map((s) => s.elapsed).sort((a, b) => a - b);
    const percentile = (fraction: number) => times[Math.ceil(times.length * fraction) - 1];
    return {
      quality,
      model,
      source,
      fallback,
      runs: times.length,
      p50Ms: percentile(0.5),
      p90Ms: percentile(0.9),
      avgMs: Math.round(times.reduce((a, b) => a + b, 0) / times.length),
    };
  });
}
