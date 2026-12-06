# WORDLAKE Channel — focused QA, pack 030
Date: 2026-12-06

## Changes
- **R1000 (RU):** replaced the imprecise answer with the direct answer `Список действующих лиц.`; clarified the explanation. Updated `content/bank/answers-index-003.json` and changed RU match mode from `review_required` to `exact`. Ukrainian answer was already precise and remains unchanged.
- **R1007 (RU):** corrected the grammar explanation. `Ветреный` is not an exception among verb-derived adjectives; the explanation now states the single Н spelling and contrasts it with `безветренный` (two Н). Answers in both languages remain unchanged. Ukrainian `три зошити` and its nominative-plural explanation were checked and retained.

## Read-back verification
- Re-fetched `seed-pack-030.json`: R1000 and R1007 changes are present.
- Re-fetched `answers-index-003.json`: R1000 RU answer matches the seed and both RU/UK match modes are exact.
- No publication/runtime, Worker, webhook, Cloudflare, GitHub Actions, or Telegram Mini App changes were made.

## Commits
- Seed pack 030: `bd96714f0f5ac7252fa9eacc26f8410acdde118a`
- Answer index 003: `c8c238c4d7b241acf7fd81734a857ad4b812c6fa`
