# WORDLAKE — Pages deployment discovery — 2026-12-06

## Discovery
Cloudflare Pages account inventory contains a project named wordlake:
- Production domain: https://wordlake.pages.dev
- Production branch: main
- Latest production deployment: be7488b4-f2db-4931-9e93-38f8c8a7c632
- Deployment timestamp: 2026-11-30 23:57:49 UTC
- Deployment stage: deploy / success
- Trigger metadata: ad_hoc, branch main, empty commit hash and commit message.
- Project uses Pages Functions.
- D1 binding named DB is configured for production. No database rows or user data were read.
- The production project configuration lists a BOT_TOKEN secret binding; its value was not read.

## Historical preview deployments
- Latest preview: 6f2b4b85-64fa-4aff-a86f-e99dec701f5d, branch wordlake-070-proxy-test, success, 2026-11-30 23:57:26 UTC.
- Earlier preview branches include wordlake-static-066-retry and wordlake-066-recovery; some earlier preview/production attempts failed.
- This is evidence that the app was deployed through Pages and that the last production deployment is from 2026-11-30. It is not proof that this is the newest source or the correct current release.

## Access limitation
The Pages project refers to a generated production script name pages-worker--25467198-production, but that name is not present as a normal account Worker script in the Workers Scripts API (404). Do not interpret this as a missing Pages deployment; Pages owns its generated runtime. Continue using Pages deployment/project endpoints and the connected GitHub source metadata to locate its source.

## Next verification
1. Inspect Pages deployment metadata and connected source settings to identify the actual source repository/branch or upload method.
2. Compare current production deployment with the previously approved 0.70 state and Telegram Mini App behavior.
3. Inspect D1 schema and migrations before any write; never dump private user records.
4. Keep all edits in a preview deployment first; do not replace production until tested.

No Pages deployment, D1 data, secrets, Workers, webhook or production settings were modified during this discovery.
