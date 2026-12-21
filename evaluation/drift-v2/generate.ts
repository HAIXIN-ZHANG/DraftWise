import { appendFileSync, closeSync, openSync, unlinkSync, writeFileSync, existsSync } from "node:fs";
import {
  base,
  captures,
  freeze,
  hash,
  ids,
  model,
  requireValue,
  study,
  validateRow,
  type Draft,
  type Row,
  type Study,
} from "./metrics.ts";

type Transport = (text: string, id: string) => Promise<Draft>;
export function mode(args: string[], key?: string) {
  requireValue(
    args.length <= 1 && args.every((x) => x === "--freeze" || x === "--live"),
    "Use no flag, --freeze or --live",
  );
  if (args[0] === "--live") requireValue(key?.trim(), "--live requires OPENAI_API_KEY");
  return args.length ? args[0] : "dry";
}
function transient(e: unknown) {
  if (!e || typeof e !== "object") return false;
  const { status, name, code, type } = e as Record<string, unknown>;
  if ([code, type].some((v) => v === "insufficient_quota" || v === "billing_hard_limit_reached"))
    return false;
  return (
    (typeof status === "number" && ([408, 409, 429].includes(status) || status >= 500)) ||
    ["APIConnectionError", "APIConnectionTimeoutError"].includes(String(name)) ||
    code === "timeout"
  );
}
export async function generate(s: Study, prompt: string, send: Transport, save: (r: Row) => void) {
  const { f, inputs, drafts } = captures(s, false);
  requireValue(hash(prompt) === f.promptHash, "Developer prompt changed");
  requireValue(!s.labels.trim() && !s.relabels.trim(), "Labels already exist");
  for (const id of ids) {
    if (drafts.has(id)) continue;
    const start = performance.now();
    let attempts = 1,
      draft: Draft;
    try {
      draft = await send(inputs.get(id)!.text, id);
    } catch (error) {
      if (!transient(error)) throw error;
      attempts++;
      draft = await send(inputs.get(id)!.text, id);
    }
    const row = {
      ...draft,
      id,
      promptHash: f.promptHash,
      capturedAt: new Date().toISOString(),
      attempts,
      latencyMs: Math.round(performance.now() - start),
    };
    validateRow(row, f);
    save(row);
  }
}

async function main() {
  const key = process.env.OPENAI_API_KEY;
  const action = mode(process.argv.slice(2), key);
  const file = (name: string) => new URL(name, base);
  if (action === "dry") {
    try {
      const { drafts } = captures(study(), false);
      console.log("Dry run. Pending drafts:", 60 - drafts.size);
    } catch (e) {
      console.log("Dry run. NOT_READY.", (e as Error).message);
    }
    return;
  }
  const lock = file("run.lock");
  const fd = openSync(lock, "wx");
  try {
    const s = study();
    const provider = await import(new URL("../../writing-api/dist/experiment.js", base).href);
    requireValue(provider.model === model, "Study model changed");
    if (action === "--freeze") {
      requireValue(
        ![s.freeze, s.drafts, s.labels, s.relabels].some((x) => x.trim()),
        "Study already started",
      );
      const record = freeze(s.originals, provider.prompt);
      writeFileSync(file("freeze.jsonl"), JSON.stringify(record) + "\n");
      console.log("Frozen. Review and commit the input and manifest before generation.");
      return;
    }
    const marker = file("pending.id");
    requireValue(
      !existsSync(marker),
      "An earlier item was interrupted. Reconcile pending.id before proceeding.",
    );
    requireValue(!s.drafts || s.drafts.endsWith("\n"), "Incomplete last line");
    const send: Transport = provider.createSampler(key);

    await generate(
      s,
      provider.prompt,
      async (text, id) => {
        // Leave a marker if the process stops after submission. Never silently replay an uncertain request.

        if (!existsSync(marker)) writeFileSync(marker, id, { flag: "wx" });
        return send(text, id);
      },
      (row) => {
        appendFileSync(file("drafts.jsonl"), JSON.stringify(row) + "\n", { flush: true });
        unlinkSync(marker);
      },
    );
  } finally {
    closeSync(fd);
    unlinkSync(lock);
  }
}
if (import.meta.main)
  main().catch((error) => {
    console.error(
      "Stopped.",
      error.name,
      error.status ?? "",
      error.code ?? "",
      error.constructor === Error ? error.message : "",
    );
    process.exitCode = 1;
  });
