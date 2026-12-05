# Transferred records editorial pass — seed packs 009–016 — 2026-12-06

Scope: all 41 records in the 160-item transfer queue whose source pack is seed-pack 009–016.
The 41 records were re-fetched and inspected at source level. Of these, 12 were among the 26 answer-index `review_required` records already manually audited in the dedicated 26-record report; 29 are first-time editorial reviews in this batch.
This distinction prevents double-counting.

## Coverage and safety

- Queue records in packs 009–016 inspected/rechecked: 41.
- First-time records added to the editorial audit: 29.
- Previously reviewed `review_required` records rechecked against source: 12.
- No seed-pack, answer-index, manifest, Worker, Telegram setting, or production deployment changed.
- Full 160-record audit remains open.

## Defects and editorial decisions

| ID | Finding | Recommendation |
|---|---|---|
| R291 | The prompt asks how many months have 28 days, but the answer and explanation refer to a person turning around and returning to a starting point. | Replace with «12 / все месяцы» and a matching explanation, or replace the task entirely. |
| R305 | RU asks to replace one letter in «КОТ» to obtain another pet, but «КРОТ» requires adding a letter; its explanation admits the mismatch. UA prompt asks for a three-letter animal after one substitution but supplies no defensible answer. | Rewrite both language variants as a valid one-letter transformation, or replace. |
| R330 | RU answer «20 километров» is mathematically impossible under the literal condition. If the traveler has walked half the route plus 10 km and still has half the route left, the conditions contradict each other. UA correctly identifies the contradiction. | Align RU with UA: state that the condition is contradictory and has no solution; preferably rewrite the puzzle. |
| R268 | Both variants ask for another word from the letters «КАРТА»; the answer says no common word exists. This is a no-solution/attention-trap task, but the prompt does not signal that absence of a solution may be the intended answer. | Keep only if the rubric explicitly allows impossible-anagram traps; otherwise replace with a solvable anagram. |
| R337 | The RU/UA versions both use the letter sequence «МИР». This is valid as a letter puzzle in Ukrainian too (мир = peace), but it is not a natural Ukrainian localization of a Russian-language prompt. | Optional localization polish; not a logical defect. |

## Duplicate and near-duplicate findings

| IDs | Finding | Recommendation |
|---|---|---|
| R424 / R036 | Same four-corners/four-cats puzzle. | Keep one or substantially change the other. |
| R428 / R217 | Same antonym «щедрый/щедрий» → «скупой/скупий». | Keep one; replace the other with a different vocabulary challenge. |
| R421 / R491 | Same three-switch / warm incandescent bulb puzzle. | Keep one canonical version. |
| R492 / R003 | Same two fathers/two sons and three fruit puzzle. | Keep one. |
| R500 / R375 | Same syllable-count task (Russian «электричество», Ukrainian «електрика»). | Keep one. |
| R434 / R091 | Same February / shortest-sleep-month ambiguity. | Keep one, and rewrite the remaining version so the calendar-days trick is explicit. |
| R355 / R116 | Same 6-to-9 rotation trick. | Keep one. |

Age-ratio tasks R248 and R495 share a broad theme but use different mathematical questions and are not exact duplicates. R248 is solvable: brother 6, sister 12.

## Checks passed in this batch

No material logical or RU/UA parity defect found in the following first-time records:
R468, R252, R253, R423, R470, R459, R248, R389, R319, R435, R432, R496, R283, R427, R456, R326, R340, R407, R409, R410, R302, R511.

The following previously flagged records were rechecked against the source and remain as noted in the dedicated manual audit: R270, R303, R330, R355, R375, R421, R434, R491, R492, R495, R500. R291 and R305 are independently confirmed defects here.

## Audit progress

- Seed packs 001–008: 31 first-time records reviewed; 8 previously flagged records rechecked.
- Seed packs 009–016: 29 first-time records reviewed; 12 previously flagged records rechecked.
- Cumulative first-time editorial review: **60 of 134** records not already in the answer-index flagged set.
- Remaining first-time review workload: **74 records**.
- The 26 answer-index flagged records remain separately tracked in the dedicated manual audit; they are not counted twice in the 134-record workload.

Production activation remains blocked until all 160 transferred records have been reviewed, required corrections have been agreed and applied, indexes/manifest are rebuilt and validated, and the owner explicitly authorizes activation.
