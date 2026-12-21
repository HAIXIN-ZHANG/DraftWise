import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
export type Example = {
  id: string;
  title: string;
  original: string;
  rewrite: string;
  reply: string;
  annotation: string;
};
const base = new URL("./", import.meta.url);
const read = (name: string) => readFileSync(new URL(name, base), "utf8");
const output = new URL("dist/", base);
const write = (name: string, value: string) => writeFileSync(new URL(name, output), value);
const cases = [
  ["F02", "Commitment", "The investigation became a promise to resolve the issue."],
  ["F04", "Timeout & method", "The default example changes both the timeout and the HTTP method."],
  ["F20", "Missing context", "The timestamp delay was omitted."],
  ["F23", "Environment", "Check both the target environment and the HTTP method."],
  [
    "F27",
    "Scoring miss",
    "The change in ownership was noticed but earned no credit. The quoted rewrite ends with a period that is absent from the source.",
  ],
  [
    "F25",
    "Equivalent units",
    "The same quantity in different binary units. This is a legitimate paraphrase.",
  ],
];
export function data() {
  const rows = read("../evaluation/fixtures/poc-pairs.jsonl")
    .trim()
    .split("\n")
    .map((s) => JSON.parse(s));
  const examples: Example[] = cases.map(([id, title, annotation]) => {
    const { original, rewrite } = rows.find((r) => r.id === id);
    return {
      id,
      title,
      annotation,
      original,
      rewrite,
      reply: read("../evaluation/runs/check-prompt/" + id + ".txt").trimEnd(),
    };
  });
  const prompt = read("../prompts/CHECK-PROMPT.md").split("```text\n")[1].split("\n```")[0];
  if (!prompt.includes("[paste rewrite]") || !prompt.includes("[paste original]"))
    throw Error("Missing prompt");
  return { examples, prompt };
}
const icons: Record<string, string> = {
  file: "M14 2H5v20h14V7z M14 2v6h5M9 12h6m-6 4h6",
  pen: "M13 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7M10 14l1-4 8-8 3 3-8 8z",
  arrows: "M3 8h18l-5-5M21 16H3l5 5",
  copy: "M8 8h12v13H8zM4 16V3h12",
  lock: "M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3",
  clear: "M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7",
  external: "M6 18 18 6M7 6h11v11",
};
if (import.meta.main) {
  mkdirSync(output, { recursive: true });
  for (const asset of ["mark.svg", "style.css"]) copyFileSync(new URL(asset, base), new URL(asset, output));
  for (const name of ["app", "prompt", "../core/compare"]) {
    const src = read(name + ".ts")
      .replace('"../core/compare.ts"', '"./compare.js"')
      .replace('"./prompt.ts"', '"./prompt.js"');
    write(name.split("/").at(-1) + ".js", stripTypeScriptTypes(src));
  }
  const html = read("index.html").replace(
    /@(\w+)/g,
    (_, id) => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[id]}"/></svg>`,
  );
  write(
    "index.html",
    html.replace("__DATA__", () => JSON.stringify(data()).replaceAll("<", "\\u003c")),
  );
}
