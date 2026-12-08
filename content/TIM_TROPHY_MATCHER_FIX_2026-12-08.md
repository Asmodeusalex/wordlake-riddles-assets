# WORDLAKE TIM trophy matcher repair — 2026-12-08

## Incident
A correct answer to the Polar Star quiz (record `R194`) was received in the linked Telegram discussion, but the bot did not add the trophy reaction.

## Evidence from production diagnostics
- Worker: `wordlake-tim`
- Last answer diagnostic: `2026-12-08T12:46:56.212Z`
- Telegram message ID: `155`
- Active record IDs: `R001`, `R629`, `R194`
- Candidate length: `15`
- Matching records: none (`matching_count: 0`)
- The diagnostic intentionally stores message length and match outcome, not the user's raw message text.

## Root cause
The answer index for `R194` stores:
- Russian: `В Малой Медведице.`
- Ukrainian: `У Малій Ведмедиці.`

The production normalizer handled Unicode normalization, case, whitespace and edge punctuation, but answer matching remained exact. It did not account for accepted grammatical variants such as `Малой Медведице` or the nominative `Малая Медведица`. Therefore the answer did not reach the winner-claim/reaction stage.

## Production repair
Deployed `wordlake-tim` version `16aa1ada-2ef2-465f-a6d3-9a0cfc12f0ce`.
- Deployment: `9f79e1e7-7829-41e2-9a70-60161fee0a68`
- Created: `2026-12-08T12:52:47.327253Z`
- Traffic: 100%
- Added record-specific answer variants for `R194` in Russian and Ukrainian.
- Added safe optional-leading-preposition matching for the existing accepted answer.
- Applied the same equivalence check in both the Worker filter and Durable Object winner claim, so a variant cannot pass the first check and then fail at the award stage.
- Preserved secret/plain-text bindings, KV namespace, Durable Object namespace and SQLite-backed winner state.

## Tests
Passed:
1. `Малой Медведице` matches R194.
2. `Малая Медведица` matches R194.
3. `У Малій Ведмедиці.` matches R194.
4. An unrelated answer does not match R194.
5. The R194 alias does not match unrelated record R001.

## Verification boundary
Cloudflare deployment and source changes were verified. No test answer was posted to Telegram and no reaction was artificially added. The live Telegram reaction should be verified by sending the answer again in the discussion; this keeps the winner claim tied to a real answer message.
