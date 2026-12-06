# WORDLAKE TIM — live exact normalizer conformance fixtures — 2026-12-06

## Source behavior observed in deployed TIM v31
`wlNorm(value)` performs:
1. `String(value || '')`.
2. Unicode `NFKC` normalization.
3. `toLocaleLowerCase()`.
4. Collapse all whitespace runs to one ASCII space and remove leading/trailing whitespace.
5. Strip only the configured punctuation characters from the two edges of the entire string.

It does **not** normalize synonyms, internal punctuation, spelling variants, diacritics, `ё` to `е`, Ukrainian `і/и`, `ї/і`, transliteration, inflection, numeric words to digits, or substring matches.

## Positive fixtures
| Input A | Input B | Expected | Reason |
|---|---|---|---|
| ` ПАЛЬТО!!! ` | `пальто` | match | lowercase, whitespace, edge punctuation |
| `ＦＯＯ` | `foo` | match | NFKC compatibility normalization |
| `«Кот»` | `кот` | match | configured quote marks stripped at edges |
| `18:30.` | `18:30` | match | final period stripped; internal colon retained |
| `  два   слова ` | `два слова` | match | whitespace collapse |
| `e\u0301` | `é` | match | canonical composition under NFKC |

## Negative fixtures — intentionally not equivalent
| Input A | Input B | Expected | Reason |
|---|---|---|---|
| `ё` | `е` | no match | no Russian ё/е folding |
| `і` | `и` | no match | distinct Cyrillic letters |
| `ї` | `і` | no match | distinct Ukrainian letters |
| `кiт` (Latin i) | `кіт` (Cyrillic і) | no match | no transliteration/confusable folding |
| `пять, шесть` | `пять шесть` | no match | internal punctuation preserved |
| `5,6` | `5.6` | no match | decimal separator preserved |
| `2` | `два` | no match | no number-word conversion |
| `одеть пальто` | `надеть пальто` | no match | no synonym or grammar correction |
| `пальто` | `надеть пальто` | no match | answer equality, not substring |
| `пір'я` | `пір’я` | no match | straight and typographic apostrophes are distinct internally |

## Prompt detection helper
`wlContainsPhrase(haystack, needle)` searches for a literal substring and checks that adjacent characters are not Unicode letters or numbers. This prevents matching a short answer inside a larger word, but it does not provide synonym or morphological matching. The caller must normalize both arguments first.

## Acceptance criteria for any future matcher change
- Preserve current behavior for existing exact entries unless a fixture explicitly documents an intentional extension.
- Add explicit RU and UK accepted-answer fixtures per record; do not infer variants automatically.
- Add negative controls for `ё/е`, `і/и`, `ї/і`, punctuation, apostrophe styles, numbers, transliteration and substring collisions.
- Do not add fuzzy matching or broad transliteration; those can award trophies to incorrect answers.
- Run the full fixture suite against a non-production Worker before changing any production match policy.

## Change boundary
Read-only analysis of the deployed source. No Worker source, deployment, binding, secret, Durable Object, Telegram setting, answer-index, seed pack, manifest, Mini App or game resource was changed.