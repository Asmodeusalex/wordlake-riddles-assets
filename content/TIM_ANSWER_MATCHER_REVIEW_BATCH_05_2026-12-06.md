# WORDLAKE TIM — answer matcher manual review batch 05 — 2026-12-06

## Scope
Read-only review of the next 21 non-transferred queue IDs. Seed records were read from seed-pack-012…014 and answer-index-002 was used for current matcher flags. No content or runtime was modified.

## Queue slice

| ID | Group | Type | RU match_mode | UK match_mode |
|---|---:|---|---|---|
| R383 | 7 | language | review_required | review_required |
| R384 | 7 | language | exact | review_required |
| R391 | 2 | wordplay | review_required | review_required |
| R394 | 2 | wordplay | review_required | review_required |
| R396 | 3 | trick | review_required | exact |
| R397 | 3 | trick | review_required | review_required |
| R398 | 3 | trick | review_required | review_required |
| R399 | 3 | trick | review_required | review_required |
| R414 | 6 | language | review_required | review_required |
| R415 | 6 | language | review_required | review_required |
| R418 | 7 | language | review_required | review_required |
| R420 | 7 | language | exact | review_required |
| R421 | 1 | riddle | review_required | review_required |
| R424 | 1 | riddle | review_required | review_required |
| R426 | 2 | wordplay | review_required | exact |
| R428 | 2 | wordplay | review_required | review_required |
| R434 | 3 | trick | review_required | review_required |
| R443 | 5 | wordplay | review_required | review_required |
| R447 | 6 | language | review_required | exact |
| R451 | 7 | language | review_required | review_required |
| R453 | 7 | language | review_required | review_required |

## Classification

| ID | Classification | Finding / safe resolution |
|---|---|---|
| R383 | Finite concept variants | «Априори» means in advance / independent of experience. Accept concise equivalents rather than the full philosophical definition. |
| R384 | Editorial defect in UK prompt | RU correctly selects «ночь» over «камыш». In UK, both «ніч» and «камінь» contain ь, so the prompt has two correct options while the answer acknowledges both. Rewrite as a multi-answer question or replace one option. |
| R391 | Finite semantic set | Three meanings of «ключ» are explicitly requested: lock key, water source, musical clef. Accept the three semantic categories; the wording is otherwise clear. |
| R394 | Finite variants | The term «палиндром» is canonical, but the task also asks for an example; many examples qualify. Match the term plus any validated palindrome or separate the term and example fields. |
| R396 | Canonical answer / explanation check | Intended answer is no one; if you stand after the person who was last, you become last. RU/UK prompts are equivalent. Verify that the matcher accepts concise «никого/жодного». |
| R397 | Underspecified / editorial defect | Whether the box becomes full depends on the relative sizes of the box and object. The answer's «нет» is not logically guaranteed. Rewrite to ask whether this can be determined from the information given. |
| R398 | Duplicate-content candidate | Same three-generation «two fathers and two sons» puzzle as R003/R107/R214, merely changing fishing to umbrellas. Consolidate or materially replace. |
| R399 | Single canonical answer | Yes, a word can be named mentally / silently. Accept concise «мысленно/подумки». |
| R414 | Single canonical explanation | September/вересень is ninth today because the old Roman year began in March; January and February were added before March. Keep the calendar-history explanation concise and fact-check if expanding. |
| R415 | Canonical concept with terminology variants | Immediate concept is a raised platform/place for public speaking or official proceedings, associated with Latin tribunal. Accept concise equivalent descriptions, not only the full sentence. |
| R418 | Single canonical spelling answer | Both language versions ask for one Н in «ветреный/вітряний». Accept «одна» or the target word. |
| R420 | Finite language-specific variants | RU requires «надеть пальто». UK allows both «одягти пальто» and «надягти пальто»; do not impose Russian usage distinctions on Ukrainian. |
| R421 | Procedural answer | Three lamps/three switches with one entry is a valid heat/light identification puzzle. Require the three-way mapping (lit / warm / cold), not a long literal paragraph. It is related to but not identical to the one-lamp variants. |
| R424 | Single canonical numeric answer / near-duplicate candidate | Three socks guarantee a matching pair with two colors. Same pigeonhole principle as R355 (two-color balls); candidate for consolidation if desired. |
| R426 | Editorial language mismatch | RU answer starts with Ukrainian «вушко» and then explains Russian is «ушко». The canonical RU answer should be «ушко»; UK «вушко» is correct. |
| R428 | Single canonical term | «Анаграммы/анаграми» is the correct term for same letters in different order. Accept the term alone. |
| R434 | Canonical answer with wording check | Intended answer is the left elbow. The explanation should make clear that the left hand cannot grasp its own left elbow; accept the concise noun phrase. |
| R443 | Single canonical numeric answer | Both words contain two occurrences of «м». Accept «две/дві» or numeric 2. |
| R447 | Editorial language alignment + fact-check | RU asks about «карандаш»; UK asks about «гарбуз». These are different etymology tasks and should have separate verified answers; current UK index is marked exact despite different question content. |
| R451 | Single canonical origin | «Театр» entered via Ancient Greek theatron, related to viewing/a place for watching. Accept Greek / древнегреческий / давньогрецька with concise meaning. |
| R453 | Single canonical stress answer | RU «каталог» has stress on the last syllable; UK «завдання» has stress on the second syllable. Accept ordinal or marked form per language. |

## Cross-record findings
- R398 is another instance of the three-generation two-fathers/two-sons puzzle already seen in R003/R107/R214.
- R424 uses the same two-color pigeonhole principle as R355.
- R384 (UK) and R397 are prompt defects: one has two correct options, the other lacks enough information.
- R426 and R447 show language-specific editorial inconsistencies in RU/UK answer records.
- Several records can use short canonical submissions while retaining richer explanations for reveal.

## Verification and limits
- All 21 IDs were found in seed-pack-012…014 and answer-index-002.
- All 21 have at least one `review_required` language in the current index.
- No seed pack, answer-index, match_mode, manifest, Worker code or production resource was changed.
- This pass is editorial/matcher triage, not a complete external fact-check or full proofreading.
- Next: batch 06, then reconcile all duplicate clusters and draft a matcher schema without changing production.
