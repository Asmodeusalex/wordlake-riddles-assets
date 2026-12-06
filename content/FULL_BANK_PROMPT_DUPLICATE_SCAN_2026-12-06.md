# WORDLAKE — full-bank prompt duplicate scan — 2026-12-06

## Scope and method
Read-only scan of all 1,095 answer-index records in the three current index files. Compared RU and UK prompt bodies after conservative whitespace/case/punctuation normalization and removal of the standard "write your answer in channel chat" CTA. Also computed token-set Jaccard similarity to surface near-duplicate prompts. This is a candidate-finding scan, not an automatic deletion or rewrite pass.

No seed packs, answer-index, manifest, Worker, Telegram or Mini App/game resources were modified.

## 1. Exact prompt duplicate

| IDs | Finding | Disposition |
|---|---|---|
| R539 / R1065 | RU and UK prompts are identical after normalization. Both ask the same impossible "overtake the last runner" question. The accepted answers differ only in wording, not meaning. | Confirmed duplicate. Replace one record's prompt in both languages after checking slot/group constraints. |

This is the only exact bilingual prompt duplicate found by normalized body comparison across the full index.

## 2. High-confidence semantic duplicate clusters

| IDs | Shared concept | Assessment |
|---|---|---|
| R044 / R179 / R540 | Three tablets, first dose immediately, then every 30 minutes; total elapsed time one hour | Confirmed same puzzle. R044 and R540 ask the first-dose detail explicitly; R179 uses a slightly shorter wording. |
| R002 / R224 / R574 | Lit candles, extinguish two, ask how many remain by morning | Confirmed same candle puzzle, with small number/wording variations. |
| R109 / R597 | Three boxes with all labels wrong; one fruit draw from the mixed-label box | Confirmed same classic deduction puzzle. |
| R539 / R1065 | Overtake the last runner | Exact duplicate in RU and UK. |
| R140 / R056 / R1006 | Correct literary usage of «ихний» vs «их» | RU overlap is strong, but UK prompts differ materially; R1006 asks for a possessive use and its UK answer is «їхній». Do not replace the whole bilingual record without a language-by-language review. |
| R236 / R306 / R799 | Greek letters alpha + beta explain the word alphabet | Confirmed same fact question with near-identical answers. |
| R242 / R278 / R941 / R030 | Correct spelling «в течение недели» vs «в течении недели» | R242/R278/R941 are repeated RU/UK variants of the same rule. R030's RU repeats it, but its UK prompt asks a different construction and should be assessed separately. |
| R433 / R654 | Reverse «ток» to get «кот» | RU task is the same; UK versions use different source words (сон / луг), so bilingual record-level replacement is not automatic. |
| R647 / R823 | Hardest natural mineral on Mohs scale | Same fact question and same answer. |
| R216 / R218 | Give two meanings of «ключ» not related to a lock | Same open-ended vocabulary task; answer examples are equivalent. |
| R439 / R1067 | Finland as the country of a thousand lakes | Same fact question and answer; near-identical UK wording. |
| R447 / R1042 / R271 | Etymology of «карандаш» | R447 and R1042 share the Russian prompt, while their Ukrainian variants ask unrelated questions. R271's RU is the same topic but the UK prompt is unrelated. Requires per-language correction, not whole-record replacement. |
| R699 / R769 | Russian stress in «звонит» | RU prompt and answer are the same; UK variants are unrelated. |

## 3. Near-duplicate mechanism clusters requiring editorial review

| IDs | Shared mechanism | Notes |
|---|---|---|
| R355 / R424 | Pigeonhole principle: two colors, guarantee a matching pair with three draws | Same reasoning and answer; different objects (balls/socks). Near-duplicate, not text duplicate. |
| R563 / R085 | Nine objects, one differs in weight, find it in two balance weighings | Mirror puzzles (heavier ball vs lighter coin). Same solution structure, but the direction and object differ. |
| R327 / R1091 | "How many times can you subtract X from Y?" trick | Same trick answer ("once") with different numbers. Could be retained as a repeated format only if deliberate. |
| R062 / R250 / R844 | Number-sequence continuation | Distinct sequences and mathematical rules; not duplicates merely because the prompt template is identical. |
| R020 / R192 / R509 / R787 / R1034 | Identify chemical element from symbol | Distinct symbols and answers; a reusable question template, not duplicate content. |

## 4. Important false-positive control
The scan found 303 repeated answer-text groups, but repeated answers alone are not duplicate evidence. Common values such as "two", "Wednesday", "Saturn", "towel", "astronomer", "42", or "diamond" can correctly answer unrelated questions. These groups were not counted as duplicate puzzles.

Likewise, identical prompt templates with different element symbols or different number sequences are not automatically duplicates.

## 5. Recommended correction order
1. Replace one of R539/R1065 (exact bilingual duplicate).
2. Resolve R044/R179/R540, noting the same tablet puzzle has three IDs, not just the two previously listed.
3. Resolve R002/R224/R574.
4. Resolve R109/R597.
5. Resolve R236/R306/R799 and R647/R823.
6. Review the remaining clusters one language at a time where RU/UK variants diverge.
7. Keep mechanism-level near-duplicates (R355/R424, R563/R085, R327/R1091) in a separate editorial decision list; do not automatically delete them.

## 6. Before editing any record
For every proposed replacement:
- Check the exact manifest row and scheduled date/slot.
- Check pack, group, type and difficulty constraints.
- Check both language prompts and answers independently.
- Preserve stable IDs and slot assignment unless a migration plan explicitly authorizes otherwise.
- Update the seed-pack and matching answer-index row together.
- Re-run all 1,095-record seed/index/manifest parity tests.
- Re-run RU/UK answer matcher validation.
- Do not deploy production Workers as part of a content-only change.

## Result
One exact bilingual prompt duplicate and multiple high-confidence semantic duplicate clusters were found. The previous cleanup ledger understated the tablet puzzle cluster: R044 must be included alongside R179 and R540. No content was changed by this scan.

## Additional clusters confirmed in follow-up source review

| IDs | Shared concept | Assessment |
|---|---|---|
| R246 / R458 / R526 / R109 / R597 | Three containers labelled fruit types and all labels wrong; draw one fruit to identify contents | Same classic deduction puzzle. Container names/wording vary (basket/box, mixture label) but underlying one-draw inference is the same. |
| R257 / R002 / R224 / R574 | Candles are extinguished; ask how many remain after the others burn out | Same candle-count trick; R257 uses ten candles, the others use five/six. |
| R004 / R504 | Electric train and wind direction; asks where smoke goes | Same no-smoke trick. |
| R176 / R256 / R528 | Short person cannot reach 12th-floor lift button; uses umbrella in rain | Same elevator/umbrella puzzle, with small floor-number wording variation. |
| R119 / R503 | Person walks in rain without wet hair | Same bald-person trick. |
| R060 / R810 | 17 sheep; all except nine run away / die | Same wording trick and answer. |
| R187 / R424 | Two colors; minimum blind draws to guarantee a same-color pair | Same pigeonhole principle and answer (three); objects differ (pencils/socks). |
| R120 / R225 | Divide apples among people while one apple remains in the basket | Same basket-with-last-apple trick; quantities differ. |
| R361 / R573 | You take two apples; ask how many you have | Same took-two trick, with slightly different setup. |

The earlier tablet cluster remains R044/R179/R540. The complete current set therefore includes more than the five pairs in the initial post-cleanup report. These additions are evidence-based candidate clusters; do not delete or replace records without checking the exact slot and bilingual content. The exact duplicate R539/R1065 remains the only exact normalized bilingual prompt duplicate found.