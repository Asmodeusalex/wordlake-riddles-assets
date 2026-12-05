# WORDLAKE — Duplicate review, second-half candidate records
Date: 2026-12-06
Repository: Asmodeusalex/wordlake-riddles-assets
Branch: main

## Scope
Inspected the complete bilingual seed records for the remaining normalized-body candidate clusters in the middle and later seed-pack ranges. Compared group, difficulty, type, both language prompts, answers and explanations. Also located the corresponding answer-index rows for the 44 candidate IDs in this subset (44 rows, 44 unique IDs).

## Confirmed repeated content
The following are confirmed repeated prompts/tasks, including language-only repeats where the other language differs:

- R237 / R342 — origin of the word «quarantine» and the number forty (RU+UK).
- R366 / R578 — capital of Canada (RU+UK).
- R370 / R576 — largest ocean by area (RU).
- R376 / R411 — origin of the word «algorithm» (RU+UK).
- R437 / R508 — author of «Kobzar» (RU+UK).
- R439 / R475 — Finland as the country of a thousand lakes (RU+UK).
- R455 / R488 — Russian spelling «прийти» (RU); the Ukrainian side repeats the separate-writing rule for «будь ласка» using different distractor spellings.
- R473 / R719 — author of «The Little Prince» (RU+UK).
- R478 / R715 — count of letter «о» in «молоко» (RU+UK; case-only prompt variation).
- R497 / R533 — anagram «ЛИСА» → «СИЛА» and «МУКА» → «КУМА» (RU+UK).
- R506 / R683 — largest planet in the Solar System (RU+UK).
- R610 / R712 — towel becomes wetter while drying (RU+UK).
- R687 / R725 — odd one out among square, circle, triangle and cube (RU+UK).
- R752 / R1032 — capital of Australia (RU+UK).
- R753 / R893 — author of «The Little Prince» (RU+UK).
- R766 / R802 — Ukrainian spelling «будь ласка» (UK).
- R768 / R979 — Ukrainian apostrophe in «м’ята» among the given words (UK).
- R790 / R1035 — author of «The Government Inspector» (RU+UK).
- R1010 / R1015 — Ukrainian stress in «завдання» (UK).
- R1046 / R1048 — spelling of «беззвучний» (UK).

## Repeated prompt with different acceptable answers
- R829 / R900 — the Ukrainian prompt asks for a rhyme to «весна» in both records, but gives different plausible answers («Десна» and «ціна»). This is a repeated open-ended prompt, not an answer-index contradiction. It should be diversified or explicitly support multiple accepted answers if retained.

## Confirmed issue corrected
R699 had the same Ukrainian stress prompt as R453 but gave an incorrect stress position for «завдання». The correct normative stress is «завда́ння» (second syllable), not final-syllable stress. Rather than retain another copy of the same prompt, R699's Ukrainian version was replaced with a distinct spelling task:
- Prompt: «Як правильно написати українське слово: “проєкт” чи “проект”?»
- Answer: «Проєкт».
- Explanation: current Ukrainian orthography uses «є» in «проєкт».

The corresponding answer-index-002 entry was updated. Both files were fetched again after the commits; R699 seed and index body/answer match exactly, with match_mode: exact.

## Files changed in this pass
- content/bank/seed-pack-021.json — Ukrainian R699 prompt, answer and explanation corrected/diversified.
- content/bank/answers-index-002.json — matching R699 entry synchronized.

## Safety and scope
No other seed records were changed in this pass. No slot manifest was regenerated. No Worker, Telegram bot, Mini App, Cloudflare resource, webhook, schedule or publication was touched.

## Remaining work
Review the still-unclassified first-pass candidates and perform a complete seed-to-index parity check after all editorial changes. Only then consider the controlled deterministic manifest rebuild.
