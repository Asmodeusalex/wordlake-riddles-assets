# WORDLAKE TIM — answer matcher manual review batch 04 — 2026-12-06

## Scope
Read-only review of the next 21 non-transferred queue IDs. Seed records and answer-index rows were cross-read from GitHub. The set spans answer-index-001 and answer-index-002. No content or runtime was modified.

## Queue slice

| ID | Group | Type | RU match_mode | UK match_mode |
|---|---:|---|---|---|
| R270 | 5 | word_battle | review_required | review_required |
| R271 | 6 | etymology | review_required | review_required |
| R272 | 6 | etymology | exact | review_required |
| R274 | 6 | etymology | review_required | review_required |
| R291 | 3 | trick | review_required | review_required |
| R297 | 4 | quiz | review_required | review_required |
| R303 | 5 | word_battle | review_required | review_required |
| R305 | 5 | word_battle | review_required | review_required |
| R321 | 2 | wordplay | review_required | review_required |
| R325 | 2 | wordplay | exact | review_required |
| R330 | 3 | trick | review_required | review_required |
| R331 | 4 | quiz | review_required | review_required |
| R337 | 5 | word_battle | review_required | review_required |
| R338 | 5 | word_battle | review_required | review_required |
| R350 | 7 | language | review_required | exact |
| R351 | 1 | riddle | review_required | review_required |
| R354 | 1 | riddle | review_required | review_required |
| R355 | 1 | riddle | review_required | review_required |
| R360 | 2 | wordplay | review_required | review_required |
| R373 | 5 | word_battle | exact | review_required |
| R375 | 5 | word_battle | review_required | review_required |

## Classification

| ID | Classification | Finding / safe resolution |
|---|---|---|
| R270 | Open-ended | The prompt asks for at least three words from the letters of «ЛЕС»/«ЛІС». Many valid permutations/forms may qualify; examples are not exhaustive. Use word-list validation or a closed finite answer set. |
| R271 | Editorial alignment + fact-check | RU asks the origin of «карандаш»; UK asks the origin of «олівець», which is a different etymological question. Both need separate verified explanations and aligned language-specific tasks. |
| R272 | Split policy / fact-check | RU «спасибо» has a concise etymological form «Спаси Бог». UK «дякую» is a distinct word-history question and its current explanation is broad. Keep separate answer policies and fact-check the UK etymology. |
| R274 | Finite variants | «Переписчик/писец» and «переписувач/писар» are acceptable contextual labels. Add explicit accepted variants; reveal one preferred form. |
| R291 | Single canonical answer | After walking 10 m forward and 10 m back in the opposite direction, the person returns to the starting point. Accept «в исходной точке» / «у початковій точці». |
| R297 | Editorial defect | The question asks what object moves faster than light, but the answer only states that massive objects cannot reach/exceed light speed. Rewrite as a direct closed question («Может ли объект с массой…?») or answer «никакой известный объект/сигнал» with carefully scoped wording. |
| R303 | Single canonical per language | RU transformation КОЗА → КОЖА; UK КОЗА → КОМА. Both are uniquely determined, but language-specific answers differ. |
| R305 | Single canonical per language | КОТ → КРОТ and КІТ → КРІТ are clear one-letter additions. Accept bare target words. |
| R321 | Finite semantic variants | Two meanings of «корень/корінь» are requested, and several valid pairs exist across botany, linguistics and mathematics. Accept recognized meaning pairs rather than one full sample sentence. |
| R325 | Editorial / finite concept | «Красноречие» is related but does not fully equal the ability to express thoughts precisely and clearly; Ukrainian answer uses both clarity and красномовство. Define a precise canonical concept or rewrite the prompt. |
| R330 | Editorial defect | The stated condition is mathematically contradictory: after half the route plus 10 km, the remaining distance cannot still be half the total. Rewrite as «возможно ли?» or replace the task. |
| R331 | Finite answer with accepted alternative | The traditional answer is Nile, while Amazon is disputed depending on measurement. The prompt explicitly says «traditionally most often called», so accept «Нил/Ніл» as canonical and mention the dispute only in the reveal. |
| R337 | Single canonical answer | «Грот» is the intended word in both languages. Accept the bare word. |
| R338 | Single canonical answer | The bat is the odd one out because it is a mammal, while the others are birds. Accept «летучая мышь/кажан». |
| R350 | Single canonical per language | RU abbreviation «т. е.» and UK «напр.» each require a period as shown. Keep language-specific forms and accept «да/так». |
| R351 | Single canonical numeric/time answer | 09:35 + 1 h 45 min = 11:20. Accept 11:20 with or without «в/о». |
| R354 | Procedural / accepted-steps | Eight-coin lighter-coin puzzle has a valid two-weighing strategy (3/3, then 2/2 or 1/1 depending on result). Use structured steps or concise normalized strategy, not the entire long answer string. |
| R355 | Single canonical numeric answer | With only red and blue balls, three draws guarantee two of one color. Accept «три/3». |
| R360 | Finite semantic variants | RU «лук» has plant/weapon meanings; UK «коса» has braid/scythe/landform meanings. Accept any two distinct correct meanings for the language version. |
| R373 | Single canonical phrase; repair UK answer text | Intended shared term is «скрипичный ключ» / «скрипковий ключ». UK answer contains an unnecessary sentence rejecting «сольфеджио»; simplify the canonical answer. |
| R375 | Single canonical numeric answer | «Электричество» has five syllables; «електрика» has four. Accept numeric and word forms. |

## Important content observations
- R271 and R272 are different RU/UK etymology tasks; a shared bilingual index structure must preserve language-specific answer meanings.
- R297 and R330 are prompt defects, not matcher-only problems.
- R270 and R360 are valid multi-answer tasks and need explicit list/semantic acceptance.
- R373's Ukrainian answer contains editorial noise that should be removed from the user-facing canonical answer.
- R354 requires a structured procedural policy.

## Verification and limits
- All 21 IDs were found in the seed bank and in the appropriate answer-index file and read from GitHub.
- All 21 have at least one `review_required` language in the current index.
- No seed packs, answer-index rows, match modes, manifest assignments, code or production resources were changed.
- This is editorial/matcher classification, not a complete external fact-check or full RU/UK proofreading.
- Next: batch 05, then consolidate the full review and identify which records can safely become exact, need accepted variants, require rewrite, or should be excluded from auto-scoring.
