# WORDLAKE Channel — duplicate replacement batch 1

Date: 2026-12-06

## Scope
Five high-confidence duplicate records were replaced with new bilingual content. The work touched four seed packs and two answer-index files. Each replacement preserves the original record ID, group, difficulty, type, and pack location.

## Final replacements

| ID | Preserved metadata | New RU/UK task | Answer |
|---|---|---|---|
| R211 | group 1 / easy / riddle | Snail climbs a 5-metre post: 2 m by day, slips 1 m at night; how many days to reach the top? | 4 days |
| R247 | group 1 / medium / riddle | Price rises 20%, then falls 20% from the new price; does it return to the original? | No; 4% below the original |
| R353 | group 1 / easy / riddle | Four people stand ahead of Mark in a queue and two behind; how many people total? | 7 |
| R367 | group 4 / easy / quiz | Which gas is the largest component of Earth's atmosphere? | Nitrogen |
| R527 | group 1 / medium / riddle | Count the digits needed to number pages 1 through 100 | 192 |

The RU and UK prompts, answers, and explanations were authored in parallel. Standard channel reply instructions were retained in both prompt bodies.

## Files changed
- `content/bank/seed-pack-008.json` — R211
- `content/bank/seed-pack-009.json` — R247
- `content/bank/seed-pack-012.json` — R353, R367
- `content/bank/seed-pack-017.json` — R527
- `content/bank/answers-index-001.json` — R211, R247
- `content/bank/answers-index-002.json` — R353, R367, R527

## Validation
- All five records were read back from GitHub after the final writes.
- Each retained its original `group`, `difficulty`, and `type`.
- RU seed `body` and `answer` match the RU answer-index fields for all five IDs.
- UK seed `body` and `answer` match the UK answer-index fields for all five IDs.
- Standard RU/UK channel reply instruction suffixes are present.
- The final replacement prompts were compared against the other packs in ranges 001–010, 011–020, 021–030, and 031–033. No other-record candidate exceeded the Jaccard screening threshold of 0.45 in the final version. This is a lexical screening result, not a mathematical proof that no semantic relationship exists.
- Several draft ideas were discarded before finalization because they collided with existing tasks: the apple-basket puzzle, clock-strike interval puzzle, nine-coin balance puzzle, and 3-/5-litre water-jug puzzle. Those drafts are not present in the final records.

## Commits
- Initial atomic seed/index batch: `3bb2c1cf59d4b7dc20634f7de3ca577eaa7773ef`
- Restore standard channel reply instructions: `2b3140c4fcbed4193a819deb057edb7c6017196e`
- Replace repeated draft variants after duplicate screening: `0377dd52b9e3ea8fbbfec92de0070440b0efd7b1`
- Final unique R211/R247 variants: `e237082849721d2bcbe79f3575d98e613b782364`
- Final unique R527 page-numbering puzzle: `7eb54d6ad8fbdbcdf521f1099ad54abcc85df01d`

## Boundaries
No other seed records or answer-index records were changed in this batch. No manifests, publication configuration, GitHub Actions, bots, Workers, webhooks, secrets, cron jobs, or deployment settings were touched.
