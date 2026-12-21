# DraftWise

[![DraftWise checks](https://github.com/HAIXIN-ZHANG/DraftWise/actions/workflows/checks.yml/badge.svg?branch=main)](https://github.com/HAIXIN-ZHANG/DraftWise/actions/workflows/checks.yml)

[Writing API](writing-api/) · [Review prompt](prompts/CHECK-PROMPT.md) · [Study results](evaluation/) · [Reproduce the scores](#run-the-checks)

I built DraftWise to polish messages from Apple Shortcuts. Then I wanted to know how easily a better-sounding sentence could hide a different promise.

| | Message |
|---|---|
| Original | I **should be able to investigate** tomorrow. I'll post an update in the thread. |
| Rewrite | I **will resolve** the issue tomorrow and post an update in the thread. |

Both versions promise an update. Only the second promises a fix. Someone reading it might decide to wait instead of arranging cover. [See how the reviewer handled this case](evaluation/runs/check-prompt/F02.txt).

## From rewriting to review

1. **Rewrite.** The [TypeScript and Express API](writing-api/src/app.ts) accepts text and editing preferences at `POST /polish`. It authenticates the caller, shares identical in-flight requests and falls back to another model on retryable errors. The standalone service is retired. Its source and mocked tests are here for local use.
2. **Review.** Paste the original and the draft into the [review prompt](prompts/CHECK-PROMPT.md) to check details such as ownership, dates and HTTP methods. Review is a separate manual step. Check the quoted passages before sending.
3. **Measure.** The [pilot](evaluation/) compares two web tools and the prompt on 33 fictional English and mixed Chinese-English pairs. The [reference labels](LABELING.md) cover 14 categories.

## What did the reviewers catch?

| On the 33 pilot pairs | Either web tool | Review prompt |
|---|---:|---:|
| Deliberate changes caught | 15/36 | 35/36 |
| High-severity changes caught | 13/30 | 29/30 |
| Legitimate paraphrases flagged | 5/8 | 0/8 |

The web column counts an alert from iTextwise Meaning Guard or ThinkHard Edit Check once. The prompt missed [one ownership change](evaluation/runs/check-prompt/F27.txt) under the verbatim quote rule.

These examples helped shape the prompt. The scores describe detection on this development set. The pilot used constructed pairs, so it cannot tell us how often the writing API changes meaning in everyday use. The [follow-up study](evaluation/FOLLOW-UP.md) has no observations yet.

## Run the checks

With Node.js 24, reproduce the results offline using the saved replies. No installation or credentials are required for this step.

```sh
node --test evaluation/tests/*.test.ts natural/tests/*.test.ts
node evaluation/scripts/score-check-runs.ts
```

For the API, use pnpm 10.24.0 from the repository root.

```sh
cd writing-api
pnpm install --frozen-lockfile --ignore-scripts
pnpm run check
pnpm run build
```

The API tests exercise the OpenAI SDK with simulated HTTP responses. A live rewrite sends text to OpenAI and may incur charges. CI runs the checks and build only.

[Method and limitations](evaluation/README.md#limitations) · [Detailed scoring](evaluation/poc-results.md) · [Project history](docs/history.md)
