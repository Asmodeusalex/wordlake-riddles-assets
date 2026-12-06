#!/usr/bin/env node
/**
 * Isolated TIM hardening reference harness.
 * Run: node tools/test-tim-hardening-state-machine.mjs
 *
 * This models expected behavior only. It does not import or modify the deployed
 * Worker, Cloudflare bindings, SQLite database, webhook, or Telegram state.
 */
import assert from "node:assert/strict";

function norm(value) {
  let s = String(value || "").normalize("NFKC").toLocaleLowerCase().split(/\s+/).filter(Boolean).join(" ");
  const edge = ' \t\r\n.,!?;:…«»"\'“”‘’()[]{}';
  while (s.length && edge.includes(s[0])) s = s.slice(1);
  while (s.length && edge.includes(s[s.length - 1])) s = s.slice(0, -1);
  return s;
}

function occurrenceKey({ chatId, sourceChannelId, sourceMessageId, bankRecordId }) {
  for (const [k, v] of Object.entries({ chatId, sourceChannelId, sourceMessageId, bankRecordId })) {
    if (v === undefined || v === null || String(v).trim() === "") throw new Error("missing " + k);
  }
  return [chatId, sourceChannelId, sourceMessageId, bankRecordId].map(v => encodeURIComponent(String(v))).join("|");
}

function sourceAllowed(msg, expectedId) {
  return !!expectedId &&
    msg?.is_automatic_forward === true &&
    msg?.forward_origin?.type === "channel" &&
    msg?.forward_origin?.chat?.id !== undefined &&
    String(msg.forward_origin.chat.id) === String(expectedId);
}

function matchAnswer(challenge, submitted, lang) {
  if (!challenge || challenge.enabled !== true) return false;
  const policy = challenge[lang]?.answer_policy || "canonical";
  if (policy === "disabled" || policy === "steps" || policy === "list") return false;
  if (policy !== "canonical" && policy !== "variants") return false;
  const answers = policy === "canonical"
    ? [challenge[lang]?.canonical_answer]
    : challenge[lang]?.accepted_answers;
  if (!Array.isArray(answers) || !answers.length || answers.some(x => typeof x !== "string" || !x.trim())) return false;
  return answers.some(x => norm(x) === norm(submitted));
}

class State {
  constructor() { this.updates = new Map(); this.winners = new Map(); this.reactions = new Map(); }
  claimUpdate(id, now, leaseMs = 30000) {
    const old = this.updates.get(String(id));
    if (old?.status === "completed") return { execute: false, reason: "completed_duplicate" };
    if (old?.status === "processing" && old.leaseUntil > now) return { execute: false, reason: "processing_lease" };
    const next = { status: "processing", leaseUntil: now + leaseMs, attempts: (old?.attempts || 0) + 1, receivedAt: old?.receivedAt || now };
    this.updates.set(String(id), next);
    return { execute: true, attempts: next.attempts };
  }
  completeUpdate(id, now) {
    const row = this.updates.get(String(id));
    if (!row || row.status !== "processing") throw new Error("update is not processing");
    row.status = "completed"; row.completedAt = now; row.leaseUntil = 0;
  }
  releaseUpdate(id) {
    const row = this.updates.get(String(id));
    if (row?.status === "processing") row.leaseUntil = 0;
  }
  claimWinner(occurrence, userId, messageId, now) {
    if (this.winners.has(occurrence)) return { won: false, existing: this.winners.get(occurrence) };
    const winner = { userId: String(userId), messageId: String(messageId), claimedAt: now };
    this.winners.set(occurrence, winner);
    this.reactions.set(occurrence + "|" + messageId, { status: "pending", attempts: 0 });
    return { won: true, winner };
  }
  markReaction(occurrence, messageId, ok) {
    const row = this.reactions.get(occurrence + "|" + messageId);
    if (!row) throw new Error("reaction outbox missing");
    row.status = ok ? "sent" : "failed_retryable";
    row.attempts++;
  }
  canRetryReaction(occurrence, messageId) {
    return this.reactions.get(occurrence + "|" + messageId)?.status === "failed_retryable";
  }
}

const state = new State();
let passed = 0;
function test(name, fn) { fn(); passed++; }

test("correct automatic forward accepted", () => assert.equal(sourceAllowed({is_automatic_forward:true,forward_origin:{type:"channel",chat:{id:-100123}}},-100123),true));
test("wrong source channel rejected", () => assert.equal(sourceAllowed({is_automatic_forward:true,forward_origin:{type:"channel",chat:{id:-100999}}},-100123),false));
test("missing forward origin rejected", () => assert.equal(sourceAllowed({is_automatic_forward:true},-100123),false));
test("missing source chat id rejected", () => assert.equal(sourceAllowed({is_automatic_forward:true,forward_origin:{type:"channel",chat:{}}},-100123),false));
test("non-channel origin rejected", () => assert.equal(sourceAllowed({is_automatic_forward:true,forward_origin:{type:"user",sender_user:{id:2}}},-100123),false));
test("manual forward rejected", () => assert.equal(sourceAllowed({is_automatic_forward:false,forward_origin:{type:"channel",chat:{id:-100123}}},-100123),false));
test("missing configured allow-list fails closed", () => assert.equal(sourceAllowed({is_automatic_forward:true,forward_origin:{type:"channel",chat:{id:-100123}}},undefined),false));

test("same update first delivery claims lease", () => assert.equal(state.claimUpdate(1001,1000).execute,true));
test("concurrent same update is suppressed", () => assert.deepEqual(state.claimUpdate(1001,1001),{execute:false,reason:"processing_lease"}));
test("completed duplicate is suppressed", () => { state.completeUpdate(1001,1002); assert.deepEqual(state.claimUpdate(1001,1003),{execute:false,reason:"completed_duplicate"}); });
test("expired processing lease is recoverable", () => { assert.equal(state.claimUpdate(1002,1000,10).execute,true); assert.equal(state.claimUpdate(1002,1011,10).execute,true); assert.equal(state.updates.get("1002").attempts,2); });
test("transient failure releases update for retry", () => { assert.equal(state.claimUpdate(1003,1000).execute,true); state.releaseUpdate(1003); assert.equal(state.claimUpdate(1003,1001).execute,true); });

const base = {chatId:-2001,sourceChannelId:-100123,sourceMessageId:501,bankRecordId:"R001"};
const occ1 = occurrenceKey(base);
test("occurrence key is deterministic", () => assert.equal(occurrenceKey(base),occ1));
test("same bank item in new post creates new occurrence", () => assert.notEqual(occurrenceKey({...base,sourceMessageId:502}),occ1));
test("same post in different group creates new occurrence", () => assert.notEqual(occurrenceKey({...base,chatId:-2002}),occ1));
test("same post from different source creates new occurrence", () => assert.notEqual(occurrenceKey({...base,sourceChannelId:-100999}),occ1));
test("missing occurrence component rejected", () => assert.throws(()=>occurrenceKey({...base,sourceMessageId:null})));

test("canonical policy accepts exact normalized answer", () => assert.equal(matchAnswer({enabled:true,ru:{answer_policy:"canonical",canonical_answer:"ПАЛЬТО"}}, " пальто! ","ru"),true));
test("variants policy accepts only listed forms", () => {const c={enabled:true,ru:{answer_policy:"variants",accepted_answers:["надеть пальто","надеть верхнюю одежду"]}};assert.equal(matchAnswer(c,"НАДЕТЬ ПАЛЬТО","ru"),true);assert.equal(matchAnswer(c,"одеть пальто","ru"),false);});
test("RU/UK answer lists are isolated", () => {const c={enabled:true,ru:{answer_policy:"variants",accepted_answers:["кот"]},uk:{answer_policy:"variants",accepted_answers:["кіт"]}};assert.equal(matchAnswer(c,"кот","uk"),false);});
test("disabled policy fails closed", () => assert.equal(matchAnswer({enabled:true,ru:{answer_policy:"disabled",accepted_answers:["x"]}},"x","ru"),false));
test("steps policy fails closed until structured validator exists", () => assert.equal(matchAnswer({enabled:true,ru:{answer_policy:"steps",accepted_answers:["x"]}},"x","ru"),false));
test("list policy fails closed until list validator exists", () => assert.equal(matchAnswer({enabled:true,ru:{answer_policy:"list",accepted_answers:["x"]}},"x","ru"),false));
test("unknown policy fails closed", () => assert.equal(matchAnswer({enabled:true,ru:{answer_policy:"fuzzy",accepted_answers:["x"]}},"x","ru"),false));
test("empty variants fail closed", () => assert.equal(matchAnswer({enabled:true,ru:{answer_policy:"variants",accepted_answers:[]}},"x","ru"),false));
test("ambiguous answer across two active occurrences fails closed", () => {const active=[{key:"a",enabled:true,ru:{answer_policy:"variants",accepted_answers:["запятая"]}},{key:"b",enabled:true,ru:{answer_policy:"variants",accepted_answers:["запятая"]}}];const hits=active.filter(x=>matchAnswer(x,"запятая","ru"));assert.equal(hits.length,2);assert.equal(hits.length===1,false);});

test("only first claimant creates winner and reaction outbox", () => {const a=state.claimWinner(occ1,11,701,2000);assert.equal(a.won,true);assert.equal(state.claimWinner(occ1,12,702,2001).won,false);assert.equal(state.reactions.size,1);});
test("same winning message duplicate does not create second reaction job", () => {const before=state.reactions.size;assert.equal(state.claimWinner(occ1,11,701,2002).won,false);assert.equal(state.reactions.size,before);});
test("reaction failure remains retryable for same winning message", () => {state.markReaction(occ1,701,false);assert.equal(state.canRetryReaction(occ1,701),true);});
test("reaction success closes retry path", () => {state.markReaction(occ1,701,true);assert.equal(state.canRetryReaction(occ1,701),false);});
test("new occurrence can have a different winner", () => {const next=occurrenceKey({...base,sourceMessageId:502});assert.equal(state.claimWinner(next,22,703,3000).won,true);});

console.log(JSON.stringify({status:"PASS",tests:passed,scope:"isolated state-machine reference model only; not production Worker/SQLite/Telegram integration"},null,2));
