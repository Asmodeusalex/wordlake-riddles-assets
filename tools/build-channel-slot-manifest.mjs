#!/usr/bin/env node
/**
 * Build the approved WORDLAKE channel slot manifest.
 * Run from repository root: node tools/build-channel-slot-manifest.mjs
 *
 * Source seed-pack files are never modified. The output is a derived manifest.
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ROOT = process.cwd();
const BANK_DIR = path.join(ROOT, "content", "bank");
const OUTPUT = path.join(ROOT, "content", "CHANNEL_SLOT_MANIFEST_2026-12-06_2027-12-05.json");
const EXPECTED_TOTAL = 1095;
const QUOTAS = {
  "09:00": { 1: 124, 2: 120, 3: 121, 4: 0, 5: 0, 6: 0, 7: 0 },
  "14:00": { 1: 35, 2: 35, 3: 35, 4: 159, 5: 101, 6: 0, 7: 0 },
  "19:00": { 1: 0, 2: 0, 3: 0, 4: 0, 5: 55, 6: 154, 7: 156 }
};
const IMAGE_CATEGORY = {
  1: "logic",
  2: "wordplay",
  3: "trick",
  4: "quiz",
  5: "battles",
  6: "word_history",
  7: "literacy"
};
const IMAGE_FILE = {
  1: "file_0000000075dc8210bf7a8b6f35c2c301.png",
  2: "file_0000000052b4821082fa99930db21adc.png",
  3: "file_000000007930821085ce38580cdffc20.png",
  4: "file_00000000efc0821096d61f80f887c052.png",
  5: "file_000000000c5c821083000866730ab888.png",
  6: "a0931172-06f8-4d57-b823-59ee6148a778.webp",
  7: "67748d73-c897-4c1a-8df1-6ccbc95b49e1.webp"
};

function stableHash(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}
function normalizeDifficulty(value) {
  const v = String(value ?? "").trim().toLowerCase();
  if (["easy", "лёгкая", "легкая", "легкий", "лёгкий"].includes(v)) return "easy";
  if (["medium", "средняя", "средний"].includes(v)) return "medium";
  if (["hard", "сложная", "сложный"].includes(v)) return "hard";
  throw new Error(`Unknown difficulty: ${value}`);
}
function proportionalCounts(items, target) {
  const buckets = new Map(["easy", "medium", "hard"].map(k => [k, items.filter(x => x.normalizedDifficulty === k)]));
  const total = items.length;
  if (target < 0 || target > total) throw new Error("Invalid selection target");
  const rows = [...buckets].map(([difficulty, values]) => {
    const exact = total ? target * values.length / total : 0;
    return { difficulty, values, count: Math.floor(exact), remainder: exact - Math.floor(exact) };
  });
  let left = target - rows.reduce((n, x) => n + x.count, 0);
  rows.sort((a, b) => b.remainder - a.remainder || a.difficulty.localeCompare(b.difficulty));
  for (let i = 0; i < left; i++) rows[i].count++;
  return new Map(rows.map(x => [x.difficulty, x.count]));
}

const files = fs.readdirSync(BANK_DIR)
  .filter(name => /^seed-pack-\d{3}\.json$/.test(name))
  .sort();
if (files.length !== 33) throw new Error(`Expected 33 seed packs, found ${files.length}`);

const records = [];
for (const file of files) {
  const parsed = JSON.parse(fs.readFileSync(path.join(BANK_DIR, file), "utf8"));
  if (!Array.isArray(parsed.items)) throw new Error(`${file}: expected items array`);
  for (const item of parsed.items) {
    if (!item.id || !Number.isInteger(Number(item.group)) || Number(item.group) < 1 || Number(item.group) > 7) {
      throw new Error(`${file}: invalid id/group`);
    }
    if (!item.ru?.title || !item.ru?.body || !item.ru?.answer || !item.ru?.explanation ||
        !item.uk?.title || !item.uk?.body || !item.uk?.answer || !item.uk?.explanation) {
      throw new Error(`${item.id}: missing RU/UK title, body, answer or explanation`);
    }
    records.push({
      id: String(item.id),
      group: Number(item.group),
      difficulty: item.difficulty,
      normalizedDifficulty: normalizeDifficulty(item.difficulty),
      type: String(item.type ?? ""),
      sourcePack: file
    });
  }
}
if (records.length !== EXPECTED_TOTAL) throw new Error(`Expected ${EXPECTED_TOTAL} records, found ${records.length}`);
if (new Set(records.map(x => x.id)).size !== EXPECTED_TOTAL) throw new Error("Duplicate IDs in seed bank");

const answerIndexFiles = ["answers-index-001.json", "answers-index-002.json", "answers-index-003.json"];
const answerIndex = new Map();
for (const file of answerIndexFiles) {
  const parsed = JSON.parse(fs.readFileSync(path.join(BANK_DIR, file), "utf8"));
  if (!Array.isArray(parsed.records)) throw new Error(`${file}: missing records array`);
  if (parsed.record_count !== parsed.records.length) throw new Error(`${file}: record_count mismatch`);
  for (const row of parsed.records) {
    if (answerIndex.has(row.id)) throw new Error(`Duplicate answer-index ID: ${row.id}`);
    answerIndex.set(row.id, row);
  }
}
if (answerIndex.size !== EXPECTED_TOTAL) throw new Error(`Expected ${EXPECTED_TOTAL} answer-index rows, found ${answerIndex.size}`);
const seedById = new Map();
for (const file of files) {
  const parsed = JSON.parse(fs.readFileSync(path.join(BANK_DIR, file), "utf8"));
  for (const row of parsed.items) seedById.set(row.id, row);
}
for (const [id, seed] of seedById) {
  const indexed = answerIndex.get(id);
  if (!indexed) throw new Error(`Missing answer-index row for ${id}`);
  if (Number(indexed.group) !== Number(seed.group) || String(indexed.type) !== String(seed.type)) {
    throw new Error(`group/type mismatch between seed and answer-index for ${id}`);
  }
  for (const lang of ["ru", "uk"]) {
    if (indexed[lang]?.body !== seed[lang]?.body || indexed[lang]?.answer !== seed[lang]?.answer) {
      throw new Error(`body/answer mismatch for ${id} (${lang})`);
    }
  }
}
const byGroup = new Map(Array.from({length: 7}, (_, i) => [i + 1, records.filter(x => x.group === i + 1)]));
const expectedGroupCounts = { 1: 159, 2: 155, 3: 156, 4: 159, 5: 156, 6: 154, 7: 156 };
for (const [groupText, expected] of Object.entries(expectedGroupCounts)) {
  const actual = byGroup.get(Number(groupText)).length;
  if (actual !== expected) throw new Error(`Group ${groupText}: expected ${expected}, found ${actual}`);
}

const movedTo14 = new Set();
const movedTo19 = new Set();
for (const [groupText, count] of [[1,35],[2,35],[3,35],[5,55]]) {
  const group = Number(groupText);
  const candidates = byGroup.get(group);
  const allocation = proportionalCounts(candidates, count);
  for (const [difficulty, bucketCount] of allocation) {
    const bucket = candidates
      .filter(x => x.normalizedDifficulty === difficulty)
      .sort((a,b) => stableHash(`wordlake-slot-allocation-v1|${group}|${difficulty}|${a.id}`)
        .localeCompare(stableHash(`wordlake-slot-allocation-v1|${group}|${difficulty}|${b.id}`)));
    const chosen = bucket.slice(0, bucketCount);
    for (const item of chosen) (group === 5 ? movedTo19 : movedTo14).add(item.id);
  }
}

const assigned = records.map(item => {
  let slot;
  if (item.group === 1 || item.group === 2 || item.group === 3) slot = movedTo14.has(item.id) ? "14:00" : "09:00";
  else if (item.group === 4) slot = "14:00";
  else if (item.group === 5) slot = movedTo19.has(item.id) ? "19:00" : "14:00";
  else slot = "19:00";
  return {
    id: item.id,
    group: item.group,
    category: IMAGE_CATEGORY[item.group],
    image_file: IMAGE_FILE[item.group],
    slot,
    difficulty: item.difficulty,
    type: item.type,
    source_pack: item.sourcePack
  };
});

const slotOrder = ["09:00", "14:00", "19:00"];
for (const slot of slotOrder) {
  const queue = assigned.filter(x => x.slot === slot)
    .sort((a,b) => stableHash(`wordlake-slot-sequence-v1|${slot}|${a.id}`)
      .localeCompare(stableHash(`wordlake-slot-sequence-v1|${slot}|${b.id}`)));
  if (queue.length !== 365) throw new Error(`${slot}: expected 365, found ${queue.length}`);
  queue.forEach((item, index) => { item.sequence_index = index + 1; });
}
assigned.sort((a,b) => slotOrder.indexOf(a.slot) - slotOrder.indexOf(b.slot) || a.sequence_index - b.sequence_index);

const output = {
  schema_version: 1,
  allocation_version: "approved-slot-quotas-v1",
  cycle: { start_date: "2026-12-06", end_date: "2027-12-05", timezone: "Europe/Kyiv" },
  policy: {
    original_group_is_immutable: true,
    image_category_is_derived_from_group: true,
    slot_is_independent_of_group_and_type: true,
    selection: "Difficulty-stratified deterministic SHA-256 selection; stable deterministic SHA-256 sequence per slot.",
    editorial_review: "This is a mechanical allocation. Review transferred records in slots 14:00 and 19:00 before production activation."
  },
  slot_counts: { "09:00": 365, "14:00": 365, "19:00": 365 },
  group_slot_quotas: QUOTAS,
  total_records: assigned.length,
  records: assigned
};
const generated = JSON.stringify(output, null, 2) + "\n";
if (process.argv.includes("--check")) {
  const committed = fs.readFileSync(OUTPUT, "utf8");
  if (committed !== generated) {
    console.error("Manifest is stale: regenerate with node tools/build-channel-slot-manifest.mjs");
    process.exit(1);
  }
  console.log("Manifest check passed: committed output is deterministic and current.");
} else {
  fs.writeFileSync(OUTPUT, generated, "utf8");
}
console.log(JSON.stringify({
  output: path.relative(ROOT, OUTPUT),
  total: assigned.length,
  slot_counts: Object.fromEntries(slotOrder.map(slot => [slot, assigned.filter(x => x.slot === slot).length])),
  moved_to_14: movedTo14.size,
  moved_to_19: movedTo19.size,
  group_counts: Object.fromEntries([...byGroup].map(([g, xs]) => [g, xs.length]))
}, null, 2));
