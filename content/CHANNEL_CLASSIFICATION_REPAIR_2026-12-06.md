# WORDLAKE Channel — repair of seven classification changes — 2026-12-06

## Defect found
A full comparison of all 33 current seed packs against the approved annual slot manifest found seven records whose current seed-pack group/type had been changed after the manifest was built. The corresponding manifest rows still retained the originally approved classifications. This broke the immutable-group policy, changed group quotas, and would make the deterministic manifest builder fail its expected group-count validation.

Git history identified the cause: six metadata-alignment commits intentionally changed group/type to fit replacement prompts. Those edits violated the rule that a replacement prompt must preserve the target record's original ID, group, difficulty, type, and pack position; the replacement content must instead fit the original classification.

## Seven records repaired
| ID | Restored group/type | New RU/UA content direction |
|---|---|---|
| R342 | 6 / etymology | Latin musculus literally means “little mouse”; bilingual explanation of the word muscle origin |
| R362 | 3 / trick | Eight days without sleep — night sleep wordplay |
| R538 | 3 / trick | Age increases with each year and never decreases |
| R760 | 5 / battle | Anagram КАРЕТА → РАКЕТА |
| R784 | 3 / trick | What can be caught but not thrown — a cold |
| R799 | 6 / language | The word alphabet comes from Greek alpha and beta; RU/UA prompts aligned |
| R967 | 5 / battle | Anagram АВТОР → ТОВАР |

## Files updated
- Seed packs: seed-pack-011.json, seed-pack-012.json, seed-pack-017.json, seed-pack-023.json, seed-pack-024.json, seed-pack-029.json.
- Answer indexes: answers-index-001.json, answers-index-002.json, answers-index-003.json.
- Each seed record's ID, difficulty and pack position were preserved. Group/type were restored to the values in the approved manifest. Only RU/UA title/body/answer/explanation and corresponding answer-index group/type/body/answer were updated.
- All seven records retain exact matching mode in both languages.

## Verification after writes
- All seven repaired records were fetched again from GitHub.
- For all seven: seed group/type equals manifest group/type; answer-index group/type equals seed; RU body/answer equal index; UK body/answer equal index.
- Result: 7/7 manifest classification matches; 7/7 bilingual index parity passes; 0 mismatched fields in these repaired records.
- Recounted all 33 seed packs in five batches. Group totals now exactly match the approved manifest quotas:
  - group 1: 159
  - group 2: 155
  - group 3: 156
  - group 4: 159
  - group 5: 156
  - group 6: 154
  - group 7: 156
- Total remains 1,095 records.
- The 1,095-record manifest and its 365/365/365 slot allocation were not modified.

## Historical metadata-change commits that caused the defect
- bf3c7b28d99929bcfb0d44173f9bcc298179e098 — R342 group 6/etymology changed to group 4/quiz.
- 4ef3756954d9b970dad7ee4b8c03d6c1127f3d86 — R362 group 3/trick changed to group 4/quiz.
- 2165ec6a25444f9764b0d9ed6b0a20e44e59ac7a — R538 group 3/trick changed to group 4/quiz.
- 3cd47aaca4ca5469d79305799d76cbeb89858c7e — R760 group 5/battle changed to group 7/literacy.
- 09f96cce9902ed25182b5fb4d7132374d042dd54 — R784 group 3/trick and R799 group 6/language changed to group 4/quiz.
- c0d585a4c8c020979d7b3ba5a46a2808f762e142 — R967 group 5/battle changed to group 4/quiz.

## Runtime status
- No Cloudflare Worker, deployment, cron, Telegram webhook/API, secret, KV, Durable Object or production publication was changed.
- No images were created, copied, renamed or changed. RU and UA continue to share the same seven image assets.
- The production channel Worker still contains the legacy 44-record bank. This repair makes the current GitHub bank and manifest structurally consistent; it does not deploy the 1,095-record bank to production.

## Next step
Run the deterministic manifest builder in a controlled local checkout and compare its output with the committed manifest. Then prepare an isolated Worker migration test for the 44-to-1,095 transition, slot cursor/idempotency, reveal flow, image mapping and Telegram caption fallback.