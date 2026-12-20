# Rewrite fidelity in engineering messages

How often do AI rewrites change technical details, certainty, commitments or ownership?
Which changes do iTextwise Meaning Guard and ThinkHard Edit Check catch?

These 33 fictional pairs are hand-authored, including the five illustrative cases,
20 more changed pairs and eight legitimate paraphrases. Seven use Chinese and English.
The set tests detection on chosen cases. Estimating how often AI makes these mistakes
would require an independent sample of actual rewrites, including unchanged ones.

## Manual study

1. Read [the labelling guide](LABELING.md). Use [the pairs](fixtures/poc-pairs.jsonl) in file order.
2. Paste only the decoded original and rewrite into each tool. Keep IDs, labels and notes out.
3. Record each tool's findings before consulting the expected labels, then score them in
   [the worksheet](poc-results.md). Both tools are scored by hand.

## Offline validation

Use Node 24 with built-in TypeScript stripping. No installation is required.

```sh
node --test tests/*.test.ts
```

The tests check fixture and worksheet consistency only. A fidelity checker, rewrite UI,
server, Shortcuts, SDK, deployment and any API use are out of scope.
