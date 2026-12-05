# WORDLAKE channel bank — maximum duplicate audit pass
Date: 2026-12-06

## Scope
Broad verification of the previously detected duplicate-candidate groups against current seed-pack records and answer-index entries. This is a content audit only; no production systems were accessed.

## Confirmed duplicate groups still present
The following current records contain the same prompt and answer in both RU and UK, or in the language noted:
- R009 / R127 — month/day odd-one-out (RU+UK).
- R011 / R118 — subtract 10 from 100 (RU+UK).
- R020 / R192 / R300 — Fe chemical symbol (RU+UK).
- R036 / R187 — four cats in four corners (RU+UK).
- R063 / R219 — antonym definition (RU+UK).
- R092 / R116 — upside-down 6 becomes 9 (RU+UK).
- R366 / R578 — capital of Canada (RU+UK).
- R370 / R576 — largest ocean by area (RU+UK).
- R473 / R719 / R753 / R893 — author of «The Little Prince» (RU+UK).
- R766 / R802 — «будь ласка» spelling (UK only; RU differs).
- R768 / R979 — apostrophe in «м’ята» (UK; R979 also uses the same task in RU).
- R790 / R1035 — author of «The Government Inspector» (RU+UK).
- R1010 / R1015 — stress in Ukrainian «завдання» (UK; R1015 RU is also a Ukrainian-language prompt).
- R1046 / R1048 — spelling «беззвучний» (UK only; RU differs).

Previously confirmed groups R105/R140 and R829/R900 are now distinct after the current content changes. R201/R343 was resolved by the earlier R343 replacement.

## Candidate groups verified as distinct in current files
- R376 / R411 — «алгоритм» vs «школа».
- R437 / R508 — author of «Кобзарь» vs year of first publication.
- R439 / R475 — country of a thousand lakes vs capital of Finland.
- R455 / R488 — Russian «прийти» / Ukrainian «будь ласка» vs separate spelling tasks.
- R478 / R715 — count «о» in «молоко» vs count «а» in «ананас».
- R506 / R683 — largest planet vs planet known for rings.
- R610 / R712 — towel riddle vs silence riddle; R712 is no longer the towel duplicate.
- R687 / R725 — cube as the odd figure vs 9 as the odd number.
- R752 / R1032 — still a confirmed duplicate (capital of Australia), included above as a pending duplicate group.
- R753 and R893 are included in the four-record Little Prince duplicate group above.

## Important correction to earlier candidate classifications
Some earlier reports treated candidate pairs as confirmed duplicates before the current file contents were checked. The present source inspection shows R376/R411, R437/R508, R439/R475, R455/R488, R478/R715, R506/R683, R610/R712, and R687/R725 are distinct in the current repository. This report supersedes those earlier candidate labels.

## Validation boundary
This pass inspected the current seed records and the relevant answer-index entries for the listed candidates. It does not claim a full manual editorial review of all 1,095 records, nor a complete repository-wide duplicate detector rerun. No content files were modified in this pass; therefore no seed/index parity changes were introduced. No GitHub Actions workflow, manifest builder, production publication, Telegram bot, Mini App, Cloudflare Worker, webhook, schedule, or secret was touched.
