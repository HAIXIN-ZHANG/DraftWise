# DraftWise

**Write clearly. Keep your meaning.** Check whether a rewrite from any tool changed a fact, a commitment or who owns the next step.

| [F02](evaluation/runs/check-prompt/F02.txt) | Message |
| --- | --- |
| Original | I **should be able to investigate** tomorrow. I'll post an update in the thread. |
| Rewrite | I **will resolve** the issue tomorrow and post an update in the thread. |

Both drafts promise an update. Only the second promises a fix. A teammate might wait instead of arranging cover.

![DraftWise comparing a timeout and an HTTP method in the browser](docs/desktop.png)

## Try it

**[Try DraftWise](https://haixin-zhang.github.io/DraftWise/)** · [Mobile view](docs/mobile.png) · [Mac Shortcut recipe](shortcuts/README.md)

1. Paste both versions and choose **Compare**. Literal checks stay in your browser. Reordering is ignored, so swapped values can escape detection.
2. For commitments, uncertainty, ownership or missing context, choose **Copy review prompt**. Paste into a chat only if you can share both texts with that service. Review the quotes yourself.
3. **Saved examples** replays six actual responses, including a scoring miss. No model call is needed.

## Development-set results

33 fictional pairs contain 36 deliberate changes and eight legitimate paraphrases. These scores measure detection on these examples. The rate of drift in DraftWise’s own drafts is unknown.

| Method | Changes caught | High severity | Legitimate pairs flagged |
| --- | --- | --- | --- |
| Browser literals | 16/16 in six supported categories | — | 0/8 |
| Review prompt | 35/36 | 29/30 | 0/8 |
| Either web tool | 15/36 | 13/30 | 5/8 |

**Development-set leakage.** The review prompt contains example transformations matching F02, F05, F16 and F21. Its exemptions cover the kinds of paraphrase in all eight legitimate pairs. The prompt ran once per pair. It noticed the F27 ownership change but misquoted it. [Scoring and limitations](evaluation/README.md) · [Literal results and misses](core/README.md)

## Three design decisions

- Compare technical details deterministically and leave judgement about intent to a separate review.
- Keep comparison local. The page needs no account, storage or backend.
- Freeze evidence before scoring and separate new experiments from the pilot.

## Run locally

Node.js 24.2+ runs the offline checks and builds the site without installing packages. From the repository root, run the following and open [the local page](http://127.0.0.1:4173/DraftWise/).

```sh
node --test core/*.test.ts site/*.test.ts evaluation/tests/*.test.ts evaluation/drift-v2/*.test.ts natural/tests/*.test.ts
node core/pilot.ts
node evaluation/scripts/score-check-runs.ts
node site/build.ts
node site/serve.ts
```

For strict type checks and the full build, follow [the CI commands](.github/workflows/checks.yml) with pnpm 10.24.0.

## Repository map

[Literal checker](core/) · [Static page](site/) · [Prompt](prompts/CHECK-PROMPT.md) · [Pilot](evaluation/) · [Apple and chat study](natural/PROTOCOL.md) · [DraftWise drift protocol](evaluation/drift-v2/PROTOCOL.md)

## History

DraftWise began as an Apple Shortcuts editing service. The [project history](docs/history.md) tracks its retirement and the move to studying what changes during a rewrite. The [optional writing API](writing-api/) remains available for local experiments.
