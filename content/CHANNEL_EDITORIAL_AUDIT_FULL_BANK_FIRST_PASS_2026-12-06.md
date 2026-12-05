# WORDLAKE full-bank editorial audit — first pass — 2026-12-06

Repository: `Asmodeusalex/wordlake-riddles-assets`
Branch: `main`
Scope: all 1,095 records across 33 seed packs, RU and UA fields.
Status: **first-pass automated/editorial screening completed; full human semantic approval is not complete.**

## 1. Scope and method

All 33 seed packs were read in three ranges (001–011, 012–022, 023–033). The first pass checked:
- presence of RU/UA title, body, answer and explanation;
- obvious editorial instructions accidentally left in published content;
- references that may make a post depend on an illustration;
- exact repeated prompt-body strings within each scanned range;
- obvious RU/UA topic mismatches;
- answer-index parity for modified records.

This is a screening pass, not a claim that every factual, grammatical, etymological or puzzle answer in 1,095 records has been independently verified by a human editor.

## 2. Corrections committed

### R1010 — invalid Russian-language prompt
The RU prompt asked about the Ukrainian word «завдання», and its answer contained an editor instruction rather than a user-facing answer. Replaced the RU version with a localized stress question about «жалюзи»:
- prompt: «Где нормативное ударение в слове “жалюзи”?»
- answer: «Жалюзи́.»
- explanation: stress falls on the final syllable.

The UA version remains a separate localized question about «завдання».

### R1007 — RU/UA topic mismatch
The RU version asked about agreement with «большинство участников», while the UA version incorrectly asked about Morse code. Replaced the UA version with the corresponding Ukrainian agreement question. Both language rows remain `review_required` because the acceptable form depends on context.

### R1012 — duplicate prompt replaced
The previous RU prompt duplicated R1007's agreement question; its UA prompt was also the same agreement task. Replaced both languages with a parallel, unambiguous literacy task about separate spelling of «не» with a verb:
- RU: «не знал»
- UA: «не знав»

### R1094 — exact duplicate replaced
R1094 duplicated R1093 verbatim in both languages. Replaced R1094 with a distinct bilingual letter task:
- RU/UA letters: М, О, С
- answer: СОМ
- explanation identifies the freshwater fish.

### R610 and R810 — repeated family riddle cluster reduced
R152, R610 and R810 were the same two-fathers/two-sons puzzle with minor wording changes. Replaced:
- R610 with the towel riddle («Что становится мокрее, пока сушит?» / «Що стає мокрішим, поки сушить?»).
- R810 with the farmer-and-sheep counting riddle (17 sheep; all but nine die).

R152 remains the retained version of the family riddle.

### R1011 — duplicate pronoun task replaced
R1011 duplicated R1006's bilingual pronoun-norm question. Replaced it with a distinct RU/UA orthography task about «в течение дня» and «протягом дня».

For all seven corrected records (R1007, R1010, R1011, R1012, R1094, R610, R810), the corresponding answer-index bodies and answers were synchronized.

## 3. Post-edit verification

The changed records were re-read from GitHub after commit. All seven modified IDs were compared against their answer-index rows.

| Check | Result |
|---|---:|
| Changed records checked | 7 |
| Changed seed/index body or answer mismatches | 0 |
| Answer-index 003 rows | 364 |
| Total answer-index rows | 1,095 |
| Unique answer-index IDs | 1,095 |

Current answer matching modes from all three committed indexes:

| Language | exact | review_required |
|---|---:|---:|
| RU | 923 | 172 |
| UA | 918 | 177 |

Do not convert context-dependent answers to `exact` merely to reduce review counts.

## 4. Additional findings requiring continued review

### Confirmed duplicate / near-duplicate candidates
- R1006 and R1011 were the same bilingual pronoun task (RU «ихний/их», UA «їхній/їх»); R1011 has now been replaced with a distinct orthography task, leaving R1006 as the retained pronoun question.
- R152, R610 and R810 were the same classic two-fathers/two-sons family riddle with minor wording changes; R610 and R810 have now been replaced, leaving R152 as the retained version.
- R1093 and R1094 were exact duplicates; R1094 has now been replaced and index-synchronized.

The automated repeated-body scan initially found 54 repeated prompt-body string matches across the three pack-range scans. The confirmed R1006/R1011 and R1093/R1094 duplicate pairs have since been resolved by replacing R1011 and R1094. The remaining matches are candidates for human review, not automatically confirmed full-record duplicates; exact text matching does not detect semantic duplicates and may include legitimate common templates.

### Other review observations
- R1019 uses a family-photo scenario but is a self-contained four-person counting question; confirm that the wording does not imply that the decorative attached image must be inspected.
- R1006's title «Откуда пришло слово» does not describe its pronoun-norm question; title should be corrected when that duplicate is resolved.
- The prior transferred-record audit contains useful manual work on the 160-record migrated subset, but it does not establish full-bank editorial approval.

## 5. Next editorial work

1. Resolve R1006/R1011 and the R152/R610/R810 repeated-riddle cluster.
2. Review the remaining repeated prompt-body candidates in context, distinguishing exact duplicates from common formats.
3. Perform manual RU/UA semantic alignment checks beyond the records flagged by the first-pass heuristics.
4. Verify factual and language claims against authoritative dictionaries/reference sources where appropriate, especially word history, stress and grammar.
5. Re-run full-bank seed/index/manifest checks after each batch of corrections.
6. Only after editorial approval, proceed to a separate isolated Worker migration test.

## 6. Safety boundary

This pass changed only:
- `content/bank/seed-pack-019.json`
- `content/bank/seed-pack-025.json`
- `content/bank/seed-pack-030.json`
- `content/bank/seed-pack-033.json`
- `content/bank/answers-index-002.json`
- `content/bank/answers-index-003.json`

No manifest, image, Worker, Cloudflare setting, Telegram bot, webhook, cron, secret, Mini App or production publication was changed. No GitHub Actions workflow was run.
