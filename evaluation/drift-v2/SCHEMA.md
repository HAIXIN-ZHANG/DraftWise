# Drift v2 data contract

Mixed messages must include both Han characters and English letters. The validator checks these scripts. The author checks that the wording really uses both languages.

One UTF-8 JSON object per line. No blank rows. Use UTC timestamps with milliseconds such as `2026-01-01T12:00:00.000Z`. Each stage has one row per ID D01 through D60 except the manifest and fixed relabel subset.

| File | Fields |
| --- | --- |
| originals.jsonl | `id`, `lang` (en or mixed), `text` (nonblank, ≤8,000 UTF-16 code units). |
| freeze.jsonl | One machine-written row. `originalsHash` (SHA-256 of the exact file), `promptHash` (SHA-256 of the UTF-8 developer prompt), `frozenAt`. |
| drafts.jsonl | `id`, `text`, actual `model`, `promptHash`, `capturedAt`, integer `inputTokens` and `outputTokens` from the successful response, `latencyMs` across attempts, `attempts` (1 or 2). Failed attempt usage may be unavailable. |
| labels.jsonl | `id`, `labeledAt`, `changes` array. Use an empty array when no change qualifies. |
| relabels.jsonl | Same shape, only the 12 IDs fixed in the [protocol](PROTOCOL.md). |

Each change has `category` from [the guide](../../LABELING.md), `severity` (high, medium or low), `originalSpan` and `rewriteSpan` copied verbatim. Only an added claim has an empty original span. Only dropped content has an empty rewrite span.
