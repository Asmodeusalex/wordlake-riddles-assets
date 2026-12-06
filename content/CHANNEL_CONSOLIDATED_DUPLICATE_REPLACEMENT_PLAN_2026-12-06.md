# WORDLAKE Channel — consolidated duplicate replacement plan

Date: 2026-12-06

## Basis
This plan combines:
- `CHANNEL_NEAR_DUPLICATE_SCAN_PASS1_2026-12-06.md` (within-window scan),
- `CHANNEL_CROSS_WINDOW_NEAR_DUPLICATE_AUDIT_COMPLETE_2026-12-06.md` (all six cross-window combinations and full-record review).

The current seed schema has only `id`, `group`, `difficulty`, `type`, `ru`, and `uk`. The answer indexes contain `id`, `group`, `type`, and language-specific `body`, `answer`, and `match_mode`. The plan therefore preserves all structural fields and changes only approved language content fields. Seed records do not contain a slot or image-mapping field; those must not be guessed or edited.

## Replacement rules
1. Keep the earliest suitable canonical record in each duplicate cluster unless its content is defective.
2. Replace later duplicate records with genuinely new prompts, preserving each target record's own `id`, `group`, `difficulty`, and `type`.
3. Keep both RU and UK versions aligned for full bilingual duplicates.
4. For language-divergent clusters, replace only the duplicated language side; preserve the independent content in the other language.
5. Update the matching answer-index entry in the same commit/transaction as its seed record: synchronize `body` and `answer`; preserve `match_mode` unless the matching semantics require a deliberate change.
6. Preserve every existing ID and pack placement. Do not change manifests, order, publication settings, image references, or runtime code.
7. Before each edit, fetch the current file SHA; after editing, read back both seed and answer-index files and verify parity.

## Priority A — clear bilingual duplicate clusters

| Canonical record to retain | Later records proposed for replacement | Duplicate content |
|---|---|---|
| R036 | R353, R843 | Four cats in four corners |
| R121 | R367, R857, R1031 | Saturn and its prominent rings |
| R108 | R247, R493, R600, R877 | Five machines make five parts in five minutes |
| R143 | R527, R598 | Two unevenly burning ropes; measure 45 minutes |
| R106 | R211, R351, R596 | One hidden lamp, three switches, one room entry |
| R336 | R442, R687 | Cube among plane figures |
| R720 | R892, R1070 | Mercury is liquid at room temperature |
| R110 | R880 | Seven candles, two extinguished, others burn down |
| R224 | R747, R609 | Five/seven-candle variant; two extinguished candles remain |
| R315 | R558, R1049 | Comma before subordinate clause introduced by «что» |
| R349 | R700 | Correct adverb spelling «по-новому» |
| R061 | R599 | Overtaking the runner in second place |
| R193 | R369, R825 | Author of «Кобзарь» |
| R132 | R274, R764, R903 | Person who copied books by hand |
| R389 | R1053 | Two-digit number; reversed digits reduce by 27; digit sum 9 |
| R042 | R1073 | Astronomer definition |
| R439 | R1067 | Finland as the land of a thousand lakes |
| R219 | R971 | Abbreviation definition (R971 adds an example) |
| R191 | R262 | Mariana Trench |
| R236 | R306 | Alpha and beta as the origin of «alphabet» |
| R533 | R617 | Anagram «КАРП» → «ПАРК» |
| R501 | R607 | All months have at least 28 days |
| R018 | R786, R1092 | Largest ocean by area |
| R299 | R891 | Largest continent by area |
| R542 | R683 | Mars as the Red Planet |
| R647 | R823 | Hardest natural mineral on the Mohs scale |
| R101 | R1008 | Phraseologism definition, first duplicate family |
| R324 | R1024 | Phraseologism definition, second duplicate family |
| R728 | R835 | Synonym definition |
| R729 | R986 | Palindrome definition |

## Priority B — language-specific replacement only

| Canonical RU record | RU-only replacement target | Preserve |
|---|---|---|
| R056 | RU side of R140 | R140 Ukrainian prompt/answer, which is a different item |
| R699 | RU side of R769 | R769 Ukrainian prompt/answer, which is a different item |
| R271 | RU sides of R447 and R1042 | Both UK sides of R447/R1042; they contain different questions |
| R556 | RU side of R1083 | R1083 Ukrainian content |

These are not whole-record replacements. Do not overwrite the unaffected language field or its answer-index entry.

## Priority C — retain pending editorial judgment

The following are related but not yet approved for replacement:
- R149 / R429: proverb definition; R429 adds a distinction from a saying.
- R169 / R951: toponymy specialist; wording and metadata differ.
- R905 / R1097: bilingual-person definition; “freely fluent” versus “regularly uses” is a meaningful criterion difference.
- R242 / R278 / R521 / R941 / R1011: same grammar rule with week/day variants. Keep at least one useful week example and one day example; do not remove all variants.
- R254 / R394 / R601 / R729 / R986: palindrome family; some variants require an example.
- R327 / R816 / R1091: subtract-from-original trick; R327 and R816 repeat the same numbers, while R1091 uses a different numerical instance.
- R330 / R1027: similar half-route arithmetic, but different values and answers.
- R044 / R540: tablet timing; preserve the explicit “first tablet immediately” condition in R540.
- R738 / R841: three lamps and three switches; same solution family, but retain one canonical version and consider replacing the other only after metadata and slot review.
- R009 / R409 / R512: month/weekday odd-one-out family; R409 asks for an explanation and R512 changes the ordering.
- R041 / R444: tree/flower odd-one-out family with different option sets.
- R087 / R863 / R932 / R1037: musical-instrument/art-object odd-one-out family with different option sets.
- R234 / R339: doubling-sequence family; Russian and Ukrainian variants do not fully align.
- R433 / R654 / R830: read-a-word-backwards family with different source words and answers.
- R034 / R148 and R134 / R273: close semantic candidates, not confirmed exact duplicates.

## False-positive guardrails
Do not merge prompts merely because they share a template:
- Chemical-symbol questions R020 / R192 / R509 / R787 / R1034 ask about different elements.
- Polygon questions R048 / R342 / R755 ask about different polygons.
- Month questions R151 / R501 / R607 use different predicates.
- One-letter transformations use different source words and targets.
- Different capitals, authors, word stresses, and letter-count prompts are not duplicates just because their sentence structures match.

## Before editing: required metadata and index routing check
The answer-index files are partitioned by pack range:
- `answers-index-001.json`: packs 001–011, 346 records
- `answers-index-002.json`: packs 012–022, 385 records
- `answers-index-003.json`: packs 023–033, 364 records

Seed records have no explicit `slot` or image-mapping property. Those mappings are outside the seed record schema and must remain untouched. Several late records use localized difficulty labels (for example «Сложная» / «Средняя») rather than the earlier English enum values; replacement content must preserve the exact existing value without normalization.

## Execution order
1. Resolve Priority A targets first, starting with exact bilingual clusters.
2. Resolve Priority B as language-only edits, with the unaffected language frozen.
3. Defer Priority C until each pair has an explicit editorial decision.
4. For each target, author new RU/UK content that fits the target's existing group, difficulty, and type. Check answer uniqueness, factual correctness, language quality, and that it does not duplicate another current bank item.
5. Commit seed and index changes together; read back and verify every changed ID.
6. Write a separate completion report with changed IDs, preserved metadata, index parity, and commit hashes.

## Current state
This is a plan only. No seed pack or answer-index has been changed by this document. No workflow, publication, bot, Worker, webhook, secret, cron, manifest, or deployment setting was touched.
