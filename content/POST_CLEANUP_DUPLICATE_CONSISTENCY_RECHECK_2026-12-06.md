# WORDLAKE — post-cleanup duplicate consistency recheck — 2026-12-06

## Scope
Read-only cross-check of the latest seed-pack source against the documented duplicate-cleanup decisions and TIM matcher review findings. No seed packs, indexes, manifests, Workers, or production resources were changed.

## Confirmed source-level findings

| ID | Current seed-pack content | Earlier finding / documented status | Result |
|---|---|---|---|
| R563 | Nine balls, one heavier, find it in two balance weighings | TIM batch 07 compares it with R085: nine coins, one lighter, two weighings | Strong same-mechanic duplicate candidate; replacement or consolidation decision still required |
| R574 | Six lit candles, extinguish two; ask how many remain by morning | Replacement log says R574 replaced R004's electric-train item with a candle puzzle; TIM batch 07 also identifies R574 as matching candle items R002/R224 | Replacement was applied as documented, but the replacement itself collides with existing candle records R002/R224 |
| R540 | Three tablets, first immediately, then one every 30 minutes; answer one hour | Transferred duplicate matrix lists R540 as a replacement for the R037 shared-brother family puzzle | Current seed-pack-017 still contains the tablet puzzle; the documented replacement is not reflected in the current source file |
| R597 | Three mislabeled fruit boxes; one fruit drawn from the box labeled mixed | TIM batch 07 compares it with R109 | Strong same-mechanic duplicate candidate; replacement or consolidation decision still required |

Additional source verification:
- R085 in seed-pack-004 is the nine-coin / one-lighter / two-weighing puzzle, confirming the R563 mechanics overlap.
- R002 in seed-pack-001 is the five-candle / extinguish-two puzzle, confirming the R574 candle-mechanic overlap. Batch 07 also records R224 as the same family.
- Current seed-pack-017 contains R540's three-tablet puzzle despite the transferred duplicate matrix listing R540 among replaced IDs.
- Current seed-pack-018 contains R563 and R574; current seed-pack-019 contains R597.

## Required correction to project understanding
Do not treat the transferred duplicate matrix's "replaced" list as proof that every listed replacement is present in the current seed-pack source. The R540 entry is a source/documentation mismatch requiring investigation before any further replacement. R574 is present as a replacement, but its new content is not unique against R002/R224.

## Safe next actions
1. Inspect the exact commit/diff history for R540 and its replacement record; reconcile the intended R037/R540 decision with the live seed-pack source and manifest.
2. Decide whether R574 should be retained and R002/R224 consolidated, or whether R574 should receive a genuinely new task. Preserve the ID/group/slot constraints if replacing.
3. Review R563/R085 and R597/R109 as duplicate clusters; do not delete records or alter IDs without checking manifest and schedule dependencies.
4. Extend this cross-check to every item in the transferred replacement list, verifying actual seed-pack content rather than relying on report summaries.
5. Keep matcher flags unchanged until canonical/accepted-answer policy and tests are complete.

## Boundary
This is a documentation-only audit. No content bank, answer-index, manifest, code, Worker, webhook, Telegram bot state, Cloudflare configuration, or Mini App/game resource was modified.
