# WORDLAKE TIM — answer matcher manual review batch 02 — 2026-12-06

## Scope and method
Read-only editorial/matcher-policy review of the next 21 IDs in the non-transferred review queue. Seed-pack source records and answer-index rows were cross-read from GitHub. RU and UK versions were compared for prompt meaning, answer shape and explanation. No runtime or production resources were touched.

## Queue slice

| ID | Group | Type | RU match_mode | UK match_mode |
|---|---:|---|---|---|
| R126 | 5 | challenge | exact | review_required |
| R129 | 5 | challenge | review_required | review_required |
| R131 | 6 | word_history | exact | review_required |
| R132 | 6 | word_history | review_required | review_required |
| R138 | 7 | literacy | review_required | review_required |
| R141 | 1 | riddle | review_required | review_required |
| R143 | 1 | riddle | review_required | review_required |
| R144 | 1 | riddle | review_required | review_required |
| R145 | 1 | riddle | review_required | review_required |
| R147 | 2 | wordplay | review_required | review_required |
| R155 | 3 | trick | review_required | review_required |
| R164 | 5 | challenge | review_required | review_required |
| R166 | 6 | word_history | review_required | review_required |
| R168 | 6 | word_history | review_required | review_required |
| R172 | 7 | literacy | review_required | review_required |
| R175 | 7 | literacy | review_required | review_required |
| R176 | 1 | riddle | review_required | review_required |
| R177 | 1 | riddle | review_required | review_required |
| R179 | 1 | riddle | review_required | review_required |
| R183 | 2 | wordplay | review_required | review_required |
| R190 | 3 | trick | review_required | review_required |

## Classification

| ID | Classification | Finding / safe resolution |
|---|---|---|
| R126 | Canonical per-language / language alignment check | Both are clear anagrams, but RU and UK use different source words and target words. Accept one normalized target per language; retain the language-specific task. |
| R129 | Finite variants | Expected term is abbreviation/initialism. Define accepted short forms (аббревиатура, инициальное сокращение; абревіатура, ініціальна абревіатура) and avoid requiring a full definition. |
| R131 | Editorial alignment + fact-check required | RU asks about the Turkic-origin meaning of «карандаш»; UK asks about the borrowing path of «олівець». They are different questions and need separate, fact-checked canonical answer policies. |
| R132 | Finite variants | «Переписчик/писец» and «переписувач/писар» are both legitimate labels in context. Add explicit accepted variants; keep one canonical reveal answer. |
| R138 | Canonical punctuation answer / prompt clarity | The intended answer is a comma in both languages, but the supplied explanatory answer contains alternatives and a second rewritten sentence. Separate the submitted answer (comma) from the explanation. |
| R141 | Procedural / accepted-steps policy | Glass puzzle has a clear intended transfer operation, but the answer is procedural. Accept concise description of pouring from the second full glass into the fifth empty glass; do not require the whole explanatory paragraph. |
| R143 | Procedural / accepted-steps policy | Rope puzzle has a valid 45-minute strategy, but the long sequence is unsuitable as one literal exact response. Use concise sequence matching or a closed multi-step answer format. |
| R144 | Procedural / accepted-steps policy | Bridge puzzle has a precise 17-minute sequence. Normalize the sequence as steps or accept equivalent notation; do not match the entire prose string literally. |
| R145 | Single canonical answer | Equal: each weighs one kilogram. Accept concise equivalents («одинаково», «равны»; «однаково», «рівні»). |
| R147 | Finite concept variants | Shared meaning is a basic/underlying part or foundation across three domains. Define concise accepted forms and retain explanation of the analogy. |
| R155 | Finite variants | Expected roles are catcher and umpire/referee. Accept localized spellings/transliterations and concise role names. |
| R164 | Single canonical answer | «Морковь» / «морква» is uniquely selected by category (root vegetable versus fruits). Safe candidate for exact after checking normalization. |
| R166 | Canonical concept with wording/fact review | Intended idea is the day after Sunday / the historical «неделя» naming. The RU and UK wording differ; fact-check the historical explanation and align the reveal before exact activation. |
| R168 | Canonical origin with fact-check required | Intended immediate source is French «café», with a deeper etymological chain. Verify the precise borrowing route and distinguish immediate source from ultimate origin before enabling. |
| R172 | Context-sensitive / finite variants | Both languages explicitly allow different agreement depending on meaning/context. The prompt asks which form is correct without supplying context. Rewrite to specify the intended emphasis or accept both with context-specific explanation. |
| R175 | Finite semantic explanation | Contrast is between «представить» and «предоставить» in RU, and «представити» and «надати» in UK. Several concise definitions/examples can be valid; use a finite policy rather than one long sentence. |
| R176 | Canonical solution with variants | Intended answer: the person is short and uses an umbrella to reach the higher button. Accept concise equivalent descriptions; keep explanation separate. |
| R177 | Procedural / accepted-steps policy | Five-/three-litre jug puzzle has a defined sequence to leave four litres. Use step-based matching or accept a concise normalized sequence. |
| R179 | Single canonical answer | One hour: first pill immediately, second after 30 minutes, third after another 30. Accept «один час» / «одна година» as canonical user response. |
| R183 | Single canonical term | «Энантиосемия» / «енантіосемія» is a precise term. Accept the term alone, with normalization for spelling/diacritics as appropriate. |
| R190 | Underspecified / open-ended | A circular route can explain the scenario, but the route and speeds are not constrained. Rewrite with explicit circular-track conditions or keep out of exact automatic scoring. |

## Cross-record observations
- Several rows are not erroneous; their flags protect against exact-string matching of long explanations or context-dependent answers.
- R126 and R131 have materially different RU/UK prompts; language parity means equivalent task difficulty/intent, not necessarily identical literal wording. R131 in particular needs separate factual review.
- R138, R172 and R190 need prompt/answer clarity work before auto-scoring.
- Procedural answers (R141, R143, R144, R177) need structured-step matching or a shorter closed answer.
- Clear single-answer candidates in this batch: R145, R164, R179, R183. They remain flagged in source data until matcher normalization and language-specific acceptance tests exist.

## Verification and limits
- All 21 queue IDs were found in the seed bank and answer-index and read from GitHub.
- No seed pack, answer-index row, `match_mode`, matcher code or Worker configuration was changed.
- This pass is editorial/matcher classification. It is not a full external fact-check or complete RU/UK proofreading.
- Next: batch 03, then consolidate a schema proposal for canonical answer, accepted variants, procedural/list answers and non-automatable prompts.
