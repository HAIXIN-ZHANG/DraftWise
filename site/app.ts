import { compare, emptyMessage } from "../core/compare.ts";
import { makePrompt } from "./prompt.ts";
import type { Example } from "./build.ts";
const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const { examples, prompt }: { examples: Example[]; prompt: string } = JSON.parse(el("data").textContent!);
const a = el<HTMLTextAreaElement>("original"),
  b = el<HTMLTextAreaElement>("rewrite");
const summary = el("summary"),
  list = el("findings"),
  status = el("status"),
  warn = el("warning"),
  manual = el<HTMLTextAreaElement>("manual");
let revision = 0;
function reset() {
  revision++;
  list.replaceChildren();
  if (summary.textContent !== "Compare to see literal differences.")
    summary.textContent = "Compare to see literal differences.";
  status.textContent = "";
  warn.textContent =
    /<<<|>>>/.test(a.value) || /<<<|>>>/.test(b.value)
      ? "These texts contain <<< or >>>. They can confuse the review prompt’s delimiters. Check them before pasting."
      : "";
  el("fallback").hidden = true;
  manual.value = "";
}
function ready() {
  const missing = [a, b].find((f) => !f.value.trim());
  if (!missing) return true;
  status.textContent = "Enter both messages to continue.";
  missing.focus();
  return false;
}
function part(tag: string, text: string) {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}
function run() {
  reset();
  if (!ready()) return;
  const items = compare(a.value, b.value);
  summary.textContent = items.length
    ? items.length + " literal difference" + (items.length === 1 ? "" : "s")
    : emptyMessage;
  for (const item of items) {
    const row = document.createElement("li");
    const kind = item.reason.split(" ").slice(0, -1).join(" ");
    const change = part("div", "");
    const arrow = part("span", "→");
    arrow.setAttribute("role", "img");
    arrow.setAttribute("aria-label", "changed to");
    change.append(part("code", item.original || "Absent"), arrow, part("code", item.rewrite || "Absent"));
    row.append(part("span", kind), change);
    list.append(row);
  }
}
el("compare").onclick = run;
el("clear").onclick = () => {
  a.value = b.value = "";
  reset();
  a.focus();
};
for (const field of [a, b]) field.addEventListener("input", reset);
el("copy").onclick = async () => {
  if (!ready()) return;
  const start = revision;
  const message = makePrompt(prompt, a.value, b.value);
  try {
    await navigator.clipboard.writeText(message);
    if (start === revision)
      status.textContent = "Review prompt copied. Paste it into a chat only if you can share both messages.";
  } catch {
    if (start !== revision) return;
    status.textContent = "Clipboard unavailable. Select and copy the prompt below.";
    el("fallback").hidden = false;
    manual.value = message;
    manual.focus();
    manual.select();
  }
};
function show(item: Example) {
  for (const button of el("cases").querySelectorAll("button"))
    button.setAttribute("aria-pressed", String(button.id === item.id));
  el("caseTitle").textContent = item.id + " · " + item.title;
  el("a").textContent = item.original;
  el("b").textContent = item.rewrite;
  el("reply").textContent = item.reply;
  el("annotation").textContent = item.annotation;
}
for (const item of examples) {
  const button = document.createElement("button");
  button.id = item.id;
  button.append(part("small", item.id), item.title);
  button.onclick = () => show(item);
  el("cases").append(button);
}
show(examples[0]);
const initial = examples.find((item) => item.id === "F04")!;
a.value = initial.original;
b.value = initial.rewrite;
run();
