/* ============ Views ============ */
function heroChips(){const c=[];{const al=alarmInfo(addDays(today(),1));if(al)c.push(`<button class="chip" data-act="open-profile">Wecker morgen ${fmt(al.at)}${al.live?" · live":""}</button>`)}
  if(mod("cycle")){const s=cycleStats();if(!s.none)c.push(`<button class="chip" data-act="goto" data-t="ich" data-v="zyklus">${s.inPeriod?"Periode · Tag "+s.day:"Zyklustag "+s.day+" · "+esc(s.phase)}</button>`)}
  {const nx=[];for(let i=1;i<=14&&!nx.length;i++){const x=addDays(today(),i);dayItems(x).filter(y=>y.prio===1).forEach(y=>nx.push({x,y}))}if(nx.length){const {x,y}=nx[0];const dl=daysBetween(today(),x);c.push(`<button class="chip" data-act="cal-day" data-v="${iso(x)}">${dl===1?"Morgen":"In "+dl+" Tagen"}: ${esc(y.l.replace(/^\d\d:\d\d /,""))}</button>`)}}
  if(mod("goals")){const n=goalsForDay(today()).length;if(n)c.push(`<button class="chip" data-act="goto" data-t="ziele" data-v="ziele">${n} Ziel${n>1?"e":""} heute eingeplant</button>`)}
  return c.length?`<div class="row" style="gap:6px;margin-top:6px">${c.join("")}</div>`:""}
function goTab(v){if(v==="lernen"){tab="ziele";sub.ziele="schule"}else if(v==="gesundheit"){tab="ich";sub.ich="gesundheit"}else tab=v;closeSheet();render();window.scrollTo(0,0)}
function vHeute(){
  const d=today();const p=P();const nm=nowMin();const items=timeline(d);
  let nowIdx=-1;items.forEach((it,i)=>{if(it.sort<=nm+(nm<toMin(p.wake)-60?1440:0))nowIdx=i});
  const rd=readiness(d);const ws=warnings(d).concat(eventHints(d));const t=targets(d);const e=eaten(d);
  const sess=sessionsFor(d);const hello=nm<660?"Guten Morgen":nm<1080?"Hallo":"Guten Abend";
  const hasCheck=S.health[iso(d)];const di=dayInfo(d);const sp=studyPlan(d);
  const train=sess.filter(s=>s.sport!=="rest");const tDone=train.length&&train.every((s,j)=>(S.training[iso(d)+":"+j]||{}).done);
  const gs=goalsForDay(d);const up=upcomingEvents(7);
  const tile=(label,val,sub,act)=>`<button class="card tile" ${act}><span class="label">${label}</span><b>${val}</b><span class="small muted">${sub}</span></button>`;
  return`${demoBanner()}
  <div class="hero" style="margin-top:14px"><span class="label">${esc(dlong(d))}</span><h1>${hello}${p.name?", "+esc(p.name):""}</h1>
  <p class="affirm"><i><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></i>${esc(affirmation())}</p>
  <p class="muted">${di.type==="frei"?"Freier Tag":di.type==="schule"?(situ()==="studium"?"Unitag":"Schultag"):di.type==="homeoffice"?"Homeoffice-Tag":"Arbeitstag"} · Bett um <span class="num">${fmt(bedtimeMin())}</span></p>${heroChips()}</div>
  ${quickBar()}
  ${consentBanner()}
  ${nextCard()}
  ${weatherCard()}
  ${reportCard()}
  ${weekReviewCard()}
  <div class="section"><div class="section-h"><h2>Wichtig</h2><button class="btn sm ghost" data-act="ev-form">+ Hinzufügen</button></div>
   ${up.length?`<div class="stack">${up.map(x=>evCard(x,daysBetween(d,parseISO(x.date))>1)).join("")}</div>`:`<p class="small muted">Prüfung, Vortrag, wichtiger Termin? Trag es ein, dann bereitet die App dich vor.</p>`}
   <form data-form="event" class="card stack" id="ev-form" style="gap:10px" ${showEvForm?"":"hidden"}>
    <div class="f"><label for="ev-t">Was steht an?</label><input id="ev-t" name="title" required placeholder="z. B. Vortrag Geschichte"></div>
    <div class="grid3"><div class="f"><label for="ev-ty">Art</label><select id="ev-ty" name="type">${Object.entries(EVT).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join("")}</select></div>
    <div class="f"><label for="ev-d">Datum</label><input id="ev-d" name="date" type="date" required value="${iso(d)}"></div>
    <div class="f"><label for="ev-tm">Uhrzeit</label><input id="ev-tm" name="time" type="time"></div></div>
    <div class="f"><label for="ev-n">Notizen (optional)</label><input id="ev-n" name="notes" placeholder="z. B. Raum 204, Ausweis mitnehmen"></div>
    <div class="row"><button class="btn primary" type="submit">Speichern</button><button class="btn ghost" type="button" data-act="ev-form">Abbrechen</button></div></form></div>
  ${ws.length?`<div class="section">${ws.map(alertHTML).join("")}</div>`:""}
  <div class="section"><div class="card ready">${ring(rd?rd.score:null)}<div class="stack" style="gap:8px">
    <div><h2>Tagesform</h2><p class="small muted">${rd?(rd.score>=70?"Gute Basis – Training wie geplant.":rd.score>=45?"Mittel – Intensität eher reduzieren.":"Tief – heute locker oder Pause."):"Noch kein Check-in heute."}</p></div>
    ${rd?`<div class="kv">${rd.parts.map(x=>`<div><span class="muted">${x[0]}</span><b class="num">${esc(x[1])}</b></div>`).join("")}</div>`:""}
    ${hasCheck?"":`<div><button class="btn sm primary" data-act="tab" data-v="gesundheit">Morgen-Check-in (30 s)</button></div>`}
  </div></div></div>
  ${trk().length?`<div class="section"><div class="section-h"><h2>Meine Ziele heute</h2><button class="btn sm ghost" data-act="goto" data-t="ziele" data-v="meine">Anpassen</button></div><div class="card stack" style="gap:14px">${trk().map(trackerRow).join("")}</div></div>`:""}
  <div class="section"><h2>Überblick</h2><div class="grid2">
   ${tile("Training",train.length?esc(train.map(s=>s.title).join(" + ")):"Ruhetag",train.length?(tDone?"Erledigt ✓":train.reduce((a,s)=>a+s.min,0)+" min · "+fmt(trainingStart(d))):"Erholung ist Training",'data-act="tab" data-v="training"')}
   ${tile("Essen",`<span class="num">${Math.max(0,t.kcal-e.kcal)}</span> kcal übrig`,`Protein ${e.p}/${t.protein} g`,'data-act="tab" data-v="essen"')}
   ${mod("goals")?tile("Ziele heute",gs.length?esc(gs[0].g.title):"Kein Ziel-Block",gs.length>1?"+ "+(gs.length-1)+" weitere":gs.length?gs[0].min+" min":"Neues Ziel setzen",'data-act="goto" data-t="ziele" data-v="ziele"'):""}
   ${mod("school")?tile(isAdultWorker()?"Fokus & Projekte":"Lernen",`<span class="num">${sp.reduce((a,x)=>a+x.min,0)}</span> min`,(()=>{const nx=S.tasks.filter(t=>!t.done&&t.kind!=="aufgabe"&&t.due>=iso(d)).sort((a,b)=>a.due<b.due?-1:1)[0];const r=nx?readiness2(nx):null;return nx?esc(nx.title)+(r!=null?" · "+r+" % bereit":""):sp.length?esc(sp.map(x=>x.task.subject||x.task.title).join(", ")):"Nichts fällig"})(),'data-act="tab" data-v="lernen"'):""}
  </div></div>
  ${weekMini()}
  <div class="section"><div class="section-h"><h2>Dein Tag</h2><span class="small muted">automatisch geplant</span></div>
  <div class="card"><ul class="tl">${items.map((it,i)=>`<li class="k-${it.k} ${i<nowIdx?"past":""} ${i===nowIdx?"now":""}"><span class="t">${fmt(it.t)}</span><span class="dot"></span><div class="c"><b>${esc(it.title)}</b><span>${esc(it.sub)}</span>
    ${it.extra&&it.extra.transit?`<div><a href="${esc(transitLink(it.extra.dest))}" target="_blank" rel="noopener">Verbindung & Störungen prüfen ↗</a></div>`:""}
    ${it.extra&&it.extra.rest?`<div><a href="#" data-act="tab" data-v="essen">Was essen? Restaurants in der Nähe →</a></div>`:""}
    ${it.extra&&it.extra.tab&&it.extra.tab!=="essen"?`<div><a href="#" data-act="tab" data-v="${it.extra.tab}">Details →</a></div>`:""}
  </div></li>`).join("")}</ul></div></div>
  <div class="section"><details class="card guide"><summary>Change als Widget auf dem Handy</summary>
   <p class="small" style="margin-top:4px">Echte Home-Bildschirm-Widgets können nur installierte Apps anbieten. So kommst du mit einem Tipp zur kompakten Ansicht:</p>
   <dl><dt>1. Link öffnen</dt><dd><span class="num" style="user-select:all;word-break:break-all">${APP_URL}#widget</span> <button class="btn sm" data-act="copy-widget">Kopieren</button></dd>
   <dt>2. iPhone (Safari)</dt><dd>Teilen → „Zum Home-Bildschirm“. Die App liegt dann als Icon neben deinen Apps.</dd>
   <dt>Android (Chrome)</dt><dd>Menü ⋮ → „Zum Startbildschirm hinzufügen“.</dd></dl>
   <div style="margin-top:8px"><button class="btn sm" data-act="widget-open">Widget-Ansicht ansehen</button></div></details></div>
  <p class="foot">Die App gibt Orientierung auf Basis von Sport- und Schlafwissenschaft. Es ersetzt keine ärztliche Beratung. Bei Schmerzen, Fieber oder anhaltender Erschöpfung: ärztlich abklären lassen.</p>`;
}

function exList(s){if(!s.ex)return"";return`<div class="exl">${s.ex.map(k=>{const e=EX[k];if(!e)return"";return`<details class="ex"><summary><span>${esc(e[0])}</span><span class="num muted small">${s.sets?s.sets+" × ":""}${esc(e[2])}</span></summary><p class="small muted">${esc(e[1])}</p></details>`}).join("")}</div>`}
function weekStats(d){
  const monday=mondayOf(d);let endu=0,str=0,enduDone=0,strDone=0;
  for(let i=0;i<7;i++){const x=addDays(monday,i);sessionsFor(x).forEach((s,j)=>{const done=(S.training[iso(x)+":"+j]||{}).done;
    if(["run","bike","swim","endurance","team","race"].includes(s.sport)){endu+=s.min;if(done)enduDone+=s.min}
    if(s.sport==="strength"){str++;if(done)strDone++}})}
  return{endu,str,enduDone,strDone};
}
function vTraining(){
  const d=today();const p=P();const mode=p.mode||"triathlon";const info=weekInfo(d);
  const sel=selDay?parseISO(selDay):d;
  const monday=mondayOf(d);
  const days=[0,1,2,3,4,5,6].map(i=>addDays(monday,i));
  const hasRace=mode!=="fitness"&&p.raceDate;
  const dl=hasRace?daysBetween(d,parseISO(p.raceDate)):null;
  const ss=sessionsFor(sel);const hm=hrMax();const ac=acwr(d);const ws=weekStats(d);
  const weekMin=days.reduce((a,x)=>a+sessionsFor(x).reduce((b,s)=>b+s.min,0),0);
  const label=mode==="triathlon"?esc(p.raceName||"Triathlon")+" · Sprint":mode==="sport"?esc((SPORTS[p.sport]||SPORTS.andere).n)+(hasRace?" · "+esc(p.raceName||"Wettkampf"):""):"Fitter werden";
  const h1=dl!=null&&dl>=0?(dl===0?"Heute ist Wettkampf!":`Noch <span class="num">${dl}</span> Tage`):mode==="fitness"?esc(info.phase):"Dein Trainingsplan";
  const showZones=mode!=="fitness"||(p.goals||[]).includes("ausdauer");
  const routine=dailyRoutine(sel);
  return`${demoBanner()}
  <div class="hero" style="margin-top:14px"><span class="label">${label}</span><h1>${h1}</h1>
  <p class="muted">${esc(info.phase)}${info.w>0&&mode!=="fitness"&&hasRace?" · Woche "+info.w+" vor dem Wettkampf":""} · ${Math.round(weekMin/6)/10} h diese Woche</p>
  ${mode==="fitness"?`<div class="row" style="gap:6px;margin-top:6px">${(p.goals||[]).map(g=>`<span class="chip">${esc(GOALS[g]||g)}</span>`).join("")}<button class="btn sm ghost" data-act="open-profile">Ziele ändern</button></div>`:""}</div>
  <div class="section"><div class="alert info"><div><h3>${esc(info.phase)}</h3><p class="small muted">${esc(info.note)}</p></div></div>${adaptFor(d).why?`<div class="alert ${adaptFor(d).f>1?"ok":"warn"}"><div><h3>Plan angepasst (${adaptFor(d).f>1?"+":"−"}${Math.round(Math.abs(adaptFor(d).f-1)*100)} %)</h3><p class="small muted">${esc(adaptFor(d).why)}</p></div></div>`:""}</div>
  <div class="section"><div class="week">${days.map(x=>{const s=sessionsFor(x);const di=iso(x);return`<button class="wd ${di===iso(d)?"today":""}" data-act="selday" data-v="${di}" ${di===iso(sel)?'style="background:var(--accent-soft)"':""} aria-label="${WDL[x.getDay()]}"><b>${WD[x.getDay()]}</b><span class="num muted">${x.getDate()}</span><div class="bars">${s.filter(z=>z.sport!=="rest").map(z=>`<i class="${z.sport}"></i>`).join("")||'<i style="background:var(--line)"></i>'}</div></button>`}).join("")}</div></div>
  <div class="section"><div class="section-h"><h2>${iso(sel)===iso(d)?"Heute":esc(dlong(sel))}</h2>${iso(sel)!==iso(d)?`<button class="btn sm ghost" data-act="selday" data-v="">Zu heute</button>`:""}</div>
  <div class="stack">${ss.map((s,j)=>{const key=iso(sel)+":"+j;const rec=S.training[key];const done=rec&&rec.done;
    return`<div class="card sess ${done?"done":""}"><div class="ic">${sessIcon(s)}</div><div style="min-width:0"><div class="row" style="gap:6px"><h3>${esc(s.title)}</h3>${s.min?`<span class="chip ${s.sport}">${SPORT[s.sport]} · ${s.min} min</span>`:""}</div><p class="small muted" style="margin-top:4px">${esc(s.detail)}</p>${exList(s)}${testInputs(s)}
    ${s.sport!=="rest"&&iso(sel)<=iso(d)?`<div class="row" style="margin-top:10px;gap:6px"><span class="small muted">Wie streng war's? (1–10)</span>${[3,5,7,9].map(v=>`<button class="btn sm ${rec&&+rec.rpe===v?"primary":""}" data-act="rpe" data-k="${key}" data-v="${v}" data-min="${s.min}">${v}</button>`).join("")}</div>`:""}
    </div>${s.sport!=="rest"&&iso(sel)<=iso(d)?`<button class="check ${done?"on":""}" data-act="done" data-k="${key}" data-min="${s.min}" aria-label="Erledigt">${done?ICON.check:""}</button>`:"<span></span>"}</div>`}).join("")}
   <div class="card soft"><div class="row" style="justify-content:space-between"><h3>5-Minuten-Routine</h3><span class="chip mobility">jeden Tag</span></div><p class="small muted" style="margin-top:4px">Kurz, aber täglich wirkt mehr als einmal pro Woche lang. Wechselt jeden Tag.</p>${exList({ex:routine,sets:1})}</div></div></div>
  ${chTraining()}
  ${coachModsSection()}
  <div class="section"><div class="section-h"><h2>Dein Fortschritt</h2><button class="btn sm ghost" data-act="goto" data-t="ziele" data-v="fortschritt">Alle Messwerte</button></div>
   <div class="stack">${trainingMetrics().map(metricCard).join("")||`<div class="card"><p class="small muted">Noch keine Trainingswerte. Alle 4 Wochen plant die App einen Test ein, oder füg unter Ziele → Fortschritt einen Messwert hinzu.</p></div>`}</div>
   <p class="small muted" style="margin-top:8px">Deine Werte, die Anstrengung (1–10) und wie viele Einheiten du schaffst, passen den Plan jede Woche an. Abschalten im Profil.</p></div>
  ${mode!=="triathlon"?`<div class="section"><h2>Diese Woche</h2><div class="card stack" style="gap:12px">
    <div class="macro"><div class="row"><span class="small">Ausdauer (Ziel WHO: 150 min)</span><span class="small num muted">${ws.enduDone} / ${Math.max(150,ws.endu)} min</span></div><div class="meter"><i style="width:${Math.min(100,ws.enduDone/Math.max(150,ws.endu)*100)}%;background:var(--run)"></i></div></div>
    <div class="macro"><div class="row"><span class="small">Krafttraining (Ziel: 2×)</span><span class="small num muted">${ws.strDone} / ${Math.max(2,ws.str)}</span></div><div class="meter"><i style="width:${Math.min(100,ws.strDone/Math.max(2,ws.str)*100)}%;background:var(--bike)"></i></div></div>
    ${ws.endu<150&&mode==="fitness"?`<p class="small muted">Dein Plan hat ${ws.endu} min Ausdauer. Den Rest holst du mit zügigem Gehen im Alltag (z. B. eine Station früher aussteigen).</p>`:""}</div></div>`:""}
  <div class="section"><div class="grid2">
   <div class="card"><span class="label">Belastung (ACWR)</span><div class="metric" style="margin-top:6px"><div class="v num">${ac?ac.ratio.toFixed(2):"–"}</div><span class="small muted">${ac?(ac.ratio>1.5?"Zu schneller Anstieg":ac.ratio<.8?"Unter deinem Schnitt":"Im grünen Bereich 0,8–1,3"):"Ab ~3 Wochen Daten"}</span></div></div>
   <div class="card"><span class="label">Max. Herzfrequenz</span><div class="metric" style="margin-top:6px"><div class="v num">${hm}<small>bpm</small></div><span class="small muted">${p.hrMax?"eigener Wert":"geschätzt (208 − 0,7 × Alter)"}</span></div></div>
  </div></div>
  ${showZones?`<div class="section"><h2>Deine Zonen</h2><div class="card" style="overflow-x:auto"><table class="zones"><tr><th>Zone</th><th>Puls</th><th>Gefühl</th></tr>
   ${[["1 Regeneration",.5,.6,"sehr leicht"],["2 Grundlage",.6,.7,"plaudern möglich"],["3 Tempo",.7,.8,"kurze Sätze"],["4 Schwelle",.8,.9,"nur Wortfetzen"],["5 Maximal",.9,1,"kurz & hart"]].map(z=>`<tr><td>${z[0]}</td><td class="num">${Math.round(hm*z[1])}–${Math.round(hm*z[2])}</td><td class="muted">${z[3]}</td></tr>`).join("")}</table>
   <p class="small muted" style="margin-top:8px">Rund 80 % deiner Ausdauerzeit in Zone 1–2, 20 % in Zone 4–5. Das bringt nachweislich am meisten.</p></div></div>`:""}
  ${mode==="triathlon"?`<div class="section"><details class="card guide"><summary>Wettkampf-Wissen Sprint</summary><dl>
   <dt>Ernährung im Wettkampf</dt><dd>Unter 75 min reicht Wasser, evtl. Mund spülen mit Sportgetränk. Am Vorabend normal und kohlenhydratbetont essen, kein Carbo-Loading nötig.</dd>
   <dt>Wechsel</dt><dd>Wechselzone im Training üben: Neopren aus, Helm zu bevor du das Rad berührst, Gummi-Schnürsenkel.</dd>
   <dt>Pacing</dt><dd>Schwimmen kontrolliert (Zone 3–4), Rad konstant (Zone 4), die letzten 2 km Lauf alles.</dd>
   <dt>Taper</dt><dd>7–10 Tage vorher Umfang um 40–60 % senken, Intensität halten. Der Plan oben macht das automatisch.</dd></dl></details></div>`:`<div class="section"><details class="card guide"><summary>So wirst du fitter</summary><dl>
   <dt>Progressive Überlastung</dt><dd>Jede Woche ein kleines bisschen mehr: 1–2 Wiederholungen, 5 min länger oder etwas mehr Gewicht. Jede 4. Woche leichter.</dd>
   <dt>Kraft</dt><dd>2× pro Woche den ganzen Körper. Die letzten 2 Wiederholungen sollen schwer fallen, aber sauber bleiben.</dd>
   <dt>Beweglichkeit & Gleichgewicht</dt><dd>Täglich kurz wirkt besser als selten lang. Gleichgewicht schützt vor Stürzen und Umknicken.</dd>
   <dt>Ausdauer</dt><dd>150–300 min pro Woche locker bis mittel. Jeder Schritt zählt, auch der Weg zur Arbeit.</dd>
   <dt>Schmerz</dt><dd>Muskelkater ist normal. Stechende Schmerzen oder Schmerzen in Gelenken: Übung abbrechen.</dd></dl></details></div>`}`;
}
let photoCap=false;let ph={status:"idle"};
const CAM='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';
function currentWeight(){const d=today();for(let i=0;i<14;i++){const v=hval(iso(addDays(d,-i)),"weight");if(v!=null)return v}return +P().weightKg}
function weightCard(){
  const p=P();const wp=weightPlan();
  if(!wp.has)return`<div class="section"><div class="card row" style="justify-content:space-between"><div style="min-width:0;flex:1"><h3>Gewichtsziel</h3><p class="small muted">${p.goal==="halten"?"Kein Zielgewicht gesetzt. Die App rechnet aufs Halten.":esc(wp.note||"Die App rechnet mit einem moderaten Wert. Mit Zielgewicht und Datum wird es genauer.")}</p></div><button class="btn sm" data-act="open-profile">Ziel festlegen</button></div></div>`;
  const cw=currentWeight();const tw=parseFloat(p.targetWeight);const sw=+p.startWeight||cw;
  const prog=sw===tw?100:Math.max(0,Math.min(100,(sw-cw)/(sw-tw)*100));
  const tr=weightTrend();const want=wp.rate?(wp.diff<0?-wp.rate:wp.rate):0;
  const status=tr==null?"Trag dein Gewicht 2–3× pro Woche ein (morgens, nach dem WC), dann zeigt die App deinen Trend.":
    (Math.abs(tr-want)<=.25?`Im Plan: ${tr>0?"+":""}${tr.toFixed(1)} kg in der letzten Woche.`:`Trend ${tr>0?"+":""}${tr.toFixed(1)} kg/Woche, geplant ${want>0?"+":""}${want.toFixed(2)}. Schwankungen von 1–2 kg durch Wasser sind normal, schau auf den Verlauf.`);
  return`<div class="section"><div class="card stack" style="gap:10px">
   <div class="row" style="justify-content:space-between"><h3>Gewichtsziel</h3><button class="btn sm ghost" data-act="open-profile">Ändern</button></div>
   <div class="grid3 keep3"><div class="metric"><span class="label">Jetzt</span><div class="v num">${cw.toFixed(1)}<small>kg</small></div></div><div class="metric"><span class="label">Ziel</span><div class="v num">${tw.toFixed(1)}<small>kg</small></div></div><div class="metric"><span class="label">Bis</span><div class="v num" style="font-size:20px">${p.targetDate?p.targetDate.split("-").reverse().slice(0,2).join("."):"offen"}</div></div></div>
   ${!wp.bad&&!wp.reached?`<div class="meter"><i style="width:${prog}%"></i></div><p class="small">${wp.adj<0?"Tägliches Defizit":"Täglicher Überschuss"}: <b class="num">${Math.abs(wp.adj)} kcal</b> · ${wp.rate?wp.rate.toFixed(2):"–"} kg pro Woche. ${wp.adj<0?"Protein ist auf 1,8 g/kg erhöht, damit du Fett statt Muskeln verlierst. Krafttraining hilft zusätzlich.":""}</p><p class="small muted">${esc(status)}</p>`:""}
   ${wp.note?`<div class="alert ${wp.bad?"bad":wp.reached?"ok":"warn"}"><div><p class="small">${esc(wp.note)}</p></div></div>`:""}
  </div></div>`;
}
function photoCard(){
  if(!photoCap)return"";
  if(ph.status==="busy")return`<div class="section"><div class="card stack" style="gap:10px"><img class="photo-prev" src="${ph.url}" alt="Dein Essen"><p class="small muted pulse">Die App schaut sich dein Essen an… (10–30 s)</p></div></div>`;
  if(ph.status==="done"){const r=ph.res;return`<div class="section"><form data-form="photo" class="card stack" style="gap:10px"><img class="photo-prev" src="${ph.url}" alt="Dein Essen">
    <div class="row" style="justify-content:space-between"><h3>${esc(r.name||"Mahlzeit")}</h3><span class="chip ${r.sicherheit==="hoch"?"ok":r.sicherheit==="tief"?"bad":"warn"}">Schätzung ${esc(r.sicherheit||"mittel")}</span></div>
    ${(()=>{const k=Math.round(+r.kcal||0);const f=r.sicherheit==="hoch"?.15:r.sicherheit==="tief"?.4:.25;return k?`<p class="small muted">Wahrscheinlich zwischen <b class="num">${Math.round(k*(1-f)/10)*10}</b> und <b class="num">${Math.round(k*(1+f)/10)*10} kcal</b>. Fotos zeigen weder Öl noch Portionsgrösse genau – für exakte Werte wiegen. Korrigiere die Zahl unten, wenn du es besser weisst.</p>`:""})()}
    ${(r.items||[]).length?`<div class="list">${r.items.map(i=>`<div class="li" style="grid-template-columns:1fr auto;padding:6px 0"><span class="small">${esc(i.name)} <span class="muted">${esc(i.menge||"")}</span></span><span class="small num muted">${Math.round(+i.kcal||0)} kcal</span></div>`).join("")}</div>`:""}
    <div class="grid3"><div class="f"><label for="ph-k">kcal</label><input id="ph-k" name="kcal" type="number" value="${Math.round(+r.kcal||0)}"></div><div class="f"><label for="ph-p">Protein g</label><input id="ph-p" name="p" type="number" value="${Math.round(+r.protein||0)}"></div><div class="f"><label for="ph-s">Mahlzeit</label><select id="ph-s" name="slot">${Object.keys(SLOT_SHARE).map(s=>`<option ${s===curSlot()?"selected":""}>${s}</option>`).join("")}</select></div></div>
    <input type="hidden" name="name" value="${esc(r.name||"Mahlzeit")}">
    ${r.tipp?`<p class="small muted">${esc(r.tipp)}</p>`:""}
    <div class="row"><button class="btn primary" type="submit">Eintragen</button><button class="btn ghost" type="button" data-act="photo-cancel">Verwerfen</button><span class="small muted">Werte passen? Du kannst sie korrigieren.</span></div></form></div>`}
  return`<div class="section"><div class="card stack" style="gap:10px">
   ${ph.after?`<div class="alert info"><div><h3>Für den Rest des Tages</h3><p class="small">${esc(ph.after)}</p></div></div>`:""}
   ${ph.status==="error"?`<div class="alert warn"><div><p class="small">${esc(ph.err)}</p></div></div>`:""}
   <div><h3>Foto vom Essen</h3><p class="small muted">Fotografier deinen Teller. Die App schätzt Kalorien und Protein und sagt dir, was du heute noch essen kannst, um dein Ziel zu erreichen.</p></div>
   <div><label class="btn primary" for="photo-in">${CAM} Foto machen oder wählen</label><input id="photo-in" type="file" accept="image/*" hidden></div></div></div>`;
}
function curSlot(){const nm=nowMin();return nm<toMin("10:00")?"Frühstück":nm<toMin("14:00")?"Mittagessen":nm<toMin("17:30")?"Snack":"Abendessen"}
function shrink(file){return new Promise((res,rej)=>{const url=URL.createObjectURL(file);const img=new Image();img.onload=()=>{const m=1280;const sc=Math.min(1,m/Math.max(img.width,img.height));const c=document.createElement("canvas");c.width=Math.round(img.width*sc);c.height=Math.round(img.height*sc);c.getContext("2d").drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);c.toBlob(b=>b?res(b):rej(),"image/jpeg",.85)};img.onerror=()=>{URL.revokeObjectURL(url);rej()};img.src=url})}
async function onPhoto(ev){
  const file=ev.target.files&&ev.target.files[0];if(!file||!sampleFn)return;
  let blob;try{blob=await shrink(file)}catch(e){blob=file}
  if(ph.url)URL.revokeObjectURL(ph.url);
  ph={status:"busy",url:URL.createObjectURL(blob)};render();
  const d=today();const t=targets(d);const e=eaten(d);const p=P();const wp=weightPlan();
  const slots=Object.keys(SLOT_SHARE);const cur=slots.indexOf(curSlot());const later=slots.slice(cur+1);
  const prompt=`Du bist Ernährungs-Coach. Analysiere das Foto einer Mahlzeit und schätze realistisch Portion und Nährwerte (typische Portionen Schweiz/Deutschland; achte auf Öl, Saucen, Getränke).
Kontext: Tagesziel ${t.kcal} kcal, ${t.protein} g Protein, ${t.carbs} g Kohlenhydrate. Vor dieser Mahlzeit heute gegessen: ${e.kcal} kcal, ${e.p} g Protein. Uhrzeit ${fmt(nowMin())}. Noch geplante Mahlzeiten heute: ${later.join(", ")||"keine"}. Training heute: ${sessionsFor(d).map(s=>s.title+" "+s.min+" min").join(", ")}. Gewichtsziel: ${wp.has?p.targetWeight+" kg bis "+(p.targetDate||"offen"):"halten"}.${dietPrompt()} Weise im tipp darauf hin, falls die Mahlzeit nicht dazu passt.
Antworte NUR als JSON:
{"name": kurzer deutscher Name, "items": [{"name": Zutat, "menge": "z. B. 150 g", "kcal": Zahl}], "kcal": Zahl, "protein": Zahl, "carbs": Zahl, "fat": Zahl, "sicherheit": "tief"|"mittel"|"hoch", "tipp": ein kurzer freundlicher Satz zu dieser Mahlzeit, "rest_des_tages": 1–2 Sätze: was die Person heute noch essen soll (konkrete Mahlzeit(en) mit ungefähren kcal und Protein), damit sie nach dieser Mahlzeit ihr Tagesziel erreicht. Nie unter das Ziel hungern lassen, keine extremen Ratschläge.}
Wenn kein Essen zu sehen ist: {"kein_essen": true}`;
  try{
    const r=await sampleFn.json(prompt,{images:[blob],cache:false});
    if(!r||r.kein_essen){ph={status:"error",err:"Auf dem Foto ist kein Essen zu erkennen. Versuch es nochmal von oben, mit dem ganzen Teller im Bild.",url:ph.url};}
    else ph={status:"done",url:ph.url,res:r};
  }catch(err){
    const c=err&&err.code;
    ph={status:"error",url:ph.url,err:c==="not_granted"?"Für die Foto-Analyse braucht die App deine Erlaubnis, Bilder an Claude zu senden.":c==="image_rejected"?"Dieses Bildformat geht nicht. Versuch ein JPG oder PNG.":c==="rate_limited"?"Kurz Pause, zu viele Anfragen. In einer Minute nochmal.":"Die Analyse hat nicht geklappt. Versuch es nochmal oder trag die Mahlzeit unten von Hand ein."};
  }
  render();
}

const PLACES=[["Bowl & Salat","Bowl Salat gesund"],["Asiatisch","Thai Vietnamesisch Poke"],["Supermarkt-Take-away","Supermarkt"],["Kantine/Mensa","Mensa Kantine"]];
const ORDER={
 "Pizzeria":"Pizza mit Gemüse und Schinken/Thon, dazu grüner Salat. Halbe Pizza + Salat ist ideal. Pasta mit Tomatensauce statt Rahm.",
 "Asiatisch":"Reis mit Poulet/Tofu und viel Gemüse, Pho oder Sommerrollen. Frittiertes (Frühlingsrollen, Tempura) nur als Beilage.",
 "Kebab/Döner":"Dürüm oder Kebab im Teller mit viel Salat, Joghurtsauce statt Cocktailsauce, Pommes weglassen.",
 "Burger":"Einfacher Burger mit Salat, Beilagensalat statt Pommes, Wasser statt Softdrink.",
 "Supermarkt":"Poulet- oder Thon-Sandwich (Vollkorn) + Joghurt + Obst. Oder Fertigsalat mit Hülsenfrüchten + Brot. Protein ≥ 20 g pro Mahlzeit.",
 "Bäckerei":"Belegtes Vollkornbrötchen mit Käse/Ei/Schinken + Obst. Gipfeli & Süsses nur als Snack.",
 "Kantine/Mensa":"Teller-Regel: ½ Gemüse/Salat, ¼ Protein (Fleisch, Fisch, Eier, Tofu, Hülsenfrüchte), ¼ Kohlenhydrate. An Trainingstagen mehr Kohlenhydrate."
};
const IDEAS=[
 {slot:"Frühstück",name:"Birchermüesli mit Naturjoghurt und Beeren",kcal:480,p:22},
 {slot:"Frühstück",name:"2 Vollkornbrote, Rührei aus 2 Eiern, Tomate",kcal:450,p:24},
 {slot:"Mittagessen",name:"Poulet-Reis-Bowl mit Gemüse",kcal:650,p:40},
 {slot:"Mittagessen",name:"Vollkornpasta mit Thon und Tomatensauce",kcal:620,p:35},
 {slot:"Snack",name:"Banane + Reiswaffeln mit Honig",kcal:220,p:4},
 {slot:"Snack",name:"Skyr/Quark mit Beeren",kcal:200,p:20},
 {slot:"Abendessen",name:"Lachs, Ofenkartoffeln, Broccoli",kcal:650,p:38},
 {slot:"Abendessen",name:"Linsen-Curry mit Reis",kcal:600,p:26},
 {slot:"Abendessen",name:"Omelette mit Gemüse + Brot",kcal:500,p:30}];
function vEssen(){
  const list=[["heute","Heute"],["woche","Woche"],["rezepte","Rezepte"],["einkauf","Einkauf"+((S.shopping||[]).filter(x=>!x.done).length?" ("+(S.shopping||[]).filter(x=>!x.done).length+")":"")]];
  if(!sub.essen)sub.essen="heute";
  return`<div style="margin-top:14px">${segs("essen",list)}</div>`+(sub.essen==="woche"?vWoche():sub.essen==="rezepte"?vRezepte():sub.essen==="einkauf"?vEinkauf():vEssenHeute());
}
function vEssenHeute(){
  const d=today();const t=targets(d);const e=eaten(d);const ms=mealsOf(d);const p=P();const di=dayInfo(d);
  const place=di.type==="schule"?p.schoolPlace:di.type==="arbeit"?p.workPlace:(p.home||p.city);
  const nm=nowMin();const slot=nm<toMin("10:00")?"Frühstück":nm<toMin("14:00")?"Mittagessen":nm<toMin("17:30")?"Snack":"Abendessen";
  const left=Math.max(0,t.kcal-e.kcal);
  const ideas=allRecipes().filter(r=>r.slot===slot&&r.kcal<=left+150).slice(0,4);
  const mac=(n,v,goal,u,col)=>`<div class="macro"><div class="row"><span class="small">${n}</span><span class="small num muted">${v} / ${goal} ${u}</span></div><div class="meter"><i style="width:${Math.min(100,v/goal*100)}%;background:${col}"></i></div></div>`;
  return`${demoBanner()}
  <div class="hero" style="margin-top:14px"><span class="label">Ernährung · ${t.tmin?"Trainingstag":"Ruhetag"}</span><h1><span class="num">${left}</span> kcal übrig</h1>
  <p class="muted">Ziel ${t.kcal} kcal: Grundumsatz ${t.bmr} × Alltag + Training ${t.train} kcal${t.adj?(t.adj<0?" − ":" + ")+Math.abs(t.adj)+" kcal fürs Gewichtsziel":""}${t.floored?" (Untergrenze, damit dein Körper genug Energie hat)":""}</p></div>
  ${photoCard()}${weightCard()}
  <div class="section"><div class="card stack" style="gap:12px">
   ${mac("Kalorien",e.kcal,t.kcal,"kcal","var(--accent)")}
   ${mac("Protein",e.p,t.protein,"g","var(--run)")}
   <p class="small muted">Kohlenhydrate ca. ${t.carbs} g · Fett ca. ${t.fat} g. Protein ${age()<18?"1,4":"1,6"} g/kg, verteilt auf 4 Mahlzeiten à 20–40 g.</p>
  </div></div>
  ${chEssen()}
  <div class="section"><div class="section-h"><h2>Jetzt: ${slot}</h2><span class="small muted">${mealHint(slot,d)}</span></div>
   <div class="card stack" style="gap:10px">
   ${ideas.length?ideas.map(i=>`<div class="li" style="grid-template-columns:1fr auto"><button class="main linkish" data-act="recipe" data-v="${i.id}"><b>${esc(i.name)}</b><span class="small muted num">${i.time} min · ${i.kcal} kcal · ${i.p} g Protein · Rezept ›</span></button><button class="btn sm" data-act="add-idea" data-v="${esc(JSON.stringify({slot:i.slot,name:i.name,kcal:i.kcal,p:i.p}))}">+ Eintragen</button></div>`).join(""):`<p class="small muted">Für dein Restbudget: etwas Leichtes mit Protein, z. B. Gemüsesuppe mit Hüttenkäse.</p>`}
   <button class="btn primary" data-act="ai-meal" ${sampleFn?"":"disabled"}>Coach fragen: Was soll ich jetzt essen?</button>
   </div></div>
  <div class="section"><div class="section-h"><h2>Essen in der Nähe</h2><span class="small muted">${place?esc(place):"Ort im Profil eintragen"}</span></div>
   <div class="card stack" style="gap:12px"><div class="row" style="gap:8px">${PLACES.map(x=>`<a class="btn sm" href="${esc(mapsSearch(x[1],place?"in der Nähe von "+place:"in der Nähe"))}" target="_blank" rel="noopener">${x[0]} ↗</a>`).join("")}</div>
   <details class="guide"><summary>Was bestelle ich wo?</summary><dl>${Object.entries(ORDER).map(([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl></details></div></div>
  <div class="section"><div class="section-h"><h2>Heute gegessen</h2></div>
   <div class="card"><div class="list">${ms.length?ms.map(m=>`<div class="li"><span class="chip">${esc(m.slot||"")}</span><div class="main"><b>${esc(m.name)}</b><span class="small muted num">${m.kcal} kcal · ${m.p||0} g Protein</span></div><button class="x" data-act="del-meal" data-v="${m.id}" aria-label="Löschen">${ICON.x}</button></div>`).join(""):`<p class="small muted">Noch nichts eingetragen.</p>`}</div>
   <form data-form="meal" class="stack" style="gap:10px;margin-top:12px;border-top:1px solid var(--line);padding-top:12px">
    <div class="f"><label for="m-name">Was hast du gegessen?</label><input id="m-name" name="name" required placeholder="z. B. Poke Bowl mit Lachs, mittel"></div>
    <div class="grid3"><div class="f"><label for="m-slot">Mahlzeit</label><select id="m-slot" name="slot">${Object.keys(SLOT_SHARE).map(s=>`<option ${s===slot?"selected":""}>${s}</option>`).join("")}</select></div>
    <div class="f"><label for="m-kcal">kcal</label><input id="m-kcal" name="kcal" type="number" inputmode="numeric" min="0" placeholder="leer = schätzen"></div>
    <div class="f"><label for="m-p">Protein g</label><input id="m-p" name="p" type="number" inputmode="numeric" min="0"></div></div>
    <div class="row"><button class="btn primary" type="submit">Eintragen</button><span class="small muted">${sampleFn?"Ohne kcal schätzt der Coach die Werte.":"Tipp: kcal stehen auf der Verpackung oder in einer Nährwert-App."}</span></div>
   </form></div></div>`;
}

function vLernen(){
  const d=today();const sp=studyPlan(d);const open=S.tasks.filter(t=>!t.done).sort((a,b)=>a.due<b.due?-1:1);const done=S.tasks.filter(t=>t.done);
  const tl=Math.max(0,timer.end-Date.now());
  return`${demoBanner()}
  <div class="hero" style="margin-top:14px"><span class="label">${isAdultWorker()?"Arbeit & Fokus":situ()==="studium"?"Studium & Lernen":"Schule & Lernen"}</span><h1>${sp.length?`Heute <span class="num">${sp.reduce((a,x)=>a+x.min,0)}</span> min ${isAdultWorker()?"Fokuszeit":"lernen"}`:"Heute nichts fällig"}</h1>
  <p class="muted">${open.length} offene Aufgaben · Plan nach Spaced Repetition (7, 4, 2, 1 Tag vor Prüfungen)</p><div class="row" style="margin-top:8px;gap:8px"><button class="btn primary" data-act="exam-form">+ Prüfung oder Präsentation</button></div></div>
  ${sp.length?`<div class="section"><div class="card"><div class="list">${sp.map(x=>`<div class="li"><span class="chip ${x.late?"bad":x.task.kind==="pruefung"?"warn":""}">${x.min} min</span><div class="main"><b>${esc(x.task.title)}</b><span class="small muted">${esc(x.how)}</span></div><span></span></div>`).join("")}</div></div></div>`:""}
  <div class="section"><div class="card stack" style="gap:10px;align-items:flex-start"><span class="label">Fokus-Timer · ${timer.phase}</span>
   <div class="timer num" id="timer">${timer.running?fmtSec(tl):fmtSec((+P().focusLen||45)*60000)}</div>
   <div class="row"><button class="btn primary" data-act="timer">${timer.running?"Stopp":"Fokus starten ("+(+P().focusLen||45)+" min)"}</button><span class="small muted">Danach ${(+P().focusLen||45)>=45?10:5} min Pause – aufstehen, nicht aufs Handy.</span></div></div></div>
  ${chExams()}
  <div class="section"><div class="section-h"><h2>Prüfungen & Präsentationen</h2><button class="btn sm primary" data-act="exam-form">+ Hinzufügen</button></div><div class="stack">
   <form data-form="exam-quick" id="exam-form" class="card stack" style="gap:10px" ${showExamForm?"":"hidden"}><h3>Neue Prüfung oder Präsentation</h3>
    <div class="f"><label for="eq-t">Titel</label><input id="eq-t" name="title" required placeholder="z. B. Physik – Optik"></div>
    <div class="grid2"><div class="f"><label for="eq-k">Art</label><select id="eq-k" name="kind"><option value="pruefung">Prüfung / Test</option><option value="praesentation">Präsentation / Vortrag</option></select></div>
    <div class="f"><label for="eq-d">Datum</label><input id="eq-d" name="due" type="date" required value="${iso(addDays(today(),7))}"></div>
    <div class="f"><label for="eq-s">Fach (optional)</label><input id="eq-s" name="subject" placeholder="Physik"></div>
    <div class="f"><label for="eq-tp">Themen (optional, mit Komma)</label><input id="eq-tp" name="topics" placeholder="Reflexion, Brechung, Linsen"></div></div>
    <div class="row"><button class="btn primary" type="submit">Speichern</button><button class="btn ghost" type="button" data-act="exam-form">Abbrechen</button></div></form>
   ${scanCard()}${open.filter(t=>t.kind!=="aufgabe").map(examCard).join("")||`<p class="small muted">Noch keine Prüfungen. Scanne ein Prüfungsblatt oder füg sie unten hinzu.</p>`}</div></div>
  <div class="section"><div class="section-h"><h2>${isAdultWorker()?"Projekte & Deadlines":"Aufgaben"}</h2></div><div class="card">
   <div class="list">${open.filter(t=>t.kind==="aufgabe").map(t=>{const dl=daysBetween(d,parseISO(t.due));return`<div class="li"><button class="check" data-act="task-done" data-v="${t.id}" aria-label="Erledigt"></button><div class="main"><b>${esc(t.title)}</b><span class="small muted">${t.kind==="pruefung"?"Prüfung":"Aufgabe"}${t.subject?" · "+esc(t.subject):""} · ${dl<0?"überfällig":dl===0?"heute":dl===1?"morgen":"in "+dl+" Tagen"} · ${t.mins} min</span></div><button class="x" data-act="del-task" data-v="${t.id}" aria-label="Löschen">${ICON.x}</button></div>`}).join("")||'<p class="small muted">Keine offenen Aufgaben.</p>'}</div>
   <form data-form="task" class="stack" style="gap:10px;margin-top:12px;border-top:1px solid var(--line);padding-top:12px">
    <div class="f"><label for="t-title">Neu: Aufgabe, Deadline, Prüfung oder Präsentation</label><input id="t-title" name="title" required placeholder="${isAdultWorker()?"z. B. Quartalsbericht abgeben":"z. B. Bio-Test Zellteilung"}"></div>
    <div class="grid2"><div class="f"><label for="t-subj">${isAdultWorker()?"Projekt / Fach":"Fach"}</label><input id="t-subj" name="subject" placeholder="${isAdultWorker()?"z. B. Kunde Müller":"Bio"}"></div>
    <div class="f"><label for="t-kind">Art</label><select id="t-kind" name="kind"><option value="aufgabe">Aufgabe</option><option value="pruefung">Prüfung / Zertifikat</option><option value="praesentation">Präsentation</option></select></div>
    <div class="f"><label for="t-area">Bereich</label><select id="t-area" name="area"><option value="arbeit" ${isAdultWorker()?"selected":""}>Arbeit</option><option value="schule" ${isAdultWorker()?"":"selected"}>Schule / Studium / Weiterbildung</option><option value="privat">Privat</option></select></div>
    <div class="f"><label for="t-due">Fällig am</label><input id="t-due" name="due" type="date" required value="${iso(addDays(d,3))}"></div>
    <div class="f"><label for="t-min">Aufwand (min)</label><input id="t-min" name="mins" type="number" min="10" step="5" value="60"></div></div>
    <div><button class="btn primary" type="submit">Hinzufügen</button></div></form>
   <details style="margin-top:12px"><summary class="small">Mehrere auf einmal hinzufügen</summary><form data-form="bulk" class="stack" style="gap:8px;margin-top:8px"><textarea name="text" rows="4" placeholder="Physik Prüfung Optik, 28.10.
Vortrag Geschichte, 03.11.
Französisch Vokabeltest Unité 5, 05.11."></textarea><p class="small muted">Eine Zeile pro Prüfung oder Präsentation, mit Datum. „Vortrag“ oder „Präsentation“ im Text wird erkannt.</p><div><button class="btn" type="submit">Alle hinzufügen</button></div></form></details></div></div>
  ${done.length?`<div class="section"><details class="card"><summary>Erledigt (${done.length})</summary><div class="list">${done.map(t=>`<div class="li"><button class="check on" data-act="task-done" data-v="${t.id}" aria-label="Wieder öffnen">${ICON.check}</button><div class="main"><b>${esc(t.title)}</b></div><button class="x" data-act="del-task" data-v="${t.id}" aria-label="Löschen">${ICON.x}</button></div>`).join("")}</div></details></div>`:""}
  <div class="section"><details class="card guide"><summary>So lernst du effizient</summary><dl>
   <dt>Abrufen statt Wiederlesen</dt><dd>Sich selbst abfragen (Karteikarten, alte Prüfungen) bringt deutlich mehr als Markieren oder Zusammenfassungen lesen.</dd>
   <dt>Verteilen statt Pauken</dt><dd>Gleiche Lernzeit auf mehrere Tage verteilt bleibt viel länger hängen. Darum plant die App 7, 4, 2 und 1 Tag vorher.</dd>
   <dt>Mischen</dt><dd>Aufgabentypen abwechseln (Interleaving) statt 20 gleiche hintereinander.</dd>
   <dt>Schlaf</dt><dd>Im Schlaf wird Gelerntes gefestigt. Eine Nacht durchlernen schadet mehr als sie nützt.</dd>
   <dt>Handy weg</dt><dd>Schon ein sichtbares Handy senkt die Konzentration. In einen anderen Raum legen.</dd></dl></details></div>`;
}
function fmtSec(ms){const s=Math.ceil(ms/1000);return pad(Math.floor(s/60))+":"+pad(s%60)}

function vGesundheit(){
  const d=today();const di=iso(d);const e=S.health[di]||{};
  const last14=[...Array(14)].map((_,i)=>iso(addDays(d,i-13)));
  const series=k=>last14.map(x=>hval(x,k));
  const ws=warnings(d);const need=sleepNeedH();const rb=baseline("rhr",d,14);const hb=baseline("hrv",d,14);
  const lastV=k=>{for(let i=13;i>=0;i--){const v=hval(last14[i],k);if(v!=null)return v}return null};
  const m=(lbl,k,u,col,band,fx=v=>v)=>{const v=lastV(k);return`<div class="card metric"><span class="label">${lbl}</span><div class="v num">${v==null?"–":fx(v)}<small>${u}</small></div>${spark(series(k),{color:col,band})}</div>`};
  const fld=(id,lbl,k,step,ph)=>`<div class="f"><label for="h-${id}">${lbl}</label><input id="h-${id}" name="${k}" type="text" inputmode="decimal" value="${e[k]!=null?esc(e[k]):""}" placeholder="${ph}"></div>`;
  return`${demoBanner()}
  <div class="hero" style="margin-top:14px"><span class="label">Gesundheit & Erholung</span><h1>${ws.length?`<span class="num">${ws.length}</span> Hinweis${ws.length>1?"e":""}`:"Alles im grünen Bereich"}</h1>
  <p class="muted">Die App vergleicht jeden Wert mit deinem eigenen Durchschnitt – nicht mit Normtabellen.</p></div>
  ${ws.length?`<div class="section">${ws.map(alertHTML).join("")}</div>`:""}
  <div class="section"><div class="section-h"><h2>Check-in heute</h2><span class="small muted">Werte aus Uhr/App ablesen</span></div>
  <form data-form="health" class="card stack" style="gap:12px">
   <div class="grid3">${fld("sleep","Schlaf (h)","sleep","0.1","7.5")}${fld("rhr","Ruhepuls","rhr","1","55")}${fld("hrv","HRV (ms)","hrv","1","65")}${fld("steps","Schritte (gestern)","steps","100","9000")}${fld("weight","Gewicht (kg)","weight","0.1","")}</div>
   <div class="f"><span class="flabel">Energie & Stimmung</span><div class="seg" id="energy">${[1,2,3,4,5].map(v=>`<button type="button" data-act="energy" data-v="${v}" class="${+e.energy===v?"on":""}" aria-label="Energie ${v} von 5">${v}</button>`).join("")}</div></div>
   <div class="row"><button class="btn primary" type="submit">Speichern</button><label class="btn ghost sm" for="csv">CSV importieren</label><input id="csv" type="file" accept=".csv,text/csv" hidden></div>
  </form></div>
  ${chHealth()}
  <div class="section"><details class="card guide"><summary>Was die Werte bedeuten</summary><dl>
   <dt>Ruhepuls</dt><dd>Morgens im Liegen messen. +5–7 Schläge über deinem Schnitt deuten oft auf Infekt, Stress oder zu wenig Erholung hin.</dd>
   <dt>HRV (Herzfrequenzvariabilität)</dt><dd>Höher = erholter. Nur mit dir selbst vergleichen; Werte zwischen Geräten sind nicht vergleichbar.</dd>
   <dt>Schlaf</dt><dd>${age()<18?"Teenager brauchen 8–10 h.":"Erwachsene brauchen 7–9 h."} Regelmässige Zeiten sind fast so wichtig wie die Dauer.</dd>
   <dt>Schritte</dt><dd>Ab ~7000–8000 Schritten pro Tag sinkt das Gesundheitsrisiko deutlich, mehr bringt zusätzlich etwas.</dd>
   <dt>CSV-Import</dt><dd>Spalten: date (YYYY-MM-DD), sleep, rhr, hrv, steps, weight, energy. Komma oder Semikolon. Export z. B. aus Garmin Connect, Health-Auto-Export (iPhone) oder Google Fit.</dd></dl></details></div>`;
}

function vProfile(){
  const p=P();const dz=`<button type="button" class="snd" data-act="open-design" style="margin-bottom:16px"><span class="ic">${SPLAY}</span><span><b>Design & Ton</b><small>Farbschema, hell/dunkel, Start-Ton</small></span><span class="small" style="font-weight:700;color:var(--accent)">Öffnen</span></button>`;const days=[1,2,3,4,5,6,0];
  const mods=`<div class="stack" style="gap:8px"><h3>Module</h3><p class="small muted">Schalte nur ein, was du brauchst. Alles bleibt privat.</p><div class="card" style="padding:4px 14px">${Object.entries(MODS).map(([k,v])=>`<div class="li" style="grid-template-columns:1fr auto"><div class="main"><b>${v[0]}</b><span class="small muted">${v[1]}</span></div><button class="switch ${mod(k)?"on":""}" role="switch" aria-checked="${mod(k)}" aria-label="${v[0]}" data-act="mod-toggle" data-v="${k}"><i></i></button></div>`).join("")}</div></div>`;
  const inp=(id,lbl,val,type="text",extra="")=>{if(type==="number"&&/step="(any|\d*\.\d+)"/.test(extra)){type="text";extra=extra.replace(/step="[^"]*"/,"").replace(/m(in|ax)="[^"]*"/g,"")+' inputmode="decimal"'}return`<div class="f"><label for="p-${id}">${lbl}</label><input id="p-${id}" name="${id}" type="${type}" value="${esc(val)}" ${extra}></div>`};
  return dz+mods+`<form data-form="profile" class="stack" style="gap:18px">
  <div class="stack" style="gap:10px"><h3>Lebenssituation</h3>
   <div class="f"><label for="p-sit">Was machst du hauptsächlich?</label><select id="p-sit" name="situation">${Object.entries(SITU).map(([k,v])=>`<option value="${k}" ${situ()===k?"selected":""}>${v}</option>`).join("")}</select></div>
   <div class="row"><button type="button" class="btn sm" data-act="sched-preset">Passenden Wochenplan eintragen</button><span class="small muted">Füllt unten Arbeits-/Schulzeiten aus. Danach anpassen.</span></div>
   <p class="small muted">Die App passt Tagesplan und Begriffe an: bei Arbeit z. B. Fokusblöcke für Projekte, Bewegungspausen, Homeoffice ohne Arbeitsweg und Feierabend-Ritual.</p></div>
  <div class="stack" style="gap:10px"><h3>Über dich</h3>
   <div class="grid2">${inp("name","Name",p.name)}${inp("birthYear","Jahrgang",p.birthYear,"number",'min="1940" max="2020"')}
   <div class="f"><label for="p-sex">Geschlecht (für Kalorien)</label><select id="p-sex" name="sex"><option value="w" ${p.sex==="w"?"selected":""}>weiblich</option><option value="m" ${p.sex==="m"?"selected":""}>männlich</option><option value="d" ${p.sex==="d"?"selected":""}>divers</option></select></div>
   ${inp("heightCm","Grösse (cm)",p.heightCm,"number")}${inp("weightKg","Gewicht (kg)",p.weightKg,"number",'step="0.1"')}
</div></div>
  <div class="stack" style="gap:10px"><h3>Schlaf</h3><div class="grid2">${inp("wake","Aufstehen",p.wake,"time")}${inp("sleepNeed","Schlafbedarf (h, leer = automatisch)",p.sleepNeed,"number",'step="0.25" min="5" max="11"')}</div></div>
  <div class="stack" style="gap:10px"><h3>Orte & Weg</h3><div class="grid2">
   ${inp("home","Wohnadresse",p.home,"text",'placeholder="Strasse, Ort"')}${inp("city","Ort / Region",p.city)}
   ${inp("workPlace","Arbeitsort (Adresse)",p.workPlace)}${inp("schoolPlace","Schule (Adresse)",p.schoolPlace)}
   <div class="f"><label for="p-cmode">Unterwegs mit</label><select id="p-cmode" name="commuteMode">${Object.entries(MODES).map(([k,v])=>`<option value="${k}" ${(p.commuteMode||"oev")===k?"selected":""}>${v}</option>`).join("")}</select></div>
   ${inp("commuteLine","Linie (bei ÖV)",p.commuteLine,"text",'placeholder="z. B. Bus 31"')}${inp("commuteMin","Weg normal (min)",p.commuteMin,"number")}
   ${inp("getReady","Fertigmachen am Morgen (min)",p.getReady||45,"number",'min="5" max="180" step="5"')}${inp("buffer","Puffer (min)",p.buffer||10,"number",'min="0" max="60" step="5"')}</div>
   <label class="row small" style="gap:8px;cursor:pointer"><input type="checkbox" name="smartAlarm" ${p.smartAlarm?"checked":""}> Smarter Wecker: Aufstehzeit automatisch aus Beginn, Weg und Fertigmachen berechnen. In der Handy-App wird er bei Stau, ÖV-Verspätung oder Schnee vorgestellt.</label>
   ${inp("transitUrl","Link für Störungsmeldungen (optional)",p.transitUrl,"url",'placeholder="Seite deines Verkehrsbetriebs"')}</div>
  <div class="stack" style="gap:8px"><h3>Wochenplan</h3>
   ${days.map(i=>{const x=p.days[i]||{type:"frei"};return`<div class="sched"><b>${WD[i]}</b><select name="d${i}type" aria-label="${WDL[i]} Art"><option value="arbeit" ${x.type==="arbeit"?"selected":""}>Arbeit</option><option value="homeoffice" ${x.type==="homeoffice"?"selected":""}>Homeoffice</option><option value="schule" ${x.type==="schule"?"selected":""}>Schule/Uni</option><option value="frei" ${x.type==="frei"?"selected":""}>Frei</option></select><input type="time" name="d${i}start" value="${esc(x.start||"")}" aria-label="${WDL[i]} Beginn"><input type="time" name="d${i}end" value="${esc(x.end||"")}" aria-label="${WDL[i]} Ende"><input type="time" name="d${i}wake" value="${esc(x.wake||"")}" aria-label="${WDL[i]} Aufstehen (optional)"></div>`}).join("")}<p class="small muted">Spalten: Art · Beginn · Ende · Aufstehen (leer = Standard). Eigene Aufstehzeiten pro Tag helfen bei Schichtarbeit; sonst gilt: möglichst jeden Tag gleich.</p></div>
  <div class="stack" style="gap:10px"><h3>Training & Ziele</h3>
   <div class="f"><label for="p-mode">Wofür trainierst du?</label><select id="p-mode" name="mode">${[["triathlon","Triathlon (Sprint)"],["sport","Eine bestimmte Sportart"],["fitness","Einfach fitter werden"]].map(o=>`<option value="${o[0]}" ${p.mode===o[0]?"selected":""}>${o[1]}</option>`).join("")}</select></div>
   <div class="f" data-show="sport"><label for="p-sport">Sportart</label><select id="p-sport" name="sport">${Object.entries(SPORTS).map(([k,v])=>`<option value="${k}" ${p.sport===k?"selected":""}>${v.n}</option>`).join("")}</select></div>
   <div class="f" data-show="fitness"><span class="flabel">Was willst du verbessern? (mehrere möglich)</span><div class="days wide">${Object.entries(GOALS).map(([k,v])=>`<label><input type="checkbox" name="goals" value="${k}" ${(p.goals||[]).includes(k)?"checked":""}><span>${v}</span></label>`).join("")}</div></div>
   <div class="f" data-show="sport fitness"><span class="flabel">Trainingstage</span><div class="days">${days.map(i=>`<label><input type="checkbox" name="tday" value="${i}" ${(p.trainDays||[]).map(Number).includes(i)?"checked":""}><span>${WD[i]}</span></label>`).join("")}</div></div>
   <div class="grid2" data-show="sport fitness">${inp("sessionMin","Minuten pro Einheit",p.sessionMin,"number",'min="10" max="180" step="5"')}<div class="f"><label for="p-level">Niveau</label><select id="p-level" name="level"><option value="einsteiger" ${p.level!=="fortgeschritten"?"selected":""}>Einsteiger</option><option value="fortgeschritten" ${p.level==="fortgeschritten"?"selected":""}>Fortgeschritten</option></select></div></div>
   <div class="grid2" data-show="triathlon sport">${inp("raceName","Wettkampf / Event",p.raceName,"text",'placeholder="optional"')}${inp("raceDate","Datum",p.raceDate,"date")}</div>
   <div class="grid2"><div data-show="triathlon">${inp("weeklyHours","Trainingsstunden pro Woche",p.weeklyHours,"number",'step="0.5" min="2" max="15"')}</div>${inp("hrMax","Max. Puls (falls bekannt)",p.hrMax,"number")}
   ${inp("focusLen","Fokus-/Lernblock (min)",p.focusLen,"number",'min="15" max="90" step="5"')}</div></div>
  <div class="stack" style="gap:8px"><h3>Plan-Anpassung</h3>
   <label class="row small" style="gap:8px;cursor:pointer"><input type="checkbox" name="autoAdapt" ${p.autoAdapt===false?"":"checked"}> Training automatisch an Fortschritt und Anstrengung anpassen</label>
   <label class="row small" style="gap:8px;cursor:pointer"><input type="checkbox" name="autoTests" ${p.autoTests===false?"":"checked"}> Alle 4 Wochen einen Fortschritts-Test einplanen</label></div>
  <div class="stack" style="gap:10px"><h3>Ernährung & Gesundheit</h3>
   <div class="f"><span class="flabel">Unverträglichkeiten & Ernährungsweise</span><div class="days wide">${Object.entries(DIETS).map(([k,v])=>`<label><input type="checkbox" name="diet" value="${k}" ${(p.diet||[]).includes(k)?"checked":""}><span>${v}</span></label>`).join("")}</div></div>
   ${inp("conditions","Weitere Allergien oder Erkrankungen (optional)",p.conditions||"","text",'placeholder="z. B. Asthma, Erdbeerallergie"')}
   <p class="small muted">Rezepte, Einkaufsliste, Foto-Analyse und Coach berücksichtigen das. Zutaten werden automatisch ersetzt, z. B. Milch → laktosefreie Milch.</p></div>
  <div class="stack" style="gap:10px"><h3>Gewicht</h3><div class="grid2">
   <div class="f"><label for="p-goal">Ohne Zielgewicht</label><select id="p-goal" name="goal">${[["halten","halten"],["abnehmen","leicht abnehmen"],["aufbauen","Muskeln aufbauen"]].map(o=>`<option value="${o[0]}" ${p.goal===o[0]?"selected":""}>${o[1]}</option>`).join("")}</select></div>
   ${inp("targetWeight","Zielgewicht (kg)",p.targetWeight,"number",'step="0.1" min="30" max="200" placeholder="optional"')}${inp("targetDate","Bis wann?",p.targetDate,"date")}</div>
   <div class="f"><label for="p-units">Masseinheiten in Rezepten</label><select id="p-units" name="units">${Object.entries(UNITS).map(([k,v])=>`<option value="${k}" ${(p.units||"metrisch")===k?"selected":""}>${v}</option>`).join("")}</select></div>
   <p class="small muted">Gesundes Tempo: höchstens etwa 0,5–0,75 % des Körpergewichts pro Woche. Die App rechnet dein Kalorienziel daraus und sagt dir, wenn das Datum zu knapp ist.</p></div>
  <div class="row"><button class="btn primary" type="submit">Speichern</button>${S.demo?`<span class="small muted">Beim Speichern werden die Beispieldaten gelöscht.</span>`:""}</div>
  </form>
  <div class="stack" style="gap:10px;border-top:1px solid var(--line);padding-top:16px"><h3>Eigene Routinen & Regeln</h3><p class="small muted">Alles, was du regelmässig tun willst. Erscheint automatisch in deinem Tagesplan.</p>
   <div class="list">${(S.habits||[]).map(h=>`<div class="li"><span class="chip num">${esc(h.time)}</span><div class="main"><b>${esc(h.title)}</b><span class="small muted">${(h.days||[]).map(x=>WD[x]).join(" ")}${h.note?" · "+esc(h.note):""}</span></div><button class="x" data-act="del-habit" data-v="${h.id}" aria-label="Löschen">${ICON.x}</button></div>`).join("")}</div>
   <form data-form="habit" class="stack" style="gap:10px"><div class="grid2"><div class="f"><label for="hb-t">Routine</label><input id="hb-t" name="title" required placeholder="z. B. 2 l Wasser trinken"></div><div class="f"><label for="hb-time">Uhrzeit</label><input id="hb-time" name="time" type="time" required value="20:00"></div></div>
   <div class="days" role="group" aria-label="Tage">${days.map(i=>`<label><input type="checkbox" name="day" value="${i}" ${i>=1&&i<=5?"checked":""}><span>${WD[i]}</span></label>`).join("")}</div>
   <div class="f"><label for="hb-n">Notiz</label><input id="hb-n" name="note" placeholder="optional"></div><div><button class="btn" type="submit">Routine hinzufügen</button></div></form></div>
  <div class="stack" style="gap:8px;border-top:1px solid var(--line);padding-top:16px"><h3>Daten</h3><p class="small muted">${store.mode==="db"?"Deine Daten liegen privat in deinem Claude-Konto und synchronisieren zwischen deinen Geräten. Niemand sonst kann sie sehen.":"Deine Daten liegen nur in diesem Browser."}</p>
   <div class="row"><button class="btn sm" data-act="reset-ask">Alle Daten löschen</button><span id="reset-confirm"></span></div></div>`;
}

function vCoach(){
  return`<div class="chat" id="chat">${chat.length?"":`<div class="card soft"><p class="small">Ich kenne deinen Tagesplan, dein Training, deine Werte und Aufgaben. Frag mich alles rund um Training, Essen, Schlaf oder Lernen – oder sag einfach, was ansteht („Morgen 14 Uhr Vortrag“), dann trage ich es ein.</p></div>
  <div class="suggest">${["Was soll ich jetzt essen?","Bin müde – soll ich heute trainieren?","Mach mir einen Lernplan für diese Woche","Wie schaffe ich es, früher einzuschlafen?","Welche Übungen helfen gegen Rückenschmerzen vom Sitzen?","Wie schaffe ich mein Gewichtsziel?","Ich will meinen Trainingsplan anpassen"].map(q=>`<button class="btn sm" data-act="ask" data-v="${esc(q)}">${esc(q)}</button>`).join("")}</div>`}
  ${chat.map(m=>`<div class="msg ${m.role==="user"?"u":"a"}">${esc(m.content)}</div>`).join("")}</div>${qiCard("coach")}${proposalCard()}`;
}

