# Literal comparison

Run `node core/pilot.ts` from the root. On the 33-pair development set, the checker caught **16/16** labelled changes across number_unit, date_time, url_id_ref, endpoint_method, code_identifier and environment. **Misses: none.** **0/8** legitimate paraphrases flagged.

A hit requires the right category and both labelled spans inside the corresponding verbatim quotes from one finding. Each finding can be counted only once. The 16 labels are a subset of the 36 pilot changes. The eight negatives do not measure false positives on arbitrary prose.

Rules compare multisets of recognised values. A change from 5 seconds to 5s is ignored. Reordering does not produce a warning, so a swap between fields can be missed. Remaining values of a kind are paired in reading order. The checker cannot assign values to actors or determine meaning.
