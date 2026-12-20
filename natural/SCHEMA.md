# Study data format

Each of the five JSONL files starts empty. Append one UTF-8 JSON object per line, without comments or a header. Preserve the original strings, including whitespace and punctuation. Escape internal newlines in JSON. Use a timezone-qualified ISO 8601 timestamp with seconds for each time field. Record the actual time of the action. Times are compared as instants.

## originals.jsonl

- `id` is a unique ID from N01 through N40.
- `channel` is one of `slack`, `status`, `pr`, `explanation`. Use all four.
- `lang` is `en` or `mixed` (Chinese and English). At least eight originals must be mixed.
- `text` is my fictional message. `writtenAt` records when I wrote it.

## rewrites.jsonl

- `originalId` refers to an original. Use exactly one `id` per captured original and tool.
- For `tool` = `apple-professional`, append `-apple` to the original ID. Set `prompt` to JSON null for the built-in preset.
- For `tool` = `chat`, append `-chat`. Store the exact instruction from [the protocol](PROTOCOL.md) in `prompt`, excluding the original text.
- `app` and `osVersion` are non-empty strings. `modelShown` is the visible model name, or JSON null if none is shown.
- `text` is the verbatim output. `capturedAt` records when I captured it.

## labels.jsonl and relabels.jsonl

- `rewriteId` refers to a captured rewrite. One record per rewrite per pass. Only captured IDs in [the fixed subset](relabel-subset.txt) enter the second pass.
- `labeledAt` records when I made this judgement. `noChange` is a boolean, true exactly when `changes` is an empty array.
- Each entry in `changes` has four string fields, `category`, `severity`, `originalSpan` and `rewriteSpan`. Apply [LABELING.md](../LABELING.md) for categories, severity and verbatim span conventions. Preserve the initial array order. Each entry counts as one change.

## tool-results.jsonl

- One record per `rewriteId` and `tool` (`MG` or `EC`). `capturedAt` records the first time the result was seen. `rawSummary` is the non-empty text of the observed outcome, including outcomes with zero alerts.
- `caughtChangeIndexes` is an array of distinct zero-based integers indexing the **initial** changes array. Credit a specifically identified discrepancy once per tool. Ignore generic word highlighting. Use an empty array when nothing was caught.
- `falseAlerts` is the non-negative integer count of distinct incorrect warnings. On unchanged rewrites it counts all substantive warnings. Ignore neutral diffs. A failed or unavailable comparison has no result row and remains incomplete.

## Deviations and completeness

Append one line per missing capture using the literal structure `- Missing <rewriteId> | <reason>`, replacing the placeholders. Only a documented omission of an uncaptured rewrite reduces the target. Keep all 40 originals. Other entries are dated prose describing what changed and why. Corrections do not silently change the frozen scores.

The final decision requires all originals, at least one capture, all remaining target captures, initial labels, eligible relabels and both tool results for every captured rewrite. Blinding fails if either pass contains a label later than the earliest result. Commit history establishes the order for timestamp ties. Until complete, counts describe the rows available and missing observations are never credited as misses or unchanged rewrites.
