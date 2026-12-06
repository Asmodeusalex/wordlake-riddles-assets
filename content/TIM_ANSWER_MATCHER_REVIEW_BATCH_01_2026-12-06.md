# WORDLAKE TIM — answer matcher manual review batch 01 — 2026-12-06

## Scope and method
Read-only editorial/matcher-policy review of the first 21 IDs in the 138-record non-transferred review queue. For each ID, the matching seed-pack item and answer-index row were cross-read from GitHub. RU and UK prompt, canonical answer and explanation were inspected together. No production Worker, Telegram, Cloudflare, secrets, KV, Durable Object, webhook, cron, Mini App, Pages or game resources were accessed or changed.

## Queue slice
IDs reviewed: R003, R005, R011, R015, R021, R037, R040, R050, R052, R073, R075, R077, R085, R097, R098, R099, R102, R106, R107, R109, R114.

| ID | Group | Type | RU match_mode | UK match_mode |
|---|---:|---|---|---|
| R003 | 1 | riddle | review_required | review_required |
| R005 | 1 | riddle | review_required | review_required |
| R011 | 3 | trick | review_required | review_required |
| R015 | 3 | trick | review_required | review_required |
| R021 | 5 | word_battle | review_required | review_required |
| R037 | 1 | riddle | review_required | review_required |
| R040 | 2 | wordplay | review_required | exact |
| R050 | 5 | word_battle | review_required | review_required |
| R052 | 5 | word_battle | review_required | review_required |
| R073 | 5 | word_battle | review_required | review_required |
| R075 | 5 | word_battle | review_required | review_required |
| R077 | 6 | word_history | review_required | review_required |
| R085 | 1 | riddle | review_required | review_required |
| R097 | 5 | word_battle | review_required | review_required |
| R098 | 5 | word_battle | review_required | review_required |
| R099 | 5 | word_battle | review_required | review_required |
| R102 | 6 | word_history | review_required | exact |
| R106 | 1 | logic | review_required | review_required |
| R107 | 1 | logic | review_required | review_required |
| R109 | 1 | logic | review_required | review_required |
| R114 | 2 | wordplay | exact | review_required |

## Editorial and matcher classification

| ID | Classification | Finding / next safe resolution |
|---|---|---|
| R003 | Finite variants | Classic three-generation riddle. Core answer is three people (grandfather, father, son); allow concise normalized variants, not the full explanatory sentence only. |
| R005 | Procedural / finite policy needed | Three-switch lamp puzzle. Correct logic depends on the heat state; current long procedural string is unsuitable as a literal chat answer. Define a concise accepted-answer policy or rewrite to a closed response. |
| R011 | Single canonical answer | "Один раз" / "Один раз" is the core answer. Keep the explanatory sentence as reveal text, not as the required user submission. |
| R015 | Editorial defect / ambiguous prompt | "One is a boy" does not define the sample space or selection method. Rewrite the prompt with an explicit condition before assigning a probability; do not auto-score the current wording. |
| R021 | Open-ended | Any three school-related words beginning with С are valid. A sample trio cannot serve as the only accepted answer. Requires a structured semantic/list policy or a closed finite prompt. |
| R037 | Single canonical answer with numeric variants | Seven children: six daughters and one shared brother. Support numeric/word forms or normalize to a canonical numeric value. |
| R040 | Finite variants / terminology | Expected concept is homonyms/омоніми. Accept singular/plural and concise concept forms; RU wording should not require a full definition. |
| R050 | Open-ended | Any three fruit names without А are valid. Current example is illustrative, not exhaustive. Requires list validation or rewrite to a fixed finite set. |
| R052 | Open-ended | Any four valid length units are accepted; example list is not exhaustive. Requires semantic/list validation or rewrite. |
| R073 | Open-ended | Any three kitchen objects/products beginning with Ч are accepted. Examples cannot be the only exact answer. |
| R075 | Open-ended | Any four palindromic words are accepted; the RU/UK examples differ. Requires accepted-list semantics or closed finite options. |
| R077 | Finite variants / taxonomy | Broad answer "застарілі слова" includes historicalisms and archaisms. Decide whether broad class or either subtype is accepted; preserve distinction in explanation. |
| R085 | Procedural / finite policy needed | Nine-coin puzzle requires a multi-step strategy. Current answer is a long procedure, not a practical literal chat match. Use concise step-based response or closed staged prompt. |
| R097 | Open-ended | Any five winter-related words are valid. Example list is illustrative. |
| R098 | Open-ended | Multiple valid word chains satisfy the rule. Current example chain cannot be treated as canonical. |
| R099 | Open-ended | Any five real city names with distinct initial letters are valid. Requires list validation or finite choices. |
| R102 | Editorial defect | RU prompt asks for a non-standard class and its answer correctly rejects the premise; UK version asks for a pair and gives a different, more answerable formulation. Align both languages around a precise linguistic concept or replace the task. |
| R106 | Duplicate-content candidate | Repeats the three-switch/one-lamp puzzle already present in R005. Do not auto-enable both; select one canonical record and replace/rewrite the other after checking the bank's duplicate policy. |
| R107 | Duplicate-content candidate | Repeats the "two fathers and two sons / three people" core puzzle from R003 in a fishing setting. Review as a semantic duplicate; retain one or materially change the other. |
| R109 | Procedural / finite policy needed | Three mislabeled boxes puzzle needs a multi-step deduction. A single literal long answer is brittle; define concise accepted steps or rewrite to a closed response. |
| R114 | Single canonical answer | RU "бор" and UK "бір" are clear three-letter embedded words. The UK review flag appears conservatively set; verify normalization and allow the bare word without quotation marks. |

## Key conclusions
- Several flags are not answer errors; they arise because open-ended tasks have many valid answers while the current TIM activation path expects exact matching.
- The queue contains repeated puzzle concepts (R003/R107 and R005/R106), which should be considered in the separate semantic-duplicate pass before enabling both.
- R015 and R102 need editorial repair, not a matcher flag flip.
- R021, R050, R052, R073, R075, R097, R098 and R099 need an explicit open-ended/list-answer strategy or a rewrite into closed-answer tasks.
- Long procedural answers (R005, R085, R109) should not be submitted verbatim by users; the canonical display answer and accepted user response need separate fields/policy.
- No `match_mode` was changed. No seed pack or answer-index JSON was edited. This batch is a classification pass only, not approval for automatic activation.

## Verification and limits
- All 21 listed IDs were found in the seed bank and answer-index and read back from GitHub.
- The exact-match runtime implementation was not changed or executed.
- These are editorial/matcher classifications, not external fact-checks or full language proofreading.
- Next: continue with the next 21 IDs in the queue; then design a backward-compatible answer schema and matcher test matrix before any Worker changes.
