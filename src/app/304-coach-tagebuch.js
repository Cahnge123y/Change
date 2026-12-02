/* ============ Coach trägt den Tag automatisch ein (Essen, Training, Schritte, Schlaf, Gewicht) ============ */
/* „Heute 9000 Schritte, zum Mittag Pasta, 7 h geschlafen und 45 min gelaufen“ → alles landet sofort an der richtigen Stelle:
   Mahlzeiten in Essen (Kalorien werden abgezogen), Training wird im Plan abgehakt oder als Aktivität eingetragen,
   Schritte/Schlaf/Gewicht in Gesundheit. Eine Karte im Chat zeigt, was eingetragen wurde – mit Rückgängig. */
const LOG_RX=/(gegessen|getrunken|gefrühstückt|zum (frühstück|zmorge|mittag|zmittag|znacht|abend|abendessen|z'vieri|zvieri)|zu mittag|zu abend|schritte|geschlafen|schlief|ins bett|aufgestanden|\bkg\b|gewicht|wiege|trainiert|gelaufen|gejoggt|geschwommen|geradelt|velo gefahren|gefahren|gespielt|gemacht|gewandert|\bwar\b.{0,30}(joggen|laufen|schwimmen|velo|gym|fitness|training|spazieren|wandern)|kcal|kalorien|ruhepuls|hatte .{0,25}(frühstück|mittag|abend|snack))/i;
const SPORT_OF_ACT={run:"run",bike:"bike",swim:"swim",strength:"strength"};
let coachLogs=[];
function segLocal(text){const parts=String(text).split(/[.!?;\n]+|,\s*|\s+und\s+(?=(?:zum|zu|am|danach|dann|ich|habe|hab|bin|war|heute|gestern|noch)\b|\d)/i).map(s=>s&&s.trim()).filter(Boolean);const out=[];
  parts.forEach(s=>{let x=s;if(/^(zum|zu|am)\s+(frühstück|zmorge|mittag|zmittag|abend|znacht|abendessen|snack|zvieri)\b/i.test(x)&&!/gegessen|getrunken/i.test(x))x+=" gegessen";
    (parseLocal(x)||[]).map(a=>{if((a.t==="event"||a.t==="task")&&actKeyFor(x)){const m=x.match(/(\d+(?:[.,]\d)?)\s*(min|minuten|h|std|stunden)\b/i);const v=m?parseFloat(m[1].replace(",",".")):null;return{t:"act",key:actKeyFor(x),name:x,min:v?Math.round(/^h|std|stund/i.test(m[2])?v*60:v):45,minGuess:!m,int:1,date:/gestern/i.test(x)?iso(addDays(today(),-1)):iso(today())}}return a}).forEach(a=>{if(a.t==="meal")a.name=String(a.name).replace(/^(am|zum|zu|ich|habe|hab|heute|gestern|noch)\s+/i,"").replace(/^./,c=>c.toUpperCase());out.push(a)})});
  const seen=new Set();return out.filter(a=>{const k=a.t==="health"?"h:"+a.k:a.t==="act"?"a:"+a.key:a.t==="meal"?"m:"+a.name.toLowerCase():a.t+":"+JSON.stringify(a);if(seen.has(k))return false;seen.add(k);return true})}
async function aiLog(text){if(!sampleFn)return null;const y=iso(addDays(today(),-1));
  const prompt=`Lies, was die Person über ihren Tag erzählt, und gib alles zurück, was in ihr Tagebuch eingetragen werden soll. Nur was sie schon gegessen, getan oder gemessen hat – keine Pläne, Wünsche oder Fragen. Heute ist ${iso(today())}, gestern ${y}.
Text: """${String(text).slice(0,900)}"""
Antworte NUR als JSON: {"eintraege":[
 {"typ":"mahlzeit","name":"kurz, deutsch","mahlzeit":"Frühstück|Mittagessen|Snack|Abendessen","kcal":Zahl (realistische Schätzung für die genannte bzw. eine typische Portion),"protein":Zahl,"datum":"YYYY-MM-DD"},
 {"typ":"training","sport":"run|bike|swim|strength|walk|hike|team|yoga|other","name":"z. B. Joggen","minuten":Zahl oder null,"intensitaet":"locker|mittel|hart","datum":"YYYY-MM-DD"},
 {"typ":"schritte","wert":Zahl,"datum":"YYYY-MM-DD"},{"typ":"schlaf","stunden":Zahl,"datum":"YYYY-MM-DD"},{"typ":"gewicht","kg":Zahl,"datum":"YYYY-MM-DD"},{"typ":"ruhepuls","wert":Zahl,"datum":"YYYY-MM-DD"}]}
Wenn nichts davon vorkommt: {"eintraege":[]}`;
  try{const r=await sampleFn.json(prompt,{modelTier:"quick",cache:false});const okD=d=>d===iso(today())||d===y?d:iso(today());
    const SP={run:"joggen",bike:"velo",swim:"schwimmen",strength:"kraft",walk:"spazieren",hike:"wandern",yoga:"yoga"};
    return(r&&r.eintraege||[]).slice(0,15).map(e=>{
      if(e.typ==="mahlzeit"&&e.name)return{t:"meal",name:String(e.name).slice(0,80),slot:SLOT_SHARE[e.mahlzeit]!=null?e.mahlzeit:curSlot(),kcal:+e.kcal>0&&+e.kcal<4000?Math.round(+e.kcal):null,p:+e.protein>=0?Math.round(+e.protein||0):0,date:okD(e.datum)};
      if(e.typ==="training"){const key=SP[e.sport]||actKeyFor(e.name||"")||"";const m=+e.minuten>0?Math.min(600,Math.round(+e.minuten)):null;return{t:"act",key,name:String(e.name||"Training").slice(0,40),min:m||45,minGuess:!m,int:e.intensitaet==="locker"?0:e.intensitaet==="hart"?2:1,date:okD(e.datum)}}
      if(e.typ==="schritte"&&+e.wert>0&&+e.wert<100000)return{t:"health",k:"steps",v:Math.round(+e.wert),date:okD(e.datum)};
      if(e.typ==="schlaf"&&+e.stunden>0&&+e.stunden<16)return{t:"health",k:"sleep",v:Math.round(+e.stunden*4)/4,date:okD(e.datum)};
      if(e.typ==="gewicht"&&+e.kg>20&&+e.kg<300)return{t:"health",k:"weight",v:Math.round(+e.kg*10)/10,date:okD(e.datum)};
      if(e.typ==="ruhepuls"&&+e.wert>30&&+e.wert<130)return{t:"health",k:"rhr",v:Math.round(+e.wert),date:okD(e.datum)};
      return null}).filter(Boolean)}catch(e){return null}}
async function applyLog(items,skipSports){ensureOwn();const undo=[];const lines=[];
  for(const a of items){
    if(a.t==="meal"){let kcal=a.kcal,p=a.p||0;if(!kcal){const est=await estimateMeal(a.name);if(est){kcal=est.kcal;p=est.p}}
      const id=uid();(S.meals[a.date]=S.meals[a.date]||[]).push({id,slot:a.slot,name:a.name,kcal:kcal||0,p,est:true,coach:true});undo.push({t:"meal",d:a.date,id});lines.push(["🍽️",a.name,a.slot+" · ca. "+(kcal||0)+" kcal"])}
    else if(a.t==="health"){const prev=(S.health[a.date]||{})[a.k];S.health[a.date]=Object.assign({},S.health[a.date],{[a.k]:a.v});if(a.k==="weight")S.profile.weightKg=a.v;undo.push({t:"health",d:a.date,k:a.k,prev});
      const L={steps:["👟","Schritte",String(a.v).replace(/\B(?=(\d{3})+(?!\d))/g,"'")],sleep:["😴","Schlaf",String(a.v).replace(".",",")+" h"],weight:["⚖️","Gewicht",String(a.v).replace(".",",")+" kg"],rhr:["❤️","Ruhepuls",a.v+" /min"]}[a.k];lines.push([L[0],L[1],L[2]])}
    else if(a.t==="act"){const def=actDef(a.key);const sp=def?SPORT_OF_ACT[def[3]]:null;if(sp&&skipSports&&skipSports.has(sp))continue;
      const d=parseISO(a.date);const L=sessionsFor(d);const j=sp?L.findIndex((s,i)=>s.sport===sp&&!(S.training[a.date+":"+i]||{}).done):-1;
      if(j>=0){const k=a.date+":"+j;const prev=S.training[k]?Object.assign({},S.training[k]):null;S.training[k]=Object.assign({},S.training[k],{done:true,min:a.min,rpe:INT[a.int][2]});undo.push({t:"done",k,prev});lines.push(["✅",L[j].title,a.min+" min · im Trainingsplan abgehakt"])}
      else{const x=addAct({key:a.key,name:a.name,min:a.min,int:a.int,date:a.date});undo.push({t:"act",d:a.date,id:x.id});lines.push(["🏃",x.name,x.min+" min"+(a.minGuess?" (geschätzt)":"")+" · als Aktivität eingetragen"])}}}
  if(!undo.length)return null;
  const t=targets(today());const e=eaten(today());const rec={id:"l"+uid(),ci:chat.length,lines,undo,kcal:[e.kcal,t.kcal]};coachLogs.push(rec);commit();return rec}
function undoLog(id){const r=coachLogs.find(x=>x.id===id);if(!r)return;
  r.undo.forEach(u=>{if(u.t==="meal")S.meals[u.d]=(S.meals[u.d]||[]).filter(m=>m.id!==u.id);
    else if(u.t==="health"){const h=Object.assign({},S.health[u.d]);if(u.prev==null)delete h[u.k];else h[u.k]=u.prev;S.health[u.d]=h}
    else if(u.t==="act")S.acts[u.d]=(S.acts[u.d]||[]).filter(a=>a.id!==u.id);
    else if(u.t==="done"){if(u.prev)S.training[u.k]=u.prev;else delete S.training[u.k]}});
  coachLogs=coachLogs.filter(x=>x!==r);commit();rerenderCoach();toast("Rückgängig gemacht")}
function logCard(r){const left=r.kcal[1]-r.kcal[0];return`<div class="card stack" style="gap:8px;border-color:var(--ok,#22a06b)"><div class="row" style="gap:8px;align-items:flex-start"><span aria-hidden="true">📝</span><div style="min-width:0;flex:1"><b>Eingetragen</b>
   <div class="list">${r.lines.map(l=>`<div class="li" style="grid-template-columns:auto 1fr;padding:4px 0"><span aria-hidden="true">${l[0]}</span><span class="small"><b data-noi18n>${esc(l[1])}</b> <span class="muted">${esc(l[2])}</span></span></div>`).join("")}</div>
   <p class="small">🍽️ <span>Heute gegessen:</span> <b class="num">${r.kcal[0]} / ${r.kcal[1]} kcal</b> · ${left>=0?`<span>noch</span> <b class="num">${left} kcal</b> <span>übrig</span>`:`<b class="num">${-left} kcal</b> <span>über dem Ziel</span>`}</p></div></div>
   <div class="row" style="gap:6px"><button type="button" class="btn sm" data-act="log-go" data-v="essen">Essen</button><button type="button" class="btn sm" data-act="log-go" data-v="training">Training</button><button type="button" class="btn sm" data-act="log-go" data-v="gesundheit">Gesundheit</button><button type="button" class="btn sm ghost" data-act="log-undo" data-v="${r.id}">Rückgängig</button></div></div>`}
let logBusy=false;
{const _v=vCoach;vCoach=function(){let h=_v();const extra=(logBusy?`<div class="card soft"><p class="small muted pulse">Trage deinen Tag ein…</p></div>`:"")+coachLogs.map(logCard).join("");if(!extra)return h;
  const i=h.indexOf('</div>',h.lastIndexOf('<div class="msg'));return i>0?h.slice(0,i+6)+extra+h.slice(i+6):h+extra}}
/* In der Schnell-Eingabe des Coaches nichts doppelt anbieten, was hier schon automatisch eingetragen wird */
{const _q=qiFromText;qiFromText=async function(t,w){await _q(t,w);if(w==="coach"&&LOG_RX.test(t)&&qi&&qi.items){qi.items=qi.items.filter(a=>a.t==="event"||a.t==="task"||a.t==="shop");qi.empty=!qi.items.length;qiRefresh("coach")}}}
{const _c=context;context=function(){return _c()+"\nDie App trägt Mahlzeiten, Training, Schritte, Schlaf und Gewicht aus den Nachrichten der Person automatisch ein und zeigt dazu eine Karte „Eingetragen“. Sag also nicht, sie müsse das selbst eintragen; behaupte aber auch keine Zahlen, die du nicht kennst."}}
{const _a=ask;ask=async function(q){if(!LOG_RX.test(q)||(/\?\s*$/.test(q.trim())&&!/gegessen|geschlafen|schritte/i.test(q)))return _a(q);
  const it=planIntent(q);const skip=new Set();if(it&&it.inS&&it.inS!=="rest")skip.add(it.inS);
  if(!sampleFn){const r=await applyLog(segLocal(q),skip);const p=_a(q);await p;if(r)rerenderCoach();return}
  logBusy=true;const pAI=aiLog(q);const pChat=_a(q);rerenderCoach();
  let items=await pAI;if(!items||!items.length)items=segLocal(q);logBusy=false;
  await applyLog(items,skip);rerenderCoach();await pChat;rerenderCoach()}}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-act]");if(!b)return;const a=b.dataset.act;
  if(a==="log-undo")undoLog(b.dataset.v);
  if(a==="log-go"){const v=b.dataset.v;if(v==="gesundheit"){goTab("gesundheit")}else{if(v==="essen")sub.essen="heute";goTab(v)}}});
window.ChangeLogLocal=t=>segLocal(t);
