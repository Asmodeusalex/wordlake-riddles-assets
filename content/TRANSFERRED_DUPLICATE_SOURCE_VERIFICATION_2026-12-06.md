# WORDLAKE — transferred duplicate cleanup: source verification and correction — 2026-12-06

## Purpose
Verify the "replacements applied" claims against the current seed-pack JSON files and reconcile stale duplicate-matrix rows with the post-replacement content. This report supersedes the affected old pair descriptions; it does not silently change content.

## Current source records checked

| ID | Current seed-pack content | Comparison | Finding |
|---|---|---|---|
| R540 | Three tablets, first immediately, then every 30 minutes; answer: one hour | R179 is the same tablet-timing puzzle (also identified in TIM batch 06) | Confirmed duplicate remains; replacement log correctly says R540 replaced the old R037 family variant, but the replacement selected is itself duplicated by R179 |
| R574 | Six candles, extinguish two; ask how many remain by morning | R002 and R224 are the same extinguished-candles mechanic | Confirmed duplicate introduced by replacement; replacement log's new content is present in seed-pack-018 but is not unique |
| R563 | Nine balls, one heavier, find it in two weighings | R085 is nine coins, one lighter, find it in two weighings | Strong same-solution/mechanic duplicate; TIM batch 07 finding confirmed against seed-pack-004 and seed-pack-018 |
| R597 | Three incorrectly labeled fruit boxes; one draw from the mixed-label box | R109 is the same three-mislabeled-box deduction puzzle | Confirmed duplicate; TIM batch 07 finding remains valid |
| R355 | Two-color balls; minimum draws to guarantee a matching pair | R424 uses two sock colors and asks for a guaranteed matching pair | Same pigeonhole principle and same answer (three); near-duplicate introduced by replacements |
| R492 | Clock strikes: six in five seconds, find duration for twelve | R003 is the old two-fathers/two-sons puzzle | The old R003/R492 duplicate is resolved in current content; the duplicate matrix row is stale |
| R491 | Smaller angle between clock hands at 3:15 | R421 is the three-switch/heat-lamp puzzle | Old duplicate is resolved; current content is different |
| R500 | Shared word for bird/aircraft part: wing | R375 was the syllable-count task | Old duplicate is resolved; current content is different |
| R434 | What can be held in the right hand but not the left: left elbow | R091 was the month/sleep puzzle | Old duplicate is resolved; current content is different |
| R428 | Anagram term from ЛИПА/ПИЛА | R217/R742 were the old antonym cluster | Old duplicate is resolved in current content; R742 is separately recorded as a palindrome task |
| R532 | Count the letter «а» in «карамель» | R496 was the old reverse-word task | Old duplicate is resolved; current content is different |
| R505 | Ten fish remain physically in aquarium although two died | R599 was the old overtaking puzzle | Old duplicate is resolved; current content is different |
| R749 | One egg can be eaten on an empty stomach | R607 was the old 28-day-month question | Old duplicate is resolved; current content is different |
| R784 | Compare one kilogram of iron with one kilogram of fluff | R435 was the old basket/egg puzzle | Old duplicate is resolved; current content is different |
| R1040 | Odd one out among tools and fasteners | R935 was the old every-other-item sequence | Old duplicate is resolved; current content is different |

## Corrections to project records
1. The old duplicate matrix row `R037 / R540` describes the pre-replacement family-riddle overlap. Current R540 is a tablet-timing task, so it no longer duplicates R037. However, current R540 duplicates R179.
2. The old matrix row `R004 / R574` describes the pre-replacement electric-train overlap. Current R574 is a candle task, so that old pair description is obsolete. Current R574 instead overlaps R002/R224.
3. The old matrix rows for R003/R492, R421/R491, R375/R500, R091/R434, R217/R428/R742, R496/R532, R599/R505, R607/R749, R435/R784 and R935/R1040 are resolved by the replacements now present in the seed-pack files.
4. The replacement process did not fully eliminate duplication: R540, R574, R563, R597 and R355/R424 remain unresolved clusters.

## Safe disposition
- Do not delete records, change IDs, move slots, edit manifest fields, or change match modes as part of this audit.
- Propose new replacement content for one member of each unresolved cluster: R540/R179; R574/R002/R224; R563/R085; R597/R109; and R355/R424.
- Before any content write, inspect the current manifest, answer-index rows and schedule/slot references for the exact ID to be replaced.
- Preserve bilingual RU/UA parity and the current group, difficulty, type, source-pack and slot contract.
- Re-run deterministic checks for all 1095 records and all three answer-index files after an approved replacement.

## Scope
Read-only source verification plus this report. No seed pack, answer-index, manifest, Worker, Cloudflare configuration, Telegram webhook, bot state, or Mini App/game resource was changed.
