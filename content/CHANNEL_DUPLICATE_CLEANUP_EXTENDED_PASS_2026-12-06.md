# WORDLAKE channel duplicate cleanup — extended pass
Date: 2026-12-06

## Scope
This pass continues the confirmed duplicate groups documented in the maximum duplicate audit. It replaces the later/repeated entry in each selected group while preserving the earlier canonical entry. The preceding sixth pass had already replaced R578 and R893.

## Seed records replaced in this pass
- R116 — replaced the repeated 6-to-9 flip puzzle with a geometry question about a line segment.
- R118 — replaced the repeated “subtract 10 from 100” trick with a family-counting question.
- R127 — replaced the repeated months/day-of-week odd-one-out with a letter rearrangement task.
- R187 — replaced the repeated four-cats puzzle with a two-colour pencil guarantee puzzle; the wording now states there are many pencils.
- R192 — replaced the repeated Fe/iron question with the Na/sodium chemical-symbol question.
- R219 — replaced the repeated antonym definition with a question about abbreviations.
- R300 — replaced the third Fe/iron question with a photosynthesis question.
- R576 — replaced the repeated largest-ocean question with the river through Paris.
- R719 — replaced a repeated «Маленький принц» author question with the author of «1984».
- R753 — replaced another repeated «Маленький принц» author question with the author of «Alice's Adventures in Wonderland».
- R802 — replaced the repeated Ukrainian «будь ласка» spelling prompt with distinct RU/UK grammar prompts.
- R979 — replaced the repeated apostrophe-in-«м’ята» prompt with punctuation questions.
- R1015 — replaced the repeated Ukrainian stress prompt with RU/UK comma-placement questions.
- R1032 — replaced the repeated Australia-capital question with a question about the Strait of Magellan; the answer and explanation were clarified before verification.
- R1035 — replaced the repeated «Ревизор» author question with «Crime and Punishment».
- R1048 — kept its distinct Russian prompt and replaced the repeated Ukrainian «беззвучний» spelling prompt with the current «пів години» spelling rule.

## Previous sixth-pass replacements included in the final verification
- R578 — Canada capital repeat replaced with Tokyo / Токіо.
- R893 — repeated «Маленький принц» author question replaced with Wellington / Веллінгтон.

## Files updated
Seed packs:
- seed-pack-005.json
- seed-pack-007.json
- seed-pack-008.json
- seed-pack-010.json
- seed-pack-018.json
- seed-pack-022.json
- seed-pack-023.json
- seed-pack-024.json
- seed-pack-029.json
- seed-pack-030.json
- seed-pack-031.json

Answer indexes:
- answers-index-001.json
- answers-index-002.json
- answers-index-003.json

## Verification
All 18 changed records were fetched again from GitHub after the writes.
- 18/18 seed records found.
- 18/18 matching answer-index records found.
- RU body and answer parity: 18/18.
- UK body and answer parity: 18/18.
- Both language variants retain `match_mode: exact`: 36/36.

The 15 previously confirmed duplicate groups from the maximum audit have now had their repeated entries replaced across these passes. This resolves that known candidate list; it does not prove that no other semantic duplicates exist anywhere in the 1,095-record bank. A separate whole-bank duplicate scan and editorial review remain necessary.

## Safety boundary
No manifest rebuild, GitHub Actions workflow, production publication, Telegram bot, Mini App, Cloudflare Worker, webhook, schedule, or secret was touched.
