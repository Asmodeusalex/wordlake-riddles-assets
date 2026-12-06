# WORDLAKE continuation block — bank validation automation and Worker blockers — 2026-12-06

## Scope lock
This block covers only WORDLAKE Channel and WORDLAKE TIM. Mini App, game, Pages, UI and game deployments remain excluded. RU and UA continue to share the exact same seven-image set; no language-specific image copies are permitted.

## Content bank repair state
- Seven records were found with mutated group/type metadata: R342, R362, R538, R760, R784, R799 and R967.
- Their original group/type values were restored from the approved annual manifest. RU/UA replacement prompts were rewritten to fit the restored category; answer-index body/answer/group/type fields were synchronized.
- Read-back verification passed for all seven: manifest group/type parity 7/7; seed/index bilingual body/answer parity 7/7; RU/UA match_mode remains exact.
- All 33 seed packs were recounted in five batches. Group totals: 159, 155, 156, 159, 156, 154, 156 = 1,095. These match the approved manifest quotas. Slot counts remain 365/365/365.
- The manifest itself was not modified. The seven shared image assets were not modified.

## Deterministic builder protection
- Updated `tools/build-channel-slot-manifest.mjs` with a non-destructive `--check` mode. It runs the same validation and deterministic generation logic but compares the generated JSON with the committed manifest rather than overwriting it.
- Added `.github/workflows/validate-wordlake-content.yml`, triggered by bank, manifest, builder or workflow changes, with read-only repository permissions.
- The push did trigger workflow run 47650124146. GitHub reports the job failed before any step ran: runner_id=0, runner_name empty, steps=[]; no hosted runner was provisioned. Therefore this is an infrastructure/runner failure, not a passing validation and not evidence of a builder error.
- The builder has NOT yet been executed successfully in a real Node runner. Do not claim deterministic build verification is complete until a run with actual steps succeeds.

## Current Channel Worker blockers — read-only source review
- Production remains on legacy version 42 with 44 embedded records, not the 1,095-record bank.
- Selection still uses the legacy type pools; no persistent cursor/slot idempotency was found.
- The legacy 19:00 flow does not reveal the previous task's answer/explanation. The approved migration runbook requires same-slot reveal for all three slots.
- Photo captions have no explicit length guard/fallback.
- No Worker source, cron, binding, Telegram configuration, secret, or production publication was changed.

## Current TIM Worker blockers — read-only source review
- Webhook secret-token validation is present.
- Winner claim is implemented through the SQLite-backed Durable Object.
- `GET /diagnostics` is currently unauthenticated and returns operational details including webhook information and stored webhook/answer diagnostics. It must be protected before further public exposure.
- The webhook records `update_id` for diagnostics but does not use it to reject duplicate Telegram updates. Duplicate deliveries can therefore repeat processing.
- Automatic-forward handling checks that `forward_origin.type` is `channel`, but does not verify a configured expected source-channel ID. A forwarded post from another channel could be considered if its text matches a bank record.
- Live group-message delivery was observed in the saved KV diagnostic at 2026-12-06 12:02 UTC, reaching `answer_checked`; this did not test channel-forward activation, correct answer claim, race handling or 🏆 reaction.
- No TIM code, webhook, KV, Durable Object, Telegram API, secret or production deployment was changed.

## Next implementation order
1. Resolve how to run Node validation without a provisioned GitHub runner; keep `--check` as the required pre-deploy gate.
2. Prepare Channel migration to the 1,095-record bank with per-slot persistent cursor/idempotency, same-slot reveal for all three slots, group-derived image selection, Telegram caption guard and safe preview. Keep production unchanged until full test.
3. Prepare TIM hardening: protect diagnostics, atomically deduplicate update IDs, validate the expected source-channel ID, preserve atomic winner claim and reaction retry semantics.
4. Test both components in a controlled test channel/group before any production rollout.

## Change boundary
Only the builder check mode, validation workflow and documentation changed in this block. No Cloudflare runtime, Telegram API, live schedule, production publication, Mini App, game or image assets were changed.

## Full-bank read-back verification after the seven-record repair
A second independent pass re-fetched all 33 seed packs in five batches and compared every record to the committed manifest and the applicable answer-index file.

- Seed records read: 1,095; unique seed IDs: 1,095.
- Manifest comparison: all 1,095 IDs found; group, type, difficulty, source_pack, category and image_file match for 1,095/1,095.
- Answer-index comparison: all 1,095 IDs found; group/type plus RU/UA body and answer parity pass for 1,095/1,095.
- Required seed fields: RU and UA title/body/answer/explanation all present for 1,095/1,095.
- Per-batch results: packs 001–007: 206; 008–014: 245; 015–021: 245; 022–028: 245; 029–033: 154. Every batch returned zero mismatches, zero missing index rows and zero empty required fields.
- The seven image filenames are the exact group-derived manifest mappings. The repository tree contains all seven files. No UA-only variants or image copies were introduced.

This is a successful full-bank GitHub read-back consistency check. It does not replace execution of the Node builder: GitHub Actions still failed before provisioning a runner, so the `--check` process itself remains unexecuted.

### Runner retry
- The workflow was pinned from `ubuntu-latest` to `ubuntu-24.04` and retriggered (run 47650525002).
- The second run also failed before any step, with runner_id=0, runner_name empty and steps=[]. This confirms the current limitation is runner provisioning/access, not the ubuntu-latest alias.
- To avoid generating a red failed run on every future content commit, the workflow is now manual-dispatch only. The non-destructive Node `--check` remains ready for a run when a hosted runner is available.

## Annual manifest sequence integrity
- Manifest rows: 1,095; unique IDs: 1,095.
- 09:00: 365 rows, 365 unique sequence indexes, continuous range 1–365.
- 14:00: 365 rows, 365 unique sequence indexes, continuous range 1–365.
- 19:00: 365 rows, 365 unique sequence indexes, continuous range 1–365.
- Cycle: 2026-12-06 through 2027-12-05, timezone Europe/Kyiv, allocation_version `approved-slot-quotas-v1`.
