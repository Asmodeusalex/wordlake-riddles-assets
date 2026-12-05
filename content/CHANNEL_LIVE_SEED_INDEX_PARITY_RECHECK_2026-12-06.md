# WORDLAKE — live seed / answer-index parity recheck
Date: 2026-12-06
Repository: Asmodeusalex/wordlake-riddles-assets
Branch: main
Status: **live source-to-index parity passed for all 1,095 records.**

## Scope and method
Read all 33 current seed-pack JSON files from `content/bank/` and compared every record with the three current committed answer-index files. Compared:
- record presence by ID;
- RU body and answer;
- UA body and answer.

This was a read-only check against the current `main` file contents. It did not rely on the older `.working_parity_audit_2026-12-06.json` snapshot.

## Results

| Check | Result |
|---|---:|
| Seed packs read | 33 / 33 |
| Seed records read | 1,095 |
| Answer-index files read | 3 / 3 |
| Answer-index rows | 1,095 |
| Unique answer-index IDs | 1,095 |
| Duplicate answer-index IDs | 0 |
| Missing index rows | 0 |
| RU body mismatches | 0 |
| RU answer mismatches | 0 |
| UA body mismatches | 0 |
| UA answer mismatches | 0 |
| Total live seed/index mismatches | **0** |

Answer-index file sizes:
- `answers-index-001.json`: 346 rows
- `answers-index-002.json`: 385 rows
- `answers-index-003.json`: 364 rows

Current answer matching modes, counted from the live index files:
- RU: 928 `exact`, 167 `review_required`
- UA: 923 `exact`, 172 `review_required`

These live counts supersede conflicting totals in earlier same-day reports. `review_required` is a policy flag and must not be mass-converted to `exact`.

## Stale working-audit note
The committed `.working_parity_audit_2026-12-06.json` snapshot still lists six records with old mismatches (R455, R494, R649, R678, R777, R799). The direct live comparison above found no mismatch for any record in the current seed packs and indexes. Treat that working JSON as stale until regenerated; do not use its six flags as current defects.

The committed `.working_semantic_audit_2026-12-06.json` covers 33 processed packs and 2,190 language-specific prompt entries. Its normalized exact-body keys contain no repeated multi-record groups. This only rules out exact normalized prompt-body repeats in that scan; it does not prove the absence of semantic or near-duplicate puzzles.

## Manifest and production boundary
The existing annual manifest was previously structurally checked against the seed metadata. This pass did not run `tools/build-channel-slot-manifest.mjs`, regenerate the manifest, run GitHub Actions, or change the manifest. A fresh deterministic rebuild and byte/field comparison remain a separate pending step.

No Worker, Cloudflare resource, Telegram bot/API, webhook, cron, secret, Mini App, image, or publication was accessed or changed. Production activation remains blocked pending editorial approval and a separately authorized isolated Worker test.
