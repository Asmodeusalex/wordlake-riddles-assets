# WORDLAKE TIM — answer matcher manual review batch 03 — 2026-12-06

## Scope
Read-only review of the third set of 21 non-transferred queue IDs. Seed records and answer-index rows were cross-read. No content data or runtime was modified.

## Queue slice

| ID | Group | Type | RU match_mode | UK match_mode |
|---|---:|---|---|---|
| R199 | 5 | challenge | review_required | review_required |
| R200 | 5 | challenge | review_required | review_required |
| R201 | 6 | word_history | review_required | review_required |
| R206 | 7 | literacy | review_required | review_required |
| R207 | 7 | literacy | review_required | review_required |
| R211 | 1 | riddle | review_required | review_required |
| R212 | 1 | riddle | review_required | review_required |
| R213 | 1 | riddle | review_required | review_required |
| R214 | 1 | riddle | review_required | review_required |
| R215 | 1 | riddle | review_required | review_required |
| R218 | 2 | wordplay | review_required | review_required |
| R220 | 2 | wordplay | review_required | review_required |
| R221 | 3 | trick | review_required | review_required |
| R224 | 3 | trick | review_required | review_required |
| R233 | 5 | challenge | review_required | review_required |
| R235 | 5 | challenge | review_required | review_required |
| R245 | 7 | literacy | review_required | review_required |
| R256 | 3 | trick | review_required | review_required |
| R258 | 3 | trick | review_required | review_required |
| R267 | 5 | word_battle | review_required | review_required |
| R268 | 5 | word_battle | review_required | review_required |

## Classification

| ID | Classification | Finding / safe resolution |
|---|---|---|
| R199 | Open-ended | Any three Ukrainian words that begin and end with the same letter can qualify. Examples are not exhaustive; requires list validation or a finite closed prompt. |
| R200 | Single canonical answer | Decimal comma: 5,6. Accept comma/decimal notation as the canonical response; reveal explanation separately. |
| R201 | Finite variants / fact-check | Correct distinction: Karel Čapek popularized the word through R.U.R.; Joseph Čapek is credited with suggesting the word. The user may answer only one name unless the prompt explicitly asks both. Rewrite the prompt to require both roles or accept both variants. |
| R206 | Single canonical answer | Separate spelling: «не высокий, а низкий» / «не високий, а низький». Accept «раздельно» / «окремо» or the full spelling. |
| R207 | Single canonical answer | Stress on first syllable in both language-specific words. Accept «первый/перший» or marked form. |
| R211 | Editorial metadata defect | Body and answer concern a snail climbing a post, but title says «Три выключателя» / «Три вимикачі». Rename the title; answer «четыре дня/чотири дні» is canonical. |
| R212 | Duplicate-content candidate + procedural | Same 1,2,7,10 bridge-and-lantern 17-minute puzzle as R144. Consolidate or materially replace one; answer requires ordered steps, not a long literal string. |
| R213 | Duplicate-content candidate | Same shared-brother family-count riddle pattern as R037 (different daughter count). Keep one canonical pattern or materially change the other. |
| R214 | Duplicate-content candidate | Same fishing / two fathers and two sons / three people puzzle as R107 and the underlying R003 pattern. Strong semantic duplicate cluster. |
| R215 | Duplicate-content candidate + procedural | Same two-rope 45-minute puzzle as R143. Consolidate or replace one; retain step-based answer policy. |
| R218 | Open-ended finite semantic set | Many pairs of meanings of «ключ» qualify. The sample pair is not exhaustive; define accepted meaning categories or rewrite with choices. |
| R220 | Single canonical term | «Омонимия» / «омонімія» is a concise canonical response. Accept the term alone. |
| R221 | Duplicate-content candidate | Same kilogram comparison logic as R145 (different materials). Strong conceptual duplicate; consolidate or replace. |
| R224 | Duplicate-content candidate | Same extinguished-candles remainder riddle as R002. Strong conceptual duplicate; consolidate or replace. |
| R233 | Open-ended | Any five animal names beginning with К can qualify. The sample list is illustrative; requires semantic/list validation or closed options. |
| R235 | Single canonical numeric answer | Russian «корректировка» contains three р letters; Ukrainian «перепрочитати» contains two р letters. Accept numeric and word forms. |
| R245 | Single canonical punctuation answer | Yes, a comma after the vocative («Друзья, …» / «Друзі, …»). Accept «да/так» or «запятая/кома». |
| R256 | Duplicate-content candidate | Same short-person/lift/umbrella puzzle as R176. Consolidate or materially replace. |
| R258 | Finite strategy variants | Expected strategy: ask what the other guard would identify, then choose the opposite door. Accept equivalent question wording; avoid requiring the full explanation verbatim. |
| R267 | Single canonical answer | The animal is «кот» / «кіт». Accept the bare word without quotes. |
| R268 | Single canonical answer | Anagram answer «трос» in both languages. Accept bare word without quotes. |

## Duplicate clusters surfaced
This batch exposed several strong conceptual duplicates across the existing bank:
- R212 ↔ R144: bridge crossing with times 1, 2, 7, 10 and one lantern.
- R213 ↔ R037: several daughters/sisters share one brother.
- R214 ↔ R003/R107: two fathers and two sons represented by three generations; fishing variant.
- R215 ↔ R143: two unevenly burning ropes to measure 45 minutes.
- R221 ↔ R145: compare two objects each weighing one kilogram.
- R224 ↔ R002: candles extinguished versus candles that burn out.
- R256 ↔ R176: short person reaches higher lift button with umbrella.

These are review candidates, not automatic deletions. Preserve one strong version and replace the others only after checking schedule/manifest dependencies and the existing duplicate-cleanup decisions.

## Verification and limits
- All 21 IDs were found in the seed bank and answer-index and read from GitHub.
- All 21 have `review_required` in both RU and UK in the current index.
- No seed packs, answer-index rows, manifest assignments, images, code, Worker settings or production resources were changed.
- Classification is editorial/matcher triage, not external fact-check or full language proofreading.
- Next: continue batch 04; then consolidate the duplicate candidates across batches before any data repair.
