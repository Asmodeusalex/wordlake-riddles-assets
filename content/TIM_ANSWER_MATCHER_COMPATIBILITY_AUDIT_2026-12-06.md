# WORDLAKE TIM — answer matcher compatibility audit — 2026-12-06

## Scope
Read-only review of the three current answer-index files and the active TIM Worker source. Only WORDLAKE Channel and WORDLAKE TIM are in scope. Mini App/game components were not accessed.

## Current answer-index state
A fresh read of all three answer-index files returned 1,095 unique rows.

| Measure | RU | UA |
|---|---:|---:|
| `exact` | 929 | 924 |
| `review_required` | 166 | 171 |
| Total | 1,095 | 1,095 |

Cross-language distribution:
- Both languages exact: 912 records.
- RU exact / UA review_required: 17.
- RU review_required / UA exact: 12.
- Both languages review_required: 154.
- Unique records with at least one review_required flag: 183.

The 45 transferred flagged records were previously manually reviewed in two documented passes (26 + 19), but their `match_mode` flags were intentionally retained. The other 138 flagged IDs are outside those two transferred-record review passes.

## Actual TIM activation condition
The active TIM Worker:
1. Loads the three answer-index JSON files.
2. Detects which RU/UA body text appears in the automatically forwarded channel post.
3. Collects the corresponding language rows.
4. Activates a challenge only when every matched language row has `match_mode === 'exact'` and a non-empty answer.

Consequences:
- A Russian-only post for a record with RU `review_required` is not activated.
- A Ukrainian-only post for a record with UA `review_required` is not activated.
- A bilingual post containing both language bodies is not activated if either language is flagged.
- The Worker is conservative by design here; it does not guess which answer variant should win.

Therefore the answer matcher is not yet compatible with automatic first-winner handling for all 1,095 bank records. Do not blanket-change flags to `exact`.

## Required resolution classes
Each flagged language row must be classified into one of these groups:

1. **Single canonical answer:** prompt has one clearly expected answer; verify it manually, then set the matching mode to exact.
2. **Finite accepted variants:** prompt has several legitimate spellings/forms/short answers. Add a documented `accepted_answers` list to the index schema and teach TIM to accept normalized variants while preserving one canonical display answer.
3. **Open-ended prompt:** multiple valid answers cannot be enumerated safely. Rewrite the prompt into a closed-answer task, or explicitly exclude it from automatic winner activation. For the goal of full automation, prefer rewriting.
4. **Editorial defect:** answer, explanation or bilingual version is wrong/ambiguous. Repair seed pack and answer-index together before enabling it.

No blanket conversion of `review_required` is safe because the queue contains open-ended examples, multi-step explanations, and answers that need a defined response policy.

## Additional system mismatch
The production Channel Worker remains on legacy version 42 with 44 embedded records. TIM already loads the 1,095-record answer-index. Thus the current production channel and TIM are not yet proven to be using the same complete content source. The 1,095-record migration must be completed and tested before claiming full bank-to-bot compatibility.

## Next steps
1. Audit the 138 non-transferred flagged IDs in batches, then recheck the 45 transferred records against current seed/index versions.
2. Decide the canonical answer or accepted-variant policy for each row; rewrite open-ended prompts where automatic scoring is required.
3. Extend the answer-index schema only after the policy is fixed; update TIM matcher to support accepted variants and record diagnostics safely.
4. Add the expected source-channel check, webhook update deduplication with retry-safe completion semantics, and authentication on `GET /diagnostics`.
5. Run a controlled test matrix for RU and UA: auto-forward activation, exact canonical answer, accepted variant, wrong answer, second answer, concurrent race, duplicate update, and 🏆 reaction delivery.

## Safety and change boundary
This audit changed no answer-index rows, seed packs, Worker code, secrets, KV, Durable Object data, webhook, cron, or production deployment. It only records the current incompatibility and the required resolution policy.

## Current queue coverage correction — 2026-12-06

The earlier statement that the 183 flagged rows consist of 138 non-transferred IDs plus 45 transferred IDs is not a valid disjoint partition. A row-level reconciliation against the current index found 35 overlaps between the seven batch reports and transferred review reports; R784 in the transferred follow-up is no longer flagged; and 36 current flagged IDs were missing from all prior disposition reports.

The current authoritative disposition ledger is `TIM_ANSWER_MATCHER_COMPLETE_DISPOSITION_LEDGER_2026-12-06.md`. It classifies all 183 current flagged IDs exactly once: 138 from the seven historical batches, 9 current transferred-only records, and 36 newly source-audited records. The historical transferred docs include overlap and should not be added arithmetically to the 138.

## Exact matcher preflight correction
- Live `wlNorm()` behavior was reproduced from deployed TIM v31 and documented in `TIM_MATCHER_NORMALIZER_CONFORMANCE_FIXTURES_2026-12-06.md`.
- 36 newly audited records received 72 concise RU/UK candidate-answer fixtures. Only 14/72 match the current stored answer after the production normalizer; 58/72 do not. Many current `answer` values are reveal sentences rather than concise user submissions.
- Therefore the next implementation must separate display/reveal `answer` from accepted user input and keep each language's accepted list independently curated. Do not change flags to `exact` until these fixtures pass in a test matcher.
## Channel source count correction
The earlier paragraph in this document saying the active Channel Worker contains 44 embedded records is superseded by the direct deployed-source audit: active `wordlake-channel` v42 contains **23** local records (8 riddle, 8 quiz, 7 word_fact), not 44. It does not yet load the 1,095-record manifest/index bank. See `WORDLAKE_CHANNEL_TIM_LIVE_SOURCE_AUDIT_2026-12-06.md` and the continuation checkpoint for the verified count.
