# WORDLAKE — Duplicate audit follow-up, fourth pass
Date: 2026-12-06
Repository: Asmodeusalex/wordlake-riddles-assets
Branch: main

## Reviewed candidates
- R105 / R140: Russian versions are different. Ukrainian versions repeated the same «самий кращий» / «найкращий» task.
- R829 / R900: Ukrainian versions repeated the same open-ended rhyme prompt for «весна», but had different valid answers («Десна» and «ціна»). This was a repeated prompt with multiple valid answers, not an answer-content collision. R900 also has a distinct Russian rhyme prompt for «мороз».

## Corrections
- R140 Ukrainian prompt replaced with the spelling question «пів яблука» vs «пів'яблука»; answer: «пів яблука» separately.
- R900 Ukrainian prompt changed to a rhyme for «міст»; answer: «лист». Its Russian prompt about «мороз» remains unchanged.
- R105 and R829 were not modified.

## Files changed
- `content/bank/seed-pack-005.json`
- `content/bank/answers-index-001.json`
- `content/bank/seed-pack-027.json`
- `content/bank/answers-index-003.json`

## Verification
Fetched all affected seed/index files again after updates. R140, R829 and R900 each have exact RU/UK seed-to-index body and answer parity. Their answer-index entries remain `exact`. The repeated Ukrainian prompt between R829 and R900 is resolved.

## Scope limits
This is a focused audit of these candidate pairs, not a full manual review of the 1,095-entry bank and not a full automated parity run. No manifest rebuild, GitHub Actions workflow, Telegram bot, Mini App, Cloudflare Worker, webhook, schedule or production publication was run or changed.

## Next
Continue with a fresh scan of candidate groups and verify remaining unresolved entries before any manifest rebuild.
