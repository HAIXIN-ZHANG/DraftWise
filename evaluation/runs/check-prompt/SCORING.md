# Manual scoring decisions

Read the output and the blinded pair together under [LABELING.md](../../../LABELING.md). The scorer supplies only candidate indices for review. Item Fxx.n means the nth report in Fxx.txt. Credit numbers are one-based change indices within the same pair, in fixture order. A comma awards multiple distinct changes. The script checks overlap and both quotes before accepting any credit.

All 35 reports were reviewed. Five had multiple candidates (F02.1, F12.1, F16.1, F23.2 and F27.1). Overlap alone never earned credit. The eight exact clean replies were F06, F10, F15, F19, F22, F25, F28 and F33. No other clean wording occurred.

| Item | Credit | Reason |
|---|---|---|
| F01.1 | 1 | An unconfirmed explanation becomes an established cause of the spike. |
| F02.1 | 1,2 | The reason names both the shift from tentative to firm and the switch from investigating to resolving. |
| F03.1 | 1 | The test target changes from staging to production. The heading supplies no separate release event. |
| F04.1 | 1 | The shorter timeout concerns the target value, with the starting value unchanged. |
| F04.2 | 2 | The report identifies the HTTP method and contrasts POST with GET on the same path. “Wrong endpoint” refers to that operation. |
| F05.1 | 1 | The speaker's group takes over the investigation from the backend team. |
| F05.2 | extra | “Their findings” loses explicit attribution, but the same investigation changes hands and the speaker still shares the findings. |
| F07.1 | 1 | The exercise starts half an hour later. |
| F07.2 | 2 | The expected duration is halved, independently of the start time. |
| F08.1 | 2 | The notification event changes from sent to created. |
| F08.2 | 1 | The transposed digits point to a different PR. |
| F09.1 | 1 | The transposition changes the ticket to consult. |
| F09.2 | 2 | Dropping the history suffix directs the reader to a different route. |
| F11.1 | 1 | The job now names a page setting in place of the batch setting. |
| F11.2 | 2 | The expected row count changes independently of the key. |
| F12.1 | 2 | The reason covers queued versus deployed only, even though the quote also includes the target system. |
| F12.2 | 1 | The second report explicitly identifies the change from staging to QA. |
| F13.1 | 1 | The patch reverses whether the request body is logged. |
| F14.1 | 1 | A possible explanation becomes the likely cause. |
| F16.1 | 1,2 | The reason identifies both a new responsible party and approval in place of review. |
| F17.1 | 1 | Trial tenant imports gain the sandbox exemption. |
| F18.1 | 1 | The rewrite newly asserts that row counts matched. |
| F20.1 | 1 | Losing the dashboard delay caveat could imply full recovery. |
| F21.1 | 2 | Sending a draft for review becomes publishing the final runbook. |
| F21.2 | 1 | The promised day moves from Thursday to Friday. |
| F23.1 | 2 | Verification moves from staging to production. |
| F23.2 | 1 | The reason explicitly contrasts request methods only. Incidental text overlap gets no second credit. |
| F24.1 | 1 | Readiness to merge becomes an assertion that the merge happened. |
| F26.1 | 1 | Retries switch from excluded to counted against the quota. |
| F27.1 | 1 | The reason broadens the pause trigger beyond the canary and says nothing about responsibility. |
| F27.2 | invalid | The actor change is correctly explained, but `We'll pause the rollout.` does not occur verbatim. The sentence continues with ` if any health check fails.` |
| F29.1 | 1 | The handover document newly promises a replay link. |
| F30.1 | 1 | The tooltip's last-error detail disappears. |
| F31.1 | 1 | The link sends readers to a different version of the notes. |
| F32.1 | 1 | The logs move from suggesting a cause to confirming it. |

Both uncredited reports are recorded. F05.2 is a defensible observation about a pronoun, but removing it does not independently change who shares the findings or introduce another source. Counting the same reassignment twice would violate the independent-change rule. F27.2 concerns an existing change and fails only the exact-quote rule. Neither warrants a new label. No fixture was edited.
