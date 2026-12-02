/* ============ Fortschritt ============ */
const MPRE=[
 {name:"Gewicht",unit:"kg",better:"ziel",src:"weight"},
 {name:"5 km Laufzeit",unit:"min:s",better:"tief"},
 {name:"Liegestütze am Stück",unit:"×",better:"hoch"},
 {name:"Unterarmstütz halten",unit:"s",better:"hoch"},
 {name:"Kniebeugen in 1 min",unit:"×",better:"hoch"},
 {name:"400 m Schwimmen",unit:"min:s",better:"tief"},
 {name:"20 km Rad",unit:"min:s",better:"tief"},
 {name:"Einbeinstand, Augen zu",unit:"s",better:"hoch"},
 {name:"Taillenumfang",unit:"cm",better:"tief"},
 {name:"Ruhepuls",unit:"bpm",better:"tief",src:"rhr"},
 {name:"Vokabeltest",unit:"%",better:"hoch"}];
function mets(){S.metrics=S.metrics||[];S.mlog=S.mlog||{};return S.metrics}
function mParse(m,str){str=String(str).trim().replace(",",".");if(m.unit==="min:s"){const p=str.split(":");if(p.length===2)return(+p[0])*60+(+p[1]);return parseFloat(str)*60}return parseFloat(str)}
function mFmt(m,v){if(v==null||isNaN(v))return"–";if(m.unit==="min:s"){const s=Math.round(v);return Math.floor(s/60)+":"+pad(s%60)}return nfmt(Math.round(v*10)/10)+(m.unit&&m.unit!=="×"?" "+m.unit:m.unit==="×"?"×":"")}
function mSeries(m){let arr=(S.mlog[m.id]||[]).slice();if(m.src){Object.keys(S.health||{}).forEach(d=>{const v=hval(d,m.src);if(v!=null&&!arr.some(x=>x.d===d))arr.push({d,v,auto:true})})}return arr.sort((a,b)=>a.d<b.d?-1:1)}
function mBetter(m){if(m.better==="ziel"){const tw=parseFloat(P().targetWeight);if(tw>0)return tw<+P().weightKg?"tief":"hoch";return"tief"}return m.better}
function mBest(m,s){if(!s.length)return null;return mBetter(m)==="hoch"?Math.max(...s.map(x=>x.v)):Math.min(...s.map(x=>x.v))}
function metricCard(m){const s=mSeries(m);const last=s[s.length-1];const first=s[0];const best=mBest(m,s);const dir=mBetter(m);
  const ch=s.length>1?last.v-first.v:null;const good=ch!=null&&(dir==="hoch"?ch>0:ch<0);const isPR=s.length>1&&last.v===best&&s.filter(x=>x.v===best).length===1;
  const last30=s.filter(x=>x.d>=iso(addDays(today(),-120))).map(x=>x.v);
  return`<div class="card stack" style="gap:8px"><div class="row" style="justify-content:space-between;flex-wrap:nowrap;align-items:flex-start"><div style="min-width:0"><h3>${esc(m.name)}</h3><span class="small muted">${dir==="hoch"?"höher ist besser":"tiefer ist besser"}${s.length?" · "+s.length+" Einträge":""}</span></div>${isPR?`<span class="chip ok">Neuer Bestwert!</span>`:""}</div>
   <div class="grid3 keep3"><div class="metric"><span class="label">Aktuell</span><div class="v num" style="font-size:22px">${last?mFmt(m,last.v):"–"}</div></div><div class="metric"><span class="label">Bestwert</span><div class="v num" style="font-size:22px">${best!=null?mFmt(m,best):"–"}</div></div><div class="metric"><span class="label">Seit Start</span><div class="v num" style="font-size:22px;color:${ch==null?"inherit":good?"var(--ok)":"var(--warn)"}">${ch==null?"–":(ch>0?"+":"−")+mFmt(m,Math.abs(ch)).replace(/ .*/,"")}</div></div></div>
   ${last30.length>1?spark(last30,{color:good?"var(--ok)":"var(--accent)"}):""}
   <form data-form="mlog" data-m="${m.id}" class="row" style="flex-wrap:nowrap;gap:6px"><input name="v" required inputmode="decimal" placeholder="${m.unit==="min:s"?"z. B. 27:45":"Neuer Wert"+(m.unit&&m.unit!=="×"?" ("+m.unit+")":"")}" aria-label="Neuer Wert für ${esc(m.name)}"><input name="d" type="date" value="${iso(today())}" style="width:auto;max-width:150px" aria-label="Datum"><button class="btn primary" type="submit">+</button></form>
   ${s.length?`<details><summary class="small">Verlauf</summary><div class="list">${s.slice().reverse().slice(0,12).map(x=>`<div class="li" style="grid-template-columns:auto 1fr auto;padding:6px 0"><span class="small num muted">${x.d.split("-").reverse().join(".")}</span><b class="num small">${mFmt(m,x.v)}${x.v===best?" ★":""}</b>${x.auto?`<span class="small muted">Check-in</span>`:`<button class="x" data-act="mlog-del" data-v="${m.id}" data-d="${x.d}" aria-label="Löschen">${ICON.x}</button>`}</div>`).join("")}</div></details>`:""}
   <div><button class="btn sm ghost" data-act="metric-del" data-v="${m.id}">Messwert entfernen</button></div></div>`}
function weekStatsFull(mon){
  let plan=0,done=0,tmin=0;for(let i=0;i<7;i++){const x=addDays(mon,i);if(x>today())break;sessionsFor(x).forEach((s,j)=>{if(s.sport==="rest")return;plan++;const r=S.training[iso(x)+":"+j];if(r&&r.done){done++;tmin+=+r.min||s.min}})}
  let gm=0;(S.goals||[]).forEach(g=>gm+=goalWeekMin(g,mon));
  let tm=0,tt=0;trk().filter(t=>t.period==="tag").forEach(t=>{for(let i=0;i<7;i++){const x=addDays(mon,i);if(x>today())break;tt++;if(tMet(t,x))tm++}});
  const sl=[];for(let i=0;i<7;i++){const v=hval(iso(addDays(mon,i)),"sleep");if(v!=null)sl.push(v)}
  return{plan,done,tmin,gm,trackPct:tt?Math.round(tm/tt*100):null,sleep:sl.length?sl.reduce((a,b)=>a+b,0)/sl.length:null}}
function vFortschritt(){
  const M=mets();const mon=mondayOf(today());const w=weekStatsFull(mon),lw=weekStatsFull(addDays(mon,-7));const rv=(S.reviews||{})[iso(mon)]||{};
  const cmp=(a,b,f=x=>x)=>a==null?"–":f(a)+(b!=null&&b!==a?`<span class="small ${a>b?"up":"down"}"> ${a>b?"▲":"▼"}</span>`:"");
  const goals=(S.goals||[]).filter(g=>!g.done);
  return`${demoBanner()}
  <div class="hero" style="margin-top:14px"><span class="label">Fortschritt</span><h1>Schau, was du schaffst</h1><p class="muted">Trag Messwerte und Erfolge ein. Die App zeigt dir Verlauf, Bestwerte und deine Woche im Vergleich.</p></div>
  <div class="section"><div class="section-h"><h2>Diese Woche</h2><span class="small muted">▲▼ im Vergleich zur Vorwoche</span></div><div class="grid2">
   <div class="card metric"><span class="label">Trainings erledigt</span><div class="v num">${w.done}<small>/ ${w.plan}</small></div><span class="small muted">Vorwoche ${lw.done}/${lw.plan}</span></div>
   <div class="card metric"><span class="label">Trainingsminuten</span><div class="v num">${cmp(w.tmin,lw.tmin)}</div></div>
   <div class="card metric"><span class="label">Zeit für Lebensziele</span><div class="v num">${cmp(w.gm,lw.gm)}<small>min</small></div></div>
   <div class="card metric"><span class="label">${w.trackPct!=null?"Tagesziele erreicht":"Schlaf Ø"}</span><div class="v num">${w.trackPct!=null?cmp(w.trackPct,lw.trackPct)+"<small>%</small>":w.sleep!=null?w.sleep.toFixed(1)+"<small>h</small>":"–"}</div></div></div></div>
  <div class="section"><form data-form="review" class="card stack" style="gap:10px"><h3>Wochenrückblick</h3>
   <div class="f"><label for="rv-g">Was lief gut? Worauf bist du stolz?</label><textarea id="rv-g" name="good" rows="2">${esc(rv.good||"")}</textarea></div>
   <div class="f"><label for="rv-n">Was nimmst du dir für nächste Woche vor?</label><textarea id="rv-n" name="next" rows="2">${esc(rv.next||"")}</textarea></div>
   ${rv.coach?`<div class="alert info"><div><h3>Coach</h3><p class="small">${esc(rv.coach)}</p></div></div>`:""}
   <div class="row"><button class="btn primary" type="submit">Speichern</button>${sampleFn?`<button class="btn" type="button" data-act="review-ai" ${planning?"disabled":""}>${planning==="review"?"Coach schaut…":"Rückmeldung vom Coach"}</button>`:""}</div></form></div>
  ${goals.length?`<div class="section"><h2>Lebensziele</h2><div class="stack">${goals.map(g=>{const pr=g.progress||[];const last=pr[pr.length-1];return`<div class="card stack" style="gap:8px"><div class="row" style="justify-content:space-between"><h3>${esc(g.title)}</h3><span class="num small muted">${last&&last.pct!=null?last.pct+" %":""}</span></div>
    ${last&&last.pct!=null?`<div class="meter"><i style="width:${Math.min(100,last.pct)}%"></i></div>`:""}
    ${pr.length?`<div class="list">${pr.slice().reverse().slice(0,4).map(x=>`<div class="li" style="grid-template-columns:auto 1fr;padding:6px 0"><span class="small num muted">${x.d.split("-").reverse().slice(0,2).join(".")}</span><span class="small">${esc(x.note||"")}${x.pct!=null?` <b class="num">(${x.pct} %)</b>`:""}</span></div>`).join("")}</div>`:`<p class="small muted">Noch kein Fortschritt eingetragen.</p>`}
    <form data-form="gprog" data-g="${g.id}" class="stack" style="gap:6px"><div class="row" style="flex-wrap:nowrap;gap:6px"><input name="note" required placeholder="z. B. Vokabeltest 18/20, Takt 1–16 sitzt" aria-label="Fortschritt"><input name="pct" type="number" min="0" max="100" placeholder="%" style="width:72px" aria-label="Prozent bis zum Ziel"><button class="btn primary" type="submit">+</button></div></form></div>`}).join("")}</div></div>`:""}
  <div class="section"><div class="section-h"><h2>Messwerte</h2></div><div class="stack">${M.map(metricCard).join("")||`<p class="small muted">Noch keine Messwerte. Wähl unten eine Vorlage, zum Beispiel deine 5-km-Zeit.</p>`}</div>
   <form data-form="metric" class="card stack" style="gap:10px;margin-top:10px"><h3>Neuen Messwert verfolgen</h3>
    <div class="row" style="gap:6px">${MPRE.filter(x=>!M.some(m=>m.name===x.name)).map(x=>`<button type="button" class="btn sm" data-act="metric-preset" data-v="${esc(x.name)}">${esc(x.name)}</button>`).join("")}</div>
    <div class="grid3"><div class="f"><label for="mt-n">Name</label><input id="mt-n" name="name" required placeholder="z. B. Klimmzüge"></div>
    <div class="f"><label for="mt-u">Einheit</label><select id="mt-u" name="unit"><option value="×">Anzahl (×)</option><option value="kg">kg</option><option value="cm">cm</option><option value="s">Sekunden</option><option value="min:s">Zeit (min:s)</option><option value="%">%</option><option value="km">km</option><option value="">ohne</option></select></div>
    <div class="f"><label for="mt-b">Besser ist</label><select id="mt-b" name="better"><option value="hoch">höher</option><option value="tief">tiefer</option></select></div></div>
    <div><button class="btn" type="submit">Hinzufügen</button></div></form></div>`;
}
async function reviewAI(){if(!sampleFn||planning)return;planning="review";render();const mon=mondayOf(today());const w=weekStatsFull(mon),lw=weekStatsFull(addDays(mon,-7));S.reviews=S.reviews||{};const rv=S.reviews[iso(mon)]=S.reviews[iso(mon)]||{};
  const mt=mets().map(m=>{const s=mSeries(m);return s.length?m.name+": "+s.slice(-4).map(x=>mFmt(m,x.v)).join(" → "):""}).filter(Boolean).join("; ");
  try{const r=await sampleFn(`Du bist ein motivierender Coach. Gib eine kurze Wochen-Rückmeldung (max. 90 Wörter, Deutsch, Schweizer Schreibweise, du-Form): 1) was gut lief (konkret), 2) ein realistischer Fokus für nächste Woche. Keine Floskeln.
Diese Woche: ${w.done}/${w.plan} Trainings, ${w.tmin} Trainingsminuten, ${w.gm} min für Lebensziele, Tagesziele erreicht ${w.trackPct??"-"} %, Schlaf Ø ${w.sleep?w.sleep.toFixed(1):"-"} h. Vorwoche: ${lw.done}/${lw.plan} Trainings, ${lw.tmin} min, ${lw.gm} min Ziele.
Messwerte: ${mt||"keine"}. Selbst notiert – gut: "${rv.good||"-"}"; Vorsatz: "${rv.next||"-"}".`,{cache:false});rv.coach=r.text}catch(e){toast("Hat nicht geklappt.")}
  planning=null;commit()}

