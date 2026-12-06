# WORDLAKE — точный runbook миграции wordlake-channel с 23 на 1095 записей

**Дата сверки:** 2026-12-05  
**Статус:** подготовка контентного банка завершена; редакционные исправления и проверки выполнены; Worker ещё не реализован; production версия 42 не менялась.  
**Область:** только отдельный Cloudflare Worker `wordlake-channel` и контентный репозиторий.  
**Запрещённые области:** `wordlake-tim`, Telegram Mini App WORDLAKE, Varta UA и любые другие Workers.

## 1. Зафиксированное состояние Worker

Исходник повторно прочитан непосредственно из Cloudflare API. Активная конфигурация подтверждена:

- Worker: `wordlake-channel`.
- Активная версия: **42**, 100% трафика.
- Version ID: `9e72f956-05a6-4b25-bb7b-8abc5a097c67`.
- Deployment ID: `4bde58ae-4db0-49e6-9cc6-fd6fa78a8e58`.
- Активный ETag скрипта совпадает с ETag текущего ресурса скрипта: `acddd7b418ded80dd0a1513438da75d713956eee6a8a1de638396ab28af87a06`. Это снимает прежнюю неопределённость о соответствии скачанного исходника активной версии.
- Cron: `*/5 * * * *`; обработчик самостоятельно пропускает всё, кроме минут 00 и локальных часов 09, 14, 19 в `Europe/Kyiv`.
- Bindings активной версии: только секреты `CHANNEL_ADMIN_SECRET` и `CHANNEL_BOT_TOKEN`. Значения секретов не читались.
- Текущая конфигурация расписания и скрипта только читалась. Ничего не менялось.

## 2. Фактическая старая логика (версия 42)

### Банк
В коде встроен массив `BANK` на 23 записи:
- `riddle`: 8;
- `quiz`: 8;
- `word_fact`: 7.

У записей есть `type`, `category`, `ru`, `uk`; нет постоянных `id` и `group`. Worker не загружает seed-pack и answer-index из GitHub или внешнего хранилища.

### Выбор
`itemFor(date, slot)` фильтрует массив только по `type`:
- 09:00 → `riddle`;
- 14:00 → `quiz`;
- 19:00 → `word_fact`.

Индекс записи рассчитывается по календарному дню через остаток от деления на длину пула. Поэтому записи повторяются через 8, 8 и 7 дней соответственно; история фактических публикаций не хранится.

### Раскрытие предыдущего задания
- 09:00 и 14:00: в начало поста добавляется ответ из записи того же пула за предыдущий календарный день.
- 19:00: предыдущая запись не раскрывается; `word_fact` работает как информационный пост.
- Старые записи не содержат отдельного `explanation`, а функция раскрытия добавляет только `answer`.
- Для `word_fact` код предлагает поделиться фактом, а не написать ответ.

### Изображения и отправка
- В коде уже есть семь URL в `CATEGORY_IMAGES`.
- `imageFor` выбирает изображение по `item.category`; при отсутствии категории берёт резерв по слоту; неизвестная категория приводит к текстовому посту без фото.
- Telegram `sendPhoto` получает весь текст в поле `caption`; отдельной проверки лимита подписи нет.
- В footer добавляются две inline-кнопки: «Чат канала» и «Играть 📖».
- В текущем тексте CTA есть формулировки «в чате канала», а не точная редакционная формулировка «в „Чат канала“».

### Повторные запуски
В обработчике не найдено сохранение ключа уже отправленного слота, блокировка конкурентных запусков или постоянный курсор публикаций. Детерминированная дата сама по себе не защищает от повторного Telegram send при повторной обработке одного scheduled event.

## 3. Что содержит новый банк

- 33 seed-pack, 1095 записей, постоянные ID R001–R1099 (1095 уникальных ID).
- В каждой записи есть `group`, `type`, RU и UA; в обоих языках есть `title`, `body`, `answer`, `explanation`.
- Answer-index согласован с seed-pack по ID, group, type, RU/UA body и answer.
- Текущий answer-index: RU — 929 `exact` / 166 `review_required`; UA — 924 `exact` / 171 `review_required`. `review_required` — флаг режима сопоставления ответа, а не автоматический вердикт об ошибке.
- Среди 160 специально перенесённых записей 45 имеют хотя бы один `review_required`; эти 45 вручную проверены. Отдельный follow-up аудит зафиксирован в `CHANNEL_TRANSFERRED_REVIEW_REQUIRED_FOLLOWUP_AUDIT_2026-12-06.md`.
- Полный банк повторно проверен: 33 seed-pack, 1095 записей, 1095 уникальных ID, все RU/UA поля заполнены, все три answer-index синхронизированы по body/answer.
- Изображение должно определяться по `group → canonical category → image URL`, не по `type`: одни и те же type встречаются в разных группах.
- Распределение: group 1 — 159; 2 — 155; 3 — 156; 4 — 159; 5 — 156; 6 — 154; 7 — 156.
- Утверждённое распределение теперь хранится в manifest и использует независимое поле `slot`; исходный `group` остаётся неизменным и определяет категорию изображения.

## 4. Утверждённое распределение 365 × 3

**Решение владельца утверждено:** использовать отдельное поле `slot`, независимое от исходного `group`. Группы и изображения не переназначаются. Утверждённый манифест: `content/CHANNEL_SLOT_MANIFEST_2026-12-06_2027-12-05.json`.

| Исходная группа | 09:00 | 14:00 | 19:00 | Всего |
|---|---:|---:|---:|---:|
| 1 — логические загадки | 124 | 35 | 0 | 159 |
| 2 — словесные загадки | 120 | 35 | 0 | 155 |
| 3 — загадки с подвохом | 121 | 35 | 0 | 156 |
| 4 — викторины | 0 | 159 | 0 | 159 |
| 5 — языковые баттлы | 0 | 101 | 55 | 156 |
| 6 — история слов | 0 | 0 | 154 | 154 |
| 7 — грамотность и языковые открытия | 0 | 0 | 156 | 156 |
| **Итого** | **365** | **365** | **365** | **1095** |

Следствия утверждённого решения:
- 09:00 получает 365 заданий из групп 1–3.
- 14:00 получает 159 заданий группы 4, 101 группы 5 и 105 выбранных заданий из групп 1–3.
- 19:00 получает 310 материалов из групп 6–7 и 55 выбранных заданий группы 5.
- Эти 160 перенесённых записей сохраняют первоначальные ID, group, difficulty и type. Слот определяет только очередь публикации и независимый цикл раскрытия предыдущего задания.
- Изображение всегда определяется по исходному group, а не по slot.
- Редакционный эффект осознан: в 14:00 встречаются дополнительные логические/словесные задания, а в 19:00 — часть языковых баттлов. Worker не должен переименовывать или искажать исходную категорию задания ради слота.

## 5. Целевая логика реализации

### Контентная модель
Нормализовать каждый seed item в единый runtime-объект:
- `id`: постоянный ID исходной записи;
- `group`: исходная группа 1–7;
- `category`: вычисленная только из group;
- `slot`: утверждённый публикационный поток (не выводить из type);
- `ru` и `uk`: `title`, `body`, `answer`, `explanation`.

Не перезаписывать исходные seed-pack при построении runtime-объектов. Не использовать `type` как единственный маршрутизатор рубрики или изображения.

### Три независимых потока
Вести отдельную последовательность для каждого слота. Для каждой даты:
1. выбрать следующий неиспользованный ID текущего потока;
2. раскрыть `answer + explanation` предыдущего задания этого же потока;
3. опубликовать новый `title + body`;
4. не показывать answer/explanation нового задания до следующего поста;
5. после подтверждённой отправки зафиксировать ID, дату и message_id.

Первый день запуска не должен пытаться раскрывать несуществующее предыдущее задание. Все три потока, включая 19:00, используют reveal, потому что новый банк групп 6–7 содержит интерактивные задания с answer/explanation.

### Язык
Использовать один `CHANNEL_LANGUAGE` для всего поста, как сейчас. RU и UA должны выбирать одну и ту же запись по ID; меняется только языковой текст.

### Изображение
Использовать исходную группу записи:
`group → canonical category → один из семи проверенных URL`.
Не подставлять изображение по времени слота. Неизвестная группа/категория должна приводить к явной ошибке валидации и диагностике; тихо отправлять пост без изображения нельзя. Поскольку изображение декоративное, при временной недоступности URL допустим заранее определённый текстовый fallback с записью ошибки в лог.

### Telegram форматирование
Перед отправкой проверить итоговый размер текста. У Telegram есть отдельный лимит длины caption у фото; нельзя слепо передавать длинный объединённый текст в `sendPhoto.caption`. Рекомендуемый fallback, сохраняющий ровно один пост: если подпись не помещается, отправить тот же полный текст через `sendMessage` без фото. Не обрезать body, answer или explanation и не создавать второй пост только ради остатка текста.

### Footer
Сохранять две текущие кнопки и их URL. Текстовый CTA привести к формулировкам спецификации:
- RU: «Напиши свой ответ в „Чат канала“.»
- UA: «Напиши свою відповідь у „Чат каналу“.»
Не добавлять footer в JSON — его добавляет Worker.

## 6. Состояние и защита от дублей

Текущий Worker имеет только два secret bindings и не имеет постоянного хранилища состояния. Для корректной последовательности необходим отдельный state layer, привязанный только к `wordlake-channel`.

До реализации выбрать и документировать конкретный storage binding. Требования к нему:
- отдельный cursor для каждого из трёх слотов;
- журнал `date + slot + content_id + Telegram message_id + status`;
- уникальный ключ `date:slot`;
- атомарное резервирование слота, чтобы два запуска не выбрали разные задания;
- состояния как минимум `reserved`, `sent`, `uncertain`;
- при повторном запуске `sent` не отправлять заново;
- `uncertain` не отправлять автоматически повторно без сверки с Telegram, чтобы не создавать дубликаты.

KV без дополнительной координации не следует считать атомарной блокировкой. Предпочтителен сериализованный координатор (например, отдельный Durable Object только для канала) или иной storage, чьи транзакционные гарантии будут проверены. Нельзя добавлять binding или менять существующие ресурсы без отдельного согласованного шага.

Абсолютная exactly-once доставка между Cloudflare и Telegram не может быть гарантирована одной локальной транзакцией: возможен сбой после успешного Telegram send, но до записи message_id. Для такого неопределённого окна нужна отметка `uncertain` и безопасная ручная сверка, а не слепой повтор.

## 7. План внедрения по этапам

1. **Заморозить исходное состояние.** Сохранить исходник версии 42, ETag, deployment ID, cron и имена bindings. Не читать/экспортировать значения секретов.
2. **Использовать уже утверждённое распределение** из `CHANNEL_SLOT_MANIFEST_2026-12-06_2027-12-05.json`. Перед реализацией повторно проверить таблицу `id → group → slot → category`: ровно 1095 строк, уникальные ID, 365 записей на слот и сохранение исходной группы.
3. **Подготовить read-only сборщик/валидатор банка.** Загрузить 33 seed-pack и проверить JSON schema, ID uniqueness, языковые поля, answers/explanations, ссылки изображений, распределение по slot. Никакой отправки в Telegram.
4. **Подготовить тесты рендеринга.** Для каждой записи сформировать RU/UA preview; проверить reveal предыдущего задания, первый день, все семь изображений, неизвестную группу, длинный caption, HTML escaping и CTA.
5. **Подготовить изолированную тестовую конфигурацию.** Не использовать production channel для тестов. Отдельный тестовый Worker/бот/чат — только после отдельного разрешения и с изолированными секретами. Не подключать его к игровым Workers.
6. **Добавить состояние только для wordlake-channel.** Выбрать сериализованный storage, миграцию курсоров и правила `reserved/sent/uncertain`. Существующие секреты оставить нетронутыми.
7. **Реализовать минимальный патч.** Заменить встроенный BANK на загрузку/упаковку нового контента; заменить type-based itemFor на slot queue; добавить независимые курсоры, reveal всех трёх потоков, проверку изображения и caption, идемпотентность/диагностику. Сохранить `/health`, `/preview`, защищённый `/admin/test-send`, footer и язык.
8. **Проверить preview.** Сверить минимум 14 последовательных дней для всех трёх слотов, включая переход даты, RU/UA, отсутствие повторов и отсутствие пропусков.
9. **Провести controlled test.** Только с отдельным подтверждением пользователя и тестовым чатом. Не вызывать production `/admin/test-send` без отдельного явного разрешения.
10. **Подготовить релиз и откат.** Перед публикацией сверить активную версию/ETag и diff. После отдельного разрешения выпустить новую версию только `wordlake-channel`, сначала с ограниченным процентом трафика, затем проверить сообщения и state. При ошибке вернуть 100% трафика на сохранённую версию 42; помнить, что откат кода сам по себе не откатывает записи state storage.

## 8. Критерии приёмки

- Ровно три публикации в день: 09:00, 14:00, 19:00 Europe/Kyiv.
- Для каждой даты и слота — не более одной подтверждённой отправки.
- Все 1095 ID распределены по утверждённым потокам без повторов и пропусков, если выбран полный годовой цикл.
- На следующий день в том же потоке раскрываются answer и explanation вчерашнего задания.
- В 19:00 reveal работает так же, как в 09:00 и 14:00.
- Язык RU/UA консистентен в title, body, reveal, CTA и footer.
- Изображение соответствует фактическому group, а не slot или type.
- Неизвестные данные обнаруживаются до публикации.
- Длинный текст не обрезается и не вызывает непредусмотренную вторую публикацию.
- `/preview` не отправляет сообщения; `/admin/test-send` остаётся защищённым.
- Никакие другие Workers, Mini App, игровые боты, секреты и webhook не меняются.

## 9. Границы выполненной работы

При составлении этого runbook выполнены только read-only запросы к Cloudflare для Worker `wordlake-channel` и чтение контентного репозитория. Не выполнялись PUT/PATCH/DELETE, upload, deployment, изменение cron, bindings, секретов, Telegram API или тестовые отправки. Другие Workers не изменялись.

 
## Offline manifest build result — 2026-12-05

GitHub Actions is unavailable in the current repository/account environment, so the manifest was generated offline and committed through the GitHub Contents API. No paid Actions execution is required for the current build.

- Manifest: `content/CHANNEL_SLOT_MANIFEST_2026-12-06_2027-12-05.json`
- 1,095 records; 1,095 unique IDs.
- Slot counts: 09:00 = 365; 14:00 = 365; 19:00 = 365.
- Group-slot quotas and sequence indices 1–365 validated.
- Canonical image category and image filename validated against original group.
- Manifest commit: `623fa2136146bb0d43373dabb354ad09ead85b5d`
- Final cleanup commit removing temporary build chunks and the unavailable Actions workflow: `2cd602ad79ff904a5b20907c72cf6bc566d8fcbc`
- Editorial review queue: `content/CHANNEL_TRANSFERRED_RECORDS_REVIEW_2026-12-05.md`, containing 160 transferred IDs (105 to 14:00, 55 to 19:00).

**Production gate remains closed:** editorial review of all 160 transferred records is still pending. No Cloudflare Worker source, deployment, cron, secrets, bindings, Telegram webhook, or Telegram messages were changed during this build.


## Editorial re-audit checkpoint — 2026-12-06

A corrected re-audit document was added:
- `content/CHANNEL_TRANSFERRED_RECORDS_AUDIT_CORRECTION_2026-12-06.md`
- Commit: `d09b9ddd0254fe9bbed95e318dbd80302fc6aa02`

Verified cross-check:
- 160/160 transferred queue IDs match the manifest.
- 160/160 transferred IDs have answer-index rows.
- 26 records have at least one `review_required` answer-index status (RU 25, UA 24; 134 are exact in both languages).
- Confirmed defects: R126, R291, R235, R330, R305.
- Editorial risks/decisions: R155, R268, R303, R337; localization policy decisions for R086, R637, R932, R1039; duplicate check for R434 remains pending.
- Correction: preliminary claim that R547's answer 7 is wrong was withdrawn; the source count is 2 + 2 + 3 = 7.

This is a documentation checkpoint, not completion of the editorial audit. No source content, manifest, indexes, Cloudflare Worker, Telegram configuration, or production deployment was changed. Production remains blocked pending the full audit, source corrections, rebuild, and explicit owner authorization.


## Manual review of all 26 answer-index flagged transferred records — 2026-12-06

Detailed record-by-record review saved:
- `content/CHANNEL_TRANSFERRED_REVIEW_REQUIRED_26_MANUAL_AUDIT_2026-12-06.md`
- Commit: `2e8fa1f068c1f12aa45820790bb91505c62c3262`

Findings:
- All 26 flagged records were opened in their source seed packs and RU/UA title, prompt, answer, explanation were compared.
- Confirmed correction/decision items: R155, R270, R303, R330, R355, R421, R434, R491, R550.
- Confirmed near-duplicate pairs: R003/R492, R037/R540, R375/R500.
- R421 and R491 also share the same heat-based switch puzzle structure and need a distinctness decision.
- This is a completed pass over the 26 flagged records only. It does not complete the full 160-record audit.
- No seed-pack content, answer index, manifest, Cloudflare Worker, Telegram configuration, or production deployment was changed.
- Production remains blocked.


## Editorial checkpoint — transferred records from seed packs 001–008 — 2026-12-06

Batch report:
- `content/CHANNEL_TRANSFERRED_RECORDS_SEEDPACK_001_008_AUDIT_2026-12-06.md`
- Commit: `8f55943f7b10c1787f2d35f410f6efe2e1e82220`

Coverage: 39 transfer-queue records found in seed packs 001–008 were inspected at source level (RU/UA title, body, answer, explanation, allocation group/slot).

New/confirmed findings:
- R235: answer fields conflict with explanations; correct counts are RU 3 and UA 2.
- R291: prompt/answer mismatch; month question paired with unrelated walking riddle answer.
- R126: UA impossible anagram; RU is valid.
- R004/R574 duplicate electric-train smoke trick.
- R091/R434 duplicate February/sleep ambiguity.
- R116/R355 near-duplicate 6-to-9 rotation trick.
- R111 and R183 need wording review.

No seed-pack content, answer indexes, manifest, Cloudflare Worker, Telegram configuration, or production deployment changed. This batch does not complete the 160-record audit; production remains blocked.


## Editorial checkpoint — seed packs 009–016 — 2026-12-06

Report: `content/CHANNEL_TRANSFERRED_RECORDS_SEEDPACK_009_016_AUDIT_2026-12-06.md`
Commit: `4a078996ea1c38137706fdf6b45c89e6ac17595d`

41 queue records from seed packs 009–016 were re-fetched and checked. 29 were first-time editorial reviews; 12 were rechecks of records already covered by the separate 26-record answer-index manual audit.

Confirmed content defects:
- R291: month question paired with unrelated return-to-start answer/explanation.
- R305: Russian one-letter replacement task cannot produce «КРОТ» from «КОТ»; Ukrainian variant has no supported answer.
- R330: Russian answer 20 km contradicts the literal condition; Ukrainian version correctly flags no solution.
- R268: no-solution anagram needs explicit approval as an intentional attention-trap rubric item.

New duplicate signals:
- R424 duplicates R036 (four cats in four corners).
- R428 duplicates R217 (antonym for «щедрый/щедрий»).

Other previously known duplicates rechecked: R421/R491, R492/R003, R500/R375, R434/R091, R355/R116.

Progress, counted without double-counting answer-index flagged records:
- Packs 001–008: 31 first-time records.
- Packs 009–016: 29 first-time records.
- Total first-time editorial review: 60/134; 74 remain.
- The 26 answer-index flagged records remain a separate review set.
No source content, manifest, Cloudflare Worker, Telegram configuration, or production deployment changed. Production remains blocked.


## Editorial checkpoint — seed packs 017–024 — 2026-12-06

Report: `content/CHANNEL_TRANSFERRED_RECORDS_SEEDPACK_017_024_AUDIT_2026-12-06.md`
Commit: `286d5bb2c8f237c92a7c4ef07b475efc9d769332`

46 queue records in packs 017–024 were source-checked. 40 are first-time reviews; 6 were rechecks of records already in the separate 26-record answer-index manual audit.

New content/localization findings:
- R550: Ukrainian «снігопад/водоспад» does not support the same meaningful shared-morpheme explanation as Russian «снегопад/водопад».
- R637: Ukrainian answer «тіло» means body, not a body part as the prompt asks.
- R654: Ukrainian «тік» is uncommon; decide whether rare vocabulary is acceptable.

New duplicate signals:
- R532/R496: same reverse-reading word construction in both languages.
- R599/R505: same overtaking-second-place riddle.
- R607/R749: identical 28-days-in-months question.
- R742/R428/R217: same antonym pair.
- R784/R435: same six-eggs/last-person-takes-basket trick.

Progress among 134 records outside the answer-index flagged set, without double-counting:
- Packs 001–008: 31 first-time reviews.
- Packs 009–016: 29.
- Packs 017–024: 40.
- Total 100/134; 34 remain.
The 26 flagged records remain a separate review set. No source content, manifest, Worker, Telegram configuration, or production deployment changed. Production remains blocked.


## Editorial checkpoint — seed packs 025–033 — 2026-12-06

Report: `content/CHANNEL_TRANSFERRED_RECORDS_SEEDPACK_025_033_AUDIT_2026-12-06.md`

- All 34 transferred queue records sourced from packs 025–033 were inspected in RU/UA.
- Main editorial pool progress is now 134/134; the separate answer-index flagged set is 26/26. All 160 transferred records have received editorial review.
- Findings requiring correction/decision include R846 (Ukrainian stress-pair does not work), R1020 (five books mentioned but only four named), R853 (incomplete wording), R889 (overbroad absolute wording), and R987 (unnecessary English gloss). Existing known corrections remain open.
- New near-duplicate pattern: R935/R1040, both “continue every other item” sequences (months vs weekdays).
- The source packs, answer indexes, manifest, images and Worker were not modified. No Cloudflare or Telegram operations were performed.

**Production gate remains closed.** Next steps: consolidate the duplicate/near-duplicate matrix across all 160 records; prepare a single correction proposal with RU/UA replacement text; obtain approval before editing source packs; rebuild and validate indexes/manifest only after approval; then prepare the isolated Worker migration test plan. No production deployment or publication without explicit authorization.


## Consolidated duplicate matrix — 2026-12-06

- Matrix: `content/CHANNEL_TRANSFERRED_DUPLICATE_MATRIX_2026-12-06.md`
- Commit: `7a1b639b042a4b8ea84ab27e5b2543065d6da693`
- Consolidated 14 duplicate/near-duplicate groups across the 160 transferred records.
- Also documented three similar-but-not-duplicate cases: R781 vs R003/R492; R549 vs R410; R248 vs R495.
- The matrix preserves original group/category/image semantics; it does not authorize deleting, replacing or editing any source records.

**Next work item:** prepare one correction proposal with exact RU/UA replacement text for content defects/localization issues and explicit keep/replace recommendations for each duplicate group. Do not update source seed packs until the user approves that proposal. After approved edits, rebuild answer indexes and manifest, then rerun all integrity checks. Production activation remains blocked and no Worker or Telegram configuration has been changed.


## Draft correction proposal — 2026-12-06

- Proposal: `content/CHANNEL_TRANSFERRED_CORRECTION_PROPOSAL_2026-12-06.md`
- Commit: `7e97eeb3f703d116015f32834effb5971ca126e7`
- Includes proposed RU/UA corrections for factual/content defects and wording issues, plus a proposed keep/replace decision for each duplicate group.
- Newly clarified issue: R111 says «part of a tree» / «частина дерева» but the intended shared word is «ножка/ніжка»; the prompt should refer to a mushroom, not a tree.
- Proposed policy question: whether impossible-anagram attention traps (R268, R303, R337) are an allowed subcategory or should be replaced with solvable tasks.

**No source records were changed.** The proposal is awaiting owner approval. Do not edit seed packs, rebuild answer indexes/manifest, or activate production until the user approves the correction and duplicate decisions. No Cloudflare Worker, Telegram bot/channel, Mini App, webhook, cron, secrets, or publication was touched.


## First content correction batch applied — 2026-12-06

- Report: `content/CHANNEL_CORRECTIONS_APPLIED_2026-12-06.md`
- Report commit: `f896f6ff9d9e1cac31594a5976754e73f878b74b`
- 17 reviewed records corrected across 13 seed packs; all three answer-index files synced.
- For 13 records with an answer change, both language match modes were conservatively reset to `review_required` pending answer-level manual confirmation.
- All touched pack files were re-read and their RU/UA body/answer fields were compared with the answer indexes: no mismatches in the inspected records.
- No ID/group/difficulty/type changes; manifest and slot/image allocation intentionally remain unchanged.
- Duplicate replacement work and the policy for impossible-anagram items R268/R303/R337 remain open.
- No Worker/Cloudflare/Telegram/Mini App changes or publication actions.


## Duplicate replacement batch and full-bank validation — 2026-12-06

- Report: `content/CHANNEL_DUPLICATE_REPLACEMENTS_APPLIED_2026-12-06.md`
- Report commit: `57c166f43f4a5931666281d4a2653eed9dd99845`
- Replaced 15 duplicate/near-duplicate records across 14 groups, preserving IDs/group/difficulty/type/source pack; replaced R268/R303/R337 with solvable bilingual word tasks.
- All three answer-index files synced. Current match-mode counts: RU 926 exact / 169 review_required; UA 924 exact / 171 review_required.
- Full bank rechecked across all 33 seed packs: 1095 records, bilingual fields complete, no missing answer-index rows, no body/answer mismatches.
- Manifest left unchanged because allocation-driving fields (ID/group/difficulty/type/source_pack) were preserved; the deterministic output should remain identical. A final script rebuild remains a pre-migration checkpoint.
- Production activation remains blocked pending answer-level review_required audit and final rebuild. No Cloudflare/Worker/Telegram/Mini App changes or publications.


## Follow-up answer-index review after corrections — 2026-12-06

- Report: `content/CHANNEL_TRANSFERRED_REVIEW_REQUIRED_FOLLOWUP_AUDIT_2026-12-06.md`
- Report commit: `cc5e4641b4a42ed2f0a7ed6317cdbec6e0ffd728`
- The 19 additional/changed flagged transferred records were manually reviewed; the earlier 26-record review was revisited against the corrected source texts.
- The 160-record transferred set contains 45 records with at least one `review_required` language. This flag is a matching-policy status, not an error count.
- R421 now explicitly states incandescent bulbs; R126 and R303 Ukrainian variants were corrected after linguistic review.
- Current global index status: RU 926 exact / 169 review_required; UA 924 exact / 171 review_required. Do not automatically convert all review_required to exact; flexible-answer policy still needs to be respected.
- Source group/difficulty/type/slot/image mappings remain unchanged. No Worker/Cloudflare/Telegram/Mini App actions.


## Additional full-bank repairs outside the 160-record transfer subset — 2026-12-06

- Report: `content/CHANNEL_ADDITIONAL_BANK_REPAIRS_2026-12-06.md`
- Report commit: `e57d032cf4f9e29cc4f827d64f9169e46745fe1d`
- Six additional defects repaired: R114, R164, R267, R338, R443, R882. These were outside the 160-record transferred subset but present in the 1095-record annual bank.
- Three more unsolvable/no-answer word tasks (R267/R338/R443) and one invalid anagram (R164) replaced with valid tasks; R114 Ukrainian localization and R882 answer/explanation mismatch repaired.
- Source packs and all three answer-index files are synced; affected pack/index parity check returned zero mismatches.
- Global answer-index counts now: RU 929 exact / 166 review_required; UA 924 exact / 171 review_required. All indexes remain 346/385/364 = 1095 unique IDs.
- Search across all index answers found no remaining explicit no-solution anagram responses under the checked patterns. This is a targeted scan, not a full semantic audit of every non-transferred record.
- No structural manifest fields changed; no Worker/Cloudflare/Telegram/Mini App operations or publications.


## Исправление после live source + parity audit — 2026-12-06
Прямой подсчёт активного deployed source v42 показал 23 BANK-записи (8 riddle, 8 quiz, 7 word_fact), с циклами 8/8/7 дней. Старое число 44 в первоначальном runbook было ошибочным. Полная проверка seed-pack ↔ answer-index ↔ manifest завершена: 1095 записей, 0 расхождений; см. `FULL_SEED_INDEX_MANIFEST_PARITY_AUDIT_2026-12-06.md`. Текущие matcher totals: RU 929/166, UA 924/171.
