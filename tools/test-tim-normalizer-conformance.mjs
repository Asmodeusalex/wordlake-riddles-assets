#!/usr/bin/env node
/**
 * Conformance tests for the exact wlNorm / wlContainsPhrase implementation
 * read from the deployed wordlake-tim Worker source on 2026-12-06.
 * Run: node tools/test-tim-normalizer-conformance.mjs
 *
 * This is a test copy, not production code and not a Worker deployment.
 */
import assert from "node:assert/strict";

function wlNorm(value) {
  let s = String(value || "")
    .normalize("NFKC")
    .toLocaleLowerCase()
    .split(/\\s+/)
    .filter(Boolean)
    .join(" ");
  const edge = ' \\t\\r\\n.,!?;:…«»"\\'“”‘’()[]{}';
  while (s.length && edge.includes(s[0])) s = s.slice(1);
  while (s.length && edge.includes(s[s.length - 1])) s = s.slice(0, -1);
  return s;
}

function wlContainsPhrase(haystack, needle) {
  if (!needle) return false;
  let start = 0;
  while ((start = haystack.indexOf(needle, start)) !== -1) {
    const before = start ? haystack[start - 1] : "";
    const after = haystack[start + needle.length] || "";
    const isWord = c => !!c && /[\\p{L}\\p{N}]/u.test(c);
    if (!isWord(before) && !isWord(after)) return true;
    start++;
  }
  return false;
}

const positive = [
  [" ПАЛЬТО!!! ", "пальто"],
  ["ＦＯＯ", "foo"],
  ["«Кот»", "кот"],
  ["18:30.", "18:30"],
  ["  два   слова ", "два слова"],
  ["e\\u0301", "é"],
  ["((слово)),", "слово"],
  ["\tПривет\\n", "привет"]
];
const negative = [
  ["ё", "е"],
  ["і", "и"],
  ["ї", "і"],
  ["кiт", "кіт"],
  ["пять, шесть", "пять шесть"],
  ["5,6", "5.6"],
  ["2", "два"],
  ["одеть пальто", "надеть пальто"],
  ["пальто", "надеть пальто"],
  ["пір'я", "пір’я"]
];
for (const [a, b] of positive) assert.equal(wlNorm(a), wlNorm(b), `expected normalizer match: ${JSON.stringify([a,b])}`);
for (const [a, b] of negative) assert.notEqual(wlNorm(a), wlNorm(b), `expected normalizer distinction: ${JSON.stringify([a,b])}`);

const phrasePositive = [
  ["слово ответ слово", "ответ"],
  ["ответ!", "ответ"],
  ["(ответ)", "ответ"]
];
const phraseNegative = [
  ["ответственный", "ответ"],
  ["безответ", "ответ"],
  ["ответ123", "ответ"],
  ["123ответ", "ответ"]
];
for (const [a,b] of phrasePositive) assert.equal(wlContainsPhrase(wlNorm(a), wlNorm(b)), true, `phrase should match: ${a}`);
for (const [a,b] of phraseNegative) assert.equal(wlContainsPhrase(wlNorm(a), wlNorm(b)), false, `phrase should not match: ${a}`);

console.log(JSON.stringify({
  status: "PASS",
  wlNorm_positive: positive.length,
  wlNorm_negative: negative.length,
  phrase_boundary_positive: phrasePositive.length,
  phrase_boundary_negative: phraseNegative.length,
  source: "deployed wordlake-tim source read-only on 2026-12-06",
  scope: "normalizer conformance only; no Worker/Telegram integration"
}, null, 2));
