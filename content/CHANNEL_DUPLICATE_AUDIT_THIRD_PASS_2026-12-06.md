# WORDLAKE — Duplicate audit and corrections, third pass
Date: 2026-12-06
Repository: Asmodeusalex/wordlake-riddles-assets
Branch: main

## Scope
Reviewed full bilingual records and metadata for confirmed duplicate candidates across seed packs 013, 015–017, 021–022. Compared prompt, answer, explanation, language variants and category context. Corrected nine records and synchronized the answer index.

## Confirmed repeats addressed
- R411 repeated R376: the same question about the origin of «алгоритм» in RU and UK.
- R475 repeated R439: the same Finland / «country of a thousand lakes» question in RU and UK.
- R488 repeated the spelling tasks in R455: Russian «прийти» and Ukrainian «будь ласка».
- R508 repeated R437: the author of «Кобзар» in RU and UK.
- R533 repeated R497: the same two anagram prompts in RU and UK.
- R683 repeated R506: the largest planet question in RU and UK.
- R712 repeated R610: the towel riddle in RU and UK.
- R715 repeated R478: the count of «о» in «молоко» in RU and UK.
- R725 repeated R687: the odd-one-out question about three flat shapes and a cube in RU and UK.

## Replacements
- R411: new etymology question about Greek *scholē*, the origin of «школа».
- R475: capital of Finland — Helsinki.
- R488: Russian spelling «в течение часа»; Ukrainian spelling «на жаль».
- R508: year of the first publication of «Кобзар» — 1840. Russian localization checked and corrected.
- R533: new anagram КАРП → ПАРК in both languages.
- R683: planet best known for its prominent ring system — Saturn.
- R712: what can be broken with one word — silence.
- R715: count of letter «а» in «ананас» — three.
- R725: odd number in 2, 3, 5, 9 — 9, because the other three are prime.

## Files changed
- `content/bank/seed-pack-013.json`
- `content/bank/seed-pack-015.json`
- `content/bank/seed-pack-016.json`
- `content/bank/seed-pack-017.json`
- `content/bank/seed-pack-021.json`
- `content/bank/seed-pack-022.json`
- `content/bank/answers-index-002.json`

## Verification
All nine changed records were fetched again after the commits. For every record, RU and UK body and answer fields match the answer-index exactly. All four language index entries per record are marked `exact` where applicable. This verifies seed/index parity for these nine changes only; it is not a full-bank parity run or a complete manual editorial review of all 1,095 entries.

## Safety and scope
No manifest rebuild was run. No GitHub Actions workflow, Worker, Telegram bot, Mini App, Cloudflare resource, webhook, schedule or publication was touched.

## Next
Continue checking the remaining candidate clusters, then perform a complete automated seed-to-index parity check before any manifest rebuild.
