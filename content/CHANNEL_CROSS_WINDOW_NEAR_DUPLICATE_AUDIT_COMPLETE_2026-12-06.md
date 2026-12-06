# WORDLAKE Channel — cross-window near-duplicate audit, adjudicated findings

Date: 2026-12-06

## Scope and method
This report completes the cross-window comparison for the four pack windows:
- 001–010
- 011–020
- 021–030
- 031–033

All six distinct window combinations were compared. The comparison used normalized RU and UK prompt-body token similarity as a candidate filter, followed by direct review of full prompt bodies, answers, and explanations for the high-priority candidates. The scan is designed to surface likely duplicates; lexical similarity alone is not treated as proof.

Cross-window pair counts:
| Window pair | Record-pair comparisons |
|---|---:|
| 001–010 × 011–020 | 108,850 |
| 001–010 × 021–030 | 108,850 |
| 001–010 × 031–033 | 26,124 |
| 011–020 × 021–030 | 122,500 |
| 011–020 × 031–033 | 29,400 |
| 021–030 × 031–033 | 29,400 |
| **Total** | **425,124** |

The bank-wide source inventory remains 1,095 records across 33 seed packs. This report addresses cross-window pairs; the earlier within-window pass is documented separately in `CHANNEL_NEAR_DUPLICATE_SCAN_PASS1_2026-12-06.md`.

## Confirmed cross-window duplicate / near-duplicate clusters

The following clusters were checked against current seed-pack records, including RU/UK bodies, answers, and explanations. They are duplicate-content candidates, not yet approved replacements.

| IDs | Finding | Notes |
|---|---|---|
| R036 / R353 / R843 | Same four-cats-in-four-corners puzzle | Same answer (four); same reasoning in both languages |
| R121 / R367 / R857 / R1031 | Saturn's prominent ring system | Same question and answer; explanatory wording varies |
| R108 / R247 / R493 / R600 / R877 | Five machines make five parts in five minutes | Same scaling puzzle; same answer and explanation |
| R143 / R527 / R598 | Two unevenly burning ropes; measure 45 minutes | Same puzzle, answer, and solution sequence |
| R211 / R596 | Three switches and one hidden lamp | Same one-entry / heat-and-light solution; R106 and R351 also surfaced as close variants and need inclusion in a broader switch-puzzle cluster review |
| R336 / R442 / R687 | Cube is the odd one out among plane figures | Same options in a different order; same answer and explanation |
| R720 / R892 / R1070 | Metal liquid at ordinary room temperature | Same question and answer (mercury); explanatory detail varies |
| R747 / R880 / R110 / R224 / R609 | Extinguished candles remain after the others burn down | Same riddle mechanic and answer (two); starting count and phrasing vary |
| R315 / R558 / R1049 | Comma before subordinate clause introduced by «что» | Same example sentence and answer in RU/UK |
| R349 / R700 | Correct spelling of adverb «по-новому» | Same question, answer, and rule |
| R061 / R599 | Overtaking the runner in second place | Same trick question and answer |
| R193 / R369 / R825 | Author of «Кобзарь» | Same question and answer (Taras Shevchenko) |
| R169 / R951 | Specialist studying origins of geographical names | Same specialist concept; near-identical wording |
| R389 / R1053 | Reverse digits; number decreases by 27; digit sum 9 | Same problem and answer (63), same algebraic explanation |
| R042 / R1073 | Person who studies stars, planets, and celestial bodies | Same answer (astronomer) and same objective |
| R439 / R1067 | Country nicknamed the land of a thousand lakes | Same answer (Finland) |
| R219 / R971 | Abbreviation formed from initial letters/sounds | Same term and definition; R971 adds an example |
| R132 / R274 / R764 / R903 | Person who copied books by hand | Same role (copyist/scribe); historical phrasing varies |
| R191 / R262 | Deepest known oceanic trench | Same answer (Mariana Trench) |
| R236 / R306 | Greek letters behind the word «alphabet» | Same answer (alpha and beta) |
| R533 / R617 | Anagram «КАРП» → «ПАРК» | Same letters, answer, and objective |
| R242 / R278 / R521 / R941 / R1011 | Correct expression for a time interval: «в течение» / «протягом» | Repeated language-rule exercise; examples vary between week/day. Treat as a repeated exercise family, not byte-identical prompts |
| R501 / R607 | How many months have at least 28 days? | Same trick-question logic and answer (all 12); wording differs slightly |
| R786 / R1092 / R018 | Largest ocean by area | Same question and answer (Pacific Ocean) |
| R299 / R891 | Largest continent by area | Same question and answer (Asia) |
| R542 / R683 | Planet known as the Red Planet | Same question and answer (Mars) |
| R647 / R823 | Hardest natural mineral on the Mohs scale | Same question and answer (diamond) |
| R556 / R1083 | Number of «Н» letters in «искусственный» | Same RU prompt and answer; UK prompts differ, so this is a RU-only duplicate |
| R271 / R447 / R1042 | Etymology of Russian word «карандаш» | Same RU question; UK prompts differ substantially, so this is RU-only duplication |
| R101 / R1008 and R324 / R1024 | Definition of phraseologism / stable expression | Two repeated definition clusters; answers are phraseologism |
| R905 / R1097 | Term for a person using two languages | Related bilingual-person definition; R905 requires free proficiency, R1097 says regular use. Near-duplicate, but wording changes the criterion |

## Repeated mechanics that should not automatically be merged

These share a task template or reasoning pattern, but use different values, examples, answers, or conditions:
- R327 / R816 / R1091: “How many times can you subtract…” trick question. Same reasoning pattern, different starting values and subtrahends.
- R330 / R1027: half-route arithmetic puzzles with different distances and different total answers.
- R044 / R540: three-tablet timing puzzle. R540 explicitly states the first tablet is taken immediately; preserve this condition when reviewing.
- R421 / R738 / R841: three lamps and three switches, one entry. This is a distinct three-lamp matching puzzle, not the one-lamp / three-switch puzzle.
- R009 / R409 / R512: odd-one-out among month names and a weekday. R409 adds an explanation request; R512 changes ordering.
- R041 / R444: odd-one-out among trees and a flower; same classification objective, but different tree sets.
- R087 / R863 / R932 / R1037: musical-instrument versus art-object odd-one-out exercises; related format, differing option sets.
- R234 / R339: doubling sequences; Russian starting sequence differs, while the Ukrainian version repeats the same sequence.
- R011 / R816 / R1091: subtract-from-the-original-number trick; same mechanism but different numeric instances. R327 and R816, however, are the same exact numeric instance.
- R151 / R501 / R607: month-count questions with different predicates (31 days versus at least 28 days); not all are duplicates.
- R020 / R192 / R509 / R787 / R1034: chemical-symbol question template with different element symbols; do not merge across different elements.
- R048 / R342 / R755: polygon side-count template with different polygons.
- R197 / R310 / R603 and related word-change tasks: one-letter transformations with different source words and target answers.
- R433 / R654 / R830: read-a-word-backwards tasks with different source words and resulting words.
- R197 / R582: same one-letter-replacement format, but different words and answer concepts.
- R149 / R429: both lead to «пословица / прислів’я», but R429 adds the distinction from a saying; retain as a near-duplicate pending editorial judgment.
- R254 / R394 / R601 / R729: palindrome definition tasks. Some add an example requirement; likely one content family with variants rather than all exact duplicates.

## Language-divergent duplicates requiring separate handling

A shared RU prompt does not mean the full bilingual record is duplicated:
- R699 / R769: RU asks for stress in «звонит»; UK versions ask different questions.
- R056 / R140: RU asks «ихний» versus «их»; UK versions differ in wording/content across records.
- R271 / R447 / R1042: RU asks about «карандаш»; UK asks about «олівець», «гарбуз», or «біографія» depending on record.
- R556 / R1083: RU asks the same letter-count question; UK asks different questions.

Do not replace both language fields as a unit for these records without a language-by-language editorial decision.

## Important non-duplicates from the similarity filter
- R020 / R192 / R509 / R787 / R1034 share a chemical-symbol template but ask about Fe, Na, Ag, K, and W respectively.
- R048 / R342 / R755 share a polygon template but ask about a hexagon, dodecagon, and pentagon.
- R151 and R501 differ materially: seven months have 31 days versus all twelve months having at least 28 days.
- R234 and R339 differ in their Russian sequences and answers.
- R044 and R540 have a meaningful condition difference concerning when the first tablet is taken.

## Editorial recommendation
1. Prioritize exact or near-exact bilingual clusters for replacement planning: cats, Saturn, machines, ropes, cube, mercury, comma-before-«что», «по-новому», race trick, Kobzar, number reversal, astronomer, Finland, abbreviation, scribes, Mariana Trench, alpha/beta, park anagram, largest ocean, largest continent, Red Planet, Mohs hardness.
2. Review repeated-mechanic clusters separately; retain distinct values/conditions where they add meaningful variation.
3. Review language-divergent records independently per language. Preserve useful non-duplicate content in the other language.
4. Before any replacement, preserve record IDs, group, difficulty, type, source-pack mapping, slots, and image mappings. Update the relevant answer-index record(s) in lockstep.
5. No content was edited in this audit. No answer-index, manifest, publication, GitHub Actions, bot, Worker, webhook, secret, cron, or deployment settings were changed.

## Completion boundary
The six cross-window combinations have been compared, and the high-priority candidates above have been checked against full source records. This completes the cross-window phase. The within-window scan remains documented in pass 1; a final consolidated replacement plan should combine both reports before edits are made.
