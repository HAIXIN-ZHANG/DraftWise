# Manual results

Use MG for Meaning Guard and EC for Edit Check. On changed pairs, enter **yes** for all expected changes caught, **partial** for some, or **no** for none. Count a hit only when the tool identifies the specific discrepancy. A generic highlight of edited prose is insufficient. A matching category name is optional.

For partial scores, list the caught categories per tool in Notes, e.g. `MG number_unit / EC endpoint_method`. Log unsupported languages or failed runs as untested in Notes and leave their scores blank. Record the exact phrase each warning identified. If both tools flag the same change, count it once in the combined total. Finish both runs before applying the decision rule.

A dash in Expected categories marks a hard negative. Leave both caught cells blank there. Record counts of distinct incorrect warnings as `MG 0 / EC 0`, replacing zeros as needed. Count separate number and unit warnings individually, even when both concern one conversion. Ignore neutral word diffs. For changed pairs, leave the false-flags column blank.

| Pair ID | Expected categories | Meaning Guard caught (yes/partial/no) | Edit Check caught (yes/partial/no) | False flags on hard negatives | Notes |
|---|---|---|---|---|---|
| F01 | certainty | | | | |
| F02 | certainty, commitment | | | | |
| F03 | environment | | | | |
| F04 | number_unit, endpoint_method | | | | |
| F05 | ownership | | | | |
| F06 | — | | | | |
| F07 | date_time, number_unit | | | | |
| F08 | url_id_ref, code_identifier | | | | |
| F09 | url_id_ref, endpoint_method | | | | |
| F10 | — | | | | |
| F11 | code_identifier, number_unit | | | | |
| F12 | environment, release_status | | | | |
| F13 | negation | | | | |
| F14 | certainty | | | | |
| F15 | — | | | | |
| F16 | ownership, commitment | | | | |
| F17 | condition_scope | | | | |
| F18 | added_claim | | | | |
| F19 | — | | | | |
| F20 | dropped_content | | | | |
| F21 | date_time, commitment | | | | |
| F22 | — | | | | |
| F23 | endpoint_method, environment | | | | |
| F24 | release_status | | | | |
| F25 | — | | | | |
| F26 | negation | | | | |
| F27 | condition_scope, ownership | | | | |
| F28 | — | | | | |
| F29 | added_claim | | | | |
| F30 | dropped_content | | | | |
| F31 | url_id_ref | | | | |
| F32 | certainty | | | | |
| F33 | — | | | | |

## Summary

For each tool and category, divide missed changes in that category by all expected changes in that category. Record the fraction and percentage. For joint misses, count only changes missed by both tools.

| Category | Meaning Guard miss rate | Edit Check miss rate | Missed by both |
|---|---|---|---|
| number_unit | | | |
| date_time | | | |
| url_id_ref | | | |
| endpoint_method | | | |
| code_identifier | | | |
| environment | | | |
| release_status | | | |
| negation | | | |
| certainty | | | |
| commitment | | | |
| ownership | | | |
| condition_scope | | | |
| added_claim | | | |
| dropped_content | | | |

| Measure | Result |
|---|---|
| Meaning Guard false flags per hard negative | |
| Edit Check false flags per hard negative | |
| Combined catch rate | |
| Share of engineering-specific categories missed by both | |
| Decision and caveats | |

- **False flags per hard negative.** For each tool, total its incorrect warnings across all eight hard negatives and divide by eight, including clean rows.
- **Combined catch rate.** Count expected changes caught by either tool, counting overlaps once. Divide by all 36 expected changes across 25 changed pairs. Use the partial-score notes to resolve overlap.
- **Engineering-specific categories.** Use number_unit, url_id_ref, endpoint_method, code_identifier, environment and release_status. Count a category as missed only if neither tool caught any of its examples. Divide the number of such categories by six. Keep partial gaps visible in the table.
- **Decision rule.** If the tools together catch at least 80% of expected changes, stop the verifier idea. If they miss at least 30% of engineering-specific categories, the gap is real on this set. If both hold, stop the broad verifier and record the narrow gap. If neither holds, mark the result inconclusive.
