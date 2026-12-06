# WORDLAKE — full seed / answer-index / slot-manifest parity verification — 2026-12-06

## Scope
Read-only verification of all 33 seed packs, all three answer-index files, and the approved annual slot manifest. The three answer-index files were loaded in each batch and compared against the seed records in batches of seven packs. Every seed record's RU/UK `body` and `answer`, plus `group` and `type`, were compared with the matching index row.

No content, answer-index, manifest, Worker, Cloudflare, Telegram, Mini App or game data was changed.

## Seed-pack to answer-index comparison

| Seed-pack range | Seed records checked | Body/answer/metadata mismatches |
|---|---:|---:|
| 001–007 | 206 | 0 |
| 008–014 | 245 | 0 |
| 015–021 | 245 | 0 |
| 022–028 | 245 | 0 |
| 029–033 | 154 | 0 |
| **Total** | **1,095** | **0** |

For every record:
- The ID exists in the answer index.
- RU body equals the seed-pack RU body.
- RU answer equals the seed-pack RU answer.
- UK body equals the seed-pack UK body.
- UK answer equals the seed-pack UK answer.
- Group and type match between seed pack and index.

Result: **zero mismatches across 1,095 records and both languages**.

## Answer-index integrity
Freshly parsed all three current index files:
- index 001: 346 records.
- index 002: 385 records.
- index 003: 364 records.
- Total: 1,095 records; 1,095 unique IDs; zero duplicate IDs.
- Each index's declared record count matches the actual array length.

Matcher status:
- RU: 929 exact / 166 review_required.
- UK: 924 exact / 171 review_required.
- At least one flagged language: 183 records.
- Both languages exact: 912 records.

## Slot-manifest integrity
The current manifest `CHANNEL_SLOT_MANIFEST_2026-12-06_2027-12-05.json` was compared against all 1,095 answer-index rows.

- Manifest records: 1,095.
- Index records: 1,095.
- Manifest IDs missing from index: 0.
- Group/type mismatches: 0.
- Source seed packs referenced: 33.
- Slot distribution:
  - 09:00 — 365 records.
  - 14:00 — 365 records.
  - 19:00 — 365 records.

This verifies the repository's content bank, answer index and annual schedule manifest are synchronized at the current default-branch snapshot.

## Important separation of findings
This successful repository parity check does **not** mean the active Channel Worker uses these 1,095 records. The separately verified deployed `wordlake-channel` version 42 still has a local 23-record BANK and does not fetch the seed packs or answer indexes. The repository is synchronized; the production publisher is not yet migrated to it.

## Corrected stale documentation
The review queue inventory's RU exact/review_required split was corrected to 929/166 after the fresh recount. See `TIM_ANSWER_INDEX_SCHEMA_V2_PROPOSAL_2026-12-06.md`.

## Next safe work
1. Prepare the Channel Worker migration to consume the manifest and seed/index content without changing approved slot assignments.
2. Add durable scheduled-send idempotency and explicit destination channel identity.
3. Prepare TIM source-channel allow-list, webhook update deduplication, protected diagnostics, and occurrence-scoped challenge/winner keys.
4. Keep all production deployments unchanged until the test plan passes in an isolated/test destination.

## Boundary
Only GitHub reads and documentation updates were performed. No seed packs, answer indexes, manifest rows, images, Cloudflare resources, Telegram state or production code were modified.

## Extended manifest-to-seed verification — follow-up
All 33 seed packs were checked again against manifest metadata in five batches.
- Manifest `group` equals seed-pack `group` for every record.
- Manifest `type` equals seed-pack `type` for every record.
- Manifest `difficulty` equals seed-pack `difficulty` for every record.
- Manifest `source_pack` equals the actual seed-pack file containing the record for every record.
- Total metadata/source-pack mismatches: **0 across 1,095 records**.

This extends the initial parity pass, which had checked manifest ID presence and group/type against answer-index rows. No manifest or seed-pack values were changed.