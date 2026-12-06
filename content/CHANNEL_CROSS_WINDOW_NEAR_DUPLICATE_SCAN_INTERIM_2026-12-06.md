# WORDLAKE Channel — cross-window near-duplicate scan, interim pass 2

Date: 2026-12-06

## Purpose
Continue the independent near-duplicate scan beyond the within-window pass 1. This interim report records cross-pack candidate pairs surfaced by lexical similarity comparison of RU and UK prompt bodies.

## Scope and limitation
- Source bank: current seed packs in `content/bank/seed-pack-001.json` through `seed-pack-033.json`.
- This pass sampled and compared selected pack blocks across the four windows (001–010, 011–020, 021–030, 031–033).
- It is **not yet a complete all-pairs global comparison**: not every pack-block combination across all four windows has been processed.
- Candidate retrieval used normalized word-token Jaccard similarity as a filter. Similar wording alone does not prove duplication; answer, explanation, intended learning objective, and language-specific content must be checked before any edit.
- No seed pack, answer index, publication configuration, bot, Worker, webhook, or deployment was changed in this pass.

## High-priority cross-pack candidate clusters

| Candidate IDs | Shared prompt / concept | Preliminary assessment |
|---|---|---|
| R121 / R367 / R857 / R1031 | Planet known for its ring system | Strong semantic duplicate cluster; verify answers and explanations |
| R028 / R463 / R1076 | Etymology / branch of linguistics studying word origins | Strong semantic duplicate cluster |
| R132 / R274 / R764 / R903 | Person who copied books by hand before/at early printing era | Strong semantic duplicate cluster; wording varies |
| R247 / R493 / R600 / R877 | Five machines make five parts in five minutes; scale to 100 | Strong duplicate cluster |
| R143 / R215 / R527 / R598 | Two unevenly burning ropes; measure 45 minutes | Strong duplicate cluster |
| R242 / R278 / R521 / R941 / R1011 | Correct Russian «в течение» in a time expression; related UK «протягом» | Repeated exercise pattern; verify whether examples and answers are materially distinct |
| R747 / R880 / R110 / R224 | Candle puzzle: extinguished candles remain, burning candles burn down | Repeated mechanic; variants use different starting candle counts |
| R720 / R892 / R1070 | Metal liquid at ordinary room temperature | Strong semantic duplicate cluster |
| R336 / R442 / R687 | Odd one out among plane figures and a cube | Strong duplicate cluster |
| R254 / R601 / R986 | Definition of palindrome | Strong semantic duplicate cluster |
| R219 / R971 | Definition of acronym / word formed from initial letters or sounds | Strong semantic duplicate cluster |
| R327 / R816 / R1091 | “How many times can you subtract…” trick-question template | Similar mechanic; numbers differ, answer logic may be same |
| R330 / R1027 | Route/travel distance half-way arithmetic puzzle | Similar structure; values and resulting answer differ |
| R349 / R700 | Correct spelling of «по-новому» / «по новому» | Strong semantic duplicate |
| R486 / R698 | Comma with direct address: «Друзья, давайте начнём» | Strong semantic duplicate |
| R394 / R729 | Palindrome definition, with/without example | Strong semantic duplicate |
| R169 / R951 | Specialist studying origin/development of geographical names | Strong semantic duplicate |
| R299 / R891 | Largest continent by area | Strong semantic duplicate |
| R370 / R786 / R1092 | Largest ocean by area | Strong semantic duplicate |
| R905 / R1097 | Name for a person who uses two languages | Strong semantic duplicate |
| R416 / R1099 | Correct spelling «не знал» vs «незнал» | Strong semantic duplicate in RU; UK content differs |
| R389 / R1053 | Two-digit number, reversing digits reduces by 27, digit sum 9 | Strong semantic duplicate |
| R113 / R1078 / R089 | Definition of homonym / words sharing sound with different meanings | Related concept; language phrasing differs |
| R042 / R1073 | Astronomer definition | Strong semantic duplicate |
| R439 / R1067 | Country called “land of a thousand lakes” | Strong semantic duplicate |
| R905 / R1097 | Bilingual person definition | Strong semantic duplicate |

## Similar-looking pairs that should not be auto-merged
These were surfaced by the lexical filter but are different prompts, examples, or answers:
- R192 / R509: same question template, different chemical elements (Na / Ag).
- R020 / R787 / R1034: same chemical-symbol template, different elements (Fe / K / W).
- R048 / R342 / R755: polygon side-count template, different polygons.
- R017 / R475 / R681 / R716: capital-city template, different countries.
- R151 / R501 / R607: month-count questions with different predicates (31 days / 28 days / at least 28 days).
- R197 / R310 / R514 / R582 / R603: one-letter word transformations with different source words and targets.
- R250 / R844 / R914: number sequences with different rules (products of consecutive integers vs squares).
- R221 / R960: same “which weighs more” trick structure, different materials.
- R723 / R1036 / R1039 / R1071: letter-scramble task template, different target categories and letter sets.
- R443 / R478 / R715: letter-count task template, different words and letters.
- R366 / R752 / R822: capital-city template, different countries.
- R473 / R685: author-of-tragedy template, different works.
- R486 / R1049: punctuation questions with different punctuation rules (direct address vs subordinate clause).

## Corrections to pass-1 reporting
- R336 / R442 must be listed as a confirmed same-task duplicate candidate cluster, not among examples that should be dismissed. R687 is a further wording/order variant of the same plane-figures-vs-cube task.
- The earlier pass-1 note already flagged R433 / R654 for language divergence. The present pass found other language-divergent near matches; these require separate RU and UK review rather than blanket pair merging.

## Next required work
1. Complete the remaining cross-window block combinations so all 33 packs are covered against every other window.
2. Fetch full records for each high-priority cluster and compare RU/UK title, body, answer, explanation, group, difficulty, and type.
3. Produce a final adjudicated replacement list. Preserve IDs, group, difficulty, type, slots, source-pack mapping, and image mappings; if replacement is approved, update the corresponding answer-index entries in lockstep.
4. Do not publish or trigger workflows as part of this content audit.
