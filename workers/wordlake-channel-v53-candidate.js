import { DurableObject } from "cloudflare:workers";

const MANIFEST_URL="https://raw.githubusercontent.com/Asmodeusalex/wordlake-riddles-assets/main/content/CHANNEL_SLOT_MANIFEST_2026-12-06_2027-12-05.json";
const INDEX_URLS=[1,2,3].map(n=>"https://raw.githubusercontent.com/Asmodeusalex/wordlake-riddles-assets/main/content/bank/answers-index-00"+n+".json");
const REPO_RAW="https://raw.githubusercontent.com/Asmodeusalex/wordlake-riddles-assets/main/";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"GET, POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type, X-Channel-Admin"};
const json=(v,s=200)=>new Response(JSON.stringify(v,null,2),{status:s,headers:{"content-type":"application/json; charset=utf-8",...cors}});
const shiftDate=(d,delta)=>{const x=new Date(d+"T12:00:00Z");x.setUTCDate(x.getUTCDate()+delta);return x.toISOString().slice(0,10)};
let contentCache=null;
async function loadContent(){
 if(contentCache)return contentCache;
 const [mr,...parts]=await Promise.all([fetch(MANIFEST_URL),...INDEX_URLS.map(u=>fetch(u))]);
 if(!mr.ok)throw new Error("Manifest fetch failed: "+mr.status);
 for(const r of parts)if(!r.ok)throw new Error("Answer index fetch failed: "+r.status);
 const manifest=await mr.json(),indexes=await Promise.all(parts.map(r=>r.json()));
 const records=indexes.flatMap(x=>x.records||[]);
 const byId=new Map(records.map(x=>[x.id,x]));
 contentCache={manifest,byId};
 return contentCache;
}
function dateIndex(manifest,date){
 const start=Date.parse(manifest.cycle.start_date+"T00:00:00Z");
 const target=Date.parse(date+"T00:00:00Z");
 const n=Math.round((target-start)/86400000);
 if(n<0||n>=365)return -1;
 return n+1;
}
async function getRecord(date,slot){
 const {manifest,byId}=await loadContent();
 const seq=dateIndex(manifest,date);
 if(seq<1)return null;
 const slotTime=slot===1?"09:00":slot===2?"14:00":slot===3?"19:00":null;
 if(!slotTime)throw new Error("Invalid slot: "+slot);
 const entry=manifest.records.find(x=>x.slot===slotTime&&x.sequence_index===seq);
 if(!entry)return null;
 const indexed=byId.get(entry.id);
 if(!indexed)return null;
 return {entry,indexed};
}
const titleFor=(entry,lang)=>{
 const type=entry.type;
 if(type==="word_fact")return lang==="uk"?"📚 Факт про слова":"📚 Факт о словах";
 if(type==="quiz")return lang==="uk"?"🎯 Міні-вікторина WORDLAKE":"🎯 Мини-викторина WORDLAKE";
 if(type==="challenge"||type==="battles")return lang==="uk"?"⚔️ Словесний виклик WORDLAKE":"⚔️ Словесный вызов WORDLAKE";
 return lang==="uk"?"🧩 Загадка WORDLAKE":"🧩 Загадка WORDLAKE";
};
const formatRecord=(record,lang,reveal=null)=>{
 const {entry,indexed}=record;
 const v=indexed[lang];
 if(!v||!v.body)throw new Error("Missing localized content: "+entry.id+"/"+lang);
 const revealText=reveal&&reveal.indexed[lang]?.answer
  ?(lang==="uk"?"\n\n🗝️ <b>Відповідь на попереднє завдання:</b> ":"\n\n🗝️ <b>Ответ на предыдущую загадку:</b> ")+reveal.indexed[lang].answer+"\n\n":"";
 const prompt=entry.type==="word_fact"
  ?(lang==="uk"?"\n\n✨ Поділися цим фактом із друзями!":"\n\n✨ Поделись этим фактом с друзьями!")
  :(lang==="uk"?"\n\n💬 Напиши свою відповідь у чаті каналу!":"\n\n💬 Напиши свой ответ в чате канала!");
 const answerHint=v.answer&&v.match_mode==="exact"
  ?(lang==="uk"?"\n\n<i>Відповідь розкриємо згодом.</i>":"\n\n<i>Ответ раскроем позже.</i>"):"";
 return revealText+"<b>"+titleFor(entry,lang)+"</b>\n\n"+v.body+answerHint+prompt+"\n\n";
};
const localParts=date=>new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Kyiv",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(date).reduce((a,p)=>(a[p.type]=p.value,a),{});
async function telegram(env,payload,method="sendMessage"){
 if(!env.CHANNEL_BOT_TOKEN)throw new Error("Channel bot token not configured");
 const res=await fetch("https://api.telegram.org/bot"+env.CHANNEL_BOT_TOKEN+"/"+method,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(payload)});
 const data=await res.json();
 if(!res.ok||!data.ok){
  const error=new Error(data.description||"Telegram API returned an unsuccessful response");
  error.telegramErrorCode=Number(data.error_code)||res.status;
  error.telegramRetryAfter=Number(data.parameters?.retry_after)||0;
  // Explicit 4xx Telegram rejection is definite; 5xx/unknown response is ambiguous.
  error.telegramRejected=error.telegramErrorCode>=400&&error.telegramErrorCode<500;
  error.telegramAmbiguous=!error.telegramRejected;
  throw error;
 }
 return data.result;
}
async function send(env,text,photoUrl=null){
 const base={chat_id:env.CHANNEL_ID||"@wordlake",parse_mode:"HTML",reply_markup:{inline_keyboard:[[{text:"Чат канала",url:"https://t.me/+guXzIDeFdYplYWEy"},{text:"Играть 📖",url:"https://t.me/WordLakeGameBot/play"}]]}};
 return photoUrl?telegram(env,{...base,photo:photoUrl,caption:text},"sendPhoto"):telegram(env,{...base,text,disable_web_page_preview:true},"sendMessage");
}
async function makePost(date,slot,lang){
 const record=await getRecord(date,slot);
 if(!record)throw new Error("No manifest record for "+date+" slot "+slot);
 const previous=slot===3?null:await getRecord(shiftDate(date,-1),slot);
 const message=formatRecord(record,lang,previous);
 const image=record.entry.image_file?REPO_RAW+record.entry.image_file:null;
 return {record,message,image};
}
export default {
 async fetch(request,env,ctx){
  const u=new URL(request.url);
  if(request.method==="OPTIONS")return new Response(null,{headers:cors});
  if(u.pathname==="/health")return json({ok:true,module:"wordlake-channel",content_source:"annual-manifest-v1",cycle:"2026-12-06..2027-12-05",records:1095,slots:{"09:00":365,"14:00":365,"19:00":365},tokenConfigured:!!env.CHANNEL_BOT_TOKEN,send_state_configured:!!ctx.exports?.ChannelSendState});
  if(u.pathname==="/preview"&&request.method==="GET"){
   const d=u.searchParams.get("date")||new Date().toISOString().slice(0,10);
   if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||Number.isNaN(Date.parse(d+"T00:00:00Z")))return json({error:"date must be YYYY-MM-DD"},400);
   try{const posts=[];for(let slot=1;slot<=3;slot++){const item=await makePost(d,slot, "ru");posts.push({slot:slot===1?"09:00":slot===2?"14:00":"19:00",id:item.record.entry.id,type:item.record.entry.type,group:item.record.entry.group,image:item.image,ru:item.message,uk:(await makePost(d,slot,"uk")).message});}return json({date:d,posts,note:"Preview only; nothing is sent."});}catch(e){return json({error:String(e.message||e)},422);}
  }
  if(u.pathname==="/admin/status"&&request.method==="GET"){
   if(!env.CHANNEL_ADMIN_SECRET||request.headers.get("X-Channel-Admin")!==env.CHANNEL_ADMIN_SECRET)return new Response(JSON.stringify({error:"Unauthorized"}),{status:401,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store",...cors}});
   const d=u.searchParams.get("date")||"";
   const slot=Number(u.searchParams.get("slot"));
   const parsedDate=new Date(d+"T00:00:00Z");
   if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||Number.isNaN(parsedDate.getTime())||parsedDate.toISOString().slice(0,10)!==d||!Number.isInteger(slot)||slot<1||slot>3)return new Response(JSON.stringify({error:"date=YYYY-MM-DD and slot=1..3 are required"}),{status:400,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store",...cors}});
   if(!ctx.exports?.ChannelSendState)return json({error:"Send-state storage unavailable"},503);
   const row=await ctx.exports.ChannelSendState.getByName("wordlake-channel-scheduler").status(d+"/"+slot);
   return new Response(JSON.stringify({date:d,slot:slot===1?"09:00":slot===2?"14:00":"19:00",state:row}),{headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store",...cors}});
  }
  if(u.pathname==="/admin/test-send"&&request.method==="POST"){
   if(!env.CHANNEL_ADMIN_SECRET||request.headers.get("X-Channel-Admin")!==env.CHANNEL_ADMIN_SECRET)return json({error:"Unauthorized"},401);
   if(!env.CHANNEL_BOT_TOKEN)return json({error:"Channel bot token not configured"},409);
   let b={};try{b=await request.json()}catch{return json({error:"Expected JSON body"},400)}
   const lang=b.lang==="uk"?"uk":"ru",d=b.date||new Date().toISOString().slice(0,10),slot=Math.max(1,Math.min(3,Number(b.slot)||1));
   try{const item=await makePost(d,slot,lang);const result=await send(env,item.message,item.image);return json({ok:true,record_id:item.record.entry.id,message_id:result.message_id,photo:!!item.image});}catch(e){return json({error:String(e.message||e)},422);}
  }
  return json({module:"WORDLAKE Channel",content_source:"annual-manifest-v1",endpoints:["GET /health","GET /preview?date=YYYY-MM-DD","POST /admin/test-send (protected)"]});
 },
 async scheduled(controller,env,ctx){
  if(!env.CHANNEL_BOT_TOKEN)return;
  const now=new Date(controller.scheduledTime||Date.now());
  const p=localParts(now),hour=Number(p.hour),minute=Number(p.minute),date=p.year+"-"+p.month+"-"+p.day,lang=env.CHANNEL_LANGUAGE==="uk"?"uk":"ru";
  // Cron runs every five minutes. Retry a released pre-send slot throughout its scheduled Kyiv hour.
  const slot=hour===9?1:hour===14?2:hour===19?3:0;
  if(!slot)return;
  // The class is exported by this Worker and accessed through ctx.exports.
  // Cloudflare provisions its SQLite namespace when the version is deployed.
  if(!ctx.exports?.ChannelSendState){console.error("ChannelSendState export unavailable; scheduled send skipped");return;}
  const slotKey=date+"/"+slot;
  const state=ctx.exports.ChannelSendState.getByName("wordlake-channel-scheduler");
  const claim=await state.claim(slotKey);
  if(!claim.claimed){console.log("WORDLAKE_CHANNEL_SLOT_NOT_CLAIMED",date,slot,claim.status);return;}
  let sendAttempted=false;
  try{
   const item=await makePost(date,slot,lang);
   sendAttempted=true;
   const sent=await send(env,item.message,item.image);
   await state.markSent(slotKey,item.record.entry.id,sent.message_id);
   console.log("WORDLAKE_CHANNEL_POST_SENT",sent.message_id,date,hour,item.record.entry.id);
  }catch(error){
   const detail=String(error&&error.message||error);
   if(error?.telegramRejected){
    const nextTick=Math.floor(now/300000)*300000+300000;
    let retryWindowUntil=0;
    for(let tick=nextTick;tick<=now+3600000;tick+=300000){
     const tp=localParts(new Date(tick));
     if(tp.year===p.year&&tp.month===p.month&&tp.day===p.day&&Number(tp.hour)===hour)retryWindowUntil=tick;
     else break;
    }
    await state.markRejected(slotKey,detail,error.telegramErrorCode,error.telegramRetryAfter,retryWindowUntil);
   }
   else if(sendAttempted)await state.markUnknown(slotKey,detail);
   else await state.release(slotKey,detail);
   console.error(error?.telegramRejected?"WORDLAKE_CHANNEL_TELEGRAM_REJECTED":sendAttempted?"WORDLAKE_CHANNEL_SEND_UNKNOWN":"WORDLAKE_CHANNEL_PRE_SEND_FAILED",date,slot,detail);
   throw error;
  }
 }
};

export class ChannelSendState extends DurableObject {
 constructor(ctx,env){
  super(ctx,env);
  ctx.blockConcurrencyWhile(async()=>{
   ctx.storage.sql.exec("CREATE TABLE IF NOT EXISTS scheduled_slots (slot_key TEXT PRIMARY KEY, status TEXT NOT NULL, claimed_at INTEGER NOT NULL, record_id TEXT, message_id TEXT, detail TEXT)");
   const columns=ctx.storage.sql.exec("PRAGMA table_info(scheduled_slots)").toArray();
   if(!columns.some(column=>column.name==="retry_after_at"))ctx.storage.sql.exec("ALTER TABLE scheduled_slots ADD COLUMN retry_after_at INTEGER NOT NULL DEFAULT 0");
   if(!columns.some(column=>column.name==="retry_window_until"))ctx.storage.sql.exec("ALTER TABLE scheduled_slots ADD COLUMN retry_window_until INTEGER NOT NULL DEFAULT 0");
  });
 }
 async claim(slotKey){
  const key=String(slotKey||"").trim();
  if(!key)throw new Error("slot key required");
  const existing=this.ctx.storage.sql.exec("SELECT status,claimed_at,record_id,message_id,retry_after_at,retry_window_until FROM scheduled_slots WHERE slot_key=?",key).toArray()[0];
  if(existing){
   if(existing.status==="retry_wait"){
    const now=Date.now();
    if(Number(existing.retry_window_until)>0&&now>Number(existing.retry_window_until)){
     this.ctx.storage.sql.exec("UPDATE scheduled_slots SET status='rejected',detail=COALESCE(detail,'')||'; retry window expired' WHERE slot_key=? AND status='retry_wait'",key);
     return {claimed:false,status:"rejected",record_id:existing.record_id,message_id:existing.message_id};
    }
    if(Number(existing.retry_after_at)>0&&now>=Number(existing.retry_after_at)&&now<=Number(existing.retry_window_until)){
     const changed=this.ctx.storage.sql.exec("UPDATE scheduled_slots SET status='sending',claimed_at=?,retry_after_at=0,retry_window_until=0,detail=NULL WHERE slot_key=? AND status='retry_wait' AND retry_after_at<=? AND retry_window_until>=? RETURNING slot_key",now,key,now,now).toArray();
     if(changed.length===1)return {claimed:true,status:"sending",retry:true,record_id:existing.record_id};
    }
   }
   // A Worker can disappear after claiming a slot. Once the lease expires,
   // classify the result as ambiguous; never auto-send it again.
   if(existing.status==="sending"&&Date.now()-Number(existing.claimed_at)>120000){
    this.ctx.storage.sql.exec("UPDATE scheduled_slots SET status='unknown_outcome',detail=? WHERE slot_key=? AND status='sending'","sending lease expired; Telegram outcome must be reconciled manually",key);
    return {claimed:false,status:"unknown_outcome",record_id:existing.record_id,message_id:existing.message_id};
   }
   return {claimed:false,status:existing.status,record_id:existing.record_id,message_id:existing.message_id};
  }
  this.ctx.storage.sql.exec("INSERT INTO scheduled_slots(slot_key,status,claimed_at) VALUES(?,?,?)",key,"sending",Date.now());
  return {claimed:true,status:"sending"};
 }
 async markSent(slotKey,recordId,messageId){
  this.ctx.storage.sql.exec("UPDATE scheduled_slots SET status='sent',record_id=?,message_id=?,detail=NULL WHERE slot_key=? AND status='sending'",String(recordId),String(messageId),String(slotKey));
  const row=this.ctx.storage.sql.exec("SELECT status,record_id,message_id FROM scheduled_slots WHERE slot_key=?",String(slotKey)).toArray()[0];
  return row||{status:"missing"};
 }
 async release(slotKey,detail){
  this.ctx.storage.sql.exec("DELETE FROM scheduled_slots WHERE slot_key=? AND status='sending'",String(slotKey));
  return {ok:true,status:"released",detail:String(detail||"").slice(0,1000)};
 }
 async markUnknown(slotKey,detail){
  this.ctx.storage.sql.exec("UPDATE scheduled_slots SET status='unknown_outcome',detail=? WHERE slot_key=? AND status='sending'",String(detail).slice(0,1000),String(slotKey));
  return {ok:true};
 }
 async markRejected(slotKey,detail,errorCode,retryAfter,retryWindowUntil=0){
  const code=Number(errorCode)||0,delay=Number(retryAfter)||0,now=Date.now(),retryAt=now+delay*1000,windowUntil=Number(retryWindowUntil)||0;
  const canRetry=code===429&&delay>0&&delay<=3600&&windowUntil>=retryAt&&windowUntil>now;
  const audit="telegram_rejected code="+String(code||"unknown")+" retry_after="+String(delay)+"; "+String(detail||"");
  if(canRetry){
   // Retry only at a later five-minute cron tick still inside this exact Kyiv slot hour.
   this.ctx.storage.sql.exec("UPDATE scheduled_slots SET status='retry_wait',detail=?,retry_after_at=?,retry_window_until=? WHERE slot_key=? AND status='sending'",audit.slice(0,1000),retryAt,windowUntil,String(slotKey));
   return {ok:true,status:"retry_wait",retry_after_at:retryAt,retry_window_until:windowUntil};
  }
  const reason=code===429?"telegram_429_no_safe_retry_tick":"telegram_rejected";
  this.ctx.storage.sql.exec("UPDATE scheduled_slots SET status='rejected',detail=?,retry_after_at=0,retry_window_until=0 WHERE slot_key=? AND status='sending'",(reason+"; "+audit).slice(0,1000),String(slotKey));
  return {ok:true,status:"rejected",reason};
 }
 async status(slotKey){
  return this.ctx.storage.sql.exec("SELECT slot_key,status,claimed_at,record_id,message_id,detail,retry_after_at,retry_window_until FROM scheduled_slots WHERE slot_key=?",String(slotKey)).toArray()[0]||null;
 }
}
