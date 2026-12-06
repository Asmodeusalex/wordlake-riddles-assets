#!/usr/bin/env node
/**
 * Review-only smoke tests for curated TIM matcher candidates.
 * Run: node tools/test-tim-matcher-candidates.mjs
 *
 * This deliberately tests only the stable normalization subset used by these
 * short candidates (NFKC, lowercase, whitespace collapse). It is NOT a copy of
 * the deployed Worker and does not claim full wlNorm conformance.
 */
import fs from "node:fs";
import assert from "node:assert/strict";

const input = new URL("../content/TIM_MATCHER_CURATED_CANDIDATE_FIXTURES_BATCH01_2026-12-06.json", import.meta.url);
const data = JSON.parse(fs.readFileSync(input, "utf8"));

function normalizeCandidate(value) {
  return String(value ?? "")
    .normalize("NFKC")
    .toLocaleLowerCase()
    .replace(/\\s+/gu, " ")
    .trim();
}

assert.equal(data.status, "TEST_CANDIDATES_ONLY_NOT_RUNTIME_DATA");
assert.equal(data.count, 15);
assert.equal(data.records.length, 15);

let languageRows = 0;
for (const record of data.records) {
  for (const lang of ["ru", "uk"]) {
    const row = record[lang];
    assert.equal(row.runtime_eligible, false, `${record.id}/${lang} must remain disabled`);
    assert.ok(Array.isArray(row.accepted_answers) && row.accepted_answers.length > 0);
    const accepted = new Set(row.accepted_answers.map(normalizeCandidate));
    assert.ok(accepted.has(normalizeCandidate(row.canonical_answer)), `${record.id}/${lang}: canonical not accepted`);
    for (const answer of row.accepted_answers) {
      assert.ok(accepted.has(normalizeCandidate(answer)), `${record.id}/${lang}: curated answer missing`);
    }
    languageRows++;
  }
}
assert.equal(languageRows, 30);

// Known negative controls: no synonym inference, no language crossover,
// no decimal-separator folding.
const byId = new Map(data.records.map(x => [x.id, x]));
assert.ok(!byId.get("R029").ru.accepted_answers.map(normalizeCandidate).includes(normalizeCandidate("одеть пальто")));
assert.ok(!byId.get("R114").ru.accepted_answers.map(normalizeCandidate).includes(normalizeCandidate("лес")));
assert.ok(!byId.get("R164").ru.accepted_answers.map(normalizeCandidate).includes(normalizeCandidate("картофель")));
assert.ok(!byId.get("R200").ru.accepted_answers.map(normalizeCandidate).includes(normalizeCandidate("5.6")));
assert.ok(!byId.get("R267").uk.accepted_answers.map(normalizeCandidate).includes(normalizeCandidate("кот")));

console.log(JSON.stringify({
  status: "PASS",
  records: data.records.length,
  language_rows: languageRows,
  accepted_answer_entries: data.records.reduce((n, r) => n + r.ru.accepted_answers.length + r.uk.accepted_answers.length, 0),
  negative_controls: 5,
  scope: "candidate-data smoke tests only; not deployed wlNorm parity"
}, null, 2));
