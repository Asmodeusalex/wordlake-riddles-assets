# WORDLAKE Channel — binary and visual image asset audit — 2026-12-06

## Scope and method
All seven image files referenced by `content/IMAGE_ASSET_MAP.md` were fetched from the current GitHub repository as base64 blobs, decoded for header inspection, and rendered for visual inspection. This was an asset-only read pass; no image file was modified or replaced.

## File-level results

| Group | File | Format | Dimensions | Approx. size | Visual result |
|---:|---|---|---:|---:|---|
| 1 | `file_0000000075dc8210bf7a8b6f35c2c301.png` | PNG | 1672×941 | 2.31 MB | Clear category artwork; Russian banner text |
| 2 | `file_0000000052b4821082fa99930db21adc.png` | PNG | 1672×941 | 2.66 MB | Clear category artwork; Russian banner text |
| 3 | `file_000000007930821085ce38580cdffc20.png` | PNG | 1672×941 | 2.70 MB | Clear category artwork; Russian banner text |
| 4 | `file_00000000efc0821096d61f80f887c052.png` | PNG | 1672×941 | 2.74 MB | Clear category artwork; Russian banner text |
| 5 | `file_000000000c5c821083000866730ab888.png` | PNG | 1672×941 | 2.75 MB | Category artwork, but visible pseudo-word/lettering and a sample multiple-choice list that does not demonstrate an unambiguous odd-one-out |
| 6 | `a0931172-06f8-4d57-b823-59ee6148a778.webp` | WebP | 1376×768 | 0.39 MB | Clear category artwork; Russian banner text |
| 7 | `67748d73-c897-4c1a-8df1-6ccbc95b49e1.webp` | WebP | 1376×768 | 0.38 MB | Clear category artwork; Russian banner text |

All seven files were successfully rendered, confirming that the blobs are decodable images. The five PNG files share 1672×941 dimensions; both WebP files share 1376×768 dimensions. All are approximately 16:9 and opaque (no alpha channel indicated by the image headers).

## Findings

### F1 — Language mismatch across all seven assets
Every image contains Russian-language words baked into the artwork. The channel publishes both RU and UK versions, and the image is shared by category. Therefore, Ukrainian posts would still display Russian labels in the attached image. The text may be decorative relative to the riddle's answer, but it is not language-neutral and remains visible to the reader.

**Required decision:** prepare Ukrainian-language variants for all seven categories, or replace the set with language-neutral artwork. Until then, do not describe the set as bilingual-ready.

### F2 — Group 5 artwork needs correction
The group 5 image includes visibly unreliable pseudo-text/letter combinations and a sample answer list (apple, pear, peach, banana) in which all listed items belong to the same broad category. That visual example does not clearly demonstrate the advertised “odd one out” mechanic. This can confuse users even if the actual post text is independent.

**Required action:** replace or retouch the group 5 visual; validate every visible word and example before approval.

### F3 — Technical consistency is acceptable, with optimization opportunity
The seven files decode and have consistent wide landscape proportions. The five PNGs are significantly larger than the two WebP files (about 2.3–2.75 MB versus 0.38–0.39 MB). This is not a corruption issue, but the PNGs are candidates for lossless/visually safe compression or WebP conversion after the visual language/content issues are resolved.

## Status
- Repository presence: 7/7 confirmed.
- Binary decode/render: 7/7 confirmed.
- Dimensions/aspect ratio: 7/7 confirmed; all near 16:9.
- Transparency: none indicated.
- RU/UK suitability: **not approved as a shared bilingual set** because all seven images contain Russian text.
- Group 5 visual content: **needs correction**.
- Telegram delivery/rendering: not tested; no Worker or live Telegram calls were made.
- Production, Cloudflare, bot, webhook, cron, secrets, Mini App, VARTA and GitHub Actions: untouched.

## Source file hashes
- Group 1: `c8558b740980a05c446abb463b8d7e27cf154fee`
- Group 2: `ad1aac34e3a162d2d723bdcfb99dc76669d012d4`
- Group 3: `f991ad8d443b255e3b00259cd1be9f17c746d1d3`
- Group 4: `4bfb0060a47a005ba0db2b1cc2e36e5438443eda`
- Group 5: `3b329cc3986499cb702d9e7db5e5580bebdfede8`
- Group 6: `0804cd338a4415f90bb6cec92ed4b569585df32b`
- Group 7: `0cecf483e2f7d52ac1b8fa202dcb2ac01efcfc77`

## Next steps
1. Create/approve Ukrainian variants or neutral artwork for groups 1–7.
2. Correct group 5's visible pseudo-text and example.
3. Optimize the five PNG assets after the visual revisions are approved.
4. Only then validate actual Telegram photo delivery in an isolated Worker test; no production activation is implied.
