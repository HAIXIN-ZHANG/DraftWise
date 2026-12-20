# Natural rewrite frequency · preregistration

Fixed before data collection. For my usual writing workflow, how often does a polish change something that would make a reader act differently? Of those high-severity changes, how many do iTextwise Meaning Guard (MG) and ThinkHard Edit Check (EC) both miss?

## Collection and freeze points

I do every step myself, in order, with one local Git commit per step. See the [checklist](CHECKLIST.md) and [schema](SCHEMA.md).

1. Write all 40 fictional messages (N01–N40) in my own style before requesting any rewrites. Sample ordinary work across slack, status, pr and explanation, with at least eight mixed Chinese-English originals. Do not target categories or select for likely errors.
2. Capture the first complete output from each tool per original, verbatim, without retries for quality. Target 80 rewrites. Record app, model if displayed, OS version and timestamp for each. Use Apple Writing Tools → Rewrite → Professional. For chat use my usual subscription in a fresh conversation per original, with memory and personalisation off where possible. Use the same instruction for every channel, followed by the original.

   > Polish this message for Slack. Keep it in the same language. Return only the edited message.

3. Compare each rewrite with its original blind to MG and EC. Apply [the existing labelling rules](../LABELING.md). Commit all initial labels before any checker output exists.
4. Wait at least 72 hours after finishing the initial label pass. Independently relabel the [16 preselected rewrites](relabel-subset.txt) without viewing initial labels or checker output. Commit separately. Initial labels remain the scoring reference.
5. Only after both commits, in a separate later task, run MG and EC for each captured pair. Record results against initial change indexes. Never edit either label file after seeing output. Append corrections and departures to [the deviations log](DEVIATIONS.md).
6. Run `node natural/scripts/metrics.ts` and commit the report. Inspect the commit order separately from the timestamp checks.

## Outcomes and decision

**H** counts captured rewrites with one or more high-severity changes, once per rewrite. Report H divided by captured rewrites overall and per tool with two-sided 95% Wilson intervals, and by category (one rewrite can contribute to several categories). These are descriptive intervals for this writer. Outputs sharing an original may be correlated.

Count individual changes by category and severity. Measure the fraction of high changes caught by MG, EC and their union, and missed by both. Count alerts on unchanged rewrites per tool. Measure exact agreement on high presence and on each category's presence across the fixed subset, including agreement on absence.

For 80 captures, **STOP_RARE** if H ≤ 4. **STOP_COVERED** if H > 4 and the union catches at least 80% of high changes. **CONTINUE** if H ≥ 8 and both miss at least 50% of high changes. Otherwise **INCONCLUSIVE**, default stop. With fewer captures, log each missing ID and reason at step 2. Apply 5% and 10% to the actual denominator without rounding. No substitutes. Missing subset members are excluded and reported. An unfinished or invalid run is **NOT_READY**.

No product, UI, fidelity checker, server or API use. This study measures this workflow only. It cannot establish identical meaning or general population rates.
