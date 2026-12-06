# WORDLAKE editorial micro-fixes — R005 and R1006 — 2026-12-06

Repository: `Asmodeusalex/wordlake-riddles-assets`
Branch: `main`
Status: **two targeted editorial fixes committed and read-back verified**.

## R005 — make the bulb assumption explicit

The classic three-switch solution relies on residual heat after a bulb has been switched off. The previous wording only said "lamp", which did not guarantee that the heat clue would work.

- RU condition now explicitly says `лампа накаливания`.
- UA condition now explicitly says `лампа розжарювання`.
- The answer and explanation were intentionally left unchanged.
- Both language bodies were synchronized in `answers-index-001.json`.

## R1006 — correct misleading titles

The record asks about normative pronoun usage, not word origins. Titles were corrected without changing the prompt, answer, or explanation:

- RU: `Нормы русского языка: местоимения`
- UA: `Норми української мови: займенники`

The answer index contains body/answer fields only for this record, so no index update was necessary.

## Read-back verification

The three changed files were fetched again from `main` after commits.

| Check | Result |
|---|---|
| R005 RU explicitly identifies an incandescent bulb | PASS |
| R005 UA explicitly identifies an incandescent bulb | PASS |
| R005 RU seed body equals answer-index body | PASS |
| R005 UA seed body equals answer-index body | PASS |
| R005 answers remain synchronized and unchanged | PASS |
| R1006 RU/UA titles reflect pronoun usage | PASS |
| R1006 prompt bodies and answers remain unchanged | PASS |

## Files changed

- `content/bank/seed-pack-001.json`
- `content/bank/answers-index-001.json`
- `content/bank/seed-pack-030.json`

## Scope boundary

No IDs, groups, difficulty values, record types, answers, explanations, publication slots, image mappings, or manifest fields were changed. No GitHub Actions workflow was run. No Worker, Cloudflare configuration, Telegram bot/API, webhook, cron, secret, Mini App, or production publication was touched.

## Next review target

Continue with current-source verification of the remaining duplicate candidates and the unresolved editorial review queue. Older audit tables are historical signals only and must not be treated as current truth without checking the live seed records.
