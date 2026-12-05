# Transferred records editorial pass — seed packs 017–024 — 2026-12-06

Scope: all 46 records in the 160-item transfer queue whose source pack is seed-pack 017–024.
Each record was fetched from its source seed pack and checked in RU and UA: title, prompt, answer, explanation, and allocated group/slot.
Six records were already in the separate answer-index `review_required` manual audit; 40 are first-time editorial reviews in the 134-record unflagged workload.

## Coverage and safety

- Queue records inspected/rechecked in packs 017–024: 46.
- First-time editorial reviews added: 40.
- Previously flagged records rechecked: 6.
- No seed-pack, answer-index, manifest, Worker, Telegram setting, or production deployment changed.

## Confirmed content / localization issues

| ID | Finding | Recommendation |
|---|---|---|
| R550 | RU pair «снегопад / водопад» clearly shares the meaningful component «-пад». UA «снігопад / водоспад» only shares the final letter sequence; the morphemic/word-building claim is not equivalent and the explanation is misleading. | Rewrite the UA task around a genuine shared component or use a different Ukrainian pair. |
| R637 | RU «МАРКА» → «РАМКА» is a valid anagram. UA «ЛІТО» → «ТІЛО» is also a valid rearrangement, but the prompt asks for a word meaning a *part of the body*, while «тіло» means the body itself. | Change UA prompt to «слово, що означає тіло» or replace the answer with a genuine body part anagram. |
| R654 | UA «КІТ» → «ТІК» is lexically possible but «тік» is uncommon and may be unfamiliar; the prompt does not establish that rare vocabulary is in scope. | Keep only if rare/less common vocabulary is acceptable in this rubric; otherwise choose a familiar word. |

## Duplicate and near-duplicate findings

| IDs | Finding | Recommendation |
|---|---|---|
| R532 / R496 | Same reverse-reading construction: RU «нос/сон», UA «рис/сир». | Keep one; rewrite the other with a different language mechanism. |
| R599 / R505 | Same running-race trick: overtaking the runner in second place means taking second place. | Keep one. |
| R607 / R749 | Identical question: how many months have at least 28 days? | Keep one. |
| R742 / R428 / R217 | Same antonym prompt «щедрый/щедрий» → «скупой/скупий». | Keep one canonical version. |
| R784 / R435 | Same six eggs / last person takes egg with basket trick. | Keep one or substantially rewrite. |
| R781 / R003 / R492 | Related family-relationship structure (two fathers/two sons or father with two sons); R781 is not the exact same wording, but it is a very basic count puzzle. | Editorial choice: keep only if a simple warm-up item is desired. |
| R549 / R410 | Both use a prefix/root combination to form «поехать/поїхати» vs snow vehicle word «снегоход/снігохід»; different construction and answer, not a duplicate. | No action. |

## Records checked without a material defect in this pass

R532, R549, R547, R569, R573, R567, R564, R562, R571, R584, R620, R617, R616, R640, R652, R680, R679, R667, R686, R690, R706, R711, R714, R701, R721, R740, R758, R759, R757, R756, R781, R782, R776, R778.

The duplicate table overrides the no-defect list where a record is logically valid but repetitive. R532 is a valid word reversal but duplicates R496; R781 is valid but very basic and structurally close to an already used family puzzle.

Previously flagged records rechecked in this batch: R540 (duplicate family puzzle R037), R550 (UA shared-component issue), R574 (duplicate electric train puzzle R004), R562 (valid river-crossing puzzle), R688 (both language variants are valid one-letter substitutions), R775 (valid time addition).

## Audit progress — no double-counting

First-time editorial reviews among the 134 records not already in the answer-index flagged set:
- Packs 001–008: 31.
- Packs 009–016: 29.
- Packs 017–024: 40.
- Cumulative: **100 / 134**.
- Remaining first-time reviews: **34**.

The 26 answer-index flagged records remain tracked separately in `CHANNEL_TRANSFERRED_REVIEW_REQUIRED_26_MANUAL_AUDIT_2026-12-06.md`. Rechecks of those records are not added to the 100 count.

Production remains blocked until all 160 transferred records have been reviewed, duplicate and localization decisions are resolved, corrections are approved and applied, indexes/manifest are rebuilt and validated, and the owner explicitly authorizes activation.
