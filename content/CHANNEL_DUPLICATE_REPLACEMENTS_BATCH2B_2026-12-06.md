# WORDLAKE Channel — duplicate replacements batch 2B

Date: 2026-12-06

## Scope

Five confirmed duplicate records were replaced. IDs, pack locations, groups, types, difficulty values, titles, and unrelated fields were preserved.

- R351 — replaced the repeated three-switch/one-entry lamp puzzle with a train-arrival time calculation. 09:35 + 1 hour 45 minutes = 11:20.
- R596 — replaced the repeated three-switch puzzle with a rectangle-perimeter task. Dimensions 8 m × 5 m; perimeter 26 m.
- R600 — replaced the repeated five-machines/five-parts puzzle with a two-club membership task. 12 chess participants, 9 draughts participants, 4 in both; union = 17.
- R687 — replaced the repeated cube-versus-flat-shapes task with the interior-angle sum of a convex pentagon. Answer: 540 degrees.
- R877 — replaced the repeated five-machines/five-parts puzzle with an average-speed calculation. 18 km in 45 minutes = 24 km/h.

## Duplicate-screening notes

Candidate prompts were screened against all 33 current seed packs in RU and UK using normalized-token Jaccard similarity (candidate threshold 0.35).

An initial calendar-based candidate for R600 was rejected because it was close to existing record R915 (RU similarity 0.389). The committed club-membership task replaced it and produced no candidate at or above the threshold in the 33-pack scan.

The lexical scan is a candidate filter and does not prove the absence of every possible semantic overlap.

## Files changed

- content/bank/seed-pack-012.json — R351
- content/bank/seed-pack-019.json — R596, R600
- content/bank/seed-pack-021.json — R687
- content/bank/seed-pack-027.json — R877
- content/bank/answers-index-002.json — R351, R596, R600, R687
- content/bank/answers-index-003.json — R877

The corresponding RU and UK body/answer fields were synchronized in the answer-index. Existing match_mode values were preserved. Seed explanations were updated to match the replacement prompts.

## Read-back verification

All six changed files were fetched again from main after commit 92e10e004d1f2dd784e6750a350fa0126f84c5e3.

For all five records:
- ID, group, type, difficulty, title, and pack placement were retained.
- RU seed body/answer match the RU answer-index.
- UK seed body/answer match the UK answer-index.
- Standard RU and UK chat-channel CTA suffixes are present.

No manifests, publication configuration, Telegram bots, Workers, webhooks, secrets, cron, or GitHub Actions settings were changed. This was content-only work; no deployment or publication was run.
## Commit

Data batch commit: 92e10e004d1f2dd784e6750a350fa0126f84c5e3
