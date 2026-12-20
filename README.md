# Rewrite fidelity in engineering messages

How often do AI rewrites change technical details, certainty, commitments or ownership in engineering messages? Which of those changes do free checkers catch?

**Status (2026-12-20): pilot closed, check prompt KEEP, project paused.** No deadline and nothing to maintain. It has no dependencies, servers, schedules or API keys. The archived DraftWise-AI repository stays archived. This is a personal study, not a product.

## Use it now

Paste the [rewrite check prompt](CHECK-PROMPT.md) into your usual chat app after polishing a message that matters. If you use it on real work, add one row to the [field log](FIELD-LOG.md). Record only the date, channel and outcome, never the message text.

## What the pilot found

The [scored worksheet](poc-results.md) covers 33 hand-authored fictional pairs: 25 with 36 seeded changes and 8 legitimate paraphrases. A second reviewer re-scored them independently.

- iTextwise Meaning Guard and ThinkHard Edit Check together caught 15 of the 36 seeded changes (41.7%). Under alternative scoring the share ranges from 38.9% to 47.2%. They caught most numbers, dates, ticket and PR references, HTTP methods and dropped sentences.
- Neither tool caught any code identifier, release status, commitment, ownership, condition or added-claim change. They caught only one of three environment changes.
- At least one tool warned on 5 of the 8 legitimate paraphrases. Meaning Guard also reported "meaning kept" on five pairs with high-severity changes.
- In [33 blind Codex runs](poc-results.md#check-prompt-validation), the prompt caught 35/36 changes (29/30 high severity) and flagged 0/8 legitimate paraphrases, meeting the preregistered KEEP rule on this development set.
- Limits: the changes were seeded and dense, the cases were LLM-authored and one person labelled them. The pilot measures coverage on chosen cases. It does not measure how often real rewrites go wrong or whether anyone needs a tool.

## Keep it going (all optional)

| When | What | Effort |
|---|---|---|
| Whenever a message matters | Run the check prompt and add a row to the field log | Seconds |
| A free weekend | Run the preregistered [natural frequency study](natural/PROTOCOL.md) by following its [checklist](natural/CHECKLIST.md) | About 5–6 hours |

**Resume and stop rules**

- Run the natural study sooner if the field log shows three or more `real` high-severity catches within two months.
- When the natural study reports STOP_RARE, STOP_COVERED or INCONCLUSIVE, write one line here and consider the project done.
- Only a CONTINUE result justifies building anything. That means a small deterministic checker for the missed literal categories, measured against the same data, and still not a product.
- If nothing has happened in three months, the project is simply done. The prompt keeps working without upkeep.

## Files

| Path | Purpose |
|---|---|
| [LABELING.md](LABELING.md) | The 14 categories, severity and paraphrase rules |
| [fixtures/poc-pairs.jsonl](fixtures/poc-pairs.jsonl) | Pilot pairs and reference labels |
| [poc-results.md](poc-results.md) | Scored pilot and independent second scoring |
| [claude-review.md](claude-review.md) | Unscored evidence packet given to the second reviewer |
| [CHECK-PROMPT.md](CHECK-PROMPT.md) | Copyable checklist and preregistered validation plan |
| [runs/check-prompt/](runs/check-prompt/RUN.md) | Raw replies, settings and manual scoring decisions |
| [FIELD-LOG.md](FIELD-LOG.md) | Content-free usage log |
| [natural/](natural/PROTOCOL.md) | Preregistered natural frequency study, with empty data files and an offline metrics script |

## Offline validation

Use Node 24 with built-in TypeScript stripping. No installation is required.

```sh
node --test tests/*.test.ts natural/tests/*.test.ts
node scripts/score-check-runs.ts
```

```sh
node natural/scripts/metrics.ts
```

The tests check fixture, worksheet and metrics consistency. A rewrite UI, server, Shortcuts, SDK, deployment and any API use are out of scope.
