export const emptyMessage = "No literal differences found. Meaning was not checked.";
export const categories = [
  "number_unit",
  "date_time",
  "url_id_ref",
  "endpoint_method",
  "code_identifier",
  "environment",
] as const;
export type Category = (typeof categories)[number];
export type Finding = { category: Category; original: string; rewrite: string; reason: string };

type Rule = { category: Category; name: string; pattern: RegExp; key?: (value: string) => string };
const lower = (s: string) => s.toLowerCase();
const environments: Record<string, string> = {
  prod: "production",
  dev: "development",
  stage: "staging",
  生产环境: "production",
  预发布环境: "staging",
  测试环境: "test",
  开发环境: "development",
};
const units: Record<string, [string, number]> = {
  ms: ["ms", 1],
  millisecond: ["ms", 1],
  毫秒: ["ms", 1],
  s: ["ms", 1000],
  sec: ["ms", 1000],
  second: ["ms", 1000],
  秒: ["ms", 1000],
  min: ["ms", 60000],
  minute: ["ms", 60000],
  分钟: ["ms", 60000],
  h: ["ms", 3600000],
  hour: ["ms", 3600000],
  小时: ["ms", 3600000],
  b: ["bytes", 1],
  byte: ["bytes", 1],
  kib: ["bytes", 1024],
  mib: ["bytes", 1048576],
  gib: ["bytes", 1073741824],
  kb: ["bytes", 1000],
  mb: ["bytes", 1000000],
  gb: ["bytes", 1000000000],
  tib: ["bytes", 1099511627776],
  tb: ["bytes", 1000000000000],
  rows: ["rows", 1],
  row: ["rows", 1],
  行: ["rows", 1],
};
function numeric(raw: string) {
  const [, integer, decimal = "", suffix] = raw.replaceAll(",", "").match(/^([+-]?\d+)(?:\.(\d+))?\s*(.*)$/)!;
  const unit = lower(suffix);
  const [kind, factor] = units[unit] ?? units[unit.replace(/s$/, "")] ?? [unit, 1];
  // Compare exact decimal quantities without rounding large IDs through a float.
  const bitsPerUnit = kind === "bytes" && !suffix.endsWith("b") ? 8 : 1;
  const digits = BigInt(integer + decimal) * BigInt(factor) * BigInt(bitsPerUnit);
  if (digits === 0n) return kind + ":0";
  const scaled = digits.toString();
  let trim = 0;
  while (trim < decimal.length && scaled[scaled.length - trim - 1] === "0") trim++;
  return kind + ":" + scaled.slice(0, scaled.length - trim) + "/" + (decimal.length - trim);
}
const rules: Rule[] = [
  {
    category: "url_id_ref",
    name: "URL",
    pattern: /https?:\/\/[^\s\p{Script=Han}，。；、：！？<>"‘’“”\x60]+/iu,
  },
  { category: "code_identifier", name: "Code identifier", pattern: /\x60[^\x60\n]+\x60/ },
  {
    category: "url_id_ref",
    name: "PR reference",
    pattern: /\b(?:PR|pull\s+request)\s*#?\d+\b/i,
    key: (s) => s.match(/\d+/)![0],
  },
  { category: "url_id_ref", name: "Ticket", pattern: /\b[A-Z][A-Z\d_]*-\d+\b|#\d+\b/ },
  {
    category: "endpoint_method",
    name: "API path",
    pattern: /(?<![\w/])\/[a-zA-Z0-9_:{.~-][\w\-.:/~{}?=&%+]*/,
  },
  {
    category: "endpoint_method",
    name: "HTTP method",
    pattern: /\b(?:GET|POST|DELETE|PUT|HEAD|OPTIONS|PATCH|TRACE|CONNECT)\b/,
  },
  {
    category: "environment",
    name: "Environment",
    pattern:
      /\b(?:prod(?:uction)?|stag(?:e|ing)|dev(?:elopment)?|qa|test|uat|sandbox|local)\b|(?:预发布|生产|测试|开发)环境/i,
    key: (s) => environments[lower(s)] ?? lower(s),
  },
  {
    category: "date_time",
    name: "Timestamp",
    pattern: /\b\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d+)?)?(?:Z|[+-]\d\d:?\d\d)?\b/i,
    key: lower,
  },
  {
    category: "date_time",
    name: "Date",
    pattern:
      /\b(?:\d{4}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}[-/]\d{1,2}[-/]\d{4}|(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{1,2}(?:,\s*\d{4})?)\b|\d{1,2}月\d{1,2}日/i,
    key: lower,
  },
  {
    category: "date_time",
    name: "Day",
    pattern:
      /\b(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|today|yesterday|tomorrow)\b|(?:周|星期)[一二三四五六日天]|今天|昨天|明天/i,
    key: lower,
  },
  {
    category: "date_time",
    name: "Time",
    pattern:
      /\b(?:\d{1,2}:\d{2}(?::\d{2})?(?:\s*[ap]m)?|\d{1,2}\s*[ap]m)(?:\s*(?:UTC|GMT|PST|PDT|EST|EDT|CET|AEST|AWST)(?:[+-]\d\d?(?::\d\d)?)?)?\b/i,
    key: (s) => lower(s).replace(/\s/g, ""),
  },
  {
    category: "number_unit",
    name: "Quantity",
    pattern:
      /(?<![\w])[-+]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?(?:[ \t]*(?:%|分钟|毫秒|小时|秒|行|(?:milliseconds?|ms|s|secs?|seconds?|min(?:ute)?s?|h|hours?|[kmgt]?i?b|bytes?|rows?|requests?|users?|retries|days?|rpm|rps|mbps|kg|km)\b))?/i,
    key: numeric,
  },
];
type Token = { quote: string; key: string; offset: number };
// Earlier rules own their spans, so a URL or path never yields a second version number.
function scan(text: string) {
  const occupied = new Uint8Array(text.length);
  return rules.map((rule) => {
    const tokens: Token[] = [];
    const re = new RegExp(rule.pattern.source, rule.pattern.flags + "g");
    for (const match of text.matchAll(re)) {
      let quote = match[0];
      if (rule.name === "URL" || rule.name === "API path") quote = quote.replace(/[.,;!?):\]]+$/u, "");
      const end = match.index + quote.length;
      if (occupied.subarray(match.index, end).includes(1)) continue;
      occupied.fill(1, match.index, end);
      tokens.push({ quote, key: rule.key?.(quote) ?? quote, offset: match.index });
    }
    return tokens;
  });
}
// Multiset subtraction preserves duplicates. Residual matches are paired by kind in reading order.
function unmatched(a: Token[], b: Token[]) {
  const counts = new Map<string, number>();
  for (const t of b) counts.set(t.key, (counts.get(t.key) ?? 0) + 1);
  return a.filter((t) => {
    const n = counts.get(t.key) ?? 0;
    if (!n) return true;
    counts.set(t.key, n - 1);
    return false;
  });
}
export function compare(original: string, rewrite: string): Finding[] {
  const before = scan(original),
    after = scan(rewrite);
  const out: (Finding & { offset: number })[] = [];
  rules.forEach(({ category, name }, i) => {
    const left = unmatched(before[i], after[i]),
      right = unmatched(after[i], before[i]);
    for (let k = 0; k < Math.max(left.length, right.length); k++) {
      const a = left[k],
        b = right[k];
      out.push({
        category,
        original: a?.quote ?? "",
        rewrite: b?.quote ?? "",
        reason: name + (a && b ? " changed." : a ? " removed." : " added."),
        offset: a?.offset ?? b.offset,
      });
    }
  });
  return out
    .sort((a, b) => a.offset - b.offset)
    .map(({ category, original, rewrite, reason }) => ({ category, original, rewrite, reason }));
}
