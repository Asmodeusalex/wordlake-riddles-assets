# wordlake-transfer v187 source delta

Cloudflare production version: `f2e46288-61cb-4d23-929e-1b8c56dc6991` (v187), deployed at 100%.

- Updated main module: `../wordlake-transfer-v187-uk-candidate.js`.
- The seven imported modules are byte-for-byte inherited from `../wordlake-transfer-v186/` and were not changed.
- v187 adds one additional language-only change: Telegram `/start` and `/paysupport` replies now force Ukrainian instead of following Telegram's language code.
- All Mini App notification patches from v186 remain in place.
- Production bindings match v184: BOT_TOKEN secret retained, DB, TRANSFER KV, STARS_ENABLED=true.
- Rollback: v186 `68416b03-78d4-4e30-9358-bee430ce67ec`; original baseline v184 `64f556be-a2bd-42a7-8c65-0c6a8d9533b3`.
