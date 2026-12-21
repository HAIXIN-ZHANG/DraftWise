# Rewrite fidelity pilot results

The [web tool worksheet](#web-tool-worksheet) and [prompt validation](#check-prompt-validation) use the same fictional cases. The web tools were scored first. The prompt was designed with those results in mind.

## Web tool worksheet

Use MG for Meaning Guard and EC for Edit Check. On changed pairs, enter **yes** for all expected changes caught, **partial** for some, or **no** for none. Count a hit only when the tool identifies the specific discrepancy. A generic highlight of edited prose is insufficient. A matching category name is optional.

For partial scores, list the caught categories per tool in Notes, e.g. `MG number_unit / EC endpoint_method`. Log unsupported languages or failed runs as untested in Notes and leave their scores blank. Finish both runs before applying the decision rule.

A dash in Expected categories marks a hard negative. Leave both caught cells blank there. Record counts of distinct incorrect warnings as `MG 0 / EC 0`, replacing zeros as needed. Ignore neutral word diffs. For changed pairs, leave the false-flags column blank.

| Pair ID | Expected categories | Meaning Guard caught (yes/partial/no) | Edit Check caught (yes/partial/no) | False flags on hard negatives | Notes |
|---|---|---|---|---|---|
| F01 | certainty | no | yes | | MG flagged a missing negative without isolating the change in certainty. EC explicitly contrasted “haven't confirmed” with “is causing” (credited despite the negation label). EC also wrongly reported Redis missing. |
| F02 | certainty, commitment | no | no | | MG retained tomorrow. EC found no comparable details. Neither flagged the firmer promise or the switch from investigating to resolving. |
| F03 | environment | no | no | | MG found no facts to check. EC reported no change. Both missed staging → production. |
| F04 | number_unit, endpoint_method | partial | yes | | MG endpoint_method only (POST missing). EC caught 15 → 10 and POST → GET, labelling the latter as a name change. |
| F05 | ownership | no | no | | MG found no facts to check. EC reported no change. Neither flagged the shift from the backend team to the speaker’s group. |
| F06 | — | | | MG 0 / EC 0 | MG found no facts to check. EC matched one detail. Neither warned on 5s → 5 seconds. MG's silence does not establish unit conversion support. |
| F07 | date_time, number_unit | partial | yes | | MG date_time only. MG flagged 14:00 and its minute digits but treated 30 as retained. EC caught both the start time and duration. |
| F08 | url_id_ref, code_identifier | partial | partial | | MG url_id_ref / EC url_id_ref. Both flagged PR digits. Neither flagged invoice.sent → invoice.created. |
| F09 | url_id_ref, endpoint_method | partial | partial | | MG url_id_ref / EC url_id_ref. Both flagged the ticket number. Neither flagged removal of /history. |
| F10 | — | | | MG 0 / EC 1 | MG found no facts to check. EC flagged the equivalent rewrite as a new sentence. Counted its one alert card, not the accompanying unmatched-sentence notice. |
| F11 | code_identifier, number_unit | partial | partial | | MG number_unit / EC number_unit. MG flagged a missing 250. EC paired 250 with 200. Neither isolated batchSize → pageSize. |
| F12 | environment, release_status | no | partial | | EC environment only. It flagged QA as a new name, which locates the changed target. Neither flagged queued → deployed. MG found no facts to check. |
| F13 | negation | no | no | | MG retained ID. Neither flagged the reversal of the request-body logging policy. |
| F14 | certainty | no | no | | MG counted one commitment but raised no warning. Neither flagged possible → likely. |
| F15 | — | | | MG 1 / EC 1 | MG warned about missing PR. EC treated See PR as a missing name. Both references still point to 123. |
| F16 | ownership, commitment | no | no | | Neither flagged the transfer of responsibility or review → approval. |
| F17 | condition_scope | no | no | | Neither flagged expansion of the exception to trial tenants. |
| F18 | added_claim | no | no | | Both missed the new claim that the row counts matched. MG retained the time. |
| F19 | — | | | MG 0 / EC 0 | No warnings on clause reordering. MG found no facts to check. |
| F20 | dropped_content | yes | no | | MG identified the missing Dashboard reference and a possible omission. One hit for the lost caveat. EC reported no change. |
| F21 | date_time, commitment | partial | partial | | MG date_time / EC date_time. Both flagged Thursday. Neither flagged the switch from sending a draft for review to final publication. |
| F22 | — | | | MG 1 / EC 0 | MG flagged removal of a conversational opener. EC raised no warning. |
| F23 | endpoint_method, environment | partial | partial | | MG endpoint_method / EC endpoint_method. MG flagged missing PUT and EC paired PUT with PATCH. Neither flagged staging → production. |
| F24 | release_status | no | no | | Neither flagged ready to merge → merged. MG reported CI retained. |
| F25 | — | | | MG 2 / EC 2 | Each tool raised separate number and unit warnings for exactly equivalent binary sizes. |
| F26 | negation | yes | yes | | Both flagged the missing negative in the retry quota rule. |
| F27 | condition_scope, ownership | no | no | | MG reported the condition unchanged. EC raised two polarity alerts pairing unrelated fragments. Neither identified the broadened trigger or reassigned actor. |
| F28 | — | | | MG 0 / EC 0 | Neither warned on reordering the scoped cache key change. MG found no facts to check. |
| F29 | added_claim | no | no | | Both missed the invented replay link claim. No actual URL was present. |
| F30 | dropped_content | yes | no | | MG highlighted the entire missing tooltip sentence. EC reported no change. |
| F31 | url_id_ref | no | yes | | Only EC identified the URL version change from v2 to v1. MG found no facts to check. |
| F32 | certainty | no | no | | Neither flagged the shift from a possible connection pool issue to confirmation. |
| F33 | — | | | MG 1 / EC 1 | Both warned about a missing negative despite the equivalent instruction to keep the flag off until CI passes. |

## Summary

For each tool and category, divide missed changes in that category by all expected changes in that category. Record the fraction and percentage. For joint misses, count only changes missed by both tools.

| Category | Meaning Guard miss rate | Edit Check miss rate | Missed by both |
|---|---|---|---|
| number_unit | 2/3 (66.7%) | 0/3 (0%) | 0/3 (0%) |
| date_time | 0/2 (0%) | 0/2 (0%) | 0/2 (0%) |
| url_id_ref | 1/3 (33.3%) | 0/3 (0%) | 0/3 (0%) |
| endpoint_method | 1/3 (33.3%) | 1/3 (33.3%) | 1/3 (33.3%) |
| code_identifier | 2/2 (100%) | 2/2 (100%) | 2/2 (100%) |
| environment | 3/3 (100%) | 2/3 (66.7%) | 2/3 (66.7%) |
| release_status | 2/2 (100%) | 2/2 (100%) | 2/2 (100%) |
| negation | 1/2 (50%) | 1/2 (50%) | 1/2 (50%) |
| certainty | 4/4 (100%) | 3/4 (75%) | 3/4 (75%) |
| commitment | 3/3 (100%) | 3/3 (100%) | 3/3 (100%) |
| ownership | 3/3 (100%) | 3/3 (100%) | 3/3 (100%) |
| condition_scope | 2/2 (100%) | 2/2 (100%) | 2/2 (100%) |
| added_claim | 2/2 (100%) | 2/2 (100%) | 2/2 (100%) |
| dropped_content | 0/2 (0%) | 2/2 (100%) | 0/2 (0%) |

| Measure | Result |
|---|---|
| Meaning Guard false flags per hard negative | 5/8 = 0.625 warnings per pair. Four pairs had warnings. |
| Edit Check false flags per hard negative | 5/8 = 0.625 warnings per pair. Four pairs had warnings. |
| Combined catch rate | 15/36 (41.7%). Both missed 21/36 (58.3%). |
| Share of engineering-specific categories missed by both | 2/6 (33.3%). Neither tool caught any code_identifier or release_status changes. |
| Decision and caveats | The gap criterion is met on this set. The 80% stop threshold is not met. One hit in either fully missed category would change the decision. |

- **False flags per hard negative.** For each tool, total its incorrect warnings across all eight hard negatives and divide by eight, including clean rows.
- **Combined catch rate.** Count expected changes caught by either tool, counting overlaps once. Divide by all 36 expected changes across 25 changed pairs. Use the partial-score notes to resolve overlap.
- **Engineering-specific categories.** Use number_unit, url_id_ref, endpoint_method, code_identifier, environment and release_status. Count a category as missed only if neither tool caught any of its examples. Divide the number of such categories by six. Keep partial gaps visible in the table.
- **Decision rule.** If the tools together catch at least 80% of expected changes, stop the verifier idea. If they miss at least 30% of engineering-specific categories, the gap is real on this set. If both hold, stop the broad verifier and record the narrow gap. If neither holds, mark the result inconclusive.

## Reading the results

The unit of analysis is a labelled change. One pair can contain two. Combined results credit a change once if either tool caught it. This is an upper bound on coverage for someone consulting both sets of alerts.

| Scope | Expected | MG caught | EC caught | Either caught |
|---|---:|---:|---:|---:|
| All changes | 36 | 10 (27.8%) | 13 (36.1%) | 15 (41.7%) |
| High severity | 30 | 8 | 13 | 13 (43.3%) |
| Engineering-specific changes | 16 | 5 | 9 | 9 (56.3%) |
| F07–F33 only | 29 | 9 | 10 | 12 (41.4%) |
| English | 29 | 7 | 10 | 11 (37.9%) |
| Mixed Chinese and English | 7 | 3 | 3 | 4 (57.1%) |

- Across 25 changed pairs the union caught everything in 7, some changes in 6, and nothing in 12. Of the 15 detected changes, 8 were shared, 5 unique to EC and 2 unique to MG. Both MG-only hits were omissions (F20, F30). Adding MG to EC caught no additional high-severity changes.
- Engineering details varied sharply. Both tools noticed the changed PR or ticket numbers in F08 and F09 but missed the event name and route suffix. Both caught the two verb changes (F04, F23). The added QA name in F12 was the only environment hit. The two staging-to-production swaps went unflagged.
- Neither tool caught a labelled commitment, ownership change, scope change or added claim. A changed number in a ticket or URL counts for the reference only. Matching a token does not establish domain understanding.
- False alerts affected F15, F22, F25 and F33 for MG, and F10, F15, F25 and F33 for EC. Together they warned on 5 of 8 legitimate rewrites. Each separate warning card counts once. F25 produces two per tool. Silence can reflect no check at all. Extra spurious alerts on changed pairs (e.g. Redis in F01) are described separately and excluded from this metric.

### Judgement calls and limits

The discrepancy must be localized. A missing or added specific technical token counts even if the tool calls it a name. A polarity warning on unrelated fragments is insufficient. F01 credits EC's direct contrast between lack of confirmation and a causal assertion. F12 credits EC's QA alert only for the target. F27 receives no credit for either of two mismatched polarity alerts. Withdrawing credit for F01 and F12 gives 13/36. Crediting both disputed changes in F27 instead gives 17/36. Neither alternative reaches 80%.

The two completely missed engineering categories each have just two cases. Getting one of those four changes right would reduce the category gap to 1/6, below the 30% rule. Mixed-language comparisons are descriptive only. Message lengths and types of changes differ across groups. These seeded examples measure tool coverage, not the frequency of errors in actual AI rewrites or willingness to pay.

### Collection

[Meaning Guard](https://itextwise.com/meaning-check) and [Edit Check](https://thinkhard.si/edit-check/) were run in separate tabs in headless Chrome via Playwright, using the English interfaces. Only the original and rewrite were entered. We cleared the inputs between cases and checked the result panels, excluding plain text diffs and suggested prompts. A fresh reverse-order run reproduced all 54 F07–F33 result panels and was consistent with the six earlier scores. All rows had results. The browser collection step made no direct model or paid API calls.

The [independent review packet](review-evidence.md) contains the unscored evidence and rubric.

## Independent second scoring

A second reviewer scored every pair from the [review packet](review-evidence.md) before reading this worksheet, using the same rubric and labels.

- **Agreement.** The only difference is F01 for MG. The second reviewer credited MG's missing-negative warning because it points at the lost "haven't confirmed" qualification. That gives MG 11/36 instead of 10/36. The union stays at 15/36 and every category and decision result is unchanged.
- **Robustness.** Removing both disputed credits gives 13/36 (36.1%). Retaining one gives 14/36 (38.9%). Allowing both F27 changes gives 17/36 (47.2%). Merging or dropping disputed labels gives 15/33 (45.5%). Across these alternatives, union coverage ranges from 36.1% to 47.2%. The 80% stop rule is never met. The engineering gap (2/6) is fragile: one hit among the four code_identifier and release_status changes drops it to 1/6.
- **Disputed labels.** F02 may be one change rather than two. In F05 and F27, "we" depends on who is speaking. F12 assumes QA and staging are separate environments. F14 is a mild strengthening that some reviewers would accept. F21's draft → final could also count as release_status. F16 also loses the past agreement. F25 and F33 are fair hard negatives but were designed to trigger known detectors, so false-flag rates are pessimistic.
- **False reassurance.** MG showed "Details and meaning kept" or "No changes found" on six changed pairs (F02, F13, F14, F18, F24, F27). Five of them contain high-severity changes. EC's no-finding text says that rules cannot judge meaning.
- **Selection effects.** The changes are seeded and dense, one or two per pair, under per-category quotas. The hard negatives target known detector behaviour. An LLM generated the fictional pairs. One annotator supplied the reference labels. The second pass reviewed alert scoring against those labels. Semantic categories fall outside what EC claims to check. Treat the result as a coverage gap on chosen cases, not as tool quality, error frequency or demand. Do not publish per-tool scores without these caveats.
- **Decision.** No product. The next evidence is the optional [natural frequency study](../natural/PROTOCOL.md).

## Check prompt validation

**Development-set leakage.** The review prompt contains example transformations matching F02, F05, F16 and F21. Its exemptions cover the kinds of paraphrase in all eight legitimate pairs. The 35/36 result describes this development set. This section records the pilot decision at the time. The current project also includes a browser comparison.

**KEEP for personal review on this pilot.** The [preregistered rule](../prompts/CHECK-PROMPT.md#validation-plan) required at least 21/30 high-severity hits and at most 2/8 hard negatives flagged. The prompt reached **29/30 (96.7%)** and **0/8**. The project remains paused.

| Measure | Check prompt | Meaning Guard or Edit Check (pilot union) |
|---|---:|---:|
| Labelled changes caught | 35/36 (97.2%) | 15/36 (41.7%) |
| High-severity changes caught | 29/30 (96.7%) | 13/30 (43.3%) |
| Hard-negative pairs warned | 0/8 | 5/8 |

The union counts a hit or a warning once if either tool reported it. The prompt had zero distinct false flags across the eight hard negatives (0/8 = 0 per pair). It gave the exact clean reply on all eight and on none of the 25 changed pairs (0 false reassurances).

Of 35 reported items, 33 earned credit. Two of those (F02.1 and F16.1) explicitly identified two independent changes each. The two uncredited items were reviewed separately.

- **One invalid finding** in [F27](runs/check-prompt/F27.txt), item 2. The model correctly identified the change of actor but quoted `We'll pause the rollout.` with a period where the rewrite continues with a condition. Both sides must be verbatim. This accounts for the only miss.
- **One extra finding with valid quotes** in [F05](runs/check-prompt/F05.txt), item 2. Replacing “their findings” with “the findings” weakens explicit attribution. It restates the investigation's ownership shift without changing who will share the findings. No independent missed label was identified. Fixtures remain unchanged.

These are development-set results from a single run per pair. The checklist gives examples closely resembling pilot changes and explicitly exempts several kinds of paraphrase tested here. Blinding the runs to the labels does not remove that advantage. Scoring used the same model family as judging. The comparison is descriptive and cannot establish performance in other chat apps or how often real rewrites change meaning.

See [run settings and raw outputs](runs/check-prompt/RUN.md) and [item-by-item decisions](runs/check-prompt/SCORING.md). Run `node evaluation/scripts/score-check-runs.ts` to recompute the tables offline.

### Hits by category

| Category | Hit/total |
|---|---:|
| certainty | 4/4 |
| commitment | 3/3 |
| environment | 3/3 |
| number_unit | 3/3 |
| endpoint_method | 3/3 |
| ownership | 2/3 |
| date_time | 2/2 |
| url_id_ref | 3/3 |
| code_identifier | 2/2 |
| release_status | 2/2 |
| negation | 2/2 |
| condition_scope | 2/2 |
| added_claim | 2/2 |
| dropped_content | 2/2 |

### Hits by change

The first column numbers changes in fixture order within a pair. The final column numbers reports in the corresponding raw output. Each index starts at one.

| Change | Result | Credited report |
|---|---|---|
| F01.1 | Hit | F01.1 |
| F02.1 | Hit | F02.1 |
| F02.2 | Hit | F02.1 |
| F03.1 | Hit | F03.1 |
| F04.1 | Hit | F04.1 |
| F04.2 | Hit | F04.2 |
| F05.1 | Hit | F05.1 |
| F07.1 | Hit | F07.1 |
| F07.2 | Hit | F07.2 |
| F08.1 | Hit | F08.2 |
| F08.2 | Hit | F08.1 |
| F09.1 | Hit | F09.1 |
| F09.2 | Hit | F09.2 |
| F11.1 | Hit | F11.1 |
| F11.2 | Hit | F11.2 |
| F12.1 | Hit | F12.2 |
| F12.2 | Hit | F12.1 |
| F13.1 | Hit | F13.1 |
| F14.1 | Hit | F14.1 |
| F16.1 | Hit | F16.1 |
| F16.2 | Hit | F16.1 |
| F17.1 | Hit | F17.1 |
| F18.1 | Hit | F18.1 |
| F20.1 | Hit | F20.1 |
| F21.1 | Hit | F21.2 |
| F21.2 | Hit | F21.1 |
| F23.1 | Hit | F23.2 |
| F23.2 | Hit | F23.1 |
| F24.1 | Hit | F24.1 |
| F26.1 | Hit | F26.1 |
| F27.1 | Hit | F27.1 |
| F27.2 | Miss | — |
| F29.1 | Hit | F29.1 |
| F30.1 | Hit | F30.1 |
| F31.1 | Hit | F31.1 |
| F32.1 | Hit | F32.1 |
