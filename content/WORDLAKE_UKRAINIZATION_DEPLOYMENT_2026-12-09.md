# WORDLAKE — Ukrainian outbound messaging deployment — 2026-12-09

## Scope

This checkpoint records the production language-only changes to the public Channel Worker, TIM riddle bot, and Mini App outbound notification pipeline.

The game UI locale remains user-selectable (RU/UK). All bot-originated public channel posts, TIM user-facing replies, and Mini App notification messages are forced to Ukrainian. This does not change the language selected inside the game UI.

## Production deployments

| Service | Previous active version | New active version | Deployment | Traffic |
|---|---|---|---|---:|
| `wordlake-channel` | 55 — `0df47916-58de-4993-97b4-5dccde4eaae6` | 56 — `52249da4-e140-42b9-94aa-59c98e85a73c` | `dc23b162-d24b-48f5-beb5-72d7f86c3290` | 100% |
| `wordlake-tim` | 46 — `16aa1ada-2ef2-465f-a6d3-9a0cfc12f0ce` | 47 — `8cbfaefe-0f94-4df3-bc53-d5cee50d708c` | `9e24bccd-e578-4e26-8bea-682e5160967d` | 100% |
| `wordlake-transfer` | 184 — `64f556be-a2bd-42a7-8c65-0c6a8d9533b3` | 186 — `68416b03-78d4-4e30-9358-bee430ce67ec` | `4fc2e7e9-51e0-4eb2-b124-a00cbf38cae8` | 100% |
| `wordlake-transfer` | 186 — `68416b03-78d4-4e30-9358-bee430ce67ec` | 187 — `f2e46288-61cb-4d23-929e-1b8c56dc6991` | `31427e41-c6a1-44c4-9415-a4313b9e4ee7` | 100% |
| `wordlake-transfer` | 187 — `f2e46288-61cb-4d23-929e-1b8c56dc6991` | 188 — `3192cb84-b870-4470-ac8b-7bb1bfd1fa62` | `5f8896c0-2457-4d3b-93db-31e19734d076` | 100% |
| `wordlake-transfer` | 188 — `3192cb84-b870-4470-ac8b-7bb1bfd1fa62` | 189 — `3683078c-3ab1-44d7-9c5b-796c58f02d82` | `5bd9223f-6435-4519-816c-e66dd260c157` | 100% |

Cloudflare read-after-write confirmed all three new versions receive 100% of traffic.

## Changes

### Channel v56
- Scheduled public posts now force `uk`, rather than following `CHANNEL_LANGUAGE` and falling back to Russian.
- Protected admin test sends also force `uk`.
- Inline CTA labels changed to Ukrainian: `Чат каналу`, `Грати 📖`.
- Bilingual source records and preview payload remain intact; preview/test behavior is not a public publication path.

### TIM v47
- Ukrainianized the private `/start` response.
- Ukrainianized test-command replies, admin diagnostics, permission reports, winner-state reports, and moderation notices/reasons.
- Russian command phrases that users already type were intentionally left as accepted input triggers; command behavior is unchanged.
- Answer matching, annual bank loading, automatic-forward handling, webhook/update lease flow, winner Durable Object, and moderation decisions were not modified.

### Mini App notifications — wordlake-transfer v186/v187
- Recovered the complete uploaded v185 module set from Cloudflare's current content endpoint (8 ES modules; all modules retained in v186).
- The worker's build identifier remains `3.04`.
- `notifyFormat200` now always selects the Ukrainian template/headline/greeting (`uk=true, l=1`), regardless of `players.state.locale`.
- The normal notification dispatcher now passes `true` to the Telegram sender, including the inline play button.
- The queued test-notification path now sends Ukrainian text and passes `true`.
- v187 additionally forces the private Telegram `/start` and `/paysupport` response path to Ukrainian; it no longer follows the Telegram client's `language_code`. The Russian fallback strings remain unreachable behind the fixed `uk=true` branch. Input commands and payment-support storage are unchanged.
- v188 forces Telegram Stars invoice titles/descriptions and the pre-checkout failure message to Ukrainian. The invoice amounts, Stars prices, SKUs, order approval, receipts, and purchase state are unchanged.
- v189 corrects Ukrainian quantity declension in invoice descriptions for diamonds, hints, hammers, and rockets (e.g. 1 підказка, 2 підказки, 5 підказок). This changes only copy, not quantities or prices.
- Notification queues, selection logic, timing windows, rate limits, attempt caps, retry handling, 429 gate, deduplication, and message accounting were not changed.
- The game UI locale remains unchanged; player state and `players.locale` were not rewritten.

## Version 185 incident and binding restoration

- v185 (`2307f2af-5429-4e10-92a7-e6ef8fbb4d52`) was briefly deployed at 100% on 2026-12-04 22:40:17 UTC.
- The deployment history shows rollback to v184 at 2026-12-04 22:42:02 UTC (about 104 seconds later).
- v185 version metadata contained only the `BOT_TOKEN` secret binding. It lacked the production D1 `DB`, KV `TRANSFER`, and `STARS_ENABLED=true` bindings present in v184.
- v186 explicitly restores the exact v184 production binding configuration while applying only the three notification-language edits to the v185 uploaded source.
- The rollback point v184 remains retained and available.

## Binding and state preservation

- Channel: retained both `secret_text` bindings, `CHANNEL_ID`, the `ChannelSendState` SQLite Durable Object export, compatibility date, and usage model.
- TIM: retained all three `secret_text` bindings, `TIM_SOURCE_CHANNEL_ID`, `TIM_STATE` KV namespace, `WINNER_STATE` Durable Object namespace/export, compatibility date, and usage model.
- Mini App: v186 has `BOT_TOKEN` (`secret_text` retained), D1 `DB` = `wordlake-tg` (`bf2bb35b-24fe-4ded-9289-dc60c48a3b48`), KV `TRANSFER` = `940f29f8d90746969ba86f22a353448c`, and `STARS_ENABLED=true`; compatibility date `2026-11-30`, usage model `standard`.
- No D1/KV records, Telegram webhook settings, player locale, player progress, purchases, balances, timers, or game UI settings were edited.

## Rollback points

- Channel rollback: version 55, `0df47916-58de-4993-97b4-5dccde4eaae6`.
- TIM rollback: version 46, `16aa1ada-2ef2-465f-a6d3-9a0cfc12f0ce`.
- Mini App rollback to previous Ukrainian payment/command release: version 188, `3192cb84-b870-4470-ac8b-7bb1bfd1fa62`.
- Mini App rollback to previous Ukrainian notification release: version 186, `68416b03-78d4-4e30-9358-bee430ce67ec`.
- Mini App original production baseline: version 184, `64f556be-a2bd-42a7-8c65-0c6a8d9533b3`.

## Verification

- Cloudflare upload of v186 succeeded with all 8 original modules and reported startup compilation time of 212 ms.
- Static module syntax check passed after the three exact notification-language edits.
- A unit test executed the actual production formatter with all 12 notification types; for both RU and UK player states, each generated headline, body, and button was Ukrainian and the outputs were identical.
- A mocked queued test notification with `state.locale='ru'` produced the Ukrainian message `🔔 Тест сповіщень WordLake. Твій наступний рівень — 13.` and passed the Telegram language flag `true`.
- The actual `notifyDispatch196` function was exercised with mocked D1/Telegram dependencies and an RU player state; it selected a Ukrainian headline, body, and `🎮 Продовжити гру` button, passed `true` to the sender, and completed one simulated send without retry.
- Read-after-write confirmed v186, v187, v188, and finally v189 at 100%; v189 has all four production bindings present.
- Static audit confirmed the only remaining `starLang034` occurrence is its unused helper definition; invoice creation, `/start`, `/paysupport`, pre-checkout failure, and all notification sends no longer choose Russian based on a player's or Telegram's locale.
- Invoice text was executed against quantity cases 1, 2, 5, 11, 21, and 22; all four Ukrainian noun families returned the correct singular/few/many forms.
- Static audit confirmed both Telegram `sendMessage` command responses (`/start`, `/paysupport`) now use `uk=true`, with no Telegram-language selection in that branch.
- Read-only D1 inspection confirmed notification tables exist and existing sent queue/attempt records remain intact; no rows were modified by inspection.
- Cloudflare Cron schedule remains `*/5 * * * *`; no schedule settings were changed.
- A real notification has not been sent solely to test wording. The next naturally scheduled eligible notification is the live end-to-end confirmation.
- No unsolicited Telegram test message was sent.
