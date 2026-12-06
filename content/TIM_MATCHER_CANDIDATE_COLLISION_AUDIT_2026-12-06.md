# WORDLAKE TIM — curated candidate collision audit — 2026-12-06

## Scope
Read-only collision scan of the three review-only candidate batches using the exact `wlNorm` implementation copied from the deployed `wordlake-tim` source:
- NFKC
- `toLocaleLowerCase()`
- whitespace split/collapse
- strip only the configured edge punctuation
- no internal punctuation, synonym, morphology, transliteration or number-word folding.

The 32 candidate records / 64 language branches / 110 accepted-answer entries remain `runtime_eligible=false`. This audit does not authorize activation.

## Result
- Within-record duplicate normalized forms: 0.
- Cross-record same-language collisions: 14 normalized answer keys, listed below.
- A collision does not mean either candidate is wrong: prompts can legitimately have the same answer. It means that if two such challenges are simultaneously active in one chat, an answer must not be awarded unless the active challenge context makes the match unique.

| Language | Normalized answer | Candidate IDs |
|---|---|---|
| UK | окремо | R032, R206, R697 |
| RU | запятая | R200, R245, R594 |
| UK | кома | R200, R245, R594 |
| RU | раздельно | R206, R697 |
| UK | дві | R235, R1018 |
| UK | 2 | R235, R1018 |
| RU | да | R245, R698 |
| UK | так | R245, R698 |
| RU | со строчной | R593, R662, R696 |
| RU | с маленькой буквы | R593, R662, R696 |
| UK | з малої | R593, R662, R696 |
| UK | з маленької літери | R593, R662, R696 |
| RU | нужна запятая | R594, R698 |
| UK | потрібна кома | R594, R698 |

## Required matcher behavior
1. Match only against the currently active challenge occurrence, not the whole historical bank.
2. If the implementation ever supports multiple active challenges in a chat, collect matches across all active occurrences first.
3. If one message matches more than one active occurrence, fail closed: no winner and no trophy; log an ambiguity diagnostic.
4. Do not try to solve ambiguity by silently deleting a valid accepted answer from a candidate record.
5. Add an explicit integration test with two simultaneously active challenges sharing an accepted answer; expected result is zero winners.

## Change boundary
No production answer-index, seed-pack, manifest, Worker, Telegram, KV, Durable Object, Mini App or game resource was changed.
