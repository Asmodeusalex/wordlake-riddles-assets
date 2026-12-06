# WORDLAKE Channel — focused wording and logic QA — 2026-12-06

Repository: `Asmodeusalex/wordlake-riddles-assets`
Branch: `main`
Status: **one factual/logic wording defect corrected; bilingual index parity read-back verified.**

## Review scope

A focused review revisited unresolved editorial flags and selected previously repaired records in the current seed packs. This was not a full-bank fact-check.

## Confirmed correction — R505

The previous riddle said two fish had “drowned” and explained that fish do not drown like people. That wording was misleading: fish can die from lack of oxygen, and the intended trick was only that the dead fish had not been removed from the aquarium.

The RU and UK prompts now state explicitly that two fish died but were not taken out, then ask how many physically remain in the aquarium. The answer remains ten. Explanations now describe only the count/location logic and no longer make the inaccurate general claim about fish drowning.

Changed:
- `content/bank/seed-pack-016.json` — R505
- `content/bank/answers-index-002.json` — R505

Commits:
- Seed: `3a98b292de088d45f808f6c689ca40f5c8bfca86`
- Index: `d71ec36094d1ba92ce7fc2037d1abe4082f66237`

## Other reviewed records — no edit required

- R270: the Ukrainian answer `сіл` is a valid genitive plural form of `село`; the explanation already identifies it as a word form. Retained rather than silently imposing a dictionary-headword-only rule.
- R1019: both language prompts contain all information needed to solve the family-photo count; no illustration is required.
- R155: baseball context makes the catcher and home-plate umpire mask references intelligible.
- R126: both language-specific anagrams satisfy their respective letter and grammatical conditions.
- R303: RU `КОЗА → КОЖА` and UK `КОЗА → КОМА` each change one letter and match the requested concept.
- R330: the stated route conditions are deliberately contradictory; answer and explanation identify the contradiction consistently in both languages.
- R421: both versions specify incandescent lamps, preserving the heat-based solution condition.
- R550: the RU and UK compound-word examples are internally consistent.
- R540: the prompt explicitly says the first tablet is taken immediately; the one-hour answer follows from the two half-hour intervals.

These records were retained; no metadata or index changes were made to them.

## Verification

After the R505 writes, both changed files were fetched again from GitHub. RU body, RU answer, UK body and UK answer all match between seed and answer index: **4/4 parity checks passed**.

## Scope boundary

Only R505 content and its answer-index body were changed. ID, group, difficulty, type and answer values were preserved. No manifest, image mapping, slot allocation, Worker, Cloudflare configuration, Telegram bot/API, webhook, cron, secret, Mini App, VARTA service, GitHub Actions workflow or production publication was touched.

This focused pass does not certify the entire 1,095-record bank as fully fact-checked or linguistically approved.
