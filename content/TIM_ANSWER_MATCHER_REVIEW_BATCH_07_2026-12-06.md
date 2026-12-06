# WORDLAKE TIM — answer matcher manual review batch 07 — 2026-12-06

## Scope
Final read-only batch of the non-transferred answer-matcher review queue: 11 IDs. Seed records were cross-read from seed-pack-017…019 and answer-index-002. No data or runtime was modified.

## Queue slice

| ID | Group | Type | RU match_mode | UK match_mode |
|---|---:|---|---|---|
| R550 | 5 | wordplay | review_required | review_required |
| R558 | 7 | language | review_required | review_required |
| R562 | 1 | riddle | review_required | review_required |
| R563 | 1 | riddle | review_required | review_required |
| R574 | 3 | trick | review_required | review_required |
| R575 | 3 | trick | review_required | review_required |
| R593 | 7 | language | review_required | review_required |
| R594 | 7 | language | review_required | review_required |
| R596 | 1 | logic | review_required | review_required |
| R597 | 1 | logic | review_required | review_required |
| R598 | 1 | logic | review_required | review_required |

## Classification

| ID | Classification | Finding / safe resolution |
|---|---|---|
| R550 | Single canonical morpheme | Shared component is «-пад» in both language versions: снегопад/водопад and снігопад/листопад. Accept the component or both example words. |
| R558 | Single canonical term | «Наречие/прислівник» is the expected part of speech. Accept the term alone. |
| R562 | Procedural / accepted-steps | Fox-goose-grain river crossing has a canonical four-trip sequence. Use ordered-step matching or a concise normalized sequence, not the entire paragraph as a literal answer. |
| R563 | Duplicate-content candidate + procedural | Nine balls, one heavier, two weighings is the same ternary-grouping puzzle as R085 (nine coins, one lighter). Consolidate or materially replace; retain the difference in object/weight direction only if it adds meaningful value. |
| R574 | Duplicate-content candidate | Same extinguished-candles remainder puzzle as R002/R224, with six instead of five candles. Consolidate or replace. |
| R575 | Editorial defect / logically inconsistent | The stated timeline does not fit the proposed answer: if today is Jan 1 and birthday was Dec 31, yesterday the person has just turned 18, not 17. Rewrite the ages/date sequence before any automatic scoring. |
| R593 | Single canonical answer | In the middle of an ordinary sentence, «интернет/інтернет» is normally lowercase. Accept «нет/ні» or «со строчной/з малої». |
| R594 | Single canonical punctuation answer | A comma is required after the vocative «Друзья/Друзі». Accept «запятая/кома» or the corrected phrase. |
| R596 | Single canonical numeric answer | Rectangle perimeter is 2 × (8 + 5) = 26 metres. Accept 26 and equivalent written forms. |
| R597 | Duplicate-content candidate + procedural | Same three mislabeled fruit boxes / one-draw deduction puzzle as R109. Consolidate or replace; accept a concise deduction or structured steps. |
| R598 | Single canonical numeric answer | A 2×3 grid has 3 choices of horizontal boundary pair and 6 choices of vertical boundary pair, giving 18 rectangles. The text states grid dimensions, so the image is not required to determine the answer. |

## Duplicate candidates added
- R563 ↔ R085: nine objects, one anomalous weight, two weighings.
- R574 ↔ R002/R224: extinguished candles remain while the others burn down.
- R597 ↔ R109: all three fruit-box labels are wrong; one fruit drawn from the mixed-label box.

## Verification and limits
- All 11 IDs were found in the seed bank and answer-index-002 and read from GitHub.
- All 11 have at least one `review_required` language in the current index.
- No seed pack, answer-index row, match mode, manifest, code or production resource was changed.
- This concludes the 138-record non-transferred queue triage in seven batches (21+21+21+21+21+22+11 = 138 rows). A subsequent cross-batch reconciliation confirmed 138 unique IDs and zero duplicate IDs; see `TIM_ANSWER_MATCHER_GLOBAL_RECONCILIATION_2026-12-06.md`. 
- The queue inventory itself lists 183 flagged IDs, of which 45 were in earlier transferred-review passes. The seven batch reports cover the remaining ordered segment; a final unique-ID reconciliation is required to resolve the 138 vs 139 arithmetic discrepancy before marking the queue closed.
- Next: run a global cross-batch unique-ID reconciliation, consolidate duplicate clusters, and produce a safe answer-index schema proposal. No Worker or production changes until then.
