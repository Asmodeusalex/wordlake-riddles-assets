# WORDLAKE — Editorial duplicate review, verified subset
Date: 2026-12-06
Repository: Asmodeusalex/wordlake-riddles-assets
Branch: main

## Scope and method
Inspected complete bilingual seed records for candidate clusters found in the second-pass normalized body scan. Compared title, prompt, answer, explanation, group, difficulty and type. This is a focused manual review of the records listed below, not a claim that all 1,095 records have been manually reviewed.

## Confirmed repeated tasks
The following are genuine repeated tasks in both RU and UK/UA, even where metadata or explanation wording differs:

- R009 / R127 — identify the weekday among month names.
- R011 / R118 — how many times 10 can be subtracted from 100.
- R020 / R192 / R300 — identify the element with symbol Fe.
- R036 / R187 — four cats in the four corners.
- R063 / R219 — name the word opposite in meaning (antonym).
- R092 / R116 — what becomes larger when turned upside down (6 becomes 9).

These are confirmed content repetitions. No automatic replacement was made in this review because a safe replacement must preserve each record's original group, difficulty and type, be fact-checked in both languages, and be synchronized to the answer index.

## Partial language-specific repetition
- R105 / R140 — the Ukrainian prompt, answer and explanation repeat the same «самий кращий» vs «найкращий» language task, while the Russian versions are different. This is a Ukrainian-side duplicate, not a fully duplicated bilingual record.

## Important distinction
The clusters above are confirmed by complete record comparison. Other candidates from the normalized scan remain unclassified until their full records are inspected. No seed pack, answer-index, slot manifest, Worker, Telegram bot, Mini App, Cloudflare resource, webhook, schedule or publication was changed in this review.

## Next step
Continue full-record review of the remaining candidate clusters, then replace only confirmed unwanted repetitions with fact-checked bilingual tasks matched to the original metadata. Synchronize answer-index entries and validate parity before considering manifest regeneration.
