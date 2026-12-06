# WORDLAKE Channel — duplicate replacements batch 2E

Date: 2026-12-06

## Replacements

Two further confirmed duplicate records were replaced with new bilingual prompts:

- R262 — repeated Mariana Trench fact replaced with a question about the continent entirely in the Southern Hemisphere and covered by an ice sheet. Answer: Antarctica.
- R903 — repeated medieval manuscript-copyist question replaced with a grammar question identifying a sentence with one grammatical base. Answer: simple sentence / просте речення.

For both records, IDs, group, type, difficulty, and pack positions were retained. RU and UK titles, bodies, answers, and explanations were aligned to the replacement prompts.

## Duplicate screening

The final RU and UK prompts were screened against all 33 current seed packs using normalized-token Jaccard similarity. Neither final prompt produced a candidate at or above 0.30.

Several drafts were rejected before committing:
- R274 archaism / dialect-word / loanword drafts overlapped existing records, including R055, R902, R936, and related entries; R274 was not changed.
- R764 adjective/adverb and ellipsis drafts overlapped existing grammar or punctuation prompts, including R558, R693, and R455; R764 was not changed.
- R306 Greek `chrono-` root draft overlapped R170 in Ukrainian; R306 was not changed.

The lexical scan is a candidate filter, not proof that no semantic overlap exists.

## Files changed

- content/bank/seed-pack-009.json — R262
- content/bank/seed-pack-027.json — R903
- content/bank/answers-index-001.json — R262
- content/bank/answers-index-003.json — R903

RU and UK body/answer fields were synchronized in their answer-index entries. Existing `match_mode` values were preserved. Seed explanations were updated.

## Read-back verification

All four changed data files were fetched again from main after data commit `a60d8e7421dc7668b676064bfe9363d6c47209b0`.

For both records:
- ID, group, type, difficulty, and pack placement were retained.
- RU seed body and answer match the RU answer-index.
- UK seed body and answer match the UK answer-index.
- Standard RU and UK chat-channel CTA suffixes are present.
- New RU and UK titles accurately describe the replacement prompts.

No manifests, publication configuration, Telegram bots, Workers, webhooks, secrets, cron, or GitHub Actions settings were changed. No deployment or publication was run.

## Commit

Data batch commit: `a60d8e7421dc7668b676064bfe9363d6c47209b0`
