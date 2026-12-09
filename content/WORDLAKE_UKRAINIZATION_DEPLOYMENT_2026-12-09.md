# WORDLAKE — Ukrainian outbound messaging deployment — 2026-12-09

## Scope

This checkpoint records the production language-only changes to the public Channel Worker and the TIM riddle bot. The Mini App / `wordlake-transfer` notification pipeline is explicitly **not yet changed**; it remains on its previous production version until the exact deployed source for version 184 can be recovered and safely patched.

The game UI locale remains user-selectable (RU/UK). These changes affect outbound messages only.

## Production deployments

| Service | Previous active version | New active version | Deployment | Traffic |
|---|---|---|---|---:|
| `wordlake-channel` | 55 — `0df47916-58de-4993-97b4-5dccde4eaae6` | 56 — `52249da4-e140-42b9-94aa-59c98e85a73c` | `dc23b162-d24b-48f5-beb5-72d7f86c3290` | 100% |
| `wordlake-tim` | 46 — `16aa1ada-2ef2-465f-a6d3-9a0cfc12f0ce` | 47 — `8cbfaefe-0f94-4df3-bc53-d5cee50d708c` | `9e24bccd-e578-4e26-8bea-682e5160967d` | 100% |

Cloudflare read-after-write confirmed each new version receives 100% of traffic.

## Changes

### Channel v56
- Scheduled public posts now force `uk`, rather than following `CHANNEL_LANGUAGE` and falling back to Russian.
- Protected admin test sends also force `uk`.
- Inline CTA labels changed to Ukrainian: `Чат каналу`, `Грати 📖`.
- Bilingual source records and preview payload remain intact; the preview endpoint is not a public publication path.

### TIM v47
- Ukrainianized the private `/start` response.
- Ukrainianized test-command replies, admin diagnostics, permission reports, winner-state reports, and moderation notices/reasons.
- Russian command phrases that users already type were intentionally left as accepted input triggers; command behavior is unchanged.
- Answer matching, annual bank loading, automatic-forward handling, webhook/update lease flow, winner Durable Object, and moderation decisions were not modified.

## Binding and state preservation

- Channel: retained both `secret_text` bindings, `CHANNEL_ID`, the `ChannelSendState` SQLite Durable Object export, compatibility date, and usage model.
- TIM: retained all three `secret_text` bindings, `TIM_SOURCE_CHANNEL_ID`, `TIM_STATE` KV namespace, `WINNER_STATE` Durable Object namespace/export, compatibility date, and usage model.
- No D1/KV data, Telegram webhook settings, player locale, player progress, purchases, balances, timers, or game UI settings were changed.

## Rollback points

- Channel rollback: version 55, `0df47916-58de-4993-97b4-5dccde4eaae6`.
- TIM rollback: version 46, `16aa1ada-2ef2-465f-a6d3-9a0cfc12f0ce`.

## Verification and limits

- Confirmed via Cloudflare deployment read-after-write: v56 and v47 are both active at 100%.
- Upload responses confirmed expected binding names, KV namespace IDs, and Durable Object namespaces/exports were retained.
- No test publication or unsolicited Telegram message was sent during deployment. Live Telegram presentation should be confirmed on the next natural scheduled post or user-triggered bot interaction.
- Mini App notifications are still pending. Production `wordlake-transfer` remains on version 184 (rollback baseline). Version 185 source is the latest uploaded source but is not assumed safe to redeploy. The version-specific Cloudflare endpoint exposes metadata/ETag but not the historical module source. Do not deploy a reconstructed or guessed Worker source. Recover exact v184 source from an archived project artifact or backup, then patch only outbound notification localization while preserving the production D1/KV bindings and all gameplay behavior.
