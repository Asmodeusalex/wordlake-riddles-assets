# WORDLAKE CHANNEL + WORDLAKE TIM — рабочий аудит двух компонентов — 2026-12-06

## Область работ — строго
- Разрешённая текущая область: только контент/публикации WORDLAKE Channel и Telegram-бот WORDLAKE TIM.
- WORDLAKE Mini App, игровая логика, интерфейс, Pages, игровой Worker и любые игровые публикации полностью исключены. Не читать, не проверять и не менять их.
- RU и UA используют один и тот же общий комплект изображений. Не создавать отдельные украинские картинки, дубликаты, папки или графические пакеты. Меняется только языковой текст.
- Production deployments, Telegram webhook, канал, cron, secrets и storage не менять до подготовки и проверки патча в безопасном режиме.

## Текущее подтверждённое состояние Cloudflare
### wordlake-channel
- Активная версия 42: 9e72f956-05a6-4b25-bb7b-8abc5a097c67; deployment 4bde58ae-4db0-49e6-9cc6-fd6fa78a8e58; 100% трафика.
- Cron: */5 * * * *; bindings: только CHANNEL_ADMIN_SECRET и CHANNEL_BOT_TOKEN (значения не читались).
- Прямое чтение активного source версии 42 подтвердило legacy BANK на 23 записи: 8 riddle, 8 quiz, 7 word_fact; не использует 1095 seed-pack/answer-index. Повтор цикла: 8/8/7 дней.
### wordlake-tim
- Активная версия 31: c7dcfc25-3704-480e-81a8-4562127abdc6; deployment eb258088-6913-4b57-a1d7-46664c06d621; 100% трафика.
- Bindings: TIM_STATE KV, WINNER_STATE Durable Object SQLite, TIM_BOT_TOKEN, TIM_SETUP_KEY, TIM_WEBHOOK_SECRET (значения secrets не читались).
- Отдельного cron у TIM нет.

## Подтверждённые проблемы wordlake-channel
1. Старый массив из 23 записей вместо утверждённого банка из 1095 bilingual records и трёх answer-index.
2. Выбор заданий по type и циклическому индексу; отсутствует использование утверждённого manifest и независимых очередей slot.
3. В formatWithReveal задано slot===3 ? null : itemFor(...), поэтому поток 19:00 не раскрывает предыдущее задание. Это несовместимо с новым банком, где 19:00 — интерактивные задания с answer/explanation.
4. В коде отсутствует постоянный cursor/slot ledger и атомарная блокировка. Cron срабатывает каждые 5 минут и рассчитывает на проверку локальной минуты; повторная доставка/повторное выполнение не защищены постоянным ключом date:slot.
5. sendPhoto передаёт полный текст в caption без проверки лимита Telegram и без fallback на sendMessage; длинные RU/UA тексты могут завершиться ошибкой отправки.
6. imageFor берёт item.category; новая схема требует group → canonical category → общий image URL. Текущий legacy BANK не содержит group.
7. В observability за 2026-12-01—2026-12-07 найдено 22 события channel worker (cron ticks и WORDLAKE_CHANNEL_TEST_SENT 3/4/5), ошибок в возвращённых событиях не видно. Это не подтверждает успешность трёх ежедневных публикаций; последние события были 2026-12-05 13:45 UTC.

## Подтверждённые проблемы wordlake-tim
1. Код загружает три answer-index JSON из GitHub и использует exact match; review_required записи не активирует. Это согласуется с текущей политикой безопасной проверки.
2. Durable Object SQLite атомарно фиксирует первого победителя через INSERT OR IGNORE в winners. Механизм реализован, но текущая production-версия не прошла полный end-to-end тест после последнего обновления.
3. В webhook нет дедупликации update_id. Вхождение update_id найдено только в диагностическом payload last_webhook. Повторная доставка Telegram update обрабатывается повторно; DO защищает уникальность победителя, но повтор может повторно выполнять действия и повторно активировать/обрабатывать forward.
4. Автоактивация проверяет is_automatic_forward и forward_origin.type === 'channel', но не закрепляет ожидаемый channel_id. Автоматическая пересылка из другого канала потенциально может активировать запись, если её текст совпадёт с индексом.
5. Проверка текста пересылки использует normalizedPost.includes(body); при совпадениях нескольких ID новая задача не активируется. Это безопаснее неоднозначной активации, но требует тестов на совпадающие/вложенные body и reveal.
6. Закрытие предыдущей задачи зависит от нахождения её accepted answer в тексте до нового body. Если channel не раскрыл предыдущий ответ (сейчас это происходит для 19:00), старый challenge может остаться активным.
7. GET /diagnostics не имеет аутентификации в текущем исходнике и возвращает webhook metadata, последние chat/message IDs, last_answer и winner status. Это временная диагностическая поверхность; её нужно закрыть или защитить до дальнейшего использования.
8. KV используется для диагностик/счётчиков; KV read-modify-write не является атомарным. Winner claim вынесен в Durable Object, что правильно. Антифлуд всё ещё требует живых проверок на ложные срабатывания и конкурентные сообщения.
9. Cloudflare Observability за 2026-12-01—2026-12-07 вернул 0 событий для service=wordlake-tim. Это означает отсутствие доступных в выбранном telemetry dataset событий за окно, но не доказывает, что webhook не работал (возможны отсутствие логов/семплирование/другой источник).

## Что уже подтверждено ранее пользователем
- Telegram webhook ранее возвращал telegram_ok=true, pending_update_count=0 и last_error_message пустой.
- Пользователь подтвердил, что тестовая команда отвечает, а тестовая реакция 🏆 успешно устанавливается.
- Это не является end-to-end подтверждением автоматической активации challenge по публикации и выбора единственного победителя.

## Следующие проверочные/исправительные пакеты
1. Channel: собрать валидатор manifest ↔ seed packs ↔ answer-index; проверить 1095 уникальных ID, 365 на слот, неизменность group и общий image mapping.
2. Channel: подготовить новую архитектуру worker (slot queues, per-slot cursor, reveal all 3 slots, date:slot ledger, atomic reservation, safe uncertain state, caption fallback, image group mapping) в preview/static тестах.
3. TIM: закрыть /diagnostics или добавить администраторскую аутентификацию; добавить update_id idempotency в Durable Object; закрепить ожидаемый channel_id; обработать повторные forwards и stale active challenge.
4. TIM: проверить все три индекса на cold start, точное RU/UA совпадение, review_required block, один активный challenge, первый победитель, второй ответ, гонку двух ответов, повтор webhook, неверный/обычный forward, API failure и reaction retry.
5. Только после тестов — отдельный контролируемый live smoke test в тестовом чате/канале. Не публиковать production и не менять webhook без отдельного разрешения.

## Изменения этого аудита
- Только чтение исходников, Cloudflare versions/deployments/schedules/bindings metadata, telemetry и GitHub документации.
- Ни один Worker, deployment, webhook, cron, secret, KV, Durable Object, контентный файл, answer-index, manifest или изображение не изменён.
- Отдельные украинские изображения не создавались.

## Дополнительная read-only проверка live-состояния TIM через KV — 2026-12-06
- Ключ setup/webhook_registered присутствует: защищённая регистрация webhook ранее успешно завершилась.
- Последний сохранённый webhook update: 2026-12-06T12:02:17.781Z; chat type = supergroup; обычное сообщение от пользователя, не automatic forward, не bot, не sender_chat.
- Диагностический этап ответа: answer_checked в 2026-12-06T12:02:17.838Z; в момент проверки было 1 активное задание, точного совпадения ответа не найдено.
- Это подтверждает, что TIM получил групповое сообщение и прошёл путь проверки ответа в указанное время. Это НЕ подтверждает активацию задания из канальной автопересылки, корректность ответа-победителя или доставку реакции 🏆.
- Чаты, message IDs, update IDs и текст сообщения в отчёт не записывались. Секреты не читались. KV только читался.

## Коррекция после прямого deployed-source аудита — 2026-12-06
- Предыдущие упоминания 44 записей и «ошибочного 23» неверны; активная версия 42 содержит 23 записи (8/8/7), что проверено подсчётом `ru`, `uk` и `type` в deployed source.
- Репозиторный parity audit: 1095 seed records, 1095 index rows, 1095 manifest records, 0 несовпадений RU/UA body/answer и group/type, 365 записей на каждый слот. См. `FULL_SEED_INDEX_MANIFEST_PARITY_AUDIT_2026-12-06.md`.
- Актуальные matcher totals: RU 929 exact / 166 review_required; UA 924 exact / 171 review_required.
- Актуальные риски TIM: публичный `/diagnostics`, отсутствие source-channel allow-list и update_id idempotency, а также occurrence key вместо постоянного challenge ID. См. `WORDLAKE_CHANNEL_TIM_LIVE_SOURCE_AUDIT_2026-12-06.md`.
