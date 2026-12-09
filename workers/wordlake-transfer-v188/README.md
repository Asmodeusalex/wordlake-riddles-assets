# wordlake-transfer v188 source delta

Cloudflare production version: `3192cb84-b870-4470-ac8b-7bb1bfd1fa62` (v188), deployed at 100%.

- Updated main module: `../wordlake-transfer-v188-uk-candidate.js`.
- The seven imported modules are byte-for-byte inherited from `../wordlake-transfer-v186/` and were not changed.
- v188 keeps the v186 notification language fixes and v187 Telegram command fixes.
- v188 additionally forces Ukrainian for Telegram Stars invoice titles/descriptions and pre-checkout failure text.
- Prices, Stars amounts, product IDs, payment approval, receipts, and purchase state were not changed.
- Production bindings match v184: BOT_TOKEN secret retained, DB, TRANSFER KV, STARS_ENABLED=true.
- Rollback: v187 `f2e46288-61cb-4d23-929e-1b8c56dc6991`; v186 `68416b03-78d4-4e30-9358-bee430ce67ec`; original baseline v184 `64f556be-a2bd-42a7-8c65-0c6a8d9533b3`.
