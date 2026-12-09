# wordlake-transfer v189 source delta

Cloudflare production version: `3683078c-3ab1-44d7-9c5b-796c58f02d82` (v189), deployed at 100%.

- Updated main module: `../wordlake-transfer-v189-uk-candidate.js`.
- The seven imported modules are byte-for-byte inherited from `../wordlake-transfer-v186/` and were not changed.
- v189 preserves all v186-v188 Ukrainian-only output changes.
- Adds correct Ukrainian quantity forms in Telegram Stars invoice titles/descriptions: алмаз/алмази/алмазів, підказка/підказки/підказок, молоток/молотки/молотків, ракета/ракети/ракет.
- No Stars amounts, prices, SKUs, orders, payment approval, receipts, or purchase mechanics changed.
- Production bindings match v184: BOT_TOKEN secret retained, DB, TRANSFER KV, STARS_ENABLED=true.
- Rollback: v188 `3192cb84-b870-4470-ac8b-7bb1bfd1fa62`; v187 `f2e46288-61cb-4d23-929e-1b8c56dc6991`; v186 `68416b03-78d4-4e30-9358-bee430ce67ec`; original baseline v184 `64f556be-a2bd-42a7-8c65-0c6a8d9533b3`.
