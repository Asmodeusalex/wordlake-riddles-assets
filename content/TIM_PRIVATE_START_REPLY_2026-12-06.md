# TIM — private /start reply — 2026-12-06

## Approved behavior
In private chat, when a user sends `/start`, TIM replies exactly:

`Отец бота — 👉 @shebureshik`

For other ordinary private messages, TIM remains silent.

## Scope
Only the response text in the existing private `/start` handler was changed. The group discussion behavior, automatic-forward puzzle activation, first-correct-answer 🏆 reaction, winner storage, and spam moderation logic were carried forward unchanged. No Channel Worker, Mini App, or game code was changed.

## Production deployment
- Worker: `wordlake-tim`
- Version: 45
- Version ID: `657d693e-3011-4e5f-ad7d-b6f94239be68`
- Deployment ID: `66e8621c-66ea-46ae-a18c-4b8be7e1e5ef`
- Traffic: 100%
- Deployed: 2026-12-06 18:40 UTC

## Verification
Cloudflare read-after-write confirmed the deployed Worker source contains the new exact reply and no longer contains the old “WORDLAKE TIM на связи. Подключение Telegram успешно!” reply. Deployment history confirms version 45 receives 100% traffic.

No test message was sent to Telegram. The live visual response can be confirmed the next time the owner opens the bot and sends `/start`.
