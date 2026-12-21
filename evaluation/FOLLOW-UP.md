# Optional follow-up

The [pilot](README.md) is closed. There is no scheduled collection or maintenance.

## Personal use

Use the [prompt](../prompts/CHECK-PROMPT.md) when a message warrants a second read.
An optional [private field log](FIELD-LOG.md) can record occasions when a
warning prevented a mistake. A clean answer may still hide a change.

Review the log at most monthly. Three or more messages with a confirmed
high-severity catch within two months are a reason to consider the natural
study sooner. Count each message once. If there is no activity for three
months after the pilot, close the follow-up without further work.

## Natural frequency study

Keep personal study data in a separate private copy. The empty data files in
this public repository are tracked by Git. Do not commit private messages.

The [protocol](../natural/PROTOCOL.md) and [checklist](../natural/CHECKLIST.md)
describe a separate, optional study with author-written originals and manually
collected rewrites. Do not substitute pilot cases, field-log entries or
simulated rewrites. Only after collection and labelling, run the offline
analysis from the repository root with `node natural/scripts/metrics.ts`.

- For `STOP_RARE`, `STOP_COVERED` or `INCONCLUSIVE`, record the outcome here and close the study.
- Only `CONTINUE` warrants considering a small deterministic check for missed
  literal changes, evaluated on the same data. It does not establish demand
  for a product.
