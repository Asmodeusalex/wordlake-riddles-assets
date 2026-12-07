# WORDLAKE channel scheduler incident — 2026-12-07

## Incident
The annual channel content did not publish at the expected 09:00 or 14:00 Kyiv slots.

## Root causes confirmed in production
1. The original deployed Worker had a provisioned SQLite Durable Object namespace for `ChannelSendState`, but the active Worker version did not declare the class in its `exports` configuration. The scheduled handler checks `ctx.exports.ChannelSendState` and returned early when it was unavailable.
2. The Worker had no `CHANNEL_ID` binding. The send helper therefore fell back to `@wordlake` instead of the configured channel ID.
3. A second, independent code defect remained after the first repair: the annual manifest stores `slot` as a time string (`"09:00"`, `"14:00"`, `"19:00"`), while `getRecord(date, slot)` compared that field to numeric slot IDs (1, 2, 3). Consequently, the scheduled handler could claim a slot but `makePost()` failed with “No manifest record for … slot …” before any Telegram request. This explains the missed 09:00 and 14:00 posts after the first deployment.

## Repairs applied
- Added the SQLite Durable Object export `ChannelSendState` and the default Worker export.
- Added plain-text binding `CHANNEL_ID=-1005644412161`.
- Preserved the existing `CHANNEL_ADMIN_SECRET` and `CHANNEL_BOT_TOKEN` bindings.
- Corrected the annual manifest cycle to start on **2026-12-07** and end on **2027-12-06**. The manifest still contains 1,095 records: 365 for each of the 09:00, 14:00, and 19:00 slots.
- Fixed the slot lookup in production: numeric scheduler slots are now mapped to `"09:00"`, `"14:00"`, or `"19:00"` before matching the manifest.
- Retained the existing five-minute cron schedule: `*/5 * * * *`.

## Production deployments
### Initial configuration repair
- Deployment ID: `ffa3aa03-3572-4e74-af02-a68d362fea33`
- Version ID: `2573c92c-c423-422d-a17a-8f3d7c454d76`
- Deployed: 2026-12-07 08:15:34 UTC

### Slot lookup hotfix
- Deployment ID: `7eaa6e13-5e93-4bae-804b-9361abbd6656`
- Version ID: `498f9487-5abb-4c2d-a440-3e173a97c865`
- Version number: 54
- Deployed: 2026-12-07 12:48:25 UTC
- Traffic allocation: 100%

## Verification and limits
- Cloudflare settings confirm both original secret binding names remain present, plus the channel ID binding.
- Version 54 confirms the `ChannelSendState` SQLite Durable Object export and the default Worker export.
- The cron trigger remains configured for every five minutes.
- The GitHub manifest contains 1,095 records and the first-day slot records use time-string slot values.
- The production Worker source now maps numeric slot IDs to those time strings before lookup.
- No test post or manual catch-up post was sent.
- The Cloudflare Worker settings currently show observability/log persistence disabled, so persisted execution logs were not available for the missed runs. Successful Telegram delivery is not yet confirmed; it must be verified from an actual production channel post after the hotfix.
