# WORDLAKE TIM — answer matcher manual review batch 06 — 2026-12-06

## Scope
Read-only review of 22 additional non-transferred queue IDs. Seed records were read from seed-pack-014…017 and answer-index-002 was used for current matcher flags. No content or runtime was modified.

## Queue slice

| ID | Group | Type | RU match_mode | UK match_mode |
|---|---:|---|---|---|
| R454 | 7 | language | review_required | review_required |
| R479 | 5 | wordplay | review_required | review_required |
| R480 | 5 | wordplay | review_required | review_required |
| R486 | 7 | language | review_required | review_required |
| R487 | 7 | language | review_required | review_required |
| R491 | 1 | riddle | review_required | review_required |
| R492 | 1 | riddle | review_required | review_required |
| R495 | 1 | riddle | review_required | review_required |
| R499 | 2 | wordplay | review_required | exact |
| R500 | 2 | wordplay | review_required | review_required |
| R504 | 3 | trick | review_required | review_required |
| R505 | 3 | trick | review_required | review_required |
| R513 | 5 | wordplay | review_required | review_required |
| R525 | 7 | language | review_required | review_required |
| R527 | 1 | riddle | review_required | review_required |
| R529 | 1 | riddle | review_required | review_required |
| R530 | 1 | riddle | review_required | review_required |
| R532 | 2 | wordplay | review_required | review_required |
| R535 | 2 | wordplay | review_required | review_required |
| R537 | 3 | trick | review_required | review_required |
| R539 | 3 | trick | review_required | review_required |
| R540 | 3 | trick | review_required | review_required |

## Classification

| ID | Classification | Finding / safe resolution |
|---|---|---|
| R454 | Single language-specific answer | RU «в течение дня» is written separately; UK «протягом дня» is one word. These are different orthographic rules, not a parity error. Accept «раздельно» and «разом» respectively. |
| R479 | Open-ended | Any three valid Russian/Ukrainian verbs beginning with «пере-» qualify. Example list is not exhaustive; use a closed finite prompt or word-list validation. |
| R480 | Single canonical morpheme | The shared component is «водо-» in both language prompts, producing the listed words. Accept the prefix alone or the three examples. |
| R486 | Single canonical punctuation answer | Yes, comma after the vocative «Друзья/Друзі». Accept «да/так» or the corrected phrase. |
| R487 | Single canonical stress answer | RU «красивее» has stress on the second syllable; UK «фаховий» on the third. Accept ordinal or marked form per language. |
| R491 | Single canonical numeric answer | At 3:15 the smaller angle is 7.5°. Accept 7,5 / 7.5 and numeric wording with degrees. |
| R492 | Single canonical numeric answer | Six strikes contain five intervals; twelve strikes contain eleven. Answer: 11 seconds. |
| R495 | Single canonical logical answer | The ratio is exactly 2:1 only at the current ages (x=0), so there is no future year. Accept «никогда/ніколи». |
| R499 | Editorial defect | RU asks for a beverage from КОТ but the proposed answer is «ток» (electric current), not a beverage. UK asks for a word meaning flow, but «тік» is questionable/ambiguous for the stated definition. Rewrite both prompts and validate the target words. |
| R500 | Single canonical answer | «Крыло/крило» is the shared part of a bird and an aircraft. Accept the bare noun. |
| R504 | Single canonical answer | An electric train has no exhaust smoke; answer «никуда/нікуди» or «дыма нет/диму немає». |
| R505 | Single canonical numeric answer | Ten fish physically remain if the two dead fish were not removed. Accept «десять/10». |
| R513 | Single canonical numeric answer | Four distinct letters in both language-specific words. Accept «четыре/чотири/4». |
| R525 | Single canonical stress answer | RU «торты» stress is first syllable; UK «одинадцять» stress is third. Accept ordinal or marked form. |
| R527 | Editorial metadata defect | Body and answer concern counting digits for pages 1–100, but both titles say «Две верёвки». Correct title; answer 192 is canonical. |
| R529 | Duplicate-content candidate + procedural | Same 5L/3L jug puzzle to measure 4L as R177. Consolidate or replace; accept a normalized sequence of pours rather than the full prose. |
| R530 | Duplicate-content candidate + procedural | Same 1,2,7,10 bridge-and-lantern 17-minute puzzle as R144/R212. Consolidate or replace; preserve one correct ordered solution. |
| R532 | Single canonical numeric answer | The letter «а» occurs twice in «карамель» in both languages. Accept «две/дві/2». |
| R535 | Single canonical morpheme | RU common component «-провод»; UK «-провід». Accept the suffix alone. |
| R537 | Single canonical answer | Roosters do not lay eggs, so the egg does not roll anywhere. Accept «никуда/нікуди». |
| R539 | Logical paradox / canonical response | In a normal single-lap race, the last-place runner cannot be overtaken from behind while still being last. Accept «это невозможно/це неможливо» or concise explanation. |
| R540 | Duplicate-content candidate | Same three-tablet, every-30-minutes puzzle as R179. Answer is one hour. Consolidate or replace. |

## Duplicate candidates added
- R529 ↔ R177: 5L/3L vessels to measure 4L.
- R530 ↔ R144/R212: bridge and lantern, times 1/2/7/10, total 17 minutes.
- R540 ↔ R179: three tablets at 30-minute intervals, first immediately.

## Additional editorial defects
- R499 has a mismatch between the Russian prompt and its answer, and the Ukrainian target also needs validation.
- R527 has an unrelated title («Две верёвки») over a page-numbering puzzle.
- R454 is a language-specific spelling contrast and should not be forced into the same literal answer across RU and UK.

## Verification and limits
- All 22 IDs were found in the seed bank and answer-index-002 and read from GitHub.
- All 22 have at least one `review_required` language in the current index.
- No seed packs, answer-index rows, match modes, manifest, code or production resources were changed.
- This is editorial/matcher triage, not complete external fact-check or full proofreading.
- Next: final 11 IDs in the queue, then global cross-batch reconciliation.
