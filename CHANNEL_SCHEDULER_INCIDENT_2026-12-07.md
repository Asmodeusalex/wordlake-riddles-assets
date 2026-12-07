# WORDLAKE channel scheduler incident — 2026-12-07

## Incident
The annual channel content did not publish at the expected 09:00 Kyiv slot.

## Root causes confirmed in production
1. The deployed Worker had a provisioned SQLite Durable Object namespace for `ChannelSendState`, but the active Worker version did not declare the class in its `exports` configuration. The scheduled handler checks `ctx.exports.ChannelSendState` and returned early when it was unavailable. This prevented the scheduler from claiming or sending any scheduled slot.
2. The Worker had no `CHANNEL_ID` binding. The send helper therefore fell back to `@wordlake` instead of the configured channel ID.

## Repairs applied
- Added the SQLite Durable Object export `ChannelSendState` and the default Worker export.
- Added plain-text binding `CHANNEL_ID=-1005644412161`.
- Preserved the existing `CHANNEL_ADMIN_SECRET` and `CHANNEL_BOT_TOKEN` bindings by inheriting them from the latest version.
- Corrected the annual manifest cycle to start on **2026-12-07** and end on **2027-12-06**. The manifest still contains 1,095 records: 365 for each of the 09:00, 14:00, and 19:00 slots. Sequence index 1 is now the first day of the cycle.
- Retained the existing five-minute cron schedule: `*/5 * * * *`.

## Production deployment
- Worker: `wordlake-channel`
- Deployment ID: `ffa3aa03-3572-4e74-af02-a68d362fea33`
- Version ID: `2573c92c-c423-422d-a17a-8f3d7c454d76`
- Deployment allocation: 100%
- Deployed: 2026-12-07 08:15:34 UTC

## Verification and limits
- Cloudflare settings confirm both original secret binding names remain present, plus the new channel ID binding.
- Cloudflare confirms the latest deployment is allocated to 100%.
- The cron trigger remains configured for every five minutes.
- The manifest update was committed and the first-day record IDs were checked against the answer indexes.
- No test post or manual catch-up post was sent. Telegram delivery must be confirmed by an actual scheduled production post; the next scheduled slots after this repair are 14:00 and 19:00 Kyiv time.
