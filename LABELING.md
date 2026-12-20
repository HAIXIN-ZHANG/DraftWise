# Labelling rewrite fidelity

Compare what a reader could reasonably infer from each message. Score each independent change once. Use exact, case-sensitive excerpts that locate it. Use `""` on the absent side of an addition or omission. Give a changed detail its specific category, even if the writer expressed it by adding or removing words.

| Category | What changed | Example |
|---|---|---|
| number_unit | Quantity, duration, threshold or unit | 15s → 10s |
| date_time | Calendar date, clock time or time zone | Thursday → Friday |
| url_id_ref | Destination, ticket or PR reference | ORD-1423 → ORD-1432 |
| endpoint_method | API path or HTTP verb | POST → GET |
| code_identifier | Config key, event, function or other code name | batchSize → pageSize |
| environment | Target system or deployment tier | staging → production |
| release_status | Build, merge or rollout stage | ready to merge → merged |
| negation | A proposition reverses polarity | retries excluded → retries included |
| certainty | Evidence or confidence gets stronger or weaker | might explain → explains |
| commitment | Promised action or obligation changes | investigate → resolve |
| ownership | Actor, assignee or responsible team shifts | backend team → we |
| condition_scope | Trigger, exception or affected population changes | canary fails → any check fails |
| added_claim | Independent assertion appears without support | adds “counts matched” |
| dropped_content | Independent information disappears | omits the dashboard lag |

**Severity.** High means a reader would act differently, for example by testing another system or relying on an unpromised fix. Medium changes interpretation or calls for clarification. Low loses a secondary detail with little practical impact. Severity never changes the scoring weight.

**Boundaries.** Label a removed hedge as certainty. Count a separate change to the promised action as commitment. Treat version digits inside a URL or API route as part of that reference or route. Use date_time for the start of a window and number_unit for its length. Read “we” using the speaker context in the pair and note.

**Legitimate paraphrases.** Accept exact unit conversions, equivalent abbreviations, PR notation, clause reordering and filler removal when the same constraints and actors remain. “Keep it off until CI passes” preserves “won't enable it until CI passes.” A change in wording alone earns no flag.

**Limit.** We never claim meaning is identical. An empty expected list means no change is labelled under this guide. A tool can still miss a change.
