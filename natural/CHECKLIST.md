# Collection checklist

Run commands from the repository root. Before each commit, stage only the named files and any new entries in `natural/DEVIATIONS.md`. Review the staged diff and leave the PoC files alone. Check progress at any time with `node natural/scripts/metrics.ts`. Expect NOT_READY until the last comparison is recorded.

1. Write all 40 originals. Check the channel mix and mixed-language minimum. Stage `natural/originals.jsonl`.
   `git commit -m "1. Freeze the 40 natural-study originals"`
2. Follow [the protocol](PROTOCOL.md) for both tools. Log missing captures now. Stage `natural/rewrites.jsonl`.
   `git commit -m "2. Freeze natural-study rewrite captures"`
3. Label every capture without MG or EC output. Stage `natural/labels.jsonl`.
   `git commit -m "3. Freeze blind first-pass labels"`
4. Wait at least 72 hours after completing step 3. Hide first-pass labels and relabel the preselected subset. Stage `natural/relabels.jsonl`.
   `git commit -m "4. Freeze independent subset relabels"`
5. In a separate later task, verify the two label commits precede all MG and EC output. Compare each pair with both tools and stage `natural/tool-results.jsonl`. Never revise the frozen labels.
   `git commit -m "5. Record blind-study MG and EC observations"`
6. Run `node natural/scripts/metrics.ts`. Resolve incomplete data or document deviations. When ready, save the output with `node natural/scripts/metrics.ts > natural/report.txt` and stage `natural/report.txt`.
   `git commit -m "6. Record the preregistered natural-study results"`
