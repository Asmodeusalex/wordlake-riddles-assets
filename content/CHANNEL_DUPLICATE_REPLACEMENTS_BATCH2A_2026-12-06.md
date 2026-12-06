# WORDLAKE Channel — duplicate replacements batch 2A

Date: 2026-12-06

## Scope

This batch replaces five confirmed duplicate records while preserving their IDs, pack positions, groups, types, difficulty values, titles, and all unrelated fields.

Changed records:
- R442 — replaced the duplicate flat-shapes-versus-cube question with a triangular-prism edge-count question. Answer: nine edges.
- R493 — replaced the repeated five-machines/five-parts question with a digit-frequency question for integers 1–30. Answer: the digit 2 occurs 13 times.
- R598 — replaced the repeated two-ropes/45-minute puzzle with a 2-by-3 rectangular-grid counting question. Answer: 18 rectangles.
- R843 — replaced the repeated four-cats-in-four-corners puzzle with a missing-addend task based on the sum of integers 1–20. Answer: 11.
- R857 — replaced the repeated Saturn-rings question with a question about the instrument used to measure atmospheric pressure. Answer: barometer.

## Duplicate-screening notes

Candidate prompts were checked against the current 33 seed packs using normalized-token Jaccard screening (threshold 0.35 for this batch), in both RU and UK.

A draft for R598 about a clock gaining five minutes per hour was rejected: it closely matched existing record R845 (RU similarity 0.64; UK similarity 0.481). It was not committed. The final grid-counting task did not produce a candidate above the screening threshold in the 33-pack scan.

This lexical screen is a candidate filter, not proof that no semantic overlap exists.

## Files changed

- content/bank/seed-pack-014.json — R442
- content/bank/seed-pack-016.json — R493
- content/bank/seed-pack-019.json — R598
- content/bank/seed-pack-026.json — R843, R857
- content/bank/answers-index-002.json — R442, R493, R598
- content/bank/answers-index-003.json — R843, R857

RU and UK body/answer fields were updated in the corresponding answer-index entries. Existing match_mode values were preserved, including review_required for R598. Seed explanations were updated to match the new tasks.

## Read-back verification

All six changed data files were fetched again from main after commit 7616d65029035183246e8cee11465396e4cac2d0.

For all five records:
- ID, group, type, difficulty, title, and pack placement were retained.
- RU seed body and answer match the RU answer-index.
- UK seed body and answer match the UK answer-index.
- Standard RU and UK chat-channel CTA suffixes are present.
- No manifest, publication configuration, bot, Worker, webhook, secret, cron, or GitHub Actions setting was changed.

## Commit

Data batch commit: 7616d65029035183246e8cee11465396e4cac2d0

This report documents content-only replacement work. It does not publish or deploy the channel.
