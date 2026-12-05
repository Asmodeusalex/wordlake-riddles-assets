# WORDLAKE channel duplicate cleanup — sixth pass
Date: 2026-12-06

## Changes made
Two confirmed duplicate records were replaced with new bilingual quiz prompts:
- `R893` in `content/bank/seed-pack-027.json`: replaced the repeated «Маленький принц» author question with the capital of New Zealand (Wellington / Веллінгтон).
- `R578` in `content/bank/seed-pack-018.json`: replaced the repeated Canada capital question with the capital of Japan (Tokyo / Токіо).

Matching entries were updated in:
- `content/bank/answers-index-003.json` — R893
- `content/bank/answers-index-002.json` — R578

## Post-update verification
Fetched all four updated files again from `main`.
- R893 RU: body and answer match; match_mode exact.
- R893 UK: body and answer match; match_mode exact.
- R578 RU: body and answer match; match_mode exact.
- R578 UK: body and answer match; match_mode exact.

Result: 4/4 language variants have seed/index body+answer parity.

## Scope and limits
This resolves the R893 duplicate against the Little Prince cluster and R578 against the Canada-capital repeat. Other confirmed duplicate groups remain for subsequent passes. This is not a full manual review of all 1,095 records. No manifest rebuild, GitHub Actions workflow, production publication, Telegram bot, Mini App, Cloudflare Worker, webhook, schedule, or secret was touched.
