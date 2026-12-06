# WORDLAKE TIM — production-safe hardening implementation blueprint — 2026-12-06

## Baseline
Based on a read-only inspection of active Worker version 31 source. No production change was made.

## Confirmed source details
- The webhook verifies `X-Telegram-Bot-Api-Secret-Token` before parsing updates.
- It records `update_id` in diagnostics, but does not claim or complete update IDs in a durable idempotency table.
- Group messages are handled after the webhook guard. Automatic-forward processing accepts `is_automatic_forward === true`; if `forward_origin` is absent, the current condition does not reject it. If present, only `type !== "channel"` is rejected. No expected channel ID is compared.
- `/diagnostics` is an unauthenticated GET route. It calls `getWebhookInfo` and returns webhook metadata plus recent diagnostic records.
- Active challenges and winners are keyed by `challenge_id` only. The current activation uses the bank record ID (`item.id`), so a later scheduled occurrence of the same record collides with old Durable Object rows.
- `claim()` inserts one winner per challenge ID. It returns `is_winner: true` for the same user/message pair on every repeated call; the webhook then attempts the trophy reaction again. This allows retry after a failed Telegram reaction, but does not distinguish a first successful reaction from a duplicate webhook delivery.
- If trophy reaction fails, webhook returns HTTP 500 after winner has already been committed; Telegram retry re-enters the same claim and reaction path.

## Implementation order

### P0-A — source-channel allow-list
1. Add a non-secret environment variable `TIM_SOURCE_CHANNEL_ID` containing the numeric ID of the approved source channel. Do not guess it from the public username.
2. For an automatic forward, require `msg.is_automatic_forward === true`, `msg.forward_origin?.type === "channel"`, and `String(msg.forward_origin.chat.id) === String(env.TIM_SOURCE_CHANNEL_ID)`.
3. Reject missing `forward_origin`, missing `chat.id`, unexpected origin types and all non-allow-listed IDs before bank loading or challenge activation.
4. Record only a safe rejection reason and numeric source ID in diagnostics; never log tokens or secrets.

### P0-B — protect diagnostics
1. Remove the public `/diagnostics` response, or require a separate `TIM_DIAGNOSTICS_SECRET` header and constant-time comparison.
2. Prefer keeping detailed diagnostics only in the existing admin-only in-chat commands, which already verify Telegram creator/administrator status.
3. Return `Cache-Control: no-store` for any retained diagnostic endpoint.

### P1-A — retry-safe update idempotency
1. Add a SQLite table in the Durable Object for Telegram update IDs: `update_id PRIMARY KEY`, `status`, `lease_until`, `received_at`, `completed_at`, `attempts`.
2. Atomically claim an update ID before side effects. Completed IDs return a duplicate result; an unexpired processing lease is not executed concurrently; expired processing leases can be reclaimed.
3. Mark completed only after all required durable actions and outbound Telegram side effects have reached a known outcome.
4. On transient failure, release or expire the lease so Telegram retry can safely resume. Do not permanently mark an update completed before winner state is committed.
5. Retain processed IDs long enough to exceed Telegram's retry horizon, and periodically delete old completed rows.

### P1-B — occurrence-scoped challenge keys
1. Build an occurrence key from `chat_id + source_channel_id + source_message_id + bank_record_id` (stable deterministic encoding or hash).
2. Use that occurrence key for active challenge and winner primary keys; keep the bank record ID as a separate column for diagnostics.
3. Closing an earlier challenge must close only the exact active occurrence, not every use of that bank ID.
4. Preserve old rows and winners. Do not rewrite or delete existing winner records as part of migration.
5. Update admin status/restore commands to accept and display the occurrence key, while retaining a read-only compatibility lookup for historical `R001` data.

### P1-C — reaction delivery state
1. Add a durable reaction state keyed by occurrence + Telegram message ID: pending / sent / failed_retryable.
2. Claim the winner atomically and create a pending reaction record in the same Durable Object transaction.
3. If the reaction succeeds, mark sent. If it fails, keep retryable state and retry only that same winning message.
4. A completed duplicate update must not create a new winner or a second independent reaction job.

## Required acceptance tests
- Wrong channel ID, absent `forward_origin`, non-channel origin and manually forwarded posts do not activate a challenge.
- Correct channel automatic forward activates exactly one occurrence.
- Two concurrent deliveries of the same `update_id` execute business logic once.
- Re-delivery after completion is acknowledged without duplicate moderation, winner, reaction or Telegram messages.
- Simulated crash after update claim allows lease-based recovery.
- Simulated Telegram reaction failure retries the same winner reaction without changing winner identity.
- The same bank record published next week creates a new occurrence and can have a different winner.
- Two different users answering concurrently produce one winner only.
- Historical winner lookup and admin restore remain functional.
- `/diagnostics` without authorization reveals no webhook URL, pending count, last error or diagnostic payload.

## Deployment gate
Do not edit active production version 31 until the approved source channel numeric ID is verified, a non-production/test Worker and Durable Object namespace are available, migration SQL is tested against a copy, and all acceptance tests pass. Deploy with a small traffic percentage only after explicit rollback steps are prepared.

## Current status
Blueprint only. No code, bindings, secrets, database rows, webhook settings, Telegram state, Cloudflare deployments or Mini App/game resources changed.