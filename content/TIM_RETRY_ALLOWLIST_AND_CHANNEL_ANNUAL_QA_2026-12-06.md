# TIM retry semantics, source allowlist hardening, and channel annual-bank QA — 2026-12-06

## TIM fixes implemented and staged

### Finding A — duplicate update acknowledged while another lease is processing
The previous candidate returned HTTP 200 for every non-acquisition from beginUpdate(). This conflated two states:
- done: safe to acknowledge as a duplicate.
- processing: another execution currently holds the lease; acknowledging it can lose the update if that execution later fails.

Fix in candidate source:
- done remains HTTP 200 with duplicate_update:true.
- processing returns HTTP 503 with Retry-After: 5 and cache-control: no-store, allowing Telegram to retry delivery.
- An expired processing lease remains eligible for reacquisition through beginUpdate(); a retryable row is also eligible.

### Finding B — source-channel allowlist failed open if binding absent/empty
The prior condition only rejected a mismatched source ID when TIM_SOURCE_CHANNEL_ID was truthy. If a later upload omitted the binding or supplied an empty value, forwarded posts from any channel could pass this guard.
Fix: reject unless the configured ID exists AND exactly matches forward_origin.chat.id. The configured production value remains -1005644412161.

### Version staging
- GitHub source commit with retryable duplicate handling: e1db9ee21f6b7b7ab31e8372386731b7a23bfc3f; Cloudflare v37 ba1f966a-fdd8-492c-bc1a-7a759f5d461a.
- GitHub source commit with both fixes: 7d471f945e6d3a30dd86eaaf54dc3c0a670108db; Cloudflare v38 8b90eaa8-f0a2-44b6-8708-661da1dc0f9d.
- v38 read-after-write confirms inherited secret bindings, exact source channel binding, same KV namespace, same production Durable Object namespace, and SQLite WinnerState export.
- Staged version has no preview URL. No v37/v38 traffic deployment performed.
- Production deployment remains v31 99% / v36 1%; no Telegram webhook configuration, KV data, DO data, or secrets were changed.

### Validation scope and remaining runtime requirement
- Cloudflare accepted v37 and v38 as Worker versions; this confirms upload/build acceptance, not actual webhook execution.
- Static branch cases: done => 200; active processing lease => 503/Retry-After; expired lease => reacquisition; retryable => reacquisition; missing/empty/mismatched source channel ID => reject; exact configured source ID => continue.
- Still required: observe real Telegram retries and a real v38 invocation before any traffic promotion. Do not generate synthetic messages or change the webhook merely to force a canary hit.

## Channel v43 annual content QA

Read the actual GitHub manifest and all three answer-index files:
- Manifest records: 1,095.
- Answer-index rows: 1,095.
- Unique answer-index IDs: 1,095; duplicate IDs: 0.
- Every manifest record resolves to an answer-index record: 1,095/1,095.
- RU and UK body content present for every record: 2,190/2,190 localized branches.
- Slot quotas: 365 records for 09:00, 365 for 14:00, 365 for 19:00 (Kyiv timezone).
- Rendered Telegram caption preflight for all records and both languages: 0 captions above 1,024 characters. Maximum observed: RU 434, UK 437.
- This validates manifest/index integrity and caption size, not delivery or live scheduled execution.

## Channel live state and boundaries
- Production wordlake-channel remains v42 at 100%.
- v43 remains a staged candidate; scheduled cron currently */5 * * * * and the handler filters to the three Kyiv slots.
- No production send, schedule mutation, or rollout was performed.


## Additional Channel v43 defect found and v44 candidate staged — 2026-12-06 17:15Z

### Finding C — pre-send content-fetch failures were treated as ambiguous Telegram sends
The scheduled handler previously marked every exception as unknown_outcome, including failures in makePost()/GitHub manifest or answer-index retrieval that occur before any Telegram API request. This permanently blocked a safe retry even though no message could have been sent.

Fix in v44:
- Track whether the Telegram send call has actually been entered.
- If content preparation fails before send, release the slot claim by deleting only the current 'sending' row. A later cron tick can safely claim and retry.
- If the send call was entered, preserve unknown_outcome on errors because Telegram may have accepted the post despite a transport/response failure.
- If Telegram succeeds but markSent fails, the slot remains ambiguous rather than being resent automatically.
- The 120-second expired sending lease still transitions to unknown_outcome; this is conservative after a possible in-flight send.

GitHub commit: 7a15a912201db6169ce4caa5aa8d4459b40254bc.
Cloudflare staged v44: 0aafaef2-5425-46c0-a54e-dfe8ca7fcd87.
Read-after-write confirms fetch+scheduled handlers, ChannelSendState SQLite export, inherited CHANNEL_ADMIN_SECRET and CHANNEL_BOT_TOKEN, and unchanged production deployment v42 at 100%. Cron remains */5 * * * *. No production traffic or cron schedule changed.

### Additional Telegram HTML safety preflight
All 2,190 localized body/answer branches were scanned for raw ampersands, angle brackets, malformed ampersand entities, and unsupported raw HTML tags because the Worker sends with parse_mode=HTML. No raw markup characters or invalid entities/tags were found in the current indexed content (zero findings). This is a content snapshot check; future bank edits must repeat it.


## Channel v45 retry-window correction — 2026-12-06 17:16Z

A follow-up review caught an interaction between the v44 pre-send release behavior and the live five-minute cron: v43/v44 returned unless minute===0, so a released slot would not actually be retried on the next five-minute tick.

v45 removes the exact-minute-only guard while retaining the scheduled Kyiv hour gate (09, 14, 19). Because the existing cron is */5, the same date/slot can now be retried on each five-minute tick during its scheduled hour if and only if the prior attempt failed before Telegram send and released its claim. Once a send is attempted, unknown_outcome still blocks retries; sent slots remain claimed and cannot duplicate.

- GitHub source commit: a73aae54427bbbd32b1b5cb2cc5bdb6d905e8832.
- Cloudflare staged v45: b529643b-dccb-43c6-a93f-37bfc0621498.
- Read-after-write confirms scheduled handler, SQLite ChannelSendState export, both inherited channel secrets, and unchanged live cron */5.
- Production channel deployment remains v42 at 100%; v45 is staged only. No live send or schedule change.


## Channel v47 — explicit Telegram rejection is no longer misclassified as an ambiguous send (2026-12-06 17:20Z)

### Finding E
The v45 scheduled sender treated every exception after entering the Telegram API helper as `unknown_outcome`. That included a valid Telegram HTTP/API response with `ok:false` (for example, a permission/content rejection). Such a response is a definitive rejection, not an ambiguous network outcome: Telegram has told us it did not accept the post. Persisting it as unknown obscured the actual failure reason and made the slot indistinguishable from a timeout where Telegram may have accepted the post.

### Fix in candidate source
- The Telegram helper now tags explicit non-2xx / `ok:false` API responses with `telegramRejected`, error code and Telegram `retry_after` metadata.
- Scheduled handling persists these as terminal `rejected` with a bounded audit detail, and emits a distinct `WORDLAKE_CHANNEL_TELEGRAM_REJECTED` log.
- Transport exceptions, invalid/non-JSON responses, and other failures after the send call begins remain `unknown_outcome` (no automatic duplicate send).
- Content preparation failures before Telegram send continue to release the claim for retry.
- This change deliberately does not auto-retry Telegram 429 or other explicit rejections; they are visible as rejected for operator reconciliation rather than being retried blindly on every five-minute tick. Retry scheduling can be added separately with a durable not-before field and controlled policy.

GitHub source commit: `88ad1e7143b0be8990725ce80cadf72c91d2a85f` (blob `ede65f873fb53af71bbd8918adb5a8cbe9b343e4`).
Cloudflare v47 staged: `aa884f21-8f47-4ba4-bf4a-55d5281ed8e1`.
Read-after-write confirms fetch + scheduled handlers, `ChannelSendState` SQLite export, both inherited channel secrets, compatibility date `2026-12-05`. Production remains v42 at 100%; cron remains `*/5 * * * *`. v47 is staged only; no production deployment, Telegram send, schedule mutation, or DO data change.

### Staging integrity note
An initial v46 upload omitted the explicit SQLite export metadata and was not accepted as a rollout candidate. v47 was staged with the required export and then verified by reading the version back. No deployment was created by either version upload; production deployment state remains unchanged.

### Remaining
- Add an operator-readable status/reconciliation route for `rejected` and `unknown_outcome` rows without exposing secrets or mutating state.
- Design a bounded retry policy for Telegram 429 using persisted `retry_after` / not-before state; do not simply release and retry on every cron tick.
- Runtime delivery still requires a naturally occurring scheduled slot; do not send test posts or promote v47 without explicit approval.


## TIM v39 — update lease fencing (2026-12-06 17:22Z)

### Finding F
The Telegram update deduplication lease lasted 120 seconds, but completion was unconditional by update_id. If a handler exceeded its lease, a duplicate delivery could reacquire the update; the original stale handler could then finish later and mark the newer handler's update as done. A subsequent Telegram retry could be acknowledged even if the current owner had failed. This is a stale-owner completion race.

### Fix in candidate source
- Added an additive SQLite migration for `telegram_updates.lease_token` using `PRAGMA table_info` and `ALTER TABLE ... ADD COLUMN` only when absent. Existing rows and other tables are untouched.
- Each successful `beginUpdate` acquisition mints a unique `crypto.randomUUID()` token and persists it with the processing lease.
- The webhook finish path passes that token to `completeUpdate`.
- Completion updates only the row whose update_id, lease_token and processing status all still match. A stale owner receives `lease_lost` and cannot acknowledge/complete the newer owner's lease.
- Existing completed rows and active leases remain compatible; the migration is additive. No live DO storage was read or mutated as part of staging.

GitHub source commit: `e05ed836f29f833204e40664de0d0d7b5eec5521` (blob `7fea1bf8aa8b80a95f097e4cfb0325400af772dc`).
Cloudflare v39 staged: `7328fa5d-62a9-4b21-b509-5d697b38003d`.
Read-after-write confirms fetch handler, `WinnerState` SQLite export, exact source channel binding `-1005644412161`, original TIM KV namespace and DO namespace, and inherited bot/setup/webhook secrets. Production remains v31 99% / v36 1%; v39 is staged only. No webhook mutation, Telegram message, production rollout or DO data write was performed.

### Remaining TIM checks
- Exercise lease fencing and additive migration in an isolated SQLite/Workers-compatible harness before rollout; no synthetic Telegram webhook updates.
- Inspect winner reaction delivery idempotency and legacy bridge edge cases; retain fail-closed source allowlist.
- Review moderation catch paths that deliberately return 200 after non-critical moderation failures; distinguish intentional skip from lost retryable work.


## TIM v40 — lease fencing also controls the webhook acknowledgement (2026-12-06 17:23Z)

A follow-up review found an important gap in the first lease-token patch: even if a stale handler could no longer complete the row, its `finish()` closure still returned the original HTTP 200 response to Telegram. That could acknowledge delivery while the current lease owner was still processing or had failed.

### Final correction in v40
- If conditional completion reports `lease_lost`, the stale handler now returns HTTP 503 with `Retry-After: 5` and `cache-control: no-store`.
- If completion persistence throws, it also returns HTTP 503 rather than acknowledging success.
- Only a successful lease-owner completion returns the original handler response.
- The v39 additive SQLite lease-token migration and token-conditional completion are retained unchanged.

GitHub source commit: `bef69dbc6d89093ba2d7f5230758205c5886f885` (blob `be821a988f76fde29af844cbb4d10ec36b510997`).
Cloudflare v40 staged: `1c5f5459-034d-4810-a13e-654690dd0417`.
Read-after-write confirms the `WinnerState` SQLite export, exact source-channel binding, original KV/DO namespaces, and inherited TIM secrets. Production remains v31 99% / v36 1%; v40 is staged only. No webhook update, Telegram message, production rollout, or live DO mutation.

### Isolated SQL behavior check
A local in-memory SQLite harness exercised additive migration, lease A expiry, lease B reacquisition, stale A completion, and current B completion. Results: migration column present; stale owner updated 0 rows; current owner updated 1 row; final row done under B token. This validates the SQL fencing behavior in SQLite, not the full Cloudflare Workers runtime. No production data was used.


## TIM WinnerState audit and Channel v48 status endpoint — 2026-12-06 17:25Z

### TIM occurrence winner semantics reviewed
- New occurrence key is `[destination chat, source channel, source message, record ID]`; a new scheduled source message creates a new occurrence rather than reusing a permanent year/record key.
- `occurrence_winners.occurrence_id` primary key plus `INSERT OR IGNORE` makes first claim atomic. Same message can retry only while reaction state is pending; a different message cannot take over. Legacy winner bridge copies existing winners as delivered, preventing surprise re-awards.
- `markReactionDelivered` currently returns a generic success object without reporting affected-row count. Caller only invokes it for the claimed winner after Telegram reports success; no concrete unsafe path found. Track as a minor observability/defensive-hardening item, not a reason for production migration.
- Moderation's outer catch returns HTTP 200 / `moderation:"skipped"` on unexpected failures. This is deliberate fail-open behavior in the current source but can skip moderation for that message. No semantic change made; needs an explicit policy choice.

### Channel v48 read-only reconciliation endpoint
- Added `GET /admin/status?date=YYYY-MM-DD&slot=1..3` guarded by the existing `CHANNEL_ADMIN_SECRET` via `X-Channel-Admin` header.
- Reads one exact slot row from `ChannelSendState.status`; exposes state and bounded stored detail to an authenticated operator only. It does not mutate rows, release claims, retry, or send Telegram messages. Invalid date/slot is rejected; responses use `cache-control: no-store`.
- GitHub candidate `workers/wordlake-channel-v48-candidate.js`, blob `33dcec63d7c92571da0f9082d81210c335dad408`.
- Cloudflare v48 staged `5bebb6f5-777e-4bb5-ac9c-f9b2f18ac45a`; read-after-write confirms fetch + scheduled handlers, SQLite `ChannelSendState` export and both inherited secret bindings. Production remains v42 100%; cron `*/5 * * * *`. No deployment or live send.
- v48 has no preview URL. Runtime authorization and status response remain unverified; do not mark as runtime-tested or promote.


## TIM webhook moderation exception diagnostics — v41, 2026-12-06 17:30Z

### Finding G — moderation failures were silent
The outer moderation catch deliberately returned HTTP 200 / `moderation:"skipped"` so Telegram would not retry the update and repeat moderation side effects. However, the exception itself was neither logged nor persisted, so an unexpected moderation skip could be invisible.

### Safe additive fix
- Catch now emits `TIM_MODERATION_SKIPPED` with chat ID, message ID and bounded exception text.
- Stores a 24-hour `diag/last_moderation` record in existing `TIM_STATE` KV; a diagnostic-write failure is separately logged.
- Preserves existing fail-open HTTP 200 semantics and moderation action behavior. No change to deletion, restrictions, allow-list, or winner processing.
- GitHub commit `5da80a30c8d895f8476b25cf269db0f0cb516572` (blob `eab6b930c12cf919b3a8106f776103fb26e3794f`). Cloudflare v41 staged `c1da0f66-5b8f-46b6-ab11-dce4e546c367`.
- Read-after-write verified fetch handler, `WinnerState` SQLite export, original TIM KV and DO namespaces, source channel ID and inherited secrets. Production remains v31 99% / v36 1%; v41 staged only, no preview, no live webhook changes.

### Active occurrence lifecycle note
The code intentionally closes an earlier occurrence when its answer is present in the reveal prefix of a later post. Do not replace this with blanket closure on every new post: that could invalidate challenges still open for answers. Slot-3/no-reveal lifecycle needs a separate product-rule decision and occurrence-to-slot mapping before any change. No live state was inspected or changed.


## Channel v49 correction — 2026-12-06 17:33Z
- Static review found v48 /admin/status date regex had one extra escaped backslash, preventing valid dates from matching. Corrected before production rollout.
- v49 now uses /^\\d{4}-\\d{2}-\\d{2}$/ and validates the date by parsing UTC then requiring toISOString().slice(0,10) === input. This rejects impossible dates such as February 31 as well as malformed strings. 400 response is no-store.
- GitHub candidate workers/wordlake-channel-v49-candidate.js, commit 980d3f938364c340479718900996b7bfee2d509f, blob e99085cfce4a30807dafb372459e06df55a43c0a.
- Cloudflare v49 staged aab58952-468a-415a-b4fe-9ee11dbc13cf; read-after-write confirms fetch + scheduled handlers, ChannelSendState SQLite export and inherited admin/bot secret bindings. Production remains v42 100%, cron unchanged. No test-send or live status call; no deployment.


## Channel v50 — bounded Telegram 429 retry — 2026-12-06 17:35Z
- Added additive Durable Object SQLite migration for retry_after_at and retry_window_until; checks PRAGMA table_info before ALTER TABLE.
- markRejected classifies only Telegram error_code 429 with explicit retry_after 1..3600 seconds as retry_wait. All other Telegram rejections remain rejected.
- claim reclaims retry_wait only after retry_after_at and before retry_window_until. The retry window is one hour from rejection; the scheduled handler itself only runs in the original Kyiv slot hour. If the slot hour is missed, next later claim expires the row to rejected; it cannot send the missed post on a later day.
- Network/transport uncertainty remains unknown_outcome and is never automatically retried. Pre-send failures retain release behavior.
- Isolated SQLite check: schema migration successful; retry_wait not claimable before retry_after; one claim succeeds after retry_after; expired retry window becomes rejected. Not a live Cloudflare runtime test.
- GitHub candidate workers/wordlake-channel-v50-candidate.js, commit 035980ecdc50c30feddaaf593b0043470fb253bc, blob ac128d1d4b394e239b044c3de3d8fabbe16d2614. Cloudflare v50 staged 159dae06-8197-48fb-9569-c6f03d3c9e2b.
- Read-after-write confirms fetch + scheduled handlers, ChannelSendState SQLite export and inherited CHANNEL_ADMIN_SECRET / CHANNEL_BOT_TOKEN bindings. Production remains v42 100%; cron */5 * * * *. No deployment, live send, or durable state mutation.


## TIM v42 — Telegram error telemetry and reaction state fencing — 2026-12-06 17:40Z
- Shared telegram() helper logs bounded metadata for Telegram `ok:false`, HTTP non-2xx, and non-JSON responses: method, HTTP status, error code, description truncated to 300 chars. Request payloads, message contents, tokens and secrets are not logged. Non-JSON response returns structured `ok:false` to existing callers.
- `markReactionDelivered` now uses `UPDATE ... RETURNING`; only the matching occurrence/message in pending state can transition to delivered. Webhook returns retryable 500 if persistence reports no matching transition. Telegram `setMessageReaction` is idempotent; repeat delivery for the same pending winner message remains safe.
- Isolated SQLite check: first transition succeeds, second transition is rejected as no pending row. This is not live Cloudflare webhook verification.
- GitHub candidate workers/wordlake-tim-v42-candidate.js, commit ccf743f1c5f0cd470d80eb6d056706a51ad11e62, blob e3be42457d94c918af397747afc14c5b6b9d023c. Cloudflare v42 staged 20e982bf-bca6-4aa0-a80a-0a80c9e34020.
- Read-after-write confirms fetch handler, WinnerState SQLite export, source ID -1005644412161, unchanged TIM_STATE and WINNER_STATE namespace IDs and inherited secret binding names. Production remains v31 99% / v36 1%. No rollout, webhook call, Telegram send, or live DO write.


## Consolidated TIM v43/v44 and Channel v51 — 2026-12-06 17:47Z

### TIM v43 command paths
- `/start`, `Тест Тима`, `Проверка прав Тима`, admin-denial and admin-diagnostic messages now check Telegram send results. Explicit 429 returns webhook 503 with retry_after; no retry for permanent rejection. Permission lookup failure no longer disappears in an empty catch; it returns a clear error report. Candidate commit a26a8086cc9d4c99f3df4cc0899b8dbaccb1361c, blob 21b58991cb9dd1c3f535c736076a2d5643845ed2; Cloudflare v43 `06e623f7-e0b7-49a4-9e21-ca37990f7bd7`.

### TIM v44 occurrence lifecycle
- Manifest includes 365 sequence entries per slot. The previous slot-3 behavior had no answer reveal; relying only on answer text appearing in the next post meant 19:00 occurrences could stay active indefinitely. TIM now loads the annual manifest alongside the answer indexes and attaches `slot` + `sequence_index` to each record.
- On activation of a new record, TIM closes all older active occurrences from the same slot. It does not close 09:00/14:00 when 19:00 arrives. This gives all three slots a next-day expiry and prevents stale answers from colliding with current tasks while preserving the deliberate no-reveal behavior for 19:00.
- Static scan of 1095 manifest records: 365 per slot; 236 duplicate exact-answer groups globally, 103 cross-slot groups across different sequence days, zero cross-slot duplicate exact answers at the same sequence index. Normalization used NFKC, lowercase, collapsed whitespace and edge punctuation trimming. Isolated SQLite check verified only same-slot older rows close and the other two slot rows remain active.
- Annual manifest path is cycle-specific and must be updated on the next annual rollover.
- Candidate commit 6fd4cf35328535a743b44e3c5a6ce925280f9950, blob 378ca17e857c6c2405590848bceefbaf0e6b779a; Cloudflare v44 `fd8c6018-301c-40bb-89ef-eb566aed82a5`.

### Channel v51 retry boundary
- v50 could leave retry_wait if retry_after occurred after the final five-minute tick inside the same Kyiv slot hour. v51 computes the last scheduled cron tick that still belongs to the original Kyiv date/hour. A retry is allowed only when retry_after is no later than that tick; otherwise status becomes terminal rejected immediately.
- Isolated SQLite check: pre-deadline no claim; after retry_after and within the final tick one claim succeeds; a retry_after beyond the slot window is rejected immediately. No late next-day send.
- Candidate commit f3fbe94ce50f2c433053458400edb730fd16060c, blob 20697871793b5aae7459f4883d13226d01c58038; Cloudflare v51 `c0e99b1f-bf18-43ff-88fd-e7598ffb1d21`.

### Cloudflare verification and guardrails
- Read-after-write confirms TIM v44 bindings and WinnerState SQLite export; Channel v51 bindings, fetch/scheduled handlers, ChannelSendState SQLite export. Production stays TIM v31 99% / v36 1%; Channel v42 100%, cron `*/5 * * * *`. No live webhook, live send, DO data mutation, or deployment.


## Channel v52 — 4xx versus ambiguous 5xx — 2026-12-06 17:48Z
- v51 retry policy retained. v52 now classifies explicit Telegram 4xx (including 429) as definite rejection; 429 may enter retry_wait only if retry_after fits a later five-minute tick inside the original Kyiv slot hour. Other 4xx remain rejected.
- HTTP/API 5xx and unknown response codes are ambiguous, persisted as unknown_outcome, and not retried automatically because the remote send may have succeeded.
- Candidate commit 28143cedf3d833fb73cf7eaf1d11691c23a7c834, blob 31e9cd55bc9f554565d1d80424a68b144351b8ec; Cloudflare v52 staged d98830e7-73e9-4a55-965b-cdcead0e674a. Production Channel v42 100%, no deployment.


## Preview/runtime validation boundary — 2026-12-06 17:55Z
- Preview URLs setting is enabled and GET-verified for both Workers after explicit user approval. No production rollout, traffic split change, cron change, webhook invocation, or Telegram send.
- Candidate v44/v52 still have no version URL (`has_preview:false`). Current Cloudflare documentation says Version URLs are not generated for Workers implementing Durable Objects. Use Cloudflare Workers Previews with isolated DO state/resources for actual runtime validation; never attach production state or production Telegram credentials to a test deployment.
- Cloudflare Previews API lists no existing previews for either Worker. Runtime tests remain pending until isolation is configured and verified.


## Isolated Cloudflare Previews — 2026-12-06 18:02Z
- TIM v44 and Channel v52 candidates were uploaded to separate Cloudflare Preview resources, each created with `ignore_base_config:true`. The only configured exports are isolated SQLite DO classes (`WinnerState`, `ChannelSendState`); deployment readback contains no production `env`, bindings, or migrations.
- Preview URLs: TIM `https://runtime-validation-2026-12-06-wordlake-tim.varta-fligel.workers.dev`; Channel `https://runtime-validation-2026-12-06-wordlake-channel.varta-fligel.workers.dev`. Deployment-pinned URLs are recorded in `CONTINUATION_CHECKPOINT_2026-12-06.md`.
- API read-after-write confirms deployment records. HTTP invocation could not be completed from the current tool sandbox, so this is deployment verification, not runtime endpoint verification. No Telegram send/webhook/admin test-send and no production rollout.


## Runtime QA update — 2026-12-06 18:00Z
- TIM v44 Preview `/health`: HTTP 200; expected absent bot token, KV and DO bindings because this Preview intentionally has no production bindings.
- Channel v52 Preview `/health`: HTTP 200; manifest cycle and record counts correct. `/preview` exposed mismatch between numeric code slot and manifest time-string slot. v53 fixes mapping `1 -> 09:00`, `2 -> 14:00`, `3 -> 19:00`; invalid slot now throws explicit validation error.
- v53 source commit `93964d4ec02766788d3ca7a6a74e8d3317f4ae48`; isolated Preview deployment #2 `2f554638-d4e9-4ec2-9c9b-5363db2ea87e`. Preview `/health` 200. Full `/preview` retest pending due Browser Rendering rate limit. No Telegram send/webhook/admin test-send or production rollout.


## Channel formatter and slot lifecycle runtime QA — 2026-12-06 18:03Z
- Audited all 1095 localized answer-index records: every RU and UK body already has the CTA. Formatter's second CTA was redundant; removed in v54 (`fe7e23be5de5286516e2e57a49fe1b504737ab47`).
- v54 Preview deployment #3: `1e6ecb37-4863-4ab3-807f-13bed5773761`. Runtime tests: 2026-12-06 and 2026-12-07 preview endpoints both HTTP 200, all three slots generated in RU/UK. 2026-12-07 test confirms previous answer reveal for 09:00/14:00 and no reveal for 19:00.
- Boundary-day test was deferred after Cloudflare Browser Rendering returned HTTP 429 with 10-second Retry-After. No sends or production changes.


## Final cycle boundary check and production invariance — 2026-12-06 18:04 UTC
- Channel v54 `/preview?date=2027-12-05` (last day of the configured annual cycle) returned HTTP 200 and generated all three slots in RU/UK. Prior-day reveal appears for slots 09:00 and 14:00; slot 19:00 remains without a reveal, consistent with slot lifecycle rules.
- Re-read production deployment records after all Preview work: TIM production remains v31 99% / v36 1%; Channel production remains v42 100%. Channel cron remains `*/5 * * * *`; TIM has no cron schedule. No production deployment or traffic split was changed.
- Preview-only work has not invoked Telegram, `/telegram/webhook`, or `/admin/test-send`.

- Negative boundary test: v54 `/preview?date=2027-12-06` (one day after the annual cycle) returned HTTP 422 and generated no post, so content outside the cycle is not silently reused.


## TIM additional QA and v45/v46 — 2026-12-06 18:12Z
- Isolated SQLite state-transition tests 6/6 pass: lease concurrency, duplicate-done idempotency, stale owner fencing, single winner, pending reaction retry, and one-time reaction delivery transition.
- v45 fixes delayed/out-of-order older source forwards reopening a same-slot challenge. 5/5 sequence regression cases pass. Source commit `a06a512694940d0b411349bbf42e682dc5a10480`; Preview deployment #2 `088b9394-0c1f-407b-bd24-81b5c47e7097`.
- v46 pins answer indexes + annual manifest to immutable Git commit `a06a512694940d0b411349bbf42e682dc5a10480`, avoiding mutable `main` drift. All four file blob SHAs match pinned revision. Source commit `7829abea1e6346bcdbe5293f16a55cf1e31350e4`; Preview deployment #3 `7e72850c-bbad-415f-906f-5eab10a10e47`; `/health` 200.
- Preview deliberately has no production KV, bot/webhook secrets, source channel binding, or production DO namespace. Thus live webhook and DO method invocation remain unverified. No Telegram side effects or production rollout.


## Consolidated final verification after TIM v46 staging — 2026-12-06 18:16 UTC
- Re-read Cloudflare production deployment and schedule records: TIM production deployment `7bba7e2f-bf26-479a-91df-f890f6c9ff2e` remains v31 `99%` / v36 `1%`; Channel production deployment `4bde58ae-4db0-49e6-9cc6-fd6fa78a8e58` remains v42 `100%`; Channel cron remains `*/5 * * * *`. No production split, version, or schedule changed.
- Re-audited immutable TIM v46 bank revision: 1095 bank records, 1095 manifest records; exactly 365 entries each for `09:00`, `14:00`, `19:00`; zero duplicate IDs, zero missing bank/manifest counterparts, zero unscheduled bank records, zero missing RU/UK bodies, zero exact-match records without an answer.
- TIM v46 Preview `/health` is HTTP 200 and reports expected isolated flags (`bot_configured:false`, KV unavailable, WinnerState binding unavailable). This confirms code deploy/health only; it does not claim live Telegram/DO functionality.


## FINAL TIM runtime/storage validation — 2026-12-06 18:20 UTC — audit closure
- Completed isolated runtime binding setup for the TIM Preview only. Created empty KV namespace `wordlake-tim-preview-isolated-2026-12-06`, ID `c5312cdc08854b4a9a9c1e5f76321211`; attached it as `TIM_STATE` to Preview deployment #4 `a68fc27a-3ab1-412c-80bb-232c97fc6ff5`. Attached `WINNER_STATE` to the Preview-local `WinnerState` Durable Object namespace `fdd8ad977b264a4b8a19480c4000c017`. Deployment metadata read-after-write confirms exactly these two bindings; no Telegram token, setup key, webhook secret, source channel ID, production KV, or production DO namespace attached.
- TIM Preview #4 URL `https://a68fc27a-wordlake-tim.varta-fligel.workers.dev`; `/health` HTTP 200 reports `state_storage=cloudflare-kv`, `winner_storage=durable-object-sqlite`, `bot_configured=false`.
- Verified actual isolated KV persistence: wrote probe value, read back exact `isolated-ok`, then deleted it.
- Verified Preview-local Durable Object SQL runtime using dedicated QA actor `qa-final-20261206`: constructor created all five expected tables; `telegram_updates.lease_token` migration column exists; exercised processing lease insert/read, stale lease-token conditional completion returns zero rows, current token completion returns exactly one row and persists `done`; occurrence/winner insert is unique (second claimant insert ignored); reaction `pending -> delivered` succeeds once and second transition returns zero rows. Test rows were deleted afterward; read-back confirmed no QA rows remain. Separate earlier isolated SQLite harness remains 6/6 pass and same-slot ordering regression 5/5 pass.
- This completes the final isolated TIM storage/runtime stage. Telegram webhook POST and real Telegram API failure/429 behavior were deliberately not invoked: Preview has no Telegram token, webhook secret, or source channel binding, and no real messages were sent. Thus Telegram transport integration is not claimed as runtime-verified; code paths were reviewed and remain isolated from production.
- Production safety rechecked: TIM v31 99% / v36 1%; Channel v42 100%; Channel cron `*/5 * * * *`. No production rollout, traffic split change, live webhook setup, test-send, or Telegram side effect. Channel v54 preview QA remains passed as recorded above.
- Audit closure: no additional planned stage remains. Only real Telegram credential-backed integration is outside the safe isolated test boundary; it is not a prerequisite to declare the code/data QA complete, but must be described as not live-tested.


## Production rollout completed — 2026-12-06 18:20 UTC

User explicitly authorized production promotion. Cloudflare traffic was switched to the audited versions:
- `wordlake-tim`: deployment `ee3231be-aa8c-4d6e-b11b-1070400e28ad`; version `fd8c6018-301c-40bb-89ef-eb566aed82a5` (version 44; audited TIM v46 candidate); traffic 100%.
- `wordlake-channel`: deployment `c35b1288-54dd-44fe-8f40-e9fd95a3cfb6`; version `d98830e7-73e9-4a55-965b-cdcead0e674a` (version 52; audited Channel v54 candidate); traffic 100%.

Post-deployment production health checks returned HTTP 200. TIM reports bot configured, Cloudflare KV state available, Durable Object SQLite winner storage available. Channel reports bot token configured, annual manifest cycle 2026-12-06..2027-12-05, 1,095 records (365 per each of 09:00, 14:00, 19:00), and send-state storage available. Channel cron remains `*/5 * * * *`. Production secret bindings and TIM production KV/DO bindings were retained; no test message, webhook setup, or forced send was executed.

The production rollout is complete. Live Telegram delivery itself was not forced as a test; normal scheduled/webhook traffic will exercise the deployed paths.
