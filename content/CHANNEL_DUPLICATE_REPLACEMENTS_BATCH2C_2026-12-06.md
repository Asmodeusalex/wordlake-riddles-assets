# WORDLAKE Channel — duplicate replacements batch 2C and title alignment

Date: 2026-12-06

## New replacement records

Five further confirmed duplicates were replaced in RU and UK:

- R609 — candle puzzle replaced by a convex-hexagon diagonal-count task. Answer: 9 diagonals.
- R747 — candle puzzle replaced by a percentage calculation. 15% of 200 = 30.
- R880 — candle puzzle replaced by an octahedron question. Answer: 8 faces.
- R892 — mercury fact replaced by a plant-science question. Answer: transpiration.
- R1070 — mercury fact replaced by a Saturn question. Answer: Titan.

Candidate prompts were checked against all 33 current seed packs in both languages using normalized-token Jaccard screening (threshold 0.35).

Rejected drafts:
- R892: chemical symbol W question resembled existing Fe and Na symbol-question templates (similarity 0.455).
- R1070: hottest-planet wording closely matched R261 in Ukrainian (0.45).
- R609: straight-angle question exactly matched R678 (0.50).
- Earlier rejected drafts during this wider work: R598 clock-gain wording matched R845 (RU 0.64, UK 0.481); R600 calendar wording resembled R915 (RU 0.389).
Only the final prompts listed above were committed. Lexical screening is a candidate filter, not proof that all semantic overlap is absent.

## Title alignment correction

During the final review, I found that the first two replacement sub-batches had retained some old titles even though their prompt content had changed. That would leave misleading headings in the channel. This commit corrects the RU and UK titles for all 15 records replaced in batches 2A, 2B, and 2C:

R351, R442, R493, R596, R598, R600, R609, R687, R747, R843, R857, R877, R880, R892, R1070.

The title corrections do not change IDs, groups, types, difficulty values, pack positions, or answer matching rules.

## Files changed

Seed packs:
- content/bank/seed-pack-012.json
- content/bank/seed-pack-014.json
- content/bank/seed-pack-016.json
- content/bank/seed-pack-019.json
- content/bank/seed-pack-021.json
- content/bank/seed-pack-023.json
- content/bank/seed-pack-026.json
- content/bank/seed-pack-027.json
- content/bank/seed-pack-032.json

Answer indexes:
- content/bank/answers-index-002.json
- content/bank/answers-index-003.json

The new R609/R747/R880/R892/R1070 body and answer fields were synchronized with the appropriate answer-index entries. Existing match_mode values were preserved. Seed explanations were updated for the five new prompts.

## Read-back verification

All 11 changed data files were fetched again from main after commit 0f625605384f59ad30eb982201e468a2ecace31e.

For all 15 records across batches 2A–2C:
- RU seed body and answer match the RU answer-index.
- UK seed body and answer match the UK answer-index.
- RU and UK titles now accurately describe their replacement prompts.
- Standard RU and UK chat-channel CTA suffixes are present.

No manifests, publication configuration, Telegram bots, Workers, webhooks, secrets, cron, or GitHub Actions settings were changed. No deployment or publication was run.

## Commit

New content and title-alignment commit: 0f625605384f59ad30eb982201e468a2ecace31e
