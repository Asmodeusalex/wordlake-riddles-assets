# WORDLAKE Channel — confirmed duplicate cleanup, focused pass — 2026-12-06

Repository: `Asmodeusalex/wordlake-riddles-assets`
Branch: `main`
Status: **two confirmed bilingual duplicate prompts replaced; source/index parity read-back verified.**

## Scope and decision

This pass continued from the consolidated duplicate plan and checked current seed-pack records, not stale audit snapshots.

Two Priority C candidates were confirmed as repeated exercises:
- **R034 / R148** — both asked for a synonym of “смелый / сміливий”; the answer and objective were effectively the same. R034 remains the retained synonym task.
- **R149 / R429** — both asked for a short instructive folk saying and expected “пословица / прислів’я”. R149 remains the retained proverb task. R429's explanatory distinction did not make its prompt a distinct exercise.

Related-but-not-identical items were not changed:
- R134 / R273 both concern book lovers, but distinguish a book collector/bibliophile from a person who loves books and reading.
- R1091 and R816 use the same subtraction trick with different numbers; their numeric instances were retained.
- No change was made to other pending candidates without a current-source finding strong enough to justify replacement.

## Replacements

| ID | Replaced repeated task with | RU/UA answer |
|---|---|---|
| R148 | A word that names both a plant part and a book page/sheet | Лист / Лист |
| R429 | A word that names both a vegetable and a bow used to shoot arrows | Лук / Лук |

Both language versions include localized titles, prompts and explanations. The records retain their original IDs, group, difficulty and type. The answer indexes retain their existing `match_mode` values.

## GitHub changes

- `content/bank/seed-pack-006.json` — R148
- `content/bank/answers-index-001.json` — R148
- `content/bank/seed-pack-014.json` — R429
- `content/bank/answers-index-002.json` — R429

Relevant commits:
- R148 seed/index and final Ukrainian exact-answer adjustment: `9695a6645be00608a628ae9ad05e8282745e4dcc`, `8816459f8b1dc15c183da7c39aed5df41a84600d`, `94ac8821da584d03c66052142f11e021b3e3eb8a`, `8063a2de37cf347fa0c9667e6ccc4be81c757efc`
- R429 seed/index: `7d0884a670ac3d66f7731fca4550a0560f1d8e46`, `6f8762870054985472370319e5df9cfe5266eb12`

## Verification

All four changed files were fetched again from GitHub after the writes. For both IDs:
- RU body equals answer-index body;
- RU answer equals answer-index answer;
- UA body equals answer-index body;
- UA answer equals answer-index answer.

Result: **2/2 records pass all four parity checks (8/8 field comparisons).**

## Scope boundary

No IDs, group values, difficulty values, types, pack placement, manifest, slot allocation, image mappings, publication configuration or runtime code were changed. No GitHub Actions workflow was run. No Worker, Cloudflare, Telegram bot/API, webhook, cron, secret, Mini App, VARTA service or production publication was touched.

This is a focused duplicate-cleanup pass, not a claim that the entire 1,095-record bank has completed independent human fact-checking or language editing.
