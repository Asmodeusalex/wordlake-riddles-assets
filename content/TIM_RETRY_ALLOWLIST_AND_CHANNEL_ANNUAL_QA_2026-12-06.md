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
