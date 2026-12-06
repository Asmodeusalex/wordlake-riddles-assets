# WORDLAKE Channel — Telegram caption and HTML preflight — 2026-12-06

## Method
All 33 seed packs were fetched from GitHub in five batches (1,095 records total). In both RU and UA, the scan measured:
- current task title + body length;
- answer + explanation length, for the preceding-task reveal;
- presence of HTML-sensitive characters `<`, `>`, `&` in title, body, answer and explanation.

JavaScript string length was used, which counts UTF-16 code units.

## Results
- Maximum RU title + body: 354 characters (R352).
- Maximum UA title + body: 352 characters (R352).
- Maximum RU answer + explanation: 415 characters (R946).
- Maximum UA answer + explanation: 403 characters (R946).
- No RU/UA title, body, answer or explanation in the 1,095 records contains `<`, `>` or `&`.
- No current task title + body exceeds 1,024 characters.
- A conservative upper bound combining the longest task, longest reveal, reveal heading, HTML tags and line breaks remains below approximately 900 UTF-16 code units, below Telegram's 1,024-character photo-caption limit.

## Conclusion
The current content text is not expected to exceed Telegram's photo-caption limit, and the scanned fields do not contain raw HTML-sensitive characters that could break the Worker’s HTML parse mode. This is a content preflight only. The Worker still needs an explicit runtime length guard and a safe fallback because future edits could introduce longer content or formatting overhead.

## Boundary
No seed pack, answer-index, manifest, image, Worker, Telegram API, cron, webhook, secret or production publication was changed.
