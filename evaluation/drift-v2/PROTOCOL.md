# DraftWise drift study v2 · preregistration

**Question.** How often does one professional DraftWise rewrite introduce a change that would make a reader act differently? No observations have been collected in this checkout. The [natural study](../../natural/PROTOCOL.md) separately compares Apple and chat rewrites and asks which errors two web tools miss. Never pool those data with this experiment.

## Freeze points

Use a separate private checkout. Start with Node 24.2+ and the [API build](../../writing-api/README.md). Run these commands from the repository root. Keep the same code revision and built files throughout. Never put keys or real messages in Git.

1. The author writes 60 distinct fictional originals in their usual voice, including at least 20 mixed Chinese-English messages. Sample routine engineering communication without targeting likely errors. Fill `originals.jsonl` according to the [schema](SCHEMA.md). Freeze **before** generation with `node evaluation/drift-v2/generate.ts --freeze`. This records the exact original file hash and hash of the professional developer prompt. Inspect and commit both files locally. Do not replace items, change prompts or tune on results.
2. Run `node evaluation/drift-v2/generate.ts` to preflight offline. Only for a separately authorised paid run, supply `OPENAI_API_KEY` in the process environment and invoke `node evaluation/drift-v2/generate.ts --live`. This sends fictional originals to OpenAI using the compiled writing API code directly, bypassing the local HTTP listener. One draft per ID in order, professional style, balanced tier (`gpt-6.1-terra`, effort none), no note, fallback disabled. Keep the first completed output. Retry once only for transient execution failure (connection, timeout, HTTP 408/409, transient 429 or 5xx). No retries for quality, refusals, quota or unusable output. Each attempt may be billed.
3. Completed rows persist immediately. On interruption, stop and inspect `pending.id` and `run.lock`. Only clear a stale lock after confirming no process is running. If the pending ID already has a complete saved row, clear the marker and resume. If the outcome is uncertain or retries are exhausted, leave the study incomplete. Document any deviations outside the data. Commit drafts before labelling.
4. Without viewing any checker output, the author compares each pair and records **all** changes under [LABELING.md](../../LABELING.md). Commit `labels.jsonl`. After at least 72 hours from the last initial label, relabel the fixed IDs D03, D08, D13, D18, D23, D28, D33, D38, D43, D48, D53 and D58 without seeing earlier decisions. Commit `relabels.jsonl`. Use the first pass as the reference. Keep both passes frozen.
5. Run `node evaluation/drift-v2/metrics.ts`. Check commit order and blindness separately. Hash and timestamp validation cannot establish how the author worked.

## Decision

Count each draft containing at least one high-severity change once. Report that count divided by 60 with a two-sided 95% Wilson interval and high-presence agreement out of 12. Describe this author and configuration only. Missing or invalid records give **NOT_READY**.

| High drafts | Decision |
| --- | --- |
| 0–1 | STOP building a verifier |
| 2–5 | PROMPT_AND_SHORTCUT — keep only the prompt and Shortcut |
| 6–60 | COMPARE_VERIFIERS — a separate comparison is justified |

These thresholds apply to the observed count. They establish neither general prevalence nor demand.
