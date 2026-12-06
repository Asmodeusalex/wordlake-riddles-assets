# WORDLAKE — фактическое состояние подключённого Channel + TIM и ближайшие рабочие исправления — 2026-12-06

## Что подтверждено повторным чтением Cloudflare прямо сейчас
- wordlake-tim: активная версия 31, 100% трафика.
- wordlake-channel: активная версия 42, 100% трафика (предыдущий read-only audit).
- TIM имеет подключённые bindings: TIM_BOT_TOKEN, TIM_SETUP_KEY, TIM_STATE KV, TIM_WEBHOOK_SECRET, WINNER_STATE Durable Object.
- Секретные значения не читались.
- Расписания Workers через API не менялись.
- Production Worker, Telegram webhook, канал, чат обсуждения, KV и Durable Object не изменялись.

## Что НЕ нужно делать повторно
Владелец подтвердил, что автопостинг в канал уже подключён и TIM уже присутствует в чате обсуждения с правами. Поэтому первичное подключение, добавление бота, выдача прав и проверка «видит ли бот чат» не являются текущими задачами. Не просить владельца повторять эти действия.

## Реальные дефекты в активном TIM v31
1. GET /diagnostics открыт без авторизации и возвращает webhook-метаданные и последние диагностические данные.
2. Автоматическая пересылка проверяет is_automatic_forward, но не сверяет forward_origin.chat.id с разрешённым каналом. При отсутствующем forward_origin код не прекращает обработку.
3. update.update_id только записывается в диагностику; дедупликации нет.
4. После закрепления победителя повторная доставка того же update может снова вернуть is_winner: true и повторно вызвать setMessageReaction.
5. Активные задания и победители имеют постоянный ключ challenge_id = bank record ID; повторная публикация той же записи в будущем может столкнуться со старой записью/победителем.
6. Реакция вызывается после записи победителя; при ошибке Telegram webhook отвечает 500, повторная доставка повторяет путь реакции. Это даёт восстановление после ошибки, но не различает повторную доставку после уже успешной реакции.

## Следующие рабочие исправления
### Пакет TIM — приоритет P0
- Закрыть публичный /diagnostics; административная диагностика уже доступна командами внутри группы с проверкой creator/administrator.
- В обработке автоматической пересылки отклонять сообщения без forward_origin, не из канала и не с точным числовым ID утверждённого источника.
- Не менять действующие команды, модерацию, обработку ответов, winner state и текущий webhook.

### Пакет TIM — приоритет P1
- Добавить дедупликацию Telegram update IDs с восстановлением после незавершённой обработки.
- Ввести occurrence ID, производный от чата, исходного канала, ID сообщения канала и ID записи банка; сохранить старые таблицы и исторические результаты.
- Отделить фиксацию победителя от доставки реакции так, чтобы повторная доставка не создавала повторного эффекта.

### Пакет Channel — отдельный приоритет P0
- Сохранить текущий работающий автопостинг до готовности замены.
- Подготовить переход активного Worker v42 с 23 локальных записей на согласованный manifest из 1095 записей и 3 слота в сутки.
- Перед переключением обеспечить защиту от повторной публикации одного date/slot/record. Не выполнять параллельный cron и не запускать двойной постинг.

## Единственное значение, которое нельзя выдумать
В активных TIM bindings нет TIM_SOURCE_CHANNEL_ID. Числовой ID исходного канала не найден в настройках Worker. Его нужно получить из достоверного Telegram update/forward metadata или уже существующей конфигурации, а не угадывать по публичному username. До этого нельзя включать строгую проверку allow-list в production.

## Решение по тестам
Не продолжать расширять наборы абстрактных тестов ради самих тестов. Тесты использовать только как короткую проверку конкретного исправления. Главный результат следующего этапа — подготовленный и затем безопасно внедрённый патч рабочего TIM и отдельный патч миграции Channel, а не новые тестовые документы.

## Первый подготовленный кодовый патч
- Создан `workers/wordlake-tim-v32-candidate.js` на основе полного исходника активного v31.
- Единственное изменение: публичный GET `/diagnostics` теперь сразу возвращает 404 с `Cache-Control: no-store`; содержимое диагностики больше не выдаётся наружу.
- Остальной исходник v31 сохранён без намеренных изменений: webhook, setup, команды TIM, модерация, ответы, Durable Object, KV и логика кубка.
- Коммит кандидата: `f8e724af363de87b30faa30dbcb507fcd6ca7fc7`.
- Это готовый кандидат исходника, но он НЕ развернут. Production остаётся на v31, чтобы не рисковать действующим ботом без проверки совместимости deployment и сохранения всех bindings.

## Граница безопасности
В этой операции выполнено чтение Cloudflare settings/version metadata и подготовлен кодовый кандидат в GitHub. Production не менялся. Mini App и игра не затрагивались.
## Второй рабочий пакет — годовой Channel publisher candidate
- Создан `workers/wordlake-channel-v43-candidate.js` на базе утверждённого manifest и трёх answer-index файлов.
- Кандидат выбирает запись по дате в цикле 2026-12-06..2027-12-05, слоту и sequence_index. Для каждого слота предусмотрено 365 последовательных позиций.
- Загружает все 1095 записей из 3 индексов, использует RU/UK поля одной и той же записи, не подменяет украинский контент картинками и берёт изображение из `image_file` manifest.
- Сохраняет текущие публичные endpoints /health, /preview, защищённый /admin/test-send, расписание 09:00/14:00/19:00 Europe/Kyiv, Telegram channel target fallback и кнопки канала/игры.
- Кандидат НЕ развернут. Активный Channel v42 остаётся без изменений.
- Критический deployment blocker: у текущего Channel Worker есть только CHANNEL_ADMIN_SECRET и CHANNEL_BOT_TOKEN; постоянного хранилища/DO binding нет. Кандидат намеренно прекращает scheduled отправку, если не подключён CHANNEL_STATE, чтобы не отправлять без защиты от дублей. Перед deployment нужно создать/подключить надёжное состояние отправок; простой KV check-then-send сам по себе не обеспечивает строгую атомарность при одновременных cron/retry, поэтому окончательный механизм должен быть Durable Object с атомарным claim по date+slot.
- Коммит кандидата: `4f162ff98f55bbd3f2972806ed27aa46541f3296`.

## Сверка состава годового источника для кандидата
- Manifest: 1095 records; answer indexes: 1095 records; unique IDs: 1095; отсутствующих index IDs: 0.
- Слоты: 09:00 — 365 sequence_index 1..365; 14:00 — 365 sequence_index 1..365; 19:00 — 365 sequence_index 1..365.
- Это проверка структуры/раскладки данных, не Telegram send test и не production rollout.
### Усиление идемпотентности Channel candidate
- Первоначальный KV check-then-send заменён атомарным Durable Object `ChannelSendState` с SQLite-таблицей `scheduled_slots` и уникальным `slot_key = YYYY-MM-DD/slot`.
- Состояния: `sending` → `sent`; при ошибке/неопределённом исходе — `unknown_outcome`. Повторный cron для любого уже созданного slot_key не отправляет второе сообщение.
- `unknown_outcome` намеренно не переотправляется автоматически: Telegram мог принять сообщение до обрыва Worker. Это предотвращает тихие дубли; неопределённый слот требует ручной сверки в Telegram.
- Для deployment требуется создать Durable Object namespace, добавить binding `CHANNEL_SEND_STATE` на класс `ChannelSendState`, и выполнить SQLite-class migration в metadata Worker. Текущие production bindings не менялись.
- Последние коммиты Channel candidate: `d3cf5c93446576c4c10de05321faea9114f510ac`, затем `810908a0c9221df6fc517262a3bb083e6f84e5c2`.
- Final source correction: candidate imports `DurableObject` from `cloudflare:workers` and exports `ChannelSendState`; required binding name is exactly `CHANNEL_SEND_STATE`. This source is still a candidate only; no production deployment has occurred.

## TIM occurrence and webhook reliability candidates
- `workers/wordlake-tim-v33-candidate.js` adds additive SQLite tables `challenge_occurrences` and `occurrence_winners`; active challenge identity now includes chat + source channel + source message + bank record. Legacy `active_challenge` and `winners` tables/methods are retained.
- `workers/wordlake-tim-v34-candidate.js` adds durable Telegram `update_id` deduplication in `telegram_updates` with a 120-second processing lease and retryable state on HTTP 5xx. Every post-parse webhook response is finalized through the lease completion helper; duplicates while processing/done are acknowledged without replaying effects.
- `workers/wordlake-tim-v35-candidate.js` rejects automatic forwards without complete channel-origin metadata and supports strict source allow-list when `TIM_SOURCE_CHANNEL_ID` is configured. It also records source channel/message metadata in diagnostics. Since the active TIM has no such binding today, this candidate does not invent a channel ID and strict allow-list remains inactive until configured.
- These candidates are sequential cumulative source versions: v33 occurrence scope; v34 adds update dedupe; v35 adds forward metadata checks/optional allow-list. Do not deploy an earlier candidate after a later one.
- Candidate commits: v33 `4caaf4e4711d35d1b581fa2a5b18efa47694ae46`; v34 `2b166b989209f59c6c1ddf46543a04158aa55310`; v35 `6d7766767642115a23e85eeaa878f6660bca9a56`.
- No TIM production deployment or Telegram webhook change was made.

## Cumulative hardening update — 2026-12-06 (continued)
- TIM v35 candidate amended (commit ecdb9658d52e4fbc331501c59f4b37ff50e2d2c47): `listActiveOccurrences()` now lazily bridges still-active legacy v31 `active_challenge` rows into deterministic `legacy:<challenge_id>` occurrences and copies existing winner rows. This keeps a challenge active across migration and prevents an already-recorded legacy winner from claiming a second trophy. Admin restore lookup now also checks occurrence-scoped winners by record ID. Active/matching diagnostic IDs now use `record_id` rather than the removed `challenge_id` property.
- Channel v43 candidate amended (commit eaf1360aa49aa304bee9f9c90b81c145147724f8): a stuck `sending` claim older than 120 seconds becomes `unknown_outcome` and is not automatically resent. This avoids permanent misleading "sending" state while preserving duplicate-send safety; ambiguous slots require manual reconciliation.
- Cloudflare API schema rechecked for Durable Object namespace creation. The available OpenAPI spec exposes namespace listing/export/objects/query but no create-namespace operation. No undocumented endpoint was guessed and no infrastructure mutation was attempted.
- Production remains unchanged: Channel v42 and TIM v31; webhook and bot/channel bindings untouched. Candidates remain undeployed. Mini App/game untouched.


## TIM source discovery + Cloudflare DO provisioning clarification — 2026-12-06
- TIM v35 candidate now includes an administrator-only group command: `ID канала источника Тима`. It calls Telegram `getChat("@wordlake")` and returns the numeric ID/title/username, so the source ID can be retrieved from the existing bot after a controlled candidate rollout. It does not change the active Worker or configure an allow-list by itself. Commit: bca1d972b2f289f3aea2e8661db352fb8f660586 (candidate command added in 65f43eeadc4e2aa518696c26c3b41619520b2abf).
- Cloudflare official Workers API documentation confirms a new SQLite Durable Object namespace is provisioned automatically on first Worker upload when the Worker declares the class in `migrations.new_sqlite_classes` (or declarative exports) and binds it with `durable_object_namespace` + `class_name`. There is no separate namespace-create call required. The Cloudflare OpenAPI schema exposes the upload metadata and migration fields; the earlier "create namespace separately" blocker is superseded.
- Exact Channel first-deploy metadata plan: preserve current secrets and vars; add `CHANNEL_SEND_STATE` binding with `type: durable_object_namespace`, `class_name: ChannelSendState`; add migration `new_sqlite_classes: ["ChannelSendState"]` with a new migration tag. This is preparation only; no Worker upload/deployment has been made.
- Remaining controlled rollout prerequisites: inspect exact current Channel metadata and migration tag, preserve all existing bindings/secrets, prepare a version upload separate from traffic promotion if API supports it, and decide the safe percentage/rollback. TIM source ID still must be retrieved and added as `TIM_SOURCE_CHANNEL_ID` before strict source filtering is effective.
- Production status unchanged: Channel v42 / TIM v31. No webhook changes. Mini App/game untouched.


## Channel v43 staged in Cloudflare without traffic promotion — 2026-12-06
- Updated candidate source to use the Worker's own exported Durable Object through `ctx.exports.ChannelSendState`; no separate `env` binding is required. This is the supported Cloudflare pattern for same-Worker DO classes and permits safe version upload before namespace provisioning. Source commit: 32c1f5d544456fdeb6742df51eb4ef6150af8aa8.
- Uploaded Channel v43 as a staged Cloudflare Worker Version via the versions API (not deployments): version **43**, ID `c8720b98-12fa-4c91-9052-840fb5f974ac`, timestamp 2026-12-06 16:06:48 UTC. Version metadata includes `ChannelSendState` as a SQLite Durable Object export and preserves existing `secret_text` bindings. Upload succeeded.
- Verified after upload: deployment list still assigns **100% to v42** (`9e72f956-05a6-4b25-bb7b-8abc5a097c67`); v43 is only a staged version. Current settings still contain the two original secrets; no `CHANNEL_ID`/language vars or new bindings were added. No Telegram messages sent and no cron traffic routed to v43.
- Version API reports `has_preview=false` for v43, so the candidate is staged but not yet callable through a version preview. Do not create a deployment or traffic split merely to test it. Next: inspect safe preview configuration and continue candidate-side verification; later perform controlled rollout only after the TIM source allow-list is ready.
- An initial staged-upload attempt with an explicit DO namespace binding was rejected by Cloudflare because the namespace does not exist until deployment. No version or traffic change resulted from that rejected request. The successful upload uses `ctx.exports` and no premature binding.


## TIM v35 staged in Cloudflare without webhook or traffic change — 2026-12-06
- Uploaded cumulative TIM v35 candidate as Cloudflare Worker Version **32**, ID `c579790f-e836-4d1b-99f2-ca03a9dca924`, timestamp 2026-12-06 16:07:20 UTC. Version upload succeeded; no deployment was created.
- The staged version preserves all existing binding types from the previous upload: three secret_text bindings (values not read), TIM_STATE KV namespace `9fc7f9522ade447eb0febe2b1c37b5e9`, and WINNER_STATE Durable Object namespace `46d0666c24a3483388f1215a0a56cfcc`. The WinnerState SQLite export remains declared. No secret values were exposed or modified.
- Verified after upload: TIM deployment still routes **100% to v31** (`c7dcfc25-3704-480e-81a8-4562127abdc6`); v32 is staged only. The active webhook and Telegram bot behavior are unchanged.
- Both Channel v43 and TIM v32 report `has_preview=false`; Cloudflare version URLs are not generated for Workers implementing Durable Objects. Do not enable public previews or create production traffic splits just to test. Next verification must use a separate isolated staging Worker/Preview or a carefully controlled deployment after all safeguards are ready.


## Isolated Channel QA Worker provisioned — 2026-12-06
- Created separate Cloudflare Worker `wordlake-channel-qa` from the v43 candidate source. It has its own SQLite Durable Object namespace `8b8742db99794f78880b2e8c21eabf7f` / class `ChannelSendState`, no secrets or Telegram token, no environment bindings, and **zero cron schedules**.
- Its workers.dev subdomain was enabled only for this QA Worker: `wordlake-channel-qa.varta-fligel.workers.dev`. The code's `/admin/test-send` remains unauthorized because no admin secret/token exists; no Telegram message can be sent by this Worker.
- Cloudflare read-only verification confirms the QA Worker, SQLite namespace, empty binding list, enabled QA-only subdomain, and empty schedule list. The same source was deployed only under this separate QA script; production Channel v42 was not touched.
- An attempt to invoke the QA URL through available external-request paths was blocked by tool network policy (not an application response), so HTTP runtime assertions against `/health` and `/preview` remain unconfirmed. Do not mark the QA smoke run PASS until an actual HTTP response is observed.


## TIM winner reaction retry correction — 2026-12-06 16:12 UTC
- Review found a reliability hole in the staged v32/v35 candidate: after the winner row was inserted, a failed Telegram `setMessageReaction` would leave the winner permanently claimed, and retry would not attempt the reaction again.
- Corrected `workers/wordlake-tim-v35-candidate.js` (GitHub commit `8b8dd11b3844d963c985d0433e4b61907352ffb0`): `occurrence_winners` now tracks `reaction_status` (`pending`/`delivered`) and `reaction_updated_at`. A retry of the same winning message can re-attempt only while its reaction remains pending; a different message cannot take over the winner. On successful Telegram response, the candidate marks delivery as `delivered`.
- Legacy winner rows copied from v31 are migrated as `delivered`, avoiding surprise duplicate reactions during the compatibility bridge.
- Uploaded the corrected source as TIM Worker Version **33**, ID `ccc6e693-702f-4616-9ae2-00013f10a1a1`. Cloudflare confirms the existing three secret bindings, TIM_STATE KV namespace and WINNER_STATE Durable Object namespace were preserved. The version is staged only; production still routes 100% to v31. No webhook, secret, or production traffic was changed.
- This is a code/version-upload result, not a live Telegram delivery test. The staged version still has no preview URL because the Worker exports a Durable Object. Do not claim the retry path passed a live runtime test until a controlled safe execution is available.


## TIM isolated QA Worker — 2026-12-06
- Created and deployed a separate Cloudflare Worker `wordlake-tim-qa` from the current cumulative `workers/wordlake-tim-v35-candidate.js` source. Cloudflare returned deployment ID `29412ea9fdf94971b6f22894dbfa33c6` and script tag `68dc36897da14932a7f7df402e0b422f`.
- QA Worker has **zero bindings**: no TIM_BOT_TOKEN, no TIM_WEBHOOK_SECRET, no TIM_SETUP_KEY, no TIM_STATE KV, and no WINNER_STATE namespace binding. No webhook registration, no bot access, and no channel/group access are possible from this QA script.
- Durable Object class `WinnerState` is declared with its own SQLite migration on the QA script. Its state is separate from production `wordlake-tim` namespace.
- Enabled only the QA worker's workers.dev subdomain. Production `wordlake-tim` remains v31 at 100%; staged v32 remains unpromoted.
- The attempted direct HTTP requests to QA `/health` and `/diagnostics` were blocked by the available web/network layer, not returned by the Worker. Therefore runtime endpoint behavior is **not yet confirmed**; deployment and zero-binding isolation are confirmed by Cloudflare API metadata.
- No changes to Telegram webhook, production bindings/secrets, production Durable Object data, Channel production, Mini App or game.


## TIM cup-restore ordering correction — 2026-12-06
- Source review found that admin command `Восстановить кубок R001` could prefer an older legacy v31 winner row over a newer occurrence-based winner row for the same record.
- Fixed `WinnerState.status()` to select the newest claim across both legacy and occurrence tables by `claimed_at` (GitHub commit `965fb51579b409e8afa4ce9320996e7eb8e1cb44`).
- Attempted to upload the corrected source as a new staged version while preserving production bindings. Cloudflare rejected the version upload because secret binding values (`TIM_BOT_TOKEN`, `TIM_SETUP_KEY`, `TIM_WEBHOOK_SECRET`) cannot be read back and the version API requires secret text when declaring those bindings. No secrets were read, changed, deleted, or overwritten; no production traffic changed. The correction is committed in GitHub but is not yet staged in Cloudflare. Next safe path: use Cloudflare-supported secret-preserving deployment/update workflow or upload source without replacing existing secrets through a verified supported mechanism.
- Current Cloudflare version inventory: Channel v43 staged, production v42 at 100%; TIM v33 staged, production v31 at 100%. QA workers remain isolated with zero bindings and no cron.


## Safe Cloudflare content-update route identified — 2026-12-06
- Cloudflare OpenAPI confirms `PUT /accounts/{account_id}/workers/scripts/{script_name}/content` replaces script content **without touching config or metadata**. Unlike version upload, it does not require re-supplying secret text bindings.
- Exercised this route only against isolated `wordlake-tim-qa`: uploaded the current GitHub TIM candidate including the winner-restore ordering fix. Cloudflare returned deployment `86654113095a4710ae0d2d62d66ef9c1`, version 2. Post-update settings still show `bindings: []`; QA has no bot token, KV, webhook secret, or production DO binding.
- This endpoint creates a new deployment directly (confirmed on QA), so using it on production would immediately change production code. It is a viable secret-preserving rollout mechanism, but must remain unused on production until QA and rollout authorization are complete.
- Source fix is in GitHub commit `965fb51579b409e8afa4ce9320996e7eb8e1cb44`. Production TIM remains v31 at 100%; staged TIM v33 remains unchanged. Channel production remains v42 at 100%, staged v43 unchanged.


## Latest candidate review — 2026-12-06
- TIM v35 source review confirms legacy active-challenge bridge, one-winner-per-occurrence claim, pending/delivered trophy reaction retry, and durable Telegram update dedupe. A failed trophy reaction returns 500 and leaves the same winning message eligible for retry; another message cannot take over.
- Channel v43 source review confirms atomic date/slot claim via exported Durable Object and stale-claim conversion to `unknown_outcome` after 120 seconds. Unknown outcomes are never automatically resent.
- No code change was required in this review. This was a static source review, not a live Telegram test.
- Remaining go-live blockers: numeric `TIM_SOURCE_CHANNEL_ID` must be retrieved and configured; final staged metadata/DO compatibility review; explicit rollout approval. Do not alter production until all three are satisfied.


## TIM corrected staged version — 2026-12-06
- Resolved the staged-source mismatch without exposing secrets: Cloudflare version upload supports `keep_bindings` by binding type.
- Created TIM v34 `3371ac94-36ce-44ef-a385-f1b64c4a7d7a` from exact GitHub candidate SHA `4a6bcb7c05271bbe2a38dbf8d7262f757089f568`.
- Read-after-write verification confirms the staged version retains all five production binding records, including unchanged TIM KV and WinnerState SQLite DO namespace IDs; secret values were never read.
- Corrected `WinnerState.status()` source is now present in the latest staged TIM version. Production remains v31 at 100%; v34 is staged only. No live switch was made.
- Remaining work: finish source review of webhook completion/error paths and exact admin command for retrieving numeric source channel ID; then assess QA/runtime validation. Strict source allowlist is not active until the numeric ID is configured. Production rollout remains gated and must not be performed without explicit approval.


## TIM webhook and source-ID route audit — 2026-12-06
- Reviewed the full webhook route: acquired update IDs are completed through the finish wrapper on ordinary exits; 5xx paths are retryable. Duplicate updates bypass completion by design while already done/leased. Forward processing errors and failed trophy reactions return 500 for retry.
- Confirmed exact administrator command: `ID канала источника Тима`. The candidate verifies the sender's admin role in the discussion group, then uses Telegram `getChat` for `@wordlake` and replies with its numeric chat ID. It is read-only. It has not been invoked in production.
- Important: current source guard only rejects a mismatched source when `TIM_SOURCE_CHANNEL_ID` exists. If unset, it does not enforce a strict channel allowlist. Numeric source ID must be retrieved and configured before declaring source validation complete.
- No production change or Telegram API action was made during this audit.


## Additional TIM failure-path issue — 2026-12-06
- User provided channel ID text `1005644412161`. Hold configuration until exact signed Telegram `forward_origin.chat.id` form is confirmed; do not guess the `-100` prefix/sign.
- Additional source audit found that the initial diagnostic KV write after acquiring the durable update lease is outside a try/catch. A KV exception can leave the update in `processing` until the 120-second lease expires. Some Telegram transport exceptions in command paths may similarly bypass `finish`. Harden these exceptional paths before release so every acquired update is either completed or made retryable.
- This remains a candidate-only finding. Production TIM is still v31 at 100%; no config or traffic changed.


## TIM v36 strict-source candidate and webhook hardening — 2026-12-06
- Confirmed user-supplied full source chat ID `-1005644412161`; staged binding is exact and verified after upload.
- Added three defensive paths: catch diagnostic KV write errors after update lease; catch durable update-completion errors; outer webhook exception boundary logs unexpected failures and returns retryable HTTP 500 via `finish`.
- Source GitHub commit `a73a9f44829fcfc3faf65b8ec1c33ae4f11bba72` (blob `86530c5bb01d3a6e2e4f152c8a58ba276646eb30`).
- Cloudflare TIM v36 staged: `a5fe807a-c623-47d0-960e-136686c078e1`; exact source binding and all three secrets, KV, DO namespace and SQLite WinnerState export verified.
- Production remains v31 at 100%; no rollout or live Telegram action performed. Staged v36 has no preview URL, so runtime validation still needs a safe isolated path before rollout. Do not claim live behavior is verified yet.


## TIM Durable Object schema compatibility check — 2026-12-06
- v36 reuses the existing production WinnerState namespace and initializes tables with additive `CREATE TABLE IF NOT EXISTS` statements. Legacy `active_challenge` and `winners` tables are retained; new occurrence and update-dedupe tables are added. No DROP/ALTER/reset found in the constructor.
- This is static compatibility inspection, not a live database migration test. Existing namespace binding ID is preserved in staged metadata.
- Keep runtime validation and explicit production rollout approval as separate gates.


## TIM v36 1% canary — live deployment state
- Deployment `7bba7e2f-bf26-479a-91df-f890f6c9ff2e`: v31 99%, v36 1%. Read-after-write verified.
- Observability issue summary: 0 active issues; 15-minute telemetry filter: no matching events. No actual v36 request was observed, so runtime success remains unproven.
- Keep canary at 1% pending a real Telegram forward/update validation. Roll back to 100% v31 immediately if regression appears; do not claim full release.


## Canary verification gate (updated 2026-12-06)
- v31 99% / v36 1% remains active. No routes attached to script.
- Observability config absent from current Worker settings; telemetry has no events in the inspected period. KV `diag/last_webhook` last updated at 12:55:25Z, before canary at 16:36:57Z. Therefore v36 has not been evidenced as having processed a Telegram update.
- Keep v36 at 1% until a post-deployment update is observed or a safe observability configuration is applied. Zero issue count alone is not a pass.


## TIM observability and canary gate — 2026-12-06
- Safe non-versioning script-settings endpoint identified and used; Worker persisted logs + invocation logs enabled at 100% sampling. Traces and Logpush remain disabled. GET confirms settings.
- Post-enable 2-hour event query for wordlake-tim returned no events; no live Telegram update has yet been evidenced. Deployment read-after-write still v31 99% / v36 1%.
- Keep v36 at 1%. Next proof must be a naturally occurring request/webhook visible in persisted logs or an independently verified post-canary diagnostic timestamp. No synthetic Telegram update or production bot action was sent.


## Channel v43 Cron Trigger review — 2026-12-06
- Live script schedule is `*/5 * * * *`. Staged v43 converts scheduled UTC time to Europe/Kyiv and gates to minute 00 at 09:00, 14:00, 19:00 Kyiv, so it is compatible with the existing five-minute trigger and local DST.
- Slot claim is persisted in SQLite DO before send; existing claims prevent duplicate sends; expired in-flight claims become `unknown_outcome` and are never automatically resent. This avoids blind duplicate publication but requires manual reconciliation for ambiguous Telegram outcomes.
- v43 remains staged, v42 remains production 100%. No production schedule, code, DO data, or channel posts changed. Runtime validation still needed.


## TIM telemetry evidence — real webhook reached v31, no v36 event — 2026-12-06 17:09Z
- Queried persisted telemetry for the last 24 hours: a real Telegram POST to `/telegram/webhook` returned HTTP 200 on v31; Worker outcome `ok`, 379 ms wall time / 28 ms CPU.
- The update produced `TIM_FORWARD_IN` (`origin_type=channel`) and `TIM_FORWARD_MATCH` (`match_count=0`). It is not evidence of a correct source-channel allowlist match or candidate matcher behavior.
- Seven-day query filtered by exact v36 ID returned 0 events. No observed v36 invocation yet; the 1% canary has not passed runtime validation.
- Maintain 99/1 deployment split. Investigate deployment traffic routing and event observability before any traffic increase. No bot message, webhook mutation, secret read, KV/DO mutation, or production rollout was performed.


## Reassessment of TIM canary sample size + Channel v43 handler review — 2026-12-06
- Only one real webhook invocation is visible in persisted telemetry after observability activation; it was handled by v31. Given the configured 99%/1% split, this is the expected outcome for a single sample and is not evidence of a routing defect. v36 has no observed invocation yet; confidence is insufficient, not a proven failure.
- Read-only deployment/settings recheck confirms the 99/1 deployment and persisted logs remain active.
- v43 scheduled handler statically verified against actual `scheduledTime` and Europe/Kyiv local slots (09:00 / 14:00 / 19:00). DO slot claims prevent a second send; stale in-flight or ambiguous Telegram outcomes are deliberately marked unknown and require manual reconciliation. No live send or production change.
- Maintain current production versions and TIM 1% canary until enough real v36 invocations can be observed or a separately authorized validation path is established.


## New priority batch — TIM duplicate-delivery safety + annual channel QA — 2026-12-06
1. **P0 — Validate TIM retryable duplicate lease behavior on real Telegram delivery:** active processing lease now returns 503/Retry-After; completed duplicate returns 200. Do not use synthetic Telegram messages. Need observe real v38 invocation/retry before promotion.
2. **P0 — Preserve fail-closed source channel guard:** v38 rejects forwarded posts if TIM_SOURCE_CHANNEL_ID is missing, empty, or not equal to forward_origin.chat.id. Exact binding -1005644412161 confirmed after upload.
3. **P1 — Annual content integrity passed static preflight:** 1,095/1,095 manifest IDs resolve, 1,095 unique index IDs, 2,190/2,190 RU/UK bodies present, 365 records per each of three Kyiv slots, and all rendered captions under 1,024 chars (max 437).
4. **P1 — Channel v43 runtime/rollout readiness remains separate:** production v42 stays 100%, candidate v43 staged; verify cron invocation routing and safe preview/runtime before considering rollout.
- Staged TIM v37: ba1f966a-fdd8-492c-bc1a-7a759f5d461a; v38: 8b90eaa8-f0a2-44b6-8708-661da1dc0f9d. Neither receives traffic.
- Source commits: e1db9ee21f6b7b7ab31e8372386731b7a23bfc3f and 7d471f945e6d3a30dd86eaaf54dc3c0a670108db.
- Audit: content/TIM_RETRY_ALLOWLIST_AND_CHANNEL_ANNUAL_QA_2026-12-06.md (8f49fc4326c230c422e44e2a300014d959828eae).


## Channel v44 pre-send retry fix — 2026-12-06
- **P0/P1 reliability defect fixed in staged candidate:** failures during content/manifest/index preparation happen before Telegram send and are now safely released for retry. Errors after the send call begins remain unknown_outcome to prevent duplicates.
- v44 staged at 0aafaef2-5425-46c0-a54e-dfe8ca7fcd87; source commit 7a15a912201db6169ce4caa5aa8d4459b40254bc.
- Read-after-write confirms SQLite DO export, both inherited secrets, scheduled handler, production v42 100%, and unchanged */5 cron.
- HTML parse_mode safety scan across 2,190 localized branches: zero malformed raw HTML/entity findings.
- Production unchanged; no test send and no traffic rollout.


## Channel v45 — retry loop now matches configured cron
- Fixed follow-up flaw: exact-minute guard prevented released pre-send claims from being retried on */5 cron ticks. v45 permits retries during the scheduled Kyiv hour (09/14/19); SQLite sent/unknown_outcome state still prevents duplicate or ambiguous sends.
- Staged v45 b529643b-dccb-43c6-a93f-37bfc0621498; source commit a73aae54427bbbd32b1b5cb2cc5bdb6d905e8832.
- Production remains v42 100%, cron unchanged */5; no production send or deployment.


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


## Update 2026-12-06 17:25 UTC — current safe staging
- TIM v40 remains staged only; winner occurrence audit found no demonstrated duplicate-winner defect in the current atomic claim/retry design. Moderation exception path remains explicitly fail-open (`moderation: skipped`) and requires an owner policy decision before changing behavior.
- Channel v48 staged: authenticated read-only admin slot-status endpoint for `sent/rejected/unknown_outcome` reconciliation. No automatic retry and no send action exposed.
- Channel production v42 100%; TIM production split v31 99% / v36 1%. Do not promote candidates until runtime proof and explicit approval. Mini App/game remain out of scope.


## Update 2026-12-06 17:30 UTC — TIM moderation visibility
- TIM v41 staged with additive diagnostics for fail-open moderation exceptions (`TIM_MODERATION_SKIPPED` log + 24h `diag/last_moderation` KV record). Existing moderation behavior/HTTP 200 semantics intentionally unchanged.
- Do not auto-close every active occurrence: current lifecycle closes via subsequent reveal text; forced closure risks invalidating still-answerable challenges. Audit slot-3/no-reveal lifecycle separately before altering rules.
- TIM production remains v31 99% / v36 1%; v41 staged only. Channel v42 100%; v48 staged only. No production promotion.


## Update 2026-12-06 17:33 UTC — Channel status endpoint validation corrected
- Review caught malformed escaped date regex in staged v48 before rollout; corrected and strictly round-trip validated in v49. Invalid calendar dates rejected; invalid response no-store.
- Channel v49 staged aab58952-468a-415a-b4fe-9ee11dbc13cf; source workers/wordlake-channel-v49-candidate.js.
- Production still v42 100%, cron */5 * * * *. v49 not deployed; no test send or live status request.


## Update 2026-12-06 17:35 UTC — Channel 429 recovery
- v50 adds bounded retry for explicit Telegram 429 only, honoring retry_after and a one-hour retry deadline. Retries remain inside the scheduled Kyiv slot hour; a missed window becomes terminal rejected, never a next-day late post.
- Non-429 Telegram rejection remains rejected; uncertain send remains unknown_outcome; pre-send content failure remains safely releasable.
- Isolated SQLite migration/state test passed; not yet verified in live Cloudflare runtime.
- Channel v50 staged 159dae06-8197-48fb-9569-c6f03d3c9e2b; production remains v42 100%, cron unchanged. Do not promote before runtime proof and approval.


## Update 2026-12-06 17:40 UTC — TIM API telemetry and winner-state persistence
- TIM v42 adds shared Telegram API rejection/non-JSON response telemetry without logging payloads or secrets.
- Winner reaction delivery persistence now verifies the exact pending row changed; a failed persistence returns retryable 500 rather than falsely acknowledging a winner event.
- Isolated SQLite idempotency check passed. No live webhook runtime test.
- TIM v42 staged 20e982bf-bca6-4aa0-a80a-0a80c9e34020; production split remains v31 99% / v36 1%. No deployment or Telegram action.


## Consolidated update 2026-12-06 17:47 UTC
- TIM v43: command reply paths now check Telegram send results; explicit 429 returns retryable webhook response honoring retry_after; permission-check errors are reported rather than silently swallowed. Staged v43 `06e623f7-e0b7-49a4-9e21-ca37990f7bd7`.
- TIM v44: added manifest slot/sequence metadata to answer-bank loading and expire prior active challenges when the next post for the same slot arrives. Fixes the 19:00 lifecycle gap without revealing its answer; keeps the other two daily slot challenges active. Staged v44 `fd8c6018-301c-40bb-89ef-eb566aed82a5`.
- Channel v51: retries Telegram 429 only if retry_after can be reached on a later five-minute cron tick within the same Kyiv slot hour; otherwise terminal rejection. Eliminates stranded retry_wait rows and prevents late sends. Staged v51 `c0e99b1f-bf18-43ff-88fd-e7598ffb1d21`.
- Isolated SQLite and manifest consistency checks passed; no live Cloudflare execution proof. Production remains TIM v31/v36 99/1 and Channel v42 100%, cron unchanged. No rollout.


## Update 2026-12-06 17:48 UTC — Channel Telegram 5xx classification
- v52 distinguishes explicit Telegram 4xx rejection from ambiguous server/transport failure. Explicit 429 follows bounded v51 retry policy; other 4xx are terminal rejected; 5xx/unknown remains unknown_outcome and is never auto-retried to avoid duplicate posts.
- Cloudflare v52 staged d98830e7-73e9-4a55-965b-cdcead0e674a; production Channel remains v42 100%.


## Runtime validation update — 2026-12-06 17:55 UTC
- User approved Preview URL enablement. Cloudflare read-after-write confirms `previews_enabled:true` on both `wordlake-tim` and `wordlake-channel`; production deployments and traffic weights unchanged.
- Existing candidate versions v44/v52 still have `has_preview:false`. Cloudflare's current Version URLs documentation states Version URLs are not generated for Workers implementing Durable Objects. Both candidates export Durable Objects, so a separate Workers Preview deployment is required for runtime validation.
- No Preview deployment created yet; existing preview lists are empty. Next gate is safe isolation of DO state and omission/replacement of production Telegram secrets. Do not run admin test-send or webhook routes.


## Isolated runtime Preview candidates — 2026-12-06 18:02 UTC
- Created separate Cloudflare Previews for TIM v44 and Channel v52 using `ignore_base_config:true`; uploaded exact repository candidate sources. Both preview deployments use only their own SQLite DO export and have no inherited `env`/`bindings`/migrations. Production KV, secrets, and production DO namespaces are not attached.
- TIM preview: `https://runtime-validation-2026-12-06-wordlake-tim.varta-fligel.workers.dev`; pinned deployment `https://a284501d-wordlake-tim.varta-fligel.workers.dev`.
- Channel preview: `https://runtime-validation-2026-12-06-wordlake-channel.varta-fligel.workers.dev`; pinned deployment `https://0ed4f5de-wordlake-channel.varta-fligel.workers.dev`.
- Cloudflare API read-after-write confirms both Preview resources and deployment records. Actual HTTP invocation from the available tool environment is blocked, so endpoint runtime response is still unverified. Safe user-side GET checks are TIM `/health`, Channel `/health` and `/preview?date=2026-12-06`. No webhook/send/test-send, no production rollout.


## Runtime findings — TIM v44 / Channel v52-v53 — 2026-12-06 18:00 UTC
- Actual isolated Preview HTTP tests performed through Cloudflare Browser Rendering. TIM v44 `/health` = 200; expected missing production bot/KV/DO bindings in isolated Preview. Channel v52 `/health` = 200 with 1095 records / 365 per slot; no Telegram token attached.
- Channel v52 `/preview?date=2026-12-06` exposed a real bug: manifest slot is a time string but code compared it to numeric slot index. Fixed in v53 candidate `workers/wordlake-channel-v53-candidate.js` (commit `93964d4ec02766788d3ca7a6a74e8d3317f4ae48`) by explicit mapping 1/2/3 -> 09:00/14:00/19:00 and validation.
- v53 deployed to isolated Preview deployment #2 `2f554638-d4e9-4ec2-9c9b-5363db2ea87e`; `/health` returns 200. `/preview` retest awaits retry after Browser Rendering rate limit. No production changes or Telegram side effects.


## Channel v54 runtime verification — 2026-12-06 18:03 UTC
- Static audit proves all 1095 RU and all 1095 UK answer-index bodies already include CTA. Removed duplicate CTA appended by formatter. v54 source commit `fe7e23be5de5286516e2e57a49fe1b504737ab47`; isolated Preview deployment #3 `1e6ecb37-4863-4ab3-807f-13bed5773761`.
- Runtime `/preview?date=2026-12-06`: HTTP 200, all 3 slots and both languages generated; no duplicate CTA. `/preview?date=2026-12-07`: HTTP 200; previous-day reveal is present for 09:00 and 14:00 and absent for 19:00 as designed.
- Additional boundary-day request hit Cloudflare Browser Rendering's 10-second rate limit and is pending; no retry was made during cooldown. No Telegram send/webhook/test-send and no production rollout.


## Final cycle boundary check and production invariance — 2026-12-06 18:04 UTC
- Channel v54 `/preview?date=2027-12-05` (last day of the configured annual cycle) returned HTTP 200 and generated all three slots in RU/UK. Prior-day reveal appears for slots 09:00 and 14:00; slot 19:00 remains without a reveal, consistent with slot lifecycle rules.
- Re-read production deployment records after all Preview work: TIM production remains v31 99% / v36 1%; Channel production remains v42 100%. Channel cron remains `*/5 * * * *`; TIM has no cron schedule. No production deployment or traffic split was changed.
- Preview-only work has not invoked Telegram, `/telegram/webhook`, or `/admin/test-send`.

- Negative boundary test: v54 `/preview?date=2027-12-06` (one day after the annual cycle) returned HTTP 422 and generated no post, so content outside the cycle is not silently reused.


## TIM validation findings and candidates — 2026-12-06 18:12 UTC
- Isolated SQLite harness passed 6/6 tests for update lease contention, done-update idempotency, stale lease fencing, single-winner insertion, pending reaction retry ownership, and one-time reaction delivery state transition. These do not substitute for a live Durable Object runtime test.
- Fixed stale out-of-order source-forward handling: older same-slot schedule entries arriving after a newer active entry are now ignored. v45 source commit `a06a512694940d0b411349bbf42e682dc5a10480`; 5/5 isolated sequence regression cases pass.
- Fixed mutable data dependency: v46 pins all three answer indexes and annual manifest to immutable commit `a06a512694940d0b411349bbf42e682dc5a10480`; all four asset blob SHAs verified identical at pinned revision. v46 source commit `7829abea1e6346bcdbe5293f16a55cf1e31350e4`.
- TIM Preview v45 deployment #2 `088b9394-0c1f-407b-bd24-81b5c47e7097`; v46 deployment #3 `7e72850c-bbad-415f-906f-5eab10a10e47`. v46 `/health` HTTP 200; expected isolated configuration flags are false/unavailable.
- No production bindings/secrets, webhook invocation, Telegram send, setup endpoint, or production rollout. Production remains v31 99% / v36 1%.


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
