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
const batch2Input = new URL("../content/TIM_MATCHER_CURATED_CANDIDATE_FIXTURES_BATCH02_2026-12-06.json", import.meta.url);
const batch2 = JSON.parse(fs.readFileSync(batch2Input, "utf8"));
const batch3Input = new URL("../content/TIM_MATCHER_CURATED_CANDIDATE_FIXTURES_BATCH03_2026-12-06.json", import.meta.url);
const batch3 = JSON.parse(fs.readFileSync(batch3Input, "utf8"));
const allRecords = [...data.records, ...batch2.records, ...batch3.records];

function normalizeCandidate(value) {
  let s = String(value || "")
    .normalize("NFKC")
    .toLocaleLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .join(" ");
  const edge = ' \\t\\r\\n.,!?;:…«»"\\'“”‘’()[]{}';
  while (s.length && edge.includes(s[0])) s = s.slice(1);
  while (s.length && edge.includes(s[s.length - 1])) s = s.slice(0, -1);
  return s;
}

assert.equal(data.status, "TEST_CANDIDATES_ONLY_NOT_RUNTIME_DATA");
assert.equal(data.count, 15);
assert.equal(data.records.length, 15);
assert.equal(batch2.count, 13);
assert.equal(batch2.records.length, 13);
assert.equal(batch3.count, 4);
assert.equal(batch3.records.length, 4);
assert.equal(new Set(allRecords.map(x => x.id)).size, 32);

let languageRows = 0;
for (const record of allRecords) {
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
assert.equal(languageRows, 64);

// Verify no duplicate normalized forms within one language row, and count
// cross-record collisions that must be handled by active-occurrence context.
const answerOwners = new Map();
for (const record of allRecords) {
  for (const lang of ["ru", "uk"]) {
    const forms = record[lang].accepted_answers.map(normalizeCandidate);
    assert.equal(new Set(forms).size, forms.length, `${record.id}/${lang}: duplicate normalized form`);
    for (const form of new Set(forms)) {
      const key = lang + ":" + form;
      const owners = answerOwners.get(key) || new Set();
      owners.add(record.id);
      answerOwners.set(key, owners);
    }
  }
}
const collisionKeys = [...answerOwners.values()].filter(owners => owners.size > 1);
assert.equal(collisionKeys.length, 14, "candidate collision count changed; re-audit before enabling");

// Known negative controls: no synonym inference, no language crossover,
// no decimal-separator folding.
const byId = new Map(allRecords.map(x => [x.id, x]));
assert.ok(!byId.get("R029").ru.accepted_answers.map(normalizeCandidate).includes(normalizeCandidate("одеть пальто")));
assert.ok(!byId.get("R114").ru.accepted_answers.map(normalizeCandidate).includes(normalizeCandidate("лес")));
assert.ok(!byId.get("R164").ru.accepted_answers.map(normalizeCandidate).includes(normalizeCandidate("картофель")));
assert.ok(!byId.get("R200").ru.accepted_answers.map(normalizeCandidate).includes(normalizeCandidate("5.6")));
assert.ok(!byId.get("R267").uk.accepted_answers.map(normalizeCandidate).includes(normalizeCandidate("кот")));

console.log(JSON.stringify({
  status: "PASS",
  records: allRecords.length,
  language_rows: languageRows,
  accepted_answer_entries: allRecords.reduce((n, r) => n + r.ru.accepted_answers.length + r.uk.accepted_answers.length, 0),
  negative_controls: 5,\n  cross_record_collision_keys: collisionKeys.length,
  scope: "candidate-data smoke tests only; not deployed wlNorm parity"
}, null, 2));
