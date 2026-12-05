# WORDLAKE — Duplicate Candidate Sweep (second pass)
Date: 2026-12-06
Branch: main
Repository: Asmodeusalex/wordlake-riddles-assets

## Scope
A second normalized prompt-body scan was run across all 33 seed packs (1,095 records), checking RU and UK/UA bodies independently. Normalization ignores case, quotation marks, punctuation, dash variants and repeated whitespace. This is a candidate detector only; it does not establish semantic duplication or editorial error.

## Result
30 candidate clusters were detected. No seed record, answer-index, manifest, Worker, bot, Mini App, Cloudflare resource, webhook, schedule or publication was changed during this pass.

## Candidate clusters
- R009 / R127 — RU+UK
- R011 / R118 — RU+UK
- R020 / R192 / R300 — RU+UK
- R036 / R187 — RU+UK
- R063 / R219 — RU
- R092 / R116 — RU
- R105 / R140 — UK
- R201 / R343 — RU+UK
- R237 / R342 — RU+UK
- R366 / R578 — RU+UK
- R370 / R576 — RU
- R376 / R411 — RU+UK
- R437 / R508 — RU+UK
- R439 / R475 — RU+UK
- R453 / R699 — UK
- R455 / R488 — RU
- R473 / R719 — RU+UK
- R478 / R715 — RU+UK (case-only variation in prompt)
- R497 / R533 — RU+UK
- R506 / R683 — RU+UK
- R610 / R712 — RU+UK
- R687 / R725 — RU+UK
- R752 / R1032 — RU+UK
- R753 / R893 — RU+UK
- R766 / R802 — UK
- R768 / R979 — UK (punctuation/quotation variation)
- R790 / R1035 — RU+UK
- R829 / R900 — UK
- R1010 / R1015 — UK
- R1046 / R1048 — UK

## Important interpretation
These 30 clusters are not 30 confirmed duplicates. Some may be intentionally repeated general-knowledge facts, language exercises with acceptable repetition, or merely identical prompts with distinct editorial metadata. Each cluster must be inspected in context (answers, explanations, group, type, difficulty, source pack and answer-index parity) before any replacement. In particular, do not change records just to reduce duplicate counts.

## Next controlled step
Inspect the candidate clusters against their complete seed records and answer-index rows. Replace only confirmed unwanted duplicates, synchronizing the corresponding answer-index entries and revalidating all affected files. Do not regenerate the annual slot manifest until the editorial changes are complete and the builder can be run in a controlled environment.
