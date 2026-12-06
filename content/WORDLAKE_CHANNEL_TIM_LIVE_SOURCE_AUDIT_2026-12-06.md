# WORDLAKE Channel + TIM — live Worker source audit — 2026-12-06

## Scope and method
Read-only Cloudflare API inspection of the currently deployed Worker versions and their uploaded module source. Only `wordlake-channel` and `wordlake-tim` were read. No Worker code, bindings, secrets, KV, Durable Objects, webhook, cron, deployment, Telegram state, Mini App, or game resource was changed. Secret values were not requested or read.

## Active deployments confirmed

| Worker | Active version | Traffic | Created |
|---|---:|---:|---|
| `wordlake-channel` | 42 (`9e72f956-05a6-4b25-bb7b-8abc5a097c67`) | 100% | 2026-12-05 20:14:19 UTC |
| `wordlake-tim` | 31 (`c7dcfc25-3704-480e-81a8-4562127abdc6`) | 100% | 2026-12-05 20:58:40 UTC |

The deployed version details and current script ETags agree for both workers.

## A. wordlake-channel — confirmed source state

### Content source
- Active version 42 contains a literal embedded `BANK` array.
- The array has **23 records**, each with RU and UA text fields (23 RU + 23 UA language variants).
- The Worker source contains no request to `seed-pack-*.json` or `answers-index-*.json`.
- Therefore the active Channel Worker is **not** publishing from the full 1,095-record / 33-pack bank. The prior checkpoint statement that version 42 contained 44 embedded records is incorrect; direct counting of `type`, `ru`, and `uk` entries in the active source returns 23.
- The previous literal count of 23 is therefore confirmed, not withdrawn.

### Schedule and delivery
- Scheduled handler recognizes three Kyiv-local slots: 09:00, 14:00, 19:00.
- It selects from the embedded `BANK`, formats the post and sends it.
- The active Worker settings expose only the two secret bindings `CHANNEL_ADMIN_SECRET` and `CHANNEL_BOT_TOKEN`; no KV or Durable Object binding is present.
- The send helper uses `env.CHANNEL_ID || "@wordlake"`. No `CHANNEL_ID` binding was present in the inspected settings, so the source fallback is the configured code path.
- The scheduled handler contains no persistent sent-slot marker or duplicate-delivery guard. Repeated invocation for the same date/slot is therefore not protected by a durable idempotency record in this Worker.
- The 23 entries split into 8 `riddle`, 8 `quiz`, and 7 `word_fact` records. Selection is `days_since_epoch % pool.length` separately per slot/type. Consequently the same riddle/quiz content cycles every 8 days and word-fact content every 7 days; this is not a 1,095-day annual rotation.

### Required Channel work
1. Decide and implement the intended full-bank source (all 1,095 records) rather than the 23-record embedded sample.
2. Verify the actual destination channel identifier and configure it explicitly; avoid relying on a hard-coded username fallback.
3. Add durable idempotency keyed by date + slot + selected record before sending, with safe recovery for Telegram API timeouts.
4. Test previous-post reveal, date rollover, time zone/DST, caption limits, image fallback, and retry behavior.
5. Do not deploy until tested against a test channel.

## B. wordlake-tim — confirmed source state

### Bank loading and challenge activation
- Active version 31 loads the three GitHub answer-index files and flattens their `records` arrays.
- The Worker normalizes post text and matches it against RU/UA body strings.
- It activates a challenge only when exactly one unique record matches and all matched language rows have `match_mode === "exact"` with non-empty answers.
- `review_required` rows remain intentionally inactive under the current matcher.

### Confirmed security / correctness gaps
1. **No webhook update idempotency:** `update.update_id` is written to diagnostics but is not used to reject already-processed updates. Telegram redelivery can execute side effects again.
2. **No source-channel identity check:** automatic forwards are accepted when `is_automatic_forward === true` and the forward origin type is `channel`. The source channel ID is not compared with an allow-listed ID.
3. **Public diagnostics endpoint:** `GET /diagnostics` has no authentication check in the route. It returns webhook details and recent message/answer diagnostic metadata. This should be protected or removed from public access.
4. **Repeated winner side effect:** the Durable Object stores a winner by challenge ID and compares the stored winner's user/message IDs. A duplicate delivery of the same winning message can return `is_winner: true` again and attempt the 🏆 reaction again.
5. **Challenge IDs are permanent keys:** `active_challenge.challenge_id` and `winners.challenge_id` are primary keys; activation and winner insertion use `INSERT OR IGNORE`. If the same bank ID is reused for a later scheduled occurrence, the old row/winner can prevent a fresh activation or winner. Confirm the annual reuse policy and migrate to an occurrence key (e.g. source channel post ID plus chat ID) before reusing IDs.
6. **No configured source channel binding:** inspected TIM settings contain the bot/setup/webhook secrets, KV and Durable Object bindings, but no explicit source channel ID binding.

### Positive controls confirmed
- Webhook route checks Telegram's `X-Telegram-Bot-Api-Secret-Token`.
- Winner state is stored in a Durable Object backed by SQLite.
- The winners table has a primary key on challenge ID and uses `INSERT OR IGNORE`, which protects against two distinct messages both becoming the stored winner for the same challenge occurrence, subject to the permanent-ID issue above.
- Admin-only in-chat diagnostics commands check Telegram membership status before responding.
- The one-time webhook setup route uses a setup key and records successful setup in KV.

### Required TIM work
1. Add update-ID deduplication with retry-safe processing states (received / processing / completed), not a simple "mark first and forget" that could lose updates after a crash.
2. Require the exact expected source channel ID in `forward_origin.chat.id` before parsing or activating.
3. Protect `/diagnostics` with an admin secret or remove the public route; return only the minimum necessary diagnostics.
4. Make winner reactions idempotent by update ID and message ID.
5. Key challenges and winners by occurrence, not only bank record ID; preserve historical results while allowing future reuse of a bank item.
6. Add structured matcher policies only after the schema proposal and per-language fixtures are complete.

## Priority order
- P0: secure public diagnostics and enforce source-channel allow-list.
- P0: correct Channel content source so the scheduled bot can serve the full approved bank.
- P1: webhook update idempotency and occurrence-scoped winner keys.
- P1: Channel scheduled-send idempotency and explicit destination channel ID.
- P2: accepted-answer matcher extension and the full 183-row disposition ledger.

## Corrected project checkpoint
The earlier continuation checkpoint statement that Channel version 42 contains 44 embedded records is withdrawn. The live deployed source contains 23 bilingual records and does not load the 1,095-record bank. The active version is still 42 at 100% traffic. This correction is based on the deployed version's script source and active version metadata.

## Scope guard
This audit only read Cloudflare Worker metadata, deployed source, version metadata and binding names. It did not change production. WORDLAKE Mini App and the game remain entirely out of scope.

## Follow-up source-level precision — TIM webhook
- The automatic-forward guard is weaker than a simple missing allow-list: it rejects `forward_origin.type` only when `forward_origin` exists and is not `channel`. If `forward_origin` is absent, the current code continues into bank matching. It also never compares `forward_origin.chat.id` to an approved source channel ID.
- Winner claim is committed before `setMessageReaction`. When Telegram reaction fails, the webhook returns HTTP 500, causing Telegram to retry. The repeated claim returns `is_winner: true` for the same user/message and attempts the reaction again. This is useful for retry recovery but means the same successful delivery can also re-attempt the side effect on duplicate updates because no update-ID completion guard exists.
- Existing in-chat diagnostic commands do check that the requesting user is a group creator/administrator. The separate public GET `/diagnostics` route does not.
- A detailed implementation blueprint has been recorded in `TIM_PRODUCTION_HARDENING_IMPLEMENTATION_BLUEPRINT_2026-12-06.md`.