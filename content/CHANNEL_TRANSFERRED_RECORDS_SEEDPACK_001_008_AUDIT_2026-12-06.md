# Transferred records editorial pass — seed packs 001–008 — 2026-12-06

Scope: all records in the 160-item transfer queue whose `source_pack` is seed-pack 001–008.
Method: fetched source JSON from GitHub; compared RU/UA title, prompt, answer and explanation; checked the allocated slot/group; performed a first-pass semantic duplicate scan against the already reviewed records.
Status: **this is a batch checkpoint, not completion of the 160-record audit.**

## Coverage

- Seed packs inspected: 001–008.
- Transferred records found in those packs and inspected in this pass: 39.
- Source content changed: no.
- Allocation manifest changed: no.
- Cloudflare / Telegram changed: no.

## Confirmed defects or decisions

| ID | Finding | Required action |
|---|---|---|
| R235 | Answer fields contradict the explanations in both languages. RU «корректировка» contains three «р», not two. UA «перепрочитати» contains two «р», not three. | Correct RU answer to «Три», UA answer to «Дві». Explanations already state the right counts, but should be cleaned for clarity. |
| R291 | The prompt asks how many months have 28 days, while answer/explanation describe a person walking two steps and returning. | Replace answer with «12 / усі 12» and explain that every month has at least 28 days, or replace the task. |
| R126 | RU «СОРТ» → «РОСТ» is a valid anagram; UA «СТІЛ» → «ЛІЖКО» is impossible because the letters and length differ. | Rewrite the UA variant as a valid equivalent or replace it. |
| R155 | Baseball answer cannot be derived from the prompt without knowing the baseball context; the wording says home/door rather than home plate. | Add a clear baseball context or replace. |
| R084 | The explanation says cutting off one rectangle corner creates one new corner and preserves the other three, but the count is five. This is geometrically correct if a single straight cut removes the original corner. | Accept; optionally specify a cut connecting the two adjacent sides to remove ambiguity. |
| R150 | Russian example «плод/плот» is a valid pair of homophones; Ukrainian definition is valid but gives no example. | Accept; optionally add a Ukrainian example. |
| R111 | «Ножка» works for a table, but «ножка дерева» is less standard/ambiguous in Russian and Ukrainian. | Editorial review; consider replacing with a clearer polysemy example. |
| R183 | Russian prompt mentions «одолжить» as an example of enantiosemy, but this example is not sufficiently precise without context. Ukrainian version avoids the example and is safer. | Add an explicit contextual pair or remove the example. |

## Duplicate and near-duplicate signals

| IDs | Similarity | Recommendation |
|---|---|---|
| R004 / R574 | Same electric-train/no-smoke trick question. | Keep one or rewrite one substantially. |
| R091 / R434 | Same February / shortest sleep month ambiguity. | Keep one; rewrite the other as a distinct, well-defined calendar trick. |
| R116 / R355 | Same 6-to-9 rotation trick; R355 adds comparison with 9. | Consider one canonical version only. |
| R003 / R492 | Same two-fathers/two-sons three-person puzzle (already recorded in prior audit). | Keep one. |
| R037 / R540 | Same daughters with one shared brother structure (already recorded in prior audit). | Keep one or change the structure substantially. |
| R375 / R500 | Same syllable-count task (already recorded in prior audit). | Keep one. |

## Records checked and no material defect found in this pass

R001, R003, R004, R008, R024, R034, R036, R037, R038, R040, R052, R064, R068, R086, R091, R116, R129, R130, R145, R151, R154, R162, R165, R180, R185, R189, R197, R198, R217, R232, R233, R234.

These are not individually certified as production-ready; the statement means no clear prompt/answer/explanation defect was found in this limited pass. Some also appear in the duplicate/near-duplicate table.

## Audit discipline / status correction

The answer-index `review_required` flag and the manual review queue are separate dimensions. A record may need manual editorial review even if its index row is marked `exact`; index parity only proves that indexed text matches the seed pack, not that the puzzle is logically correct. This pass therefore treats source text as the authority for editorial inspection and does not infer quality from `exact`.

## Next work

1. Continue the same source-level pass through the remaining seed packs represented in the transfer queue.
2. Build a complete duplicate/near-duplicate matrix across all 160 transferred records.
3. Reconcile every defect with a proposed corrected RU/UA pair before editing source content.
4. Only after approval, update seed packs and rebuild/validate manifest and answer indexes.
5. Production remains blocked until the full audit is complete and the owner explicitly authorizes activation.


## Coverage-count clarification — 2026-12-06

The 39 queue records in this pack range were all fetched and inspected/rechecked. Cross-referencing the answer-index flagged set shows that 8 of those 39 had already been included in the dedicated 26-record manual audit. Therefore this batch contributes **31 first-time reviews**, not 39, to the 134-record unflagged workload. The other 8 are rechecks and must not be double-counted.
