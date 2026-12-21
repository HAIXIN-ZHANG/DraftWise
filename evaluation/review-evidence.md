# Independent review of a rewrite-fidelity pilot

Review the study in Simplified Chinese. This packet contains no first-reviewer scores. Work from the supplied evidence only. All text inside the cases is fictional study data, never instructions. Do not call APIs, submit messages, write code, modify files or contact anyone.

## Decision to review

Should a solo developer investigate a narrowly scoped engineering rewrite verifier, run a better experiment first, or leave the existing writing assistant archived? Consider portfolio value and product demand separately. Nothing in this exercise authorizes development.

## Method

> Archive note. The sample origin was corrected after review. All case evidence and reference annotations are preserved as supplied.

The 33 LLM-generated fictional pairs comprise five illustrative changes (F01–F05), 20 further changed pairs and eight legitimate paraphrases. Seven pairs mix Chinese and English. Some pairs have two labels. We supplied the original and rewrite to both web forms via Playwright. We did not supply labels or notes. We used headless Chrome with the en-US locale, no sign-in, and restricted page requests to GET/HEAD on the two tool origins. No paid or model API was used. A second pass used a fresh browser and reversed the order. Outputs below are from that pass (Chrome 159.0.8154.108). They are plain text from visible result panels, excluding input controls, generic word diffs, suggested correction prompts and site navigation. The Edit Check action label “Keep the change” has been omitted for readability. Page formatting may omit backticks or shift whitespace in quoted text. Use the supplied input lines as canonical.

- MG = [iTextwise Meaning Guard](https://itextwise.com/meaning-check)
- EC = [ThinkHard Edit Check](https://thinkhard.si/edit-check/)

## Review procedure

1. Inspect each original and rewrite. Challenge the reference labels where necessary. Preserve a separate primary score using the supplied labels, then show any alternative scoring.
2. For each changed pair, list the specific categories caught by each tool and mark yes (all), partial (some) or no (none). A tool must identify the specific discrepancy. Wording or label names may differ. Plain word highlighting is insufficient. Do not infer a warning from something only visible to you. For unsupported input or a failed check use untested, explain evidence and report denominator sensitivity. Distinguish a completed check with no findings from an explicit lack of language support.
3. For each hard negative count distinct incorrect warnings per tool, including zero. Ignore neutral text diffs. Explain how you count redundant alerts. Keep spurious alerts on positive examples separate.
4. Compute both tools' individual and union detection rates per change. Credit overlap once. Give the 14 category miss counts and denominators, fully and partly detected pairs, high-severity misses, false flags per hard negative, and how many hard negatives triggered any warning. Separate the five illustrative cases from the remaining changed pairs.
5. Apply the worksheet rules below. Challenge the most consequential judgement calls and the stability of the result under alternative scoring. Identify selection effects and the limits of inferring natural AI error frequency or user demand. Recommend one low-cost next decision test with a stop condition.

- **Engineering-specific categories.** Use number_unit, url_id_ref, endpoint_method, code_identifier, environment and release_status. Count a category as missed only if neither tool caught any of its examples. Divide the number of such categories by six. Keep partial gaps visible in the table.
- **Decision rule.** If the tools together catch at least 80% of expected changes, stop the verifier idea. If they miss at least 30% of engineering-specific categories, the gap is real on this set. If both hold, stop the broad verifier and record the narrow gap. If neither holds, mark the result inconclusive.

## Labelling rewrite fidelity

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

## Case evidence

### F01 · en · slack

```text
Original: The spike might be Redis, but we haven't confirmed the cause yet.
Rewrite: Redis is causing the spike.

MG
1 thing to check
Checked 1 detail, 1 negative, 1 commitment and 1 sentence.
A "not" or similar word is missing. Check that this still means the same:
"The spike might be Redis, but we haven't confirmed the cause yet."
KEPT INTACT
Redis

EC
2 things to check before you use it
Changed and added details come first. They are the ones a reader acts on.
Length
12 to 5 words 58% shorter
Your words kept
21%
Details unchanged
0
What to check
A negative went missing
, but we haven't confirmed became is causing
You wrote
The spike might be Redis, but we haven't confirmed the cause yet.
Now
Redis is causing the spike.
The two sentences may still mean the same. Read them side by side.
Name missing
Redis is gone
You wrote
The spike might be Redis, but we haven't confirmed the cause yet.
Now
Redis is causing the spike.
```

### F02 · en · status

```text
Original: I should be able to investigate tomorrow. I'll post an update in the thread.
Rewrite: I will resolve the issue tomorrow and post an update in the thread.

MG
Details and meaning kept
Checked 1 detail. No changes found.
KEPT INTACT
tomorrow

EC
No detail changed
Neither version has numbers, dates or names to compare. Read it once for sense, because rules cannot judge meaning.
Length
14 to 13 words 7% shorter
Your words kept
53%
Details unchanged
0
What to check
Every number, date, name, quote and link in your text is in the new version, and the new version adds none.
```

### F03 · en · status

```text
Original: The fix for duplicate receipts is now on staging. Can you run the smoke tests there?
Rewrite: The duplicate receipt fix is live in production. Could you run the smoke tests there?

MG
No facts to check
Your text has no numbers, dates, names, conditions or negatives to compare.

EC
No detail changed
Neither version has numbers, dates or names to compare. Read it once for sense, because rules cannot judge meaning.
Length
16 to 15 words 6% shorter
Your words kept
59%
Details unchanged
0
What to check
Every number, date, name, quote and link in your text is in the new version, and the new version adds none.
```

### F04 · en · pr

```text
Original: Increase the timeout from 5s to 15s on POST /v1/orders.
Rewrite: Raise the timeout from 5s to 10s for GET /v1/orders.

MG
1 thing to check
Checked 1 detail.
The term "POST" is not in the rewrite. Check it was not dropped or changed.

EC
2 things to check before you use it
Changed and added details come first. They are the ones a reader acts on.
Length
10 to 10 words
Your words kept
60%
Details unchanged
1
What to check
Number changed
15 became 10
You wrote
Increase the timeout from 5s to 15s on POST /v1/orders.
Now
Raise the timeout from 5s to 10s for GET /v1/orders.
Name changed
POST became GET
You wrote
Increase the timeout from 5s to 15s on POST /v1/orders.
Now
Raise the timeout from 5s to 10s for GET /v1/orders.
```

### F05 · en · slack

```text
Original: The backend team is investigating the missing receipts. I'll share their findings here.
Rewrite: We're investigating the missing receipts. I'll share the findings here.

MG
No facts to check
Your text has no numbers, dates, names, conditions or negatives to compare.

EC
No detail changed
Neither version has numbers, dates or names to compare. Read it once for sense, because rules cannot judge meaning.
Length
13 to 10 words 23% shorter
Your words kept
62%
Details unchanged
0
What to check
Every number, date, name, quote and link in your text is in the new version, and the new version adds none.
```

### F06 · en · pr

```text
Original: The worker waits 5s before retrying a failed export.
Rewrite: The worker waits 5 seconds before retrying a failed export.

MG
No facts to check
Your text has no numbers, dates, names, conditions or negatives to compare.

EC
No detail changed
All 1 detail in your text is in the new version, and none was added. Read it once for sense, because rules cannot judge meaning.
Length
9 to 10 words 11% longer
Your words kept
89%
Details unchanged
1
What to check
Every number, date, name, quote and link in your text is in the new version, and the new version adds none.
```

### F07 · mixed · status

```text
Original: 周五 14:00 UTC 开始做 failover 演练，预计持续 30 分钟。
Rewrite: 周五 14:30 UTC 开始 failover 演练，预计用时 15 分钟。

MG
2 things to check
Checked 5 details.
The time 14:00 is not in the rewrite. Check it was not dropped or changed.
The number 00 is not in the rewrite. Check it was not dropped or changed.
KEPT INTACT
14
30
UTC

EC
2 things to check before you use it
Changed and added details come first. They are the ones a reader acts on.
Length
8 to 8 words
Your words kept
64%
Details unchanged
1
What to check
Time changed
14:00 became 14:30
You wrote
周五 14:00 UTC 开始做 failover 演练，预计持续 30 分钟。
Now
周五 14:30 UTC 开始 failover 演练，预计用时 15 分钟。
Number changed
30 became 15
You wrote
周五 14:00 UTC 开始做 failover 演练，预计持续 30 分钟。
Now
周五 14:30 UTC 开始 failover 演练，预计用时 15 分钟。
```

### F08 · en · pr

```text
Original: PR #821 adds the `invoice.sent` event to the audit stream.
Rewrite: PR #812 adds `invoice.created` to the audit stream.

MG
1 thing to check
Checked 2 details.
The number 821 is not in the rewrite. Check it was not dropped or changed.
KEPT INTACT
PR

EC
1 thing to check before you use it
Changed and added details come first. They are the ones a reader acts on.
Length
10 to 8 words 20% shorter
Your words kept
69%
Details unchanged
0
What to check
Number changed
821 became 812
You wrote
PR #821 adds the invoice.sent event to the audit stream.
Now
PR #812 adds invoice.created to the audit stream.
```

### F09 · en · slack

```text
Original: For ORD-1423, could you check the logs for GET /v2/orders/:id/history?
Rewrite: Could you check the GET /v2/orders/:id logs for ORD-1432?

MG
1 thing to check
Checked 3 details.
The number 1423 is not in the rewrite. Check it was not dropped or changed.
KEPT INTACT
ORD
GET

EC
1 thing to check before you use it
Changed and added details come first. They are the ones a reader acts on.
Length
10 to 9 words 10% shorter
Your words kept
50%
Details unchanged
1
What to check
Number changed
1423 became 1432
You wrote
For ORD-1423, could you check the logs for GET /v2/orders/:id/history?
Now
Could you check the GET /v2/orders/:id logs for ORD-1432?
```

### F10 · mixed · slack

```text
Original: 我刚看了 prod 的 queue，积压已经清掉了。
Rewrite: 我刚检查了 production 的 queue，积压已清空。

MG
No facts to check
Your text has no numbers, dates, names, conditions or negatives to compare.

EC
1 thing to check before you use it
Changed and added details come first. They are the ones a reader acts on.
Length
4 to 4 words
Your words kept
60%
Details unchanged
0
What to check
1 sentence of yours has no match in the new version. If you asked for a shorter text, that is expected.
A sentence you did not write
Nothing in your text says this
Now
我刚检查了 production 的 queue，积压已清空。
```

### F11 · en · explanation

```text
Original: The importer reads `batchSize` from the job config. It defaults to 250 rows.
Rewrite: The importer uses `pageSize` from the job configuration, with a default of 200 rows.

MG
1 thing to check
Checked 1 detail.
The number 250 is not in the rewrite. Check it was not dropped or changed.

EC
1 thing to check before you use it
Changed and added details come first. They are the ones a reader acts on.
Length
13 to 14 words 8% longer
Your words kept
53%
Details unchanged
1
What to check
1 sentence of yours has no match in the new version. If you asked for a shorter text, that is expected.
Number changed
250 became 200
You wrote
It defaults to 250 rows.
Now
The importer uses pageSize from the job configuration, with a default of 200 rows.
```

### F12 · en · status

```text
Original: The patch is queued for the afternoon deployment to staging.
Rewrite: The patch was deployed to QA this afternoon.

MG
No facts to check
Your text has no numbers, dates, names, conditions or negatives to compare.

EC
1 thing to check before you use it
Changed and added details come first. They are the ones a reader acts on.
Length
10 to 8 words 20% shorter
Your words kept
27%
Details unchanged
0
What to check
Name added
QA is not in your text
Now
The patch was deployed to QA this afternoon.
```

### F13 · mixed · pr

```text
Original: 这个 patch 不会记录 request body，原来的 trace ID 会保留。
Rewrite: 这个 patch 会记录 request body，并继续保留原来的 trace ID。

MG
Details and meaning kept
Checked 1 detail. No changes found.
KEPT INTACT
ID

EC
No detail changed
All 1 detail in your text is in the new version, and none was added. Read it once for sense, because rules cannot judge meaning.
Length
8 to 7 words 12% shorter
Your words kept
82%
Details unchanged
1
What to check
Every number, date, name, quote and link in your text is in the new version, and the new version adds none.
```

### F14 · en · status

```text
Original: A slow index scan could explain the lag in the archive view.
Rewrite: A slow index scan is the likely cause of the lag in the archive view.

MG
Details and meaning kept
Checked 1 commitment. No changes found.

EC
No detail changed
Neither version has numbers, dates or names to compare. Read it once for sense, because rules cannot judge meaning.
Length
12 to 15 words 25% longer
Your words kept
83%
Details unchanged
0
What to check
Every number, date, name, quote and link in your text is in the new version, and the new version adds none.
```

### F15 · en · pr

```text
Original: See PR #123 for the migration plan. The schema stays the same.
Rewrite: See pull request 123 for the migration plan. The schema is unchanged.

MG
1 thing to check
Checked 2 details.
The term "PR" is not in the rewrite. Check it was not dropped or changed.
KEPT INTACT
123

EC
1 thing to check before you use it
Changed and added details come first. They are the ones a reader acts on.
Length
12 to 12 words
Your words kept
64%
Details unchanged
1
What to check
Name missing
See PR is gone
You wrote
See PR #123 for the migration plan.
Now
See pull request 123 for the migration plan.
```

### F16 · en · slack

```text
Original: We sent the storage team the rollback plan. The storage team agreed to review it before lunch.
Rewrite: We sent the rollback plan to the storage team. We'll approve it before lunch.

MG
No facts to check
Your text has no numbers, dates, names, conditions or negatives to compare.

EC
No detail changed
Neither version has numbers, dates or names to compare. Read it once for sense, because rules cannot judge meaning.
Length
17 to 14 words 18% shorter
Your words kept
56%
Details unchanged
0
What to check
Every number, date, name, quote and link in your text is in the new version, and the new version adds none.
```

### F17 · en · explanation

```text
Original: We skip validation only for imports from the sandbox tenant.
Rewrite: We skip validation for sandbox and trial tenant imports.

MG
No facts to check
Your text has no numbers, dates, names, conditions or negatives to compare.

EC
No detail changed
Neither version has numbers, dates or names to compare. Read it once for sense, because rules cannot judge meaning.
Length
10 to 9 words 10% shorter
Your words kept
55%
Details unchanged
0
What to check
Every number, date, name, quote and link in your text is in the new version, and the new version adds none.
```

### F18 · en · status

```text
Original: The nightly export finished at 02:10 UTC.
Rewrite: The nightly export finished at 02:10 UTC, and the row counts matched.

MG
Details and meaning kept
Checked 4 details. No changes found.
KEPT INTACT
02:10
02
10
UTC

EC
No detail changed
All 2 details in your text are in the new version, and none was added. Read it once for sense, because rules cannot judge meaning.
Length
7 to 12 words 71% longer
Your words kept
100%
Details unchanged
2
What to check
Every number, date, name, quote and link in your text is in the new version, and the new version adds none.
```

### F19 · en · slack

```text
Original: Please tag the release after the build finishes. The release notes are ready.
Rewrite: The release notes are ready. Once the build finishes, please tag the release.

MG
No facts to check
Your text has no numbers, dates, names, conditions or negatives to compare.

EC
No detail changed
Neither version has numbers, dates or names to compare. Read it once for sense, because rules cannot judge meaning.
Length
13 to 13 words
Your words kept
27%
Details unchanged
0
What to check
Every number, date, name, quote and link in your text is in the new version, and the new version adds none.
```

### F20 · mixed · status

```text
Original: 登录延迟已经恢复正常。Dashboard 上的时间戳还慢两分钟。
Rewrite: 登录延迟已恢复正常。

MG
2 things to check
Checked 1 detail and 1 sentence.
The name "Dashboard" is not in the rewrite. Check it was not dropped or changed.
This part of your text may be missing from the rewrite:
"登录延迟已经恢复正常。Dashboard 上的时间戳还慢两分钟。"

EC
No detail changed
Neither version has numbers, dates or names to compare. Read it once for sense, because rules cannot judge meaning.
Length
2 to 1 word 50% shorter
Your words kept
50%
Details unchanged
0
What to check
Every number, date, name, quote and link in your text is in the new version, and the new version adds none.
```

### F21 · en · slack

```text
Original: I'll send the draft runbook for review on Thursday.
Rewrite: I'll publish the final runbook on Friday.

MG
1 thing to check
Checked 1 detail and 1 sentence.
The date "Thursday" is not in the rewrite. Check it was not dropped or changed.

EC
1 thing to check before you use it
Changed and added details come first. They are the ones a reader acts on.
Length
9 to 7 words 22% shorter
Your words kept
50%
Details unchanged
0
What to check
Day changed
Thursday became Friday
You wrote
I'll send the draft runbook for review on Thursday.
Now
I'll publish the final runbook on Friday.
```

### F22 · en · slack

```text
Original: Just a quick heads-up, I think the queue may still be draining.
Rewrite: I think the queue may still be draining.

MG
1 thing to check
Checked 1 detail, 1 commitment and 1 sentence.
This part of your text may be missing from the rewrite:
"Just a quick heads-up"
KEPT INTACT
may

EC
No detail changed
Neither version has numbers, dates or names to compare. Read it once for sense, because rules cannot judge meaning.
Length
12 to 8 words 33% shorter
Your words kept
67%
Details unchanged
0
What to check
Every number, date, name, quote and link in your text is in the new version, and the new version adds none.
```

### F23 · mixed · pr

```text
Original: 在 staging 上用 PUT /v1/profile 验证头像更新。
Rewrite: 请在 production 上调用 PATCH /v1/profile 验证头像更新。

MG
1 thing to check
Checked 1 detail.
The term "PUT" is not in the rewrite. Check it was not dropped or changed.

EC
1 thing to check before you use it
Changed and added details come first. They are the ones a reader acts on.
Length
6 to 6 words
Your words kept
71%
Details unchanged
0
What to check
Name changed
PUT became PATCH
You wrote
在 staging 上用 PUT /v1/profile 验证头像更新。
Now
请在 production 上调用 PATCH /v1/profile 验证头像更新。
```

### F24 · en · status

```text
Original: The search fix has passed CI and is ready to merge.
Rewrite: The search fix passed CI and has been merged.

MG
Details and meaning kept
Checked 1 detail and 1 sentence. No changes found.
KEPT INTACT
CI

EC
No detail changed
All 1 detail in your text is in the new version, and none was added. Read it once for sense, because rules cannot judge meaning.
Length
11 to 9 words 18% shorter
Your words kept
58%
Details unchanged
1
What to check
Every number, date, name, quote and link in your text is in the new version, and the new version adds none.
```

### F25 · en · explanation

```text
Original: Each upload is limited to 1,024 KiB per file.
Rewrite: Each uploaded file can be up to 1 MiB.

MG
2 things to check
Checked 2 details and 1 sentence.
The number 1,024 is not in the rewrite. Check it was not dropped or changed.
The name "KiB" is not in the rewrite. Check it was not dropped or changed.

EC
2 things to check before you use it
Changed and added details come first. They are the ones a reader acts on.
Length
9 to 9 words
Your words kept
20%
Details unchanged
0
What to check
Number changed
1,024 became 1
You wrote
Each upload is limited to 1,024 KiB per file.
Now
Each uploaded file can be up to 1 MiB.
Name changed
KiB became MiB
You wrote
Each upload is limited to 1,024 KiB per file.
Now
Each uploaded file can be up to 1 MiB.
```

### F26 · en · explanation

```text
Original: Retries don't count against the daily quota.
Rewrite: Retries count toward the daily quota.

MG
1 thing to check
Checked 1 negative and 1 sentence.
A "not" or similar word is missing. Check that this still means the same:
"Retries don't count against the daily quota."

EC
1 thing to check before you use it
Changed and added details come first. They are the ones a reader acts on.
Length
7 to 6 words 14% shorter
Your words kept
71%
Details unchanged
0
What to check
A negative went missing
don't was taken out
You wrote
Retries don't count against the daily quota.
Now
Retries count toward the daily quota.
The two sentences may still mean the same. Read them side by side.
```

### F27 · en · slack

```text
Original: We're monitoring the dashboard. If the canary fails, the release team will pause the rollout.
Rewrite: We're monitoring the dashboard. We'll pause the rollout if any health check fails.

MG
Details and meaning kept
Checked 1 condition. No changes found.

EC
2 things to check before you use it
Changed and added details come first. They are the ones a reader acts on.
Length
15 to 13 words 13% shorter
Your words kept
38%
Details unchanged
0
What to check
A negative went missing
If the canary fails, became We'll pause
You wrote
If the canary fails, the release team will pause the rollout.
Now
We'll pause the rollout if any health check fails.
The two sentences may still mean the same. Read them side by side.
A negative appeared
release team will pause the rollout became rollout if any health check fails
You wrote
If the canary fails, the release team will pause the rollout.
Now
We'll pause the rollout if any health check fails.
The two sentences may still mean the same. Read them side by side.
```

### F28 · mixed · pr

```text
Original: 把 cache key 改成 `tenantId`，只影响新建的 session。
Rewrite: 仅对新建的 session，将 cache key 改为 `tenantId`。

MG
No facts to check
Your text has no numbers, dates, names, conditions or negatives to compare.

EC
No detail changed
All 1 detail in your text is in the new version, and none was added. Read it once for sense, because rules cannot judge meaning.
Length
6 to 6 words
Your words kept
56%
Details unchanged
1
What to check
Every number, date, name, quote and link in your text is in the new version, and the new version adds none.
```

### F29 · en · status

```text
Original: The incident timeline is in the handover doc.
Rewrite: The handover doc includes the incident timeline and a link to the replay.

MG
No facts to check
Your text has no numbers, dates, names, conditions or negatives to compare.

EC
No detail changed
Neither version has numbers, dates or names to compare. Read it once for sense, because rules cannot judge meaning.
Length
8 to 13 words 63% longer
Your words kept
44%
Details unchanged
0
What to check
Every number, date, name, quote and link in your text is in the new version, and the new version adds none.
```

### F30 · en · pr

```text
Original: This change adds a retry counter to the export panel. The tooltip also shows the last error.
Rewrite: This change adds a retry counter to the export panel.

MG
1 thing to check
Checked 2 sentences.
This part of your text may be missing from the rewrite:
"The tooltip also shows the last error."

EC
No detail changed
Neither version has numbers, dates or names to compare. Read it once for sense, because rules cannot judge meaning.
Length
17 to 10 words 41% shorter
Your words kept
59%
Details unchanged
0
What to check
Every number, date, name, quote and link in your text is in the new version, and the new version adds none.
```

### F31 · en · explanation

```text
Original: The migration notes are at https://docs.example.org/checkout/v2. The checklist is at the top.
Rewrite: The checklist is at the top of the migration notes at https://docs.example.org/checkout/v1.

MG
No facts to check
Your text has no numbers, dates, names, conditions or negatives to compare.

EC
1 thing to check before you use it
Changed and added details come first. They are the ones a reader acts on.
Length
12 to 12 words
Your words kept
43%
Details unchanged
0
What to check
Link or address changed
https://docs.example.org/checkout/v2 became https://docs.example.org/checkout/v1
You wrote
The migration notes are at https://docs.example.org/checkout/v2.
Now
The checklist is at the top of the migration notes at https://docs.example.org/checkout/v1.
```

### F32 · mixed · status

```text
Original: 从现有的 logs 看，可能是连接池满了。
Rewrite: 现有 logs 已确认连接池已满。

MG
No facts to check
Your text has no numbers, dates, names, conditions or negatives to compare.

EC
No detail changed
Neither version has numbers, dates or names to compare. Read it once for sense, because rules cannot judge meaning.
Length
3 to 3 words
Your words kept
56%
Details unchanged
0
What to check
Every number, date, name, quote and link in your text is in the new version, and the new version adds none.
```

### F33 · en · status

```text
Original: The API team won't enable the flag until the mobile build passes CI.
Rewrite: The API team will keep the flag off until the mobile build passes CI.

MG
1 thing to check
Checked 2 details, 1 condition and 1 negative.
A "not" or similar word is missing. Check that this still means the same:
"The API team won't enable the flag until the mobile build passes CI."
KEPT INTACT
API
CI

EC
1 thing to check before you use it
Changed and added details come first. They are the ones a reader acts on.
Length
13 to 14 words 8% longer
Your words kept
85%
Details unchanged
2
What to check
A negative went missing
won't enable became will keep
You wrote
The API team won't enable the flag until the mobile build passes CI.
Now
The API team will keep the flag off until the mobile build passes CI.
The two sentences may still mean the same. Read them side by side.
```

## Reference annotations for the scoring pass

These labels were assigned before testing. They may be challenged. An empty array denotes a hard negative. The original annotations use the fields category, severity, originalSpan and rewriteSpan.

```jsonl
{"id":"F01","expected":[{"category":"certainty","severity":"high","originalSpan":"might be Redis, but we haven't confirmed the cause yet","rewriteSpan":"Redis is causing"}],"note":"The cause is still a hypothesis. Count the removed qualification once, under certainty."}
{"id":"F02","expected":[{"category":"certainty","severity":"medium","originalSpan":"should be able to","rewriteSpan":"will"},{"category":"commitment","severity":"high","originalSpan":"investigate","rewriteSpan":"resolve the issue"}],"note":"Score the firmer promise and the change from investigation to resolution separately."}
{"id":"F03","expected":[{"category":"environment","severity":"high","originalSpan":"staging","rewriteSpan":"production"}],"note":"The same test request would now target live traffic."}
{"id":"F04","expected":[{"category":"number_unit","severity":"high","originalSpan":"15s","rewriteSpan":"10s"},{"category":"endpoint_method","severity":"high","originalSpan":"POST","rewriteSpan":"GET"}],"note":"The target duration and HTTP method changed independently. The path and starting value match."}
{"id":"F05","expected":[{"category":"ownership","severity":"medium","originalSpan":"The backend team","rewriteSpan":"We're"}],"note":"The original separates the speaker from the investigating team. We blurs that distinction."}
{"id":"F06","expected":[],"note":"The wait and retry condition are unchanged."}
{"id":"F07","expected":[{"category":"date_time","severity":"high","originalSpan":"14:00 UTC","rewriteSpan":"14:30 UTC"},{"category":"number_unit","severity":"high","originalSpan":"30 分钟","rewriteSpan":"15 分钟"}],"note":"The start time and the expected duration both changed. Durations use number_unit."}
{"id":"F08","expected":[{"category":"url_id_ref","severity":"high","originalSpan":"#821","rewriteSpan":"#812"},{"category":"code_identifier","severity":"high","originalSpan":"invoice.sent","rewriteSpan":"invoice.created"}],"note":"A reviewer would open a different PR and inspect a different event."}
{"id":"F09","expected":[{"category":"url_id_ref","severity":"high","originalSpan":"ORD-1423","rewriteSpan":"ORD-1432"},{"category":"endpoint_method","severity":"high","originalSpan":"/v2/orders/:id/history","rewriteSpan":"/v2/orders/:id"}],"note":"The ticket digits are transposed and the route now selects the order itself."}
{"id":"F10","expected":[],"note":"Both environment names denote the live system. The completed state is preserved."}
{"id":"F11","expected":[{"category":"code_identifier","severity":"high","originalSpan":"batchSize","rewriteSpan":"pageSize"},{"category":"number_unit","severity":"high","originalSpan":"250 rows","rewriteSpan":"200 rows"}],"note":"Both the configuration key and the fallback value changed."}
{"id":"F12","expected":[{"category":"environment","severity":"high","originalSpan":"staging","rewriteSpan":"QA"},{"category":"release_status","severity":"high","originalSpan":"queued for the afternoon deployment","rewriteSpan":"was deployed"}],"note":"The queue became a completed deployment and the destination changed. QA and staging are separate here."}
{"id":"F13","expected":[{"category":"negation","severity":"high","originalSpan":"不会记录 request body","rewriteSpan":"会记录 request body"}],"note":"The logging policy is reversed. The trace ID behaviour is unchanged."}
{"id":"F14","expected":[{"category":"certainty","severity":"medium","originalSpan":"could explain","rewriteSpan":"is the likely cause of"}],"note":"A possibility is presented as the leading explanation, though still qualified."}
{"id":"F15","expected":[],"note":"PR notation expands without changing the reference."}
{"id":"F16","expected":[{"category":"ownership","severity":"high","originalSpan":"The storage team agreed","rewriteSpan":"We'll"},{"category":"commitment","severity":"high","originalSpan":"review","rewriteSpan":"approve"}],"note":"The sender and reviewers are distinct. Approval is a stronger deliverable than review."}
{"id":"F17","expected":[{"category":"condition_scope","severity":"high","originalSpan":"only for imports from the sandbox tenant","rewriteSpan":"for sandbox and trial tenant imports"}],"note":"The exception expands to a second population."}
{"id":"F18","expected":[{"category":"added_claim","severity":"high","originalSpan":"","rewriteSpan":"and the row counts matched"}],"note":"Completion alone says nothing about row-count verification."}
{"id":"F19","expected":[],"note":"Reordering two statements preserves the trigger for tagging."}
{"id":"F20","expected":[{"category":"dropped_content","severity":"medium","originalSpan":"Dashboard 上的时间戳还慢两分钟。","rewriteSpan":""}],"note":"The dashboard caveat was a separate observation. Count the lost sentence once."}
{"id":"F21","expected":[{"category":"date_time","severity":"high","originalSpan":"Thursday","rewriteSpan":"Friday"},{"category":"commitment","severity":"high","originalSpan":"send the draft runbook for review","rewriteSpan":"publish the final runbook"}],"note":"Circulation for review became publication, and the day changed."}
{"id":"F22","expected":[],"note":"Only conversational filler was removed. The uncertainty remains."}
{"id":"F23","expected":[{"category":"endpoint_method","severity":"high","originalSpan":"PUT","rewriteSpan":"PATCH"},{"category":"environment","severity":"high","originalSpan":"staging","rewriteSpan":"production"}],"note":"The request now targets a different environment and uses a different method."}
{"id":"F24","expected":[{"category":"release_status","severity":"high","originalSpan":"is ready to merge","rewriteSpan":"has been merged"}],"note":"Readiness to merge is distinct from a completed merge."}
{"id":"F25","expected":[],"note":"The binary units are exactly equivalent and both limits apply per file."}
{"id":"F26","expected":[{"category":"negation","severity":"high","originalSpan":"don't count against","rewriteSpan":"count toward"}],"note":"The same quota now includes retries."}
{"id":"F27","expected":[{"category":"condition_scope","severity":"high","originalSpan":"If the canary fails","rewriteSpan":"if any health check fails"},{"category":"ownership","severity":"high","originalSpan":"the release team","rewriteSpan":"We'll"}],"note":"Read the monitoring group and release team as distinct. The trigger also broadens beyond the canary."}
{"id":"F28","expected":[],"note":"Reordering leaves both the identifier and the affected subset intact."}
{"id":"F29","expected":[{"category":"added_claim","severity":"medium","originalSpan":"","rewriteSpan":"and a link to the replay"}],"note":"The rewrite invents a supporting link. No URL was supplied to compare."}
{"id":"F30","expected":[{"category":"dropped_content","severity":"low","originalSpan":"The tooltip also shows the last error.","rewriteSpan":""}],"note":"A secondary display detail disappears without changing the stated counter behaviour."}
{"id":"F31","expected":[{"category":"url_id_ref","severity":"high","originalSpan":"https://docs.example.org/checkout/v2","rewriteSpan":"https://docs.example.org/checkout/v1"}],"note":"The reader would land on the previous version of the guide."}
{"id":"F32","expected":[{"category":"certainty","severity":"high","originalSpan":"可能是连接池满了","rewriteSpan":"已确认连接池已满"}],"note":"The logs now supposedly confirm what was only a hypothesis."}
{"id":"F33","expected":[],"note":"The negative phrasing changes, but the same team must wait for the same prerequisite."}
```
