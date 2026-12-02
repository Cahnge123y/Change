/* ============ Coach → Trainingsplan ============ */
const SPORTS_OK=["run","bike","swim","strength","mobility","balance","endurance","team"];
let proposal=null,propBusy=false;
function mods(){S.planMods=S.planMods||[];return S.planMods}
function applyMods(d,base){
  if(!S||!S.planMods||!S.planMods.length)return base;const di=iso(d),wd=d.getDay();let out=base.slice();
  S.planMods.forEach(m=>{
    if(m.kind==="rest"&&m.date===di)out=[{sport:"rest",title:"Ruhetag (mit Coach geplant)",detail:m.desc||"Erholung.",min:0,coach:true}];
    if(m.kind==="replace"&&(m.date===di||(m.weekday!=null&&m.weekday===wd&&(!m.from||di>=m.from)&&(!m.until||di<=m.until))))out=replaceIn(out,m);
  });
  S.planMods.forEach(m=>{
    if(m.kind==="add"&&((m.date&&m.date===di)||(m.weekday!=null&&m.weekday===wd&&(!m.from||di>=m.from))))
      {out=out.filter(s=>s.sport!=="rest");out.push(Object.assign({},m.s,{coach:true}))}
  });
  S.planMods.forEach(m=>{if(m.kind==="volume"&&di>=m.from&&di<=m.to)out=out.map(s=>s.sport==="rest"||s.sport==="race"?s:Object.assign({},s,{min:Math.max(10,r5(s.min*m.f))}))});
  if(!out.length)out=[{sport:"rest",title:"Ruhetag",detail:"",min:0}];
  return out;
}
/* eine Einheit ersetzen: nur die Sportart „out“, sonst die erste echte Einheit; Wettkampftage bleiben */
function replaceIn(out,m){if(out.some(s=>s.sport==="race"))return out;const ns=Object.assign({},m.s,{coach:true});
  let i=m.out?out.findIndex(s=>s.sport===m.out):-1;if(i<0)i=out.findIndex(s=>s.sport!=="rest");
  if(i<0)return[ns];if(!m.out&&!m.keepOthers)return[ns];const o=out.slice();o[i]=ns;return o}
function routineExtra(){return mods().filter(m=>m.kind==="routine").flatMap(m=>m.ex||[])}
function planPreview(){const d=today();const L=[];for(let i=0;i<14;i++){const x=addDays(d,i);L.push(iso(x)+" ("+WD[x.getDay()]+"): "+sessionsFor(x).map(s=>s.sport==="rest"?"Ruhetag":s.title+" "+s.min+" min ["+s.sport+"]").join(" + "))}return L.join("\n")}
function exFromAI(list){const out=[];(list||[]).slice(0,10).forEach(u=>{if(typeof u==="string"&&EX[u])out.push(u);else if(u&&u.name){const k="c-"+uid();S.customEx=S.customEx||{};S.customEx[k]=[String(u.name),String(u.anleitung||u.how||""),String(u.wdh||u.reps||"")];EX[k]=S.customEx[k];out.push(k)}});return out}
function sessFromAI(a){const sp=SPORTS_OK.includes(a.sport)?a.sport:"endurance";return{sport:sp,title:String(a.titel||"Einheit").slice(0,60),detail:String(a.details||"").slice(0,400),min:Math.max(5,Math.min(240,Math.round(+a.minuten||30))),_ex:a.uebungen,sets:a.saetze?Math.max(1,Math.min(6,+a.saetze)):undefined}}
const validDate=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||"")&&s>=iso(today())&&s<=iso(addDays(today(),90));
async function proposePlan(){
  if(!sampleFn||propBusy||chat.length<2)return;propBusy=true;proposal=null;rerenderCoach();
  const p=P();const transcript=chat.slice(-14).map(m=>(m.role==="user"?"Person: ":"Coach: ")+m.content).join("\n");
  const prompt=`Du bist der Coach in der App Change. Die Person möchte, dass das im Gespräch Besprochene in ihren Trainingsplan übernommen wird. Leite NUR Änderungen ab, die im Gespräch wirklich besprochen oder vom Coach empfohlen und nicht abgelehnt wurden. Sicher und realistisch bleiben (keine plötzliche Verdopplung, Erholung respektieren${age()<18?", altersgerecht":""}).
Heute: ${iso(today())} (${WDL[today().getDay()]}). Trainingsmodus: ${p.mode}${p.mode==="sport"?" ("+p.sport+")":""}. Trainingstage: ${(p.trainDays||[]).map(x=>WD[x]).join(" ")||"nach Plan"}.
Aktueller Plan (14 Tage):
${planPreview()}
Verfügbare Übungs-IDs: ${Object.keys(EX).filter(k=>!k.startsWith("c-")).map(k=>k+"="+EX[k][0]).join(", ")}
Gespräch:
${transcript}
Antworte NUR als JSON:
{"zusammenfassung": 1 Satz, "aenderungen": [
 {"typ":"einheit_hinzufuegen","beschreibung":"kurz","datum":"YYYY-MM-DD" ODER "wochentag":0-6 (0=So) mit "wiederholen":true,"sport":"run|bike|swim|strength|mobility|balance|endurance|team","titel":"...","details":"...","minuten":Zahl,"saetze":Zahl optional,"uebungen":[Übungs-ID oder {"name":"...","anleitung":"...","wdh":"..."}]},
 {"typ":"einheit_ersetzen","beschreibung":"...","datum":"YYYY-MM-DD" ODER "wochentag":0-6 mit "wiederholen":true (für jede Woche),"ersetzt_sport":"Sportart, die ersetzt wird (z. B. swim)", ...gleiche Felder wie oben},
 {"typ":"ruhetag","beschreibung":"...","datum":"YYYY-MM-DD"},
 {"typ":"umfang","beschreibung":"...","faktor":0.7–1.2,"von":"YYYY-MM-DD","bis":"YYYY-MM-DD"},
 {"typ":"trainingstage","beschreibung":"...","tage":[0-6]},
 {"typ":"routine","beschreibung":"tägliche Kurzübungen","uebungen":[...]},
 {"typ":"gewohnheit","beschreibung":"...","titel":"...","zeit":"HH:MM","tage":[0-6],"notiz":"..."},
 {"typ":"tagesziel","beschreibung":"...","name":"...","ziel":Zahl,"einheit":"...","schritt":Zahl,"art":"min"|"max","zeitraum":"tag"|"woche"},
 {"typ":"notiz","beschreibung":"...","text":"Merksatz für den Trainingsplan"}]}
Wenn nichts Konkretes besprochen wurde: "aenderungen": [] und in "zusammenfassung" erklären, was fehlt.`;
  try{const r=await sampleFn.json(prompt,{cache:false});
    const items=(r&&r.aenderungen||[]).filter(a=>a&&a.typ).slice(0,12).filter(a=>{
      if(a.typ==="einheit_ersetzen")return validDate(a.datum)||(a.wiederholen&&a.wochentag>=0&&a.wochentag<=6);
      if(a.typ==="ruhetag")return validDate(a.datum);
      if(a.typ==="einheit_hinzufuegen")return validDate(a.datum)||(a.wochentag>=0&&a.wochentag<=6);
      if(a.typ==="umfang")return +a.faktor>=.5&&+a.faktor<=1.3&&validDate(a.von)&&validDate(a.bis);
      if(a.typ==="trainingstage")return Array.isArray(a.tage)&&a.tage.length&&p.mode!=="triathlon";
      return true}).map(a=>Object.assign({_on:true},a));
    proposal={sum:String(r&&r.zusammenfassung||""),items};
  }catch(e){proposal={sum:e&&e.code==="not_granted"?"Der Coach braucht deine Erlaubnis.":"Das hat nicht geklappt. Versuch es nochmal.",items:[]}}
  propBusy=false;rerenderCoach();
}
function applyProposal(){
  if(!proposal)return;ensureOwn();const p=S.profile;let n=0;
  proposal.items.filter(a=>a._on).forEach(a=>{const id=uid();const desc=String(a.beschreibung||"");n++;
    if(a.typ==="einheit_hinzufuegen"||a.typ==="einheit_ersetzen"){const s=sessFromAI(a);s.ex=exFromAI(s._ex);delete s._ex;if(!s.ex.length)delete s.ex;
      if(a.typ==="einheit_ersetzen"){const out=SPORTS_OK.includes(a.ersetzt_sport)?a.ersetzt_sport:undefined;mods().push(a.wiederholen&&a.wochentag>=0?{id,kind:"replace",weekday:+a.wochentag,from:iso(today()),s,out,desc}:{id,kind:"replace",date:a.datum,s,out,desc})}
      else mods().push(validDate(a.datum)&&!a.wiederholen?{id,kind:"add",date:a.datum,s,desc}:{id,kind:"add",weekday:+a.wochentag,from:iso(today()),s,desc})}
    else if(a.typ==="ruhetag")mods().push({id,kind:"rest",date:a.datum,desc});
    else if(a.typ==="umfang")mods().push({id,kind:"volume",f:+a.faktor,from:a.von,to:a.bis,desc});
    else if(a.typ==="trainingstage"){mods().push({id,kind:"days",prev:(p.trainDays||[]).slice(),desc});p.trainDays=a.tage.map(Number).filter(x=>x>=0&&x<=6)}
    else if(a.typ==="routine"){mods().push({id,kind:"routine",ex:exFromAI(a.uebungen),desc})}
    else if(a.typ==="gewohnheit"){const hid=uid();S.habits.push({id:hid,title:String(a.titel||desc).slice(0,60),time:/^\d{2}:\d{2}$/.test(a.zeit||"")?a.zeit:"20:00",days:(a.tage||[1,2,3,4,5]).map(Number),note:String(a.notiz||"vom Coach")});mods().push({id,kind:"habit",hid,desc})}
    else if(a.typ==="tagesziel"){const tid=uid();trk().push({id:tid,name:String(a.name||desc).slice(0,40),target:+a.ziel||1,unit:String(a.einheit||""),step:+a.schritt||1,dir:a.art==="max"?"max":"min",period:a.zeitraum==="woche"?"woche":"tag"});mods().push({id,kind:"tracker",tid,desc})}
    else if(a.typ==="notiz")mods().push({id,kind:"note",text:String(a.text||desc),desc});
  });
  mods().forEach(m=>m.created=m.created||iso(today()));
  proposal=null;commit();toast(n?n+" Änderung"+(n>1?"en":"")+" im Trainingsplan":"Nichts übernommen");if(sheetOpen==="coach")rerenderCoach();
}
function undoMod(id){const m=mods().find(x=>x.id===id);if(!m)return;
  if(m.kind==="days")S.profile.trainDays=m.prev;if(m.kind==="habit")S.habits=S.habits.filter(h=>h.id!==m.hid);if(m.kind==="tracker")S.trackers=trk().filter(t=>t.id!==m.tid);
  S.planMods=mods().filter(x=>x.id!==id);commit();toast("Rückgängig gemacht")}
function modLabel(m){const dd=s=>s?s.split("-").reverse().slice(0,2).join("."):"";
  return m.kind==="add"?(m.date?dd(m.date)+": ":"Jeden "+WDL[m.weekday]+": ")+m.s.title+" ("+m.s.min+" min)":m.kind==="replace"?(m.date?dd(m.date)+": ":"Jeden "+WDL[m.weekday]+": ")+m.s.title+" ("+m.s.min+" min)"+(m.out?" statt "+(SPORT_NAME[m.out]||"Plan"):""):m.kind==="rest"?dd(m.date)+": Ruhetag":m.kind==="volume"?"Umfang ×"+m.f+" vom "+dd(m.from)+" bis "+dd(m.to):m.kind==="days"?"Trainingstage: "+(S.profile.trainDays||[]).map(x=>WD[x]).join(" "):m.kind==="routine"?"Tägliche Routine + "+(m.ex||[]).map(k=>EX[k]?EX[k][0]:k).join(", "):m.kind==="habit"?"Routine im Tagesplan":m.kind==="tracker"?"Neues Tagesziel":m.text||""}
const SPORT_NAME={run:"Laufen",swim:"Schwimmen",bike:"Velo",strength:"Kraft",mobility:"Mobility",balance:"Gleichgewicht",endurance:"Ausdauer",team:"Teamtraining",rest:"Ruhetag"};
function coachModsSection(){const M=mods().filter(m=>!(m.date&&m.date<iso(today()))&&!(m.kind==="volume"&&m.to<iso(today())));
  return`<div class="section"><div class="section-h"><h2>Mit dem Coach besprochen</h2><button class="btn sm ghost" data-act="open-coach">Coach fragen</button></div><div class="card">
   ${M.length?`<div class="list">${M.map(m=>`<div class="li"><span class="chip">${m.kind==="note"?"Notiz":"Plan"}</span><div class="main"><b style="font-weight:500">${esc(modLabel(m))}</b>${m.desc&&m.kind!=="note"?`<span class="small muted">${esc(m.desc)}</span>`:""}</div><button class="btn sm ghost" data-act="mod-undo" data-v="${m.id}">Entfernen</button></div>`).join("")}</div>`:`<p class="small muted">Besprich mit dem Coach, was du ändern willst, z. B. „Ich will mehr Rumpfkraft“ oder „Nächsten Freitag habe ich keine Zeit“. Danach tippst du im Chat auf „In den Trainingsplan übernehmen“.</p>`}</div></div>`}
function proposalCard(){
  if(propBusy)return`<div class="card soft"><p class="small muted pulse">Coach stellt die Änderungen zusammen…</p></div>`;
  if(proposal)return`<div class="card stack" style="gap:10px;border-color:var(--accent)"><h3>Vorschlag für deinen Plan</h3>${proposal.sum?`<p class="small muted">${esc(proposal.sum)}</p>`:""}
   ${proposal.items.length?`<div class="list">${proposal.items.map((a,i)=>`<label class="row small" style="gap:10px;padding:8px 0;border-bottom:1px solid var(--line);cursor:pointer"><input type="checkbox" data-act="prop-toggle" value="${i}" ${a._on?"checked":""}><span><b>${esc(a.beschreibung||a.titel||a.typ)}</b><br><span class="muted">${esc(propDetail(a))}</span></span></label>`).join("")}</div>
   <div class="row"><button class="btn primary" data-act="prop-apply">Übernehmen</button><button class="btn ghost" data-act="prop-cancel">Verwerfen</button></div>`:`<div><button class="btn ghost" data-act="prop-cancel">Schliessen</button></div>`}</div>`;
  if(chat.length>=2&&!coachBusy&&sampleFn)return`<div><button class="btn" data-act="prop-make">In den Trainingsplan übernehmen</button></div>`;
  return"";
}
function propDetail(a){const dd=s=>s?s.split("-").reverse().slice(0,2).join("."):"";
  if(a.typ==="einheit_hinzufuegen")return(a.datum&&!a.wiederholen?dd(a.datum):"jeden "+(WDL[+a.wochentag]||"?"))+" · "+(a.titel||"")+" · "+(a.minuten||"?")+" min";
  if(a.typ==="einheit_ersetzen")return(a.wiederholen&&a.wochentag>=0?"jeden "+(WDL[+a.wochentag]||"?"):dd(a.datum))+" · "+(a.titel||"")+" · "+(a.minuten||"?")+" min";
  if(a.typ==="ruhetag")return dd(a.datum)+" · Ruhetag";if(a.typ==="umfang")return"× "+a.faktor+" · "+dd(a.von)+"–"+dd(a.bis);
  if(a.typ==="trainingstage")return(a.tage||[]).map(x=>WD[x]).join(" ");if(a.typ==="gewohnheit")return(a.zeit||"")+" · "+(a.titel||"");
  if(a.typ==="tagesziel")return(a.art==="max"?"max. ":"")+a.ziel+" "+(a.einheit||"")+" pro "+(a.zeitraum==="woche"?"Woche":"Tag");
  if(a.typ==="routine")return(a.uebungen||[]).map(u=>typeof u==="string"?(EX[u]?EX[u][0]:u):u.name).join(", ");return a.text||""}
function rerenderCoach(){if(sheetOpen==="coach"){const b=$("#sheet-body");if(b){b.innerHTML=vCoach();scrollChat()}}}

