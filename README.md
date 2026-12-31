# DraftWise

DraftWise compares a rewritten message with the original and shows what changed in meaning, not only in wording. It is for anyone who asks an AI tool to polish a message before sending it.

**[Try it in your browser](https://haixin-zhang.github.io/DraftWise/)** · [Mobile view](docs/mobile.png)

![DraftWise comparing a timeout and an HTTP method in the browser](docs/desktop.png)

A rewrite can read better and still promise something else:

| [F02](evaluation/runs/check-prompt/F02.txt) | Message |
| --- | --- |
| Original | I **should be able to investigate** tomorrow. I'll post an update in the thread. |
| Rewrite | I **will resolve** the issue tomorrow and post an update in the thread. |

Both messages promise an update. Only the second promises a fix, so a teammate might wait instead of arranging cover.

## How it works

1. **Compare technical details.** Paste both versions and choose **Compare**. The page checks numbers, dates, links, endpoints, code names and environments. The text stays in your browser. Reordering is ignored, so two swapped values can be missed.
2. **Review the meaning.** Choose **Copy review prompt** and paste it into an AI chat to check commitments, certainty, ownership and missing context. This shares both texts with that service. Check the quotes it returns yourself.
3. **See recorded results.** **Saved examples** replays six real responses, including one scored as a miss, without calling a model.

On a Mac, the [Shortcut guide](shortcuts/README.md) explains how to build the same steps as a Quick Action.

## Evaluation

33 fictional pairs contain 36 deliberate changes and eight legitimate paraphrases. The table shows how many changes each method found.

| Method | Changes caught | High severity | Legitimate pairs flagged |
| --- | --- | --- | --- |
| Browser literals | 16/16 in six supported categories | — | 0/8 |
| Review prompt | 35/36 | 29/30 | 0/8 |
| Either web tool | 15/36 | 13/30 | 5/8 |

“Either web tool” combines two existing tools, iTextwise Meaning Guard and ThinkHard Edit Check.

**Read these results with care.** They describe this development set only. The review prompt contains example transformations matching F02, F05, F16 and F21, and its exemptions cover the kinds of paraphrase in all eight legitimate pairs. It ran once per pair. How often AI rewrites change meaning in everyday use was not measured. [Method, scoring and limitations](evaluation/README.md)

## Run locally

With Node.js 24.2 or later, the checks and the site need no installed packages. Run these commands from the repository root, then open <http://127.0.0.1:4173/DraftWise/>.

```sh
node --test core/*.test.ts site/*.test.ts evaluation/tests/*.test.ts evaluation/drift-v2/*.test.ts natural/tests/*.test.ts
node site/build.ts
node site/serve.ts
```

## Repository

| Folder | Contents |
| --- | --- |
| [core](core/) | The comparison of technical details |
| [site](site/) | The static web page |
| [prompts](prompts/CHECK-PROMPT.md) | The review prompt |
| [evaluation](evaluation/) | Cases, recorded replies and scoring |
| [natural](natural/PROTOCOL.md) | The protocol for a study of everyday rewrites |
| [writing-api](writing-api/) | The original writing service, kept for local experiments |

DraftWise began as a writing service behind an Apple Shortcut. The [project history](docs/history.md) explains how it changed.

## Licence

[MIT](LICENSE)
