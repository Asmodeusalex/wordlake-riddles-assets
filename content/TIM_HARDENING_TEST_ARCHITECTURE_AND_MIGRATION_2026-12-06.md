# WORDLAKE TIM — hardening test architecture and migration design — 2026-12-06

## Purpose and scope
This document turns the live v31 source audit into a testable, staged implementation plan. It covers only `wordlake-tim` and its existing `WINNER_STATE` Durable Object. It does not authorize a production change.

## Baseline source facts
The deployed v31 source currently:
- validates the Telegram webhook secret before parsing the update;
- logs `update_id` but does not deduplicate it;
- accepts an automatic forward when `is_automatic_forward === true`, but does not require an origin object and does not compare `forward_origin.chat.id` to a configured ID;
- exposes unauthenticated `GET /diagnostics`;
- activates by permanent bank record ID (`item.id`);
- stores one winner per permanent challenge ID;
- returns `is_winner=true` again for a retry of the same user/message pair, so the webhook repeats `setMessageReaction`;
- commits winner state before the Telegram reaction, then returns HTTP 500 if the reaction fails.

## New isolated artifacts
- `tools/test-tim-hardening-state-machine.mjs`: executable Node reference model for source allow-list, update leases, occurrence IDs, policy fail-closed behavior, ambiguity, winner uniqueness and reaction retry state.
- `tools/test-tim-normalizer-conformance.mjs`: test copy of the deployed normalizer and phrase-boundary function.
- `tools/test-tim-matcher-candidates.mjs`: candidate fixture checks for the three curated batches.
- `TIM_MATCHER_CANDIDATE_COLLISION_AUDIT_2026-12-06.md`: 14 normalized cross-record collision keys.

The hardening harness is a reference model, not an import of the deployed Worker and not proof of SQLite/Telegram integration. It must be run with Node in a controlled test workspace before any production change.

## Proposed occurrence identity
Do not reuse the bank ID as the primary key of a challenge occurrence.

Use an unambiguous deterministic tuple:
`chat_id + source_channel_id + source_message_id + bank_record_id`.

The reference harness encodes each tuple component separately with `encodeURIComponent` and joins with a delimiter. A production implementation may hash the tuple if key length requires it, but must retain all four source fields for diagnostics and collision investigation.

Required properties:
- same bank record in a new channel post => new occurrence;
- same source post delivered to a different group => separate occurrence;
- same source post and group redelivered with same Telegram update => same occurrence;
- historical `active_challenge` and `winners` rows are preserved, not rewritten or deleted.

## Proposed additive SQLite schema
Keep legacy tables intact for backward compatibility. Add new tables rather than changing legacy primary keys in place.

```sql
CREATE TABLE IF NOT EXISTS telegram_updates (
  update_id TEXT PRIMARY KEY,
  status TEXT NOT NULL CHECK(status IN ('processing','completed','failed_retryable','unknown_outcome')),
  lease_until INTEGER NOT NULL,
  received_at INTEGER NOT NULL,
  completed_at INTEGER,
  attempts INTEGER NOT NULL DEFAULT 1,
  last_error TEXT
);

CREATE TABLE IF NOT EXISTS challenge_occurrences (
  occurrence_id TEXT PRIMARY KEY,
  bank_record_id TEXT NOT NULL,
  chat_id TEXT NOT NULL,
  source_channel_id TEXT NOT NULL,
  source_message_id TEXT NOT NULL,
  accepted_answers TEXT NOT NULL,
  language_codes TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  activated_at INTEGER NOT NULL,
  closed_at INTEGER
);

CREATE INDEX IF NOT EXISTS challenge_occurrences_active
  ON challenge_occurrences(active, activated_at);

CREATE TABLE IF NOT EXISTS occurrence_winners (
  occurrence_id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  message_id TEXT NOT NULL,
  claimed_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS reaction_outbox (
  occurrence_id TEXT NOT NULL,
  message_id TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('pending','sending','sent','failed_retryable','unknown_outcome')),
  attempts INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL,
  last_error TEXT,
  PRIMARY KEY(occurrence_id, message_id)
);
```

## Atomicity and side-effect rules

### Update lease
- A single atomic insert/upsert claims `update_id` as processing with a lease.
- `completed` always suppresses duplicate delivery.
- An unexpired `processing` lease suppresses concurrent delivery.
- An expired processing lease may be reclaimed and increments attempts.
- A transient failure releases/ages the lease for retry.
- Completion occurs only after required durable state and side-effect outcome are recorded.
- Retain completed IDs beyond Telegram's retry horizon; add bounded cleanup for old completed rows.

The DO is currently selected by group chat ID. Keeping update IDs in that per-chat DO is acceptable for message updates because a Telegram message update has one chat; if future webhook update types without a message are handled, define a separate stable partition key before enabling them.

### Winner and reaction
- Winner claim and insertion of a `pending` reaction outbox row must happen in one SQLite transaction.
- A different user/message cannot replace the first winner.
- A duplicate delivery of the same winning message does not create a second outbox row.
- On reaction success, mark that exact outbox row `sent`.
- On definite Telegram rejection, mark `failed_retryable` only if the error is known to be retryable.
- On timeout/connection loss where Telegram may have applied the reaction, record `unknown_outcome`; reconcile by retrying the same idempotent `setMessageReaction` call or checking the target message where supported. Never create a new winner.
- Reaction retry always targets the original winner's message ID, never the duplicate update's message.

### Exactly-once limitation
Telegram API calls and SQLite commits cannot form one distributed transaction. Therefore exactly-once delivery of every outbound effect cannot be mathematically guaranteed across a crash between Telegram accepting a call and the Worker persisting success.
- `setMessageReaction` is a same-target idempotent effect and can be retried against the stored winner message.
- `deleteMessage` and `restrictChatMember` should be treated as repeat-safe only after confirming Telegram response semantics.
- `sendMessage` is not safely exactly-once: a timeout after Telegram accepts it can cause a duplicate on retry. For uncertain outcomes, persist `unknown_outcome` and avoid blind resend; use admin reconciliation or an explicitly accepted at-least-once policy.

## Source allow-list
Before any bank fetch or challenge activation, require all of:
1. `TIM_SOURCE_CHANNEL_ID` configured and non-empty;
2. `msg.is_automatic_forward === true`;
3. `msg.forward_origin.type === 'channel'`;
4. `msg.forward_origin.chat.id` present;
5. string-normalized source ID equals configured ID.

Missing configuration fails closed. Do not infer the numeric ID from `@wordlake` or from an unverified forward.

## Diagnostics
- Public `GET /diagnostics` must return a generic 404/403 or require a dedicated secret header.
- Do not return webhook URL, last error, pending count, last message, user ID, or answer metadata publicly.
- Preserve admin-only in-chat diagnostics after verifying creator/administrator membership.
- Any retained endpoint uses `Cache-Control: no-store`.

## Matcher v2 integration boundary
- `canonical`: compare only the canonical short answer.
- `variants`: compare only the explicitly curated finite list for the current language.
- `list`, `steps`, `disabled`, unknown policies, malformed arrays and `review_required` without a supported policy all fail closed.
- Match only against the current active occurrence.
- If one submission matches more than one active occurrence in the same chat, return ambiguity and award no winner.
- Never activate the 32 current candidate records merely because candidate fixtures exist. They remain review-only until per-record editorial approval and full test coverage.

## Acceptance matrix before test deployment
1. Source allow-list: expected channel accepted; wrong/missing ID, missing origin, non-channel origin and manual forward rejected.
2. Diagnostics: unauthenticated route exposes no sensitive metadata.
3. Update IDs: first delivery claims; concurrent duplicate suppressed; completed duplicate suppressed; expired lease reclaimed; retryable failure recoverable.
4. Occurrences: same bank ID in later source post yields a new occurrence; same post/group redelivery maps to same occurrence; different group yields a distinct occurrence.
5. Winner: two simultaneous correct users produce one winner; same winning message retry does not create a second winner/outbox item.
6. Reaction: success marks sent; definite failure is retryable; uncertain timeout is not treated as definite failure; retry targets stored winner message.
7. Matcher: canonical and finite variants pass; unlisted synonyms fail; RU/UK lists isolated; list/steps/disabled/unknown fail closed; ambiguous multiple active hits produce no winner.
8. Compatibility: legacy R001 status/restore lookup remains read-only and functional; old winner rows preserved.
9. Moderation: duplicate update does not repeat delete/restrict/send side effects; uncertain `sendMessage` outcome is surfaced rather than blindly resent.

## Rollout gates
Do not edit or deploy active Worker v31 until:
- numeric source channel ID is verified from a trusted Telegram update/configuration;
- an isolated non-production Worker and separate Durable Object namespace exist;
- migration SQL is tested against a copy of the current SQLite schema and sample legacy rows;
- the Node test harnesses are run in a controlled environment;
- test Telegram group and source channel are available;
- rollback source/version and binding configuration are recorded;
- owner explicitly approves a test deployment.

## Current state
Blueprint and isolated tests only. No Worker source, bindings, secrets, KV, Durable Object data, webhook, Telegram state, production traffic, Channel Worker, Mini App or game was changed.
