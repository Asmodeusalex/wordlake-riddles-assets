# Re-audit of transferred channel records — correction and verified findings

Date: 2026-12-06
Scope: transferred queue of 160 records for the 14:00 and 19:00 channel slots.
Source of truth: seed-pack records in `content/bank/seed-pack-001.json` … `seed-pack-032.json`, allocation manifest, and all three answer-index files.
Status: **re-audit in progress; production activation blocked.**

## Why this correction exists

The preliminary note `CHANNEL_TRANSFERRED_RECORDS_PRELIMINARY_AUDIT_2026-12-06.md` contains at least one incorrect conclusion and missed a severe record mismatch. This document supersedes those specific findings where stated below. Do not treat the preliminary note as a final approval.

## Mechanical cross-check

- Queue IDs: 160.
- Matching manifest records: 160/160.
- Unique source seed packs involved: 32.
- Matching answer-index rows: 160/160.
- RU answer-index statuses: 135 `exact`, 25 `review_required`.
- UA answer-index statuses: 136 `exact`, 24 `review_required`.
- Both language variants `exact`: 134 records.
- At least one language marked `review_required`: 26 records.

`review_required` is a verification flag, not proof that the answer is wrong. It means those 26 records need manual comparison and should not be auto-approved.

## Confirmed content defects

| ID | Slot | Confirmed issue | Required action |
|---|---|---|---|
| R126 | 19:00 | RU «СОРТ» → «РОСТ» is valid. UA asks for a furniture item used for sleeping from letters «СТІЛ», but supplies «ЛІЖКО», which uses different letters and more letters. | Rewrite the UA version as a valid equivalent task or replace it. |
| R291 | 14:00 | The prompt asks how many months have 28 days, but both RU and UA answers/explanations describe a person walking two steps and returning to a starting point. This is a direct prompt/answer record mismatch. | Replace answer and explanation with «12 / усі 12» and a matching explanation, or replace the task entirely. |
| R235 | 19:00 | Both letter-count answers are wrong. RU «корректировка» contains three «р», not two. UA «перепрочитати» contains two «р», not three. The explanations themselves state the correct counts, contradicting the answer fields. | Set RU answer to «Три», UA answer to «Дві» and retain corrected explanations. |
| R330 | 14:00 | RU claims 20 km despite the literal equation being impossible: travelled = L/2 + 10 and remaining = L/2. UA correctly identifies the contradiction. | Replace with a solvable equivalent task or make both language variants explicitly a contradiction-detection puzzle. |
| R305 | 19:00 | RU asks to replace one letter in «КОТ» to get another animal, but answer «КРОТ» requires inserting a letter, not replacing one. UA similarly asks a one-letter substitution from «КІТ» to another three-letter animal, but gives no valid common answer. | Replace with a genuinely valid one-letter transformation in each language. |

## Confirmed editorial risks / decisions

| ID | Issue | Recommended handling |
|---|---|---|
| R155 | The answer assumes a baseball player running bases, but neither language version mentions baseball. The wording also describes returning to a home/house, which can suggest unrelated interpretations. | Add a clear baseball context or replace the riddle. |
| R268 | Both variants ask for another word from «КАРТА» using all letters, then state that no common alternative exists. | Keep only if explicitly framed as an impossible-anagram attention trap; otherwise replace. |
| R303 | Both variants ask for a swimming facility from «СОРТ» and then say no valid answer exists. | Keep only if explicitly framed as an impossible-anagram attention trap; otherwise replace. |
| R337 | Both variants ask for a musical instrument from «МИР» and then say no valid answer exists. | Keep only if explicitly framed as an impossible-anagram attention trap; otherwise replace. |
| R086, R637, R932, R1039 | RU and UA use different localized examples/tasks. The reviewed variants are individually understandable, but are not literal translations. | Accept as deliberate localization if the editorial policy permits equivalent language-specific tasks; document that policy. |
| R434 | Preliminary review reported a near-duplicate of R091. | Duplicate comparison still needs a dedicated pass before final approval. |

## Correction to the preliminary report

The earlier claim that R547 has an incorrect answer of 7 is **withdrawn**. The source record says:
- «банан» = 2 occurrences of «а»
- «карамель» = 2 occurrences of «а»
- «ананас» = 3 occurrences of «а»
- total = 7

Therefore R547's answer and explanation are correct. Do not change R547 on the basis of the preliminary report.

## Other observations from source review

- R637 is not a literal RU/UA translation: RU uses «МАРКА» → «РАМКА», UA uses «ЛІТО» → «ТІЛО». Both are valid language-specific anagrams.
- R932 uses different instrument examples in RU and UA, but each version has a valid odd item.
- R423 changes the example name from Борис to Богдан while preserving the same positional logic; this is harmless localization.
- R547 is correct as detailed above.
- R291 was missed by the preliminary report and is a high-priority source-data defect.

## Remaining work

1. Finish manual review of all 160 records, including the 26 records with at least one `review_required` status.
2. Check all explanations against the prompt and answer, not only answer-index parity.
3. Run a dedicated duplicate/near-duplicate scan across the 160 transferred records.
4. Decide whether impossible-anagram prompts are an accepted deliberate sub-format; if yes, rewrite their titles/instructions so the intended trick is explicit.
5. Apply corrections to seed-pack source records only after the review list is complete, then rebuild the manifest and answer indexes and revalidate all 1095 records.
6. Keep production activation blocked until the owner explicitly authorizes it.

## Safety boundary

This re-audit changed documentation only. No seed-pack content, manifest, answer-index, Cloudflare Worker, Telegram bot, channel post, webhook, cron, secret, binding, or production deployment was changed.
