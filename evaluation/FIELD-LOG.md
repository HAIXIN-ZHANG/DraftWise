# Private field log template

Optional. To keep a log, copy this file to `FIELD-LOG.local.md` in the repository
root (ignored by Git), or keep a private copy outside the checkout. Leave this
template empty. Never record message text, names, ticket numbers or excerpts.

Record one row per message checked with the [prompt](../prompts/CHECK-PROMPT.md).
Use only the six fields below.

| Date | Channel | Rewriter | Outcome | Categories (severity) | Finding correct? |
|---|---|---|---|---|---|

- **Date** — YYYY-MM-DD.
- **Channel** — `slack`, `status`, `pr` or `explanation`.
- **Rewriter** — `apple`, `chat` or `skilldock-polish`.
- **Outcome** — `none` for no warning, `real` for at least one confirmed change
  you would have sent by mistake, or `false` if every warning was unwarranted.
- **Categories (severity)** — use [category names and severities](../LABELING.md)
  for confirmed changes only. Enter `n/a` if there were none.
- **Finding correct?** — `yes` for all correct, `partly` for a mix of correct and
  incorrect warnings, `no` for all incorrect, or `n/a` when there was no warning.

The log tracks useful catches among messages you chose to check. Selection and
undetected changes prevent it from estimating the error rate across all rewrites.
See the [follow-up rules](FOLLOW-UP.md) for when to revisit the study.
