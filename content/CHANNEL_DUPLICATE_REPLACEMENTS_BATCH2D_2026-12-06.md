# WORDLAKE Channel — duplicate replacements batch 2D

Date: 2026-12-06

## Replacements

Five confirmed duplicate records were replaced with new bilingual prompts:

- R369 — the repeated author-of-Kobzar question was replaced with a question about Iceland's currency. Answer: Icelandic króna.
- R558 — the repeated comma-before-"что/що" question was replaced with a part-of-speech question about adverbs. Answers: наречие / прислівник.
- R599 — the repeated second-place overtaking riddle was replaced with a standard chessboard cell-count question. Answer: 64.
- R700 — the repeated "по-новому" spelling question was replaced with the separate spelling of НЕ with verbs. Answers: «не видел» / «не бачив».
- R1049 — the repeated comma-before-"что/що" question was replaced with a grammatical-case question using «нет времени» / «немає часу». Answers: genitive case / родовий відмінок.

## Screening and rejected candidates

Candidate prompts were screened against all 33 current seed packs in both RU and UK using normalized-token Jaccard similarity (threshold 0.35).

Rejected drafts:
- R1049's question-mark prompt matched existing R080 (RU and UK similarity 0.462).
- R369's Iceland-capital prompt matched existing R494 (RU and UK similarity 0.444).
- R558's verb-definition prompt matched existing R777 (RU 0.647; UK 0.667) and was replaced by the adverb prompt.
The final prompts listed above did not produce candidates at or above the screening threshold. This is a lexical filter, not proof of no semantic overlap.

## Files changed

- content/bank/seed-pack-012.json — R369
- content/bank/seed-pack-017.json — R558
- content/bank/seed-pack-019.json — R599
- content/bank/seed-pack-021.json — R700
- content/bank/seed-pack-031.json — R1049
- content/bank/answers-index-002.json — R369, R558, R599, R700
- content/bank/answers-index-003.json — R1049

RU and UK body/answer fields were synchronized in the answer-index. Existing match_mode values were preserved. Titles and explanations were updated to describe the new prompts.

## Read-back verification

All seven changed files were fetched again from main after commit eb92bb4c8bce50620a0e8b4cd37b8f7e684fda46.

For all five records:
- RU seed body/answer match the RU answer-index.
- UK seed body/answer match the UK answer-index.
- RU and UK titles match the new prompt topics.
- Standard RU and UK chat-channel CTA suffixes are present.

No manifests, publication configuration, Telegram bots, Workers, webhooks, secrets, cron, or GitHub Actions settings were changed. No deployment or publication was run.

## Commit

Data batch commit: eb92bb4c8bce50620a0e8b4cd37b8f7e684fda46
