# Field log

Add one row each time you run the [check prompt](CHECK-PROMPT.md) on a real message before sending it. This takes about ten seconds. **Never record message text, names, tickets or anything else from the message itself.** Record only the date, the channel, the outcome, the categories and whether the finding was right.

Over time this answers the question the pilot could not answer: how often real rewrites in your own work actually change something that matters.

| Date | Channel | Rewriter | Outcome | Categories (severity) | Finding correct? |
|---|---|---|---|---|---|

- **Channel:** slack, status, pr or explanation.
- **Rewriter:** apple, chat or skilldock-polish.
- **Outcome:** `none` (nothing flagged), `real` (a change you would have sent by mistake) or `false` (flagged, but fine).
- **Finding correct?** `yes`, `no` or `partly`. Write `n/a` when nothing was flagged.

Count the `real` rows once a month at most. See the README for the resume and stop rules.
