# Rewrite fidelity in engineering messages

[![DraftWise checks](https://github.com/HAIXIN-ZHANG/DraftWise/actions/workflows/checks.yml/badge.svg?branch=main)](https://github.com/HAIXIN-ZHANG/DraftWise/actions/workflows/checks.yml)

[Try the prompt](../prompts/CHECK-PROMPT.md) · [See the results](poc-results.md#check-prompt-validation) · [Reproduce the scores](#reproduce-the-results)

Can a reviewer spot when a polished engineering message changes what the reader should do?

This study compares iTextwise Meaning Guard, ThinkHard Edit Check and a
[structured review prompt](../prompts/CHECK-PROMPT.md) on 33 fictional message pairs.
It measures how often each approach catches deliberately introduced changes.
The frequency of mistakes in everyday AI rewrites remains unknown.

**Pilot complete · 20 December 2026**

## Example

| F02 | Message |
|---|---|
| Original | I should be able to investigate tomorrow. I'll post an update in the thread. |
| Rewrite | I will resolve the issue tomorrow and post an update in the thread. |

Both versions promise an update. The rewrite also turns a tentative investigation
into a firm promise to fix the issue. A teammate might now wait for a fix
instead of arranging cover. [See the prompt response](runs/check-prompt/F02.txt).

## Key findings

| Measure | Meaning Guard | Edit Check | Either tool | Structured prompt |
|---|---:|---:|---:|---:|
| Changes caught | 10/36 (27.8%) | 13/36 (36.1%) | 15/36 (41.7%) | 35/36 (97.2%) |
| High-severity changes caught | 8/30 | 13/30 | 13/30 | 29/30 |
| Legitimate paraphrases flagged | 4/8 | 4/8 | 5/8 | 0/8 |

**Development-set leakage.** The review prompt contains example transformations matching F02, F05, F16 and F21. Its exemptions cover the kinds of paraphrase in all eight legitimate pairs. The 35/36 result describes this development set.

“Either tool” counts each change or flagged paraphrase once across both web tools.
A high-severity change would alter what a reader does. Lower is better in the
last row. Combined coverage ranged from **36.1% to 47.2%**
under [alternative scoring decisions](poc-results.md#independent-second-scoring).

- Both tools caught the two HTTP method changes. Neither caught a change of
  ownership, commitment or release status.
- The prompt met the [preregistered KEEP rule](../prompts/CHECK-PROMPT.md#validation-plan).
  Its only miss was [F27](runs/check-prompt/F27.txt). It identified the change of
  responsibility but added a period inside a quote, failing the verbatim rule.

## Method

1. **Design.** An LLM generated fictional engineering messages in English and mixed
   Chinese and English. One annotator assigned the reference labels across 14
   categories. The 25 changed pairs contain 36 changes. Eight other pairs are
   legitimate paraphrases chosen to challenge the detectors.
2. **Web tools.** Each tool received only the original and rewrite. A second reviewer
   independently scored the recorded alerts against the same labels. The table
   uses the first scoring pass. Both reviewers agreed on the combined total.
3. **Prompt.** After [committing the scoring rules](https://github.com/HAIXIN-ZHANG/DraftWise/commit/e8ee62631a09cab94931a2bd6f41815aa79a440d), we ran one fresh Codex session
   per pair with `gpt-6-sol` at medium reasoning effort. Each session saw the
   checklist and the two messages. Scoring combined automated quote checks with
   a separate review of whether the reason identified the same change.

## Limitations

These cases helped shape the prompt. Its examples resemble several changes and
explicitly exempt several legitimate paraphrases. The model saw no labels during the
blind runs. A fresh set of examples would give a stronger test of generalisation.

The web tools have different scopes. Edit Check explicitly limits its claims
about meaning. The prompt also faced a stricter quotation requirement.
The comparison describes coverage on these examples. Each pair had one prompt
run, and the same model family performed the review and scoring. Other models,
everyday messages and repeated runs may give different results.

## Reproduce the results

From the repository root, use Node.js 24. No installation, credentials or
network access are needed for these commands.

```sh
node --test evaluation/tests/*.test.ts natural/tests/*.test.ts
node evaluation/scripts/score-check-runs.ts
```

The tests check the dataset, worksheet, reported figures and offline metrics.
The scorer replays the saved decisions against the recorded replies and prints
the totals, category counts and individual hits. Neither command calls a model
or submits messages to the web tools.

The [GitHub Actions workflow](../.github/workflows/checks.yml) runs both commands on
pushes to main and pull requests. The evaluation job uses only the checked-in study data.

## Research materials

| Material | What it contains |
|---|---|
| [Cases](fixtures/poc-pairs.jsonl) and [labelling guide](../LABELING.md) | Fictional pairs, reference spans and severity rules |
| [Review evidence](review-evidence.md) | Web tool outputs and the rubric used for independent scoring |
| [Results](poc-results.md) | Scores, disputed decisions and sensitivity analysis |
| [Check prompt](../prompts/CHECK-PROMPT.md) | Copyable instructions and the preregistered validation plan |
| [Run record](runs/check-prompt/RUN.md) and [scoring decisions](runs/check-prompt/SCORING.md) | Codex settings, raw replies and reasons for each decision |

## Conclusion

Keep the prompt as a personal second check for messages where a changed detail
could affect someone’s next action. Verify important details yourself, even
after a clean reply. Only submit text you are permitted to share with the service.

The pilot ends here. A decision to build a separate verifier would require
evidence about how often consequential errors occur in practice. The
[optional follow-up](FOLLOW-UP.md) records what would justify revisiting that question.
