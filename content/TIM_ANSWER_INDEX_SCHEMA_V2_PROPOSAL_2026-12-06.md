# WORDLAKE TIM — answer-index live recount and schema proposal — 2026-12-06

## 1. Fresh source recount

All three current answer-index JSON files were fetched from the default branch and parsed.

| File | Declared records | Actual records | Pack range | Schema |
|---|---:|---:|---|---:|
| answers-index-001.json | 346 | 346 | 001–011 | 1 |
| answers-index-002.json | 385 | 385 | 012–022 | 1 |
| answers-index-003.json | 364 | 364 | 023–033 | 1 |
| **Total** | **1,095** | **1,095** | **001–033** | **1** |

### Integrity
- Total rows: 1,095.
- Unique IDs: 1,095.
- Duplicate IDs across files: 0.
- All records have one RU and one UK language object.
- All language rows use a recognized current mode: `exact` or `review_required`.

### Current matcher distribution

| Measure | RU | UK |
|---|---:|---:|
| exact | 929 | 924 |
| review_required | 166 | 171 |
| total | 1,095 | 1,095 |

- Both languages exact: 912 records.
- At least one language review_required: 183 records.
- Both languages review_required: 154 records.
- RU exact / UK review_required: 17 records.
- RU review_required / UK exact: 12 records.

This fresh recount confirms the totals in `TIM_ANSWER_MATCHER_COMPATIBILITY_AUDIT_2026-12-06.md`. The older `CHANNEL_ANSWER_MATCHER_REVIEW_QUEUE_2026-12-06.md` currently reports RU 926 exact / 169 flagged; that RU split is stale and must be corrected to 929 / 166. UK counts are already correct.

## 2. Existing schema v1

Current index row shape:

- `id`
- `group`
- `type`
- `ru.body`
- `ru.answer`
- `ru.match_mode`
- `uk.body`
- `uk.answer`
- `uk.match_mode`

The canonical `answer` is currently used both as the displayed reveal and as the sole expected exact submission. This conflates two separate concerns and causes legitimate short forms, spelling variants and structured answers to be rejected or flagged.

## 3. Proposed backward-compatible schema v2 (proposal only)

Keep every v1 field unchanged. Add optional fields per language object only when needed:

```json
{
  "answer": "Канонический ответ для показа",
  "match_mode": "review_required",
  "answer_policy": "variants",
  "accepted_answers": [
    "Допустимый вариант 1",
    "Допустимый вариант 2"
  ]
}
```

### Proposed optional fields

| Field | Type | Purpose |
|---|---|---|
| `answer_policy` | enum | Documents the response shape: `canonical`, `variants`, `list`, `steps`, or `disabled` |
| `accepted_answers` | string[] | Curated finite alternatives for the same language; omit when not applicable |

### Policy meanings
- `canonical`: one expected short answer; current exact behavior.
- `variants`: finite, manually approved equivalent forms; `answer` remains the reveal/canonical form.
- `list`: a prompt explicitly asks for N items; requires a separately specified list-validation rule and must not be activated by simple substring matching.
- `steps`: a procedural puzzle; requires an explicit ordered-step/equivalence test or a rewrite into a closed answer. Not supported by the current matcher.
- `disabled`: the prompt is intentionally not eligible for automatic winner selection until rewritten.

### Runtime compatibility and rollout
1. Adding optional fields alone does not change current production behavior.
2. Keep `match_mode` as `exact` or `review_required` during data annotation. Do not mark a row `exact` merely because `accepted_answers` exists.
3. A future Worker version may accept `answer_policy: "variants"` only after its normalizer and tests pass. Until that Worker is explicitly deployed, existing production behavior remains unchanged.
4. Unknown `answer_policy` values, missing arrays, empty strings, malformed rows, and `review_required` without a supported policy must fail closed.
5. Never use generated/synonym-expanded alternatives. Each accepted answer must be explicitly curated per language.
6. The same ID can have different RU and UK accepted-answer lists; do not copy one language's strings into the other.

## 4. Conservative normalization proposal

Before comparison:
- Unicode NFC normalization.
- Trim leading/trailing whitespace.
- Collapse repeated internal whitespace to one space.
- Case-insensitive comparison.
- Optionally remove only terminal sentence punctuation when the approved test matrix confirms this does not change meaning.

Do **not** remove accents, apostrophes, internal punctuation, digits, word boundaries, or arbitrary symbols globally. Do not use fuzzy edit distance, stemming, transliteration, substring matching, or semantic guessing for winner selection.

## 5. Required test matrix before implementation

For each language and policy:
1. Canonical answer succeeds.
2. Every curated accepted variant succeeds.
3. Case/space normalization succeeds only where intended.
4. Wrong answer fails.
5. Unlisted synonym fails.
6. Empty/malformed accepted_answers fails closed.
7. RU variants never leak into UK matching and vice versa.
8. A second answer cannot replace the first winner.
9. Concurrent correct answers produce one atomic winner.
10. Duplicate webhook delivery does not award twice.
11. A challenge with `disabled` or unsupported `steps`/ `list` policy cannot activate accidentally.
12. Winner reaction is emitted once, and retry behavior is safe.

## 6. Decisions intentionally not made
- No match_mode was changed.
- No accepted_answers or answer_policy fields were added to production index files.
- No Worker code or production deployment was changed.
- No open-ended or procedural task was enabled.
- No Telegram, Cloudflare KV, Durable Object, webhook, cron, Mini App, or game resource was changed.

## Next safe work
1. Correct the stale RU totals in the review-queue inventory.
2. Build an ID-by-ID disposition ledger from all 183 flagged rows using the 138 completed review classifications and 45 transferred-record audits.
3. Resolve duplicate content clusters before adding variants.
4. Only then annotate a separate test copy of the index and implement the matcher behind an isolated test harness.

## Current queue coverage correction — 2026-12-06

The earlier statement that the 183 flagged rows consist of 138 non-transferred IDs plus 45 transferred IDs is not a valid disjoint partition. A row-level reconciliation against the current index found 35 overlaps between the seven batch reports and transferred review reports; R784 in the transferred follow-up is no longer flagged; and 36 current flagged IDs were missing from all prior disposition reports.

The current authoritative disposition ledger is `TIM_ANSWER_MATCHER_COMPLETE_DISPOSITION_LEDGER_2026-12-06.md`. It classifies all 183 current flagged IDs exactly once: 138 from the seven historical batches, 9 current transferred-only records, and 36 newly source-audited records. The historical transferred docs include overlap and should not be added arithmetically to the 138.

## Exact matcher preflight correction
- Live `wlNorm()` behavior was reproduced from deployed TIM v31 and documented in `TIM_MATCHER_NORMALIZER_CONFORMANCE_FIXTURES_2026-12-06.md`.
- 36 newly audited records received 72 concise RU/UK candidate-answer fixtures. Only 14/72 match the current stored answer after the production normalizer; 58/72 do not. Many current `answer` values are reveal sentences rather than concise user submissions.
- Therefore the next implementation must separate display/reveal `answer` from accepted user input and keep each language's accepted list independently curated. Do not change flags to `exact` until these fixtures pass in a test matcher.