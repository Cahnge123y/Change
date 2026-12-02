/* ============ Wettkampf-Vorbereitung: Event suchen → Plan bis zum Tag X ============ */
/* „New York City Half Marathon“ → KI schlägt Ort, Datum und Distanz vor (zum Prüfen), dann baut die App einen
   Lauf-Plan mit langem Lauf, Qualitätseinheit, lockeren Läufen, Erholungswochen und Tapering bis zum Renntag. */
let evQ="",evBusy=false,evRes=null,evEdit=false;
const EV_DIST=[[5,"5 km"],[10,"10 km"],[21.1,"Halbmarathon (21,1 km)"],[42.2,"Marathon (42,2 km)"]];
const EV_SPORT={laufen:"Laufen",rad:"Radfahren",schwimmen:"Schwimmen",triathlon:"Triathlon",andere:"Andere Sportart"};
const EV_EX=["New York City Half Marathon","Zürich Marathon","Grand Prix von Bern","Berlin Halbmarathon"];
function evLocal(q){const t=FN(q);let dist=null,sport="laufen";
  if(/halb|half|semi|mezza/.test(t))dist=21.1;else if(/marathon|maratona/.test(t))dist=42.2;
  const k=t.match(/(\d{1,3}(?:[.,]\d)?)\s*(km|k)\b/);if(k)dist=+k[1].replace(",",".");if(/meile|mile/.test(t)&&!dist)dist=16.1;
  if(/triathlon|ironman|70\.3/.test(t))sport="triathlon";else if(/velo|rad|bike|cycl|gran fondo|tour de/.test(t))sport="rad";else if(/schwimm|swim/.test(t))sport="schwimmen";
  else if(!dist&&!/lauf|run|course|corsa|grand prix/.test(t))sport="andere";
  return{name:q.trim().replace(/^./,c=>c.toUpperCase()),ort:"",datum:"",datum_sicher:false,sportart:sport,distanz_km:dist,local:true}}
async function evSearch(q){q=String(q||"").trim().slice(0,120);if(!q){toast("Schreib, worauf du dich vorbereitest");return}evQ=q;evBusy=true;evRes=null;evRefresh();
  let r=null;
  if(sampleFn){try{r=await sampleFn.json(`Eine Person will sich auf diesen Wettkampf vorbereiten: "${q.replace(/"/g,"'")}". Heute ist ${iso(today())}.
Finde heraus, welcher Anlass gemeint ist, und nenne die NÄCHSTE Austragung nach heute. Wenn die Person ein Datum nennt, nimm dieses. Du hast keinen Internetzugang: Wenn du das genaue Datum nicht sicher weisst, schätze es aus dem üblichen Termin (z. B. „jeweils 3. Sonntag im März“) und setze "datum_sicher": false.
Antworte NUR als JSON: {"gefunden": true|false, "name": offizieller Name, "ort": "Stadt", "land": "Land", "datum": "YYYY-MM-DD", "datum_sicher": true|false, "termin_regel": "z. B. jeweils Mitte März", "sportart": "laufen"|"rad"|"schwimmen"|"triathlon"|"andere", "distanz_km": Zahl, "website": "offizielle Domain falls bekannt, sonst leer", "hinweis": "1 Satz: Anmeldung, Startplatz-Verlosung, Mindestalter o. Ä.", "alternativen": [{"name": "...", "datum": "YYYY-MM-DD"}] (max 2, nur wenn mehrdeutig)}`,{modelTier:"default"})}catch(e){r=null}}
  if(!r||r.gefunden===false||!r.name)r=Object.assign(evLocal(q),r&&r.gefunden===false?{hinweis:"Den Anlass kenne ich nicht sicher. Trag Datum und Distanz selbst ein."}:{});
  if(r.datum&&(!/^\d{4}-\d{2}-\d{2}$/.test(r.datum)||r.datum<iso(today())))r.datum="";
  if(!EV_SPORT[r.sportart])r.sportart="andere";
  evBusy=false;evRes=r;evRefresh()}
function evRefresh(){const el=document.getElementById("ev-card");if(el)el.outerHTML=evCard();else if(tab==="training")render()}
function evMinWeeks(dist,beg){return dist<=5?6:dist<=10?8:dist<=21.1?(beg?12:10):(beg?18:16)}
function evWeeks(date){return Math.max(0,Math.ceil(daysBetween(today(),parseISO(date))/7))}
function evCard(){const p=P();const ev=p.event;
  if(ev&&ev.date&&!evEdit){const dl=daysBetween(today(),parseISO(ev.date));const info=weekInfo(today());
    const past=dl<0;const wk=evWeeks(ev.date);const short=ev.sport==="laufen"&&ev.dist&&wk<evMinWeeks(ev.dist,p.level!=="fortgeschritten");
    return`<div class="section" id="ev-card"><div class="card stack" style="gap:10px;border-color:var(--accent)">
     <div class="row" style="justify-content:space-between;align-items:flex-start;gap:8px"><div style="min-width:0"><span class="label">🎯 Dein Ziel</span><h3 data-noi18n>${esc(ev.name)}</h3><p class="small muted"><span class="num">${ev.date.split("-").reverse().join(".")}</span>${ev.city?` · <span data-noi18n>${esc(ev.city)}</span>`:""}${ev.dist?` · <span class="num">${String(ev.dist).replace(".",",")} km</span>`:""}</p></div>
      <div style="text-align:right;flex:none"><div class="num" style="font-size:28px;font-weight:800;line-height:1">${past?"✓":dl}</div><span class="small muted">${past?"vorbei":dl===1?"Tag":"Tage"}</span></div></div>
     ${past?`<p class="small">Geschafft? Trag dein nächstes Ziel ein – oder geniess die Erholung.</p>`:`<p class="small"><b>${esc(info.phase)}</b> · <span class="muted">${esc(info.note)}</span></p>`}
     ${!ev.sure&&!past?`<div class="alert warn"><div><p class="small">Datum bitte auf der offiziellen Seite prüfen – die KI kann sich irren.</p><a class="small" href="${esc(ev.url?(/^https?:/.test(ev.url)?ev.url:"https://"+ev.url):"https://www.google.com/search?q="+encodeURIComponent(ev.name+" "+ev.date.slice(0,4)+" Datum"))}" target="_blank" rel="noopener">Offizielle Infos ↗</a> <button type="button" class="btn sm ghost" data-act="ev-sure">Datum stimmt</button></div></div>`:""}
     ${short&&!past?`<div class="alert warn"><div><p class="small">Nur noch ${wk} Wochen – empfohlen sind etwa ${evMinWeeks(ev.dist,p.level!=="fortgeschritten")}. Der Plan steigert trotzdem sanft. Ziel: gesund ankommen, nicht auf Zeit.</p></div></div>`:""}
     ${ev.dist>=42&&age()<18?`<div class="alert warn"><div><p class="small">Unter 18 raten viele Laufverbände vom Marathon ab, weil Knochen und Gelenke noch wachsen. Ein Halbmarathon ist ein super Ziel – der Plan bleibt hier vorsichtig.</p></div></div>`:""}
     ${ev.note?`<p class="small muted" data-noi18n>${esc(ev.note)}</p>`:""}
     <div class="row" style="gap:8px"><button type="button" class="btn sm" data-act="ev-edit">Ändern</button><button type="button" class="btn sm ghost" data-act="ev-end">Ziel entfernen</button></div></div></div>`}
  if(evBusy)return`<div class="section" id="ev-card"><div class="card"><p class="small muted pulse">Suche „<span data-noi18n>${esc(evQ)}</span>“…</p></div></div>`;
  if(evRes){const r=evRes;const days=(p.trainDays||[]).map(Number);const recN=r.distanz_km>=21?4:3;
    return`<div class="section" id="ev-card"><form data-form="ev-set" class="card stack" style="gap:10px;border-color:var(--accent)">
     <div><span class="label">🎯 ${r.local?"Eingabe":"Vorschlag der KI"}</span><h3 data-noi18n>${esc(r.name)}</h3>${r.ort||r.land?`<p class="small muted" data-noi18n>${esc([r.ort,r.land].filter(Boolean).join(", "))}</p>`:""}</div>
     ${r.local?`<p class="small muted">Ohne KI: Trag Datum und Distanz selbst ein.</p>`:r.datum_sicher?"":`<div class="alert warn"><div><p class="small"><span>Datum geschätzt</span>${r.termin_regel?` (<span data-noi18n>${esc(r.termin_regel)}</span>)`:""}<span> – bitte prüfen und hier anpassen.</span></p></div></div>`}
     ${r.hinweis?`<p class="small muted" data-noi18n>${esc(r.hinweis)}</p>`:""}
     <input type="hidden" name="name" value="${esc(r.name)}"><input type="hidden" name="city" value="${esc(r.ort||"")}"><input type="hidden" name="url" value="${esc(r.website||"")}"><input type="hidden" name="sure" value="${r.datum_sicher?"1":""}"><input type="hidden" name="note" value="${esc(r.hinweis||"")}">
     <div class="grid2"><div class="f"><label for="ev-d">Datum</label><input id="ev-d" name="date" type="date" required min="${iso(addDays(today(),7))}" value="${esc(r.datum||"")}"></div>
      <div class="f"><label for="ev-s">Sportart</label><select id="ev-s" name="sport">${Object.entries(EV_SPORT).map(([k,n])=>`<option value="${k}" ${k===r.sportart?"selected":""}>${n}</option>`).join("")}</select></div></div>
     <div class="f"><label for="ev-k">Distanz</label><select id="ev-k" name="dist">${EV_DIST.map(([v,n])=>`<option value="${v}" ${Math.abs((+r.distanz_km||0)-v)<.6?"selected":""}>${n}</option>`).join("")}<option value="${r.distanz_km&&!EV_DIST.some(x=>Math.abs(x[0]-r.distanz_km)<.6)?r.distanz_km:0}" ${r.distanz_km&&!EV_DIST.some(x=>Math.abs(x[0]-r.distanz_km)<.6)?"selected":""}>${r.distanz_km&&!EV_DIST.some(x=>Math.abs(x[0]-r.distanz_km)<.6)?String(r.distanz_km).replace(".",",")+" km":"Andere"}</option></select></div>
     <div class="f"><span class="label" style="display:block;margin-bottom:6px">Trainingstage (empfohlen: ${recN})</span><div class="row" style="gap:6px">${[1,2,3,4,5,6,0].map(x=>`<label class="chip" style="cursor:pointer"><input type="checkbox" name="td" value="${x}" ${days.includes(x)?"checked":""} style="margin-right:4px">${WD[x]}</label>`).join("")}</div></div>
     <div class="f"><label for="ev-l">Niveau</label><select id="ev-l" name="level"><option value="einsteiger" ${p.level!=="fortgeschritten"?"selected":""}>Einsteiger – erstes Mal diese Distanz</option><option value="fortgeschritten" ${p.level==="fortgeschritten"?"selected":""}>Fortgeschritten – schon mal gelaufen</option></select></div>
     <p class="small muted">Der Plan ist ein allgemeiner Trainingsvorschlag, keine medizinische Beratung. Bei Beschwerden, Vorerkrankungen oder Schmerzen vorher ärztlich abklären.</p>
     <div class="row" style="gap:8px"><button class="btn primary" type="submit">Plan erstellen</button><button type="button" class="btn ghost" data-act="ev-cancel">Abbrechen</button></div></form></div>`}
  return`<div class="section" id="ev-card"><form data-form="ev-q" class="card stack" style="gap:10px">
   <div><h3>🎯 Worauf bereitest du dich vor?</h3><p class="small muted">Schreib den Namen vom Lauf oder Wettkampf. Die App sucht Ort und Datum und baut dir einen Plan genau bis zu diesem Tag.</p></div>
   <div class="row" style="gap:8px"><input name="q" aria-label="Wettkampf" placeholder="z. B. New York City Half Marathon" style="flex:1;min-width:0" value="${esc(evQ)}"><button class="btn primary" type="submit">Suchen</button></div>
   <div class="row" style="gap:6px">${EV_EX.map(x=>`<button type="button" class="chip" data-act="ev-ex" data-v="${esc(x)}" data-noi18n>${esc(x)}</button>`).join("")}</div>
   ${evEdit?`<button type="button" class="btn sm ghost" data-act="ev-cancel" style="width:fit-content">Abbrechen</button>`:""}</form></div>`}
document.addEventListener("submit",e=>{const f=e.target;if(!f)return;
  if(f.dataset.form==="ev-q"){e.preventDefault();evSearch(new FormData(f).get("q"));return}
  if(f.dataset.form!=="ev-set")return;e.preventDefault();const fd=new FormData(f);const date=String(fd.get("date")||"");
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||date<iso(addDays(today(),7))){toast("Bitte ein Datum in mindestens einer Woche wählen");return}
  ensureOwn();const p=S.profile;const sport=String(fd.get("sport")||"laufen");const dist=+fd.get("dist")||null;
  let td=fd.getAll("td").map(Number).filter(x=>x>=0&&x<=6);if(td.length<3&&sport==="laufen"){const def=dist>=21?[2,4,6,0]:[2,4,0];td=[...new Set(td.concat(def))].slice(0,Math.max(3,td.length))}
  p.event={name:String(fd.get("name")||"Wettkampf").slice(0,80),city:String(fd.get("city")||"").slice(0,60),date,sport,dist,url:String(fd.get("url")||"").slice(0,120),sure:!!fd.get("sure"),note:String(fd.get("note")||"").slice(0,200),created:iso(today())};
  p.raceName=p.event.name;p.raceDate=date;p.level=fd.get("level")==="fortgeschritten"?"fortgeschritten":"einsteiger";p.planStart=iso(today());
  if(sport==="triathlon")p.mode="triathlon";else{p.mode="sport";p.sport=sport==="andere"?"andere":sport}
  if(td.length)p.trainDays=td;evRes=null;evEdit=false;evQ="";commit();toast("Plan bis "+date.split("-").reverse().join(".")+" erstellt 💪");try{celebrate()}catch(_){}});
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-act]");if(!b)return;const a=b.dataset.act;
  if(a==="ev-ex"){const i=document.querySelector('form[data-form="ev-q"] input[name=q]');if(i)i.value=b.dataset.v;evSearch(b.dataset.v)}
  if(a==="ev-cancel"){evRes=null;evEdit=false;evRefresh()}
  if(a==="ev-edit"){evEdit=true;const ev=P().event;evRes={name:ev.name,ort:ev.city,datum:ev.date,datum_sicher:ev.sure,sportart:ev.sport,distanz_km:ev.dist,website:ev.url,hinweis:ev.note};evRefresh()}
  if(a==="ev-sure"){S.profile.event.sure=true;commit()}
  if(a==="ev-end"){if(b.dataset.sure!=="1"){b.dataset.sure="1";b.textContent=T("Wirklich entfernen?");b.classList.add("primary");return}const p=S.profile;delete p.event;p.raceDate="";p.raceName="";commit();toast("Ziel entfernt")}});
/* Lauf-Plan: langer Lauf wächst bis 3 Wochen vor dem Rennen, dann Tapering */
function isRunEvent(p){return p&&p.mode==="sport"&&p.sport==="laufen"&&p.event&&p.event.dist&&p.raceDate}
function runPlan(d,p){const di=iso(d);const dist=+p.event.dist;const beg=p.level!=="fortgeschritten";
  if(di===p.raceDate)return[{sport:"race",title:p.event.name,detail:"Renntag! 10–15 min locker einlaufen. Die ersten Kilometer bewusst ruhig, dann ins Renntempo. Nichts Neues essen oder anziehen. Viel Erfolg – you can do it!",min:Math.round(dist*(beg?7:5.5))}];
  if(di>p.raceDate){const n=daysBetween(parseISO(p.raceDate),d);if(n<=7)return n<=2?[{sport:"rest",title:"Erholung nach dem Rennen",detail:"Schlafen, essen, spazieren. Stolz sein!",min:0}]:[{sport:"run",title:"Ganz locker auslaufen",detail:"20–30 min sehr ruhig, nur wenn sich die Beine gut anfühlen.",min:25}];}
  const days=(p.trainDays||[]).map(Number);const wd=d.getDay();
  if(daysBetween(d,parseISO(p.raceDate))===1)return[{sport:"run",title:"Shakeout vor dem Rennen",detail:"15–20 min ganz locker mit 3×20 s Steigerungen. Startnummer, Schuhe und Kleidung bereitlegen, früh schlafen.",min:20}];
  if(!days.includes(wd))return[{sport:"rest",title:"Ruhetag",detail:"Erholung ist Training. Spazieren oder 10 min Mobility.",min:0}];
  const order=[1,2,3,4,5,6,0].filter(x=>days.includes(x));const idx=order.indexOf(wd);const n=order.length;
  const info=raceWeekInfo(d,p);const W=Math.max(1,info.w||1);
  const total=Math.max(1,Math.round((mondayOf(parseISO(p.raceDate))-mondayOf(parseISO(p.planStart||iso(today()))))/(7*864e5))+1);
  const peakW=Math.max(1,total-3);const after=di>p.raceDate;const k=after?.5:Math.min(1,Math.max(0,(total-W)/peakW));
  let peak=dist<=5?55:dist<=10?75:dist<=21.1?(beg?120:135):(beg?180:195);if(dist>=42&&age()<18)peak=150;
  const start=Math.min(peak*.55,Math.max(30,(+p.sessionMin||40)*1.1));
  let f=1;if(di>p.raceDate){}else if(info.kind==="recover")f=.75;if(info.kind==="taper")f=dist>=40?.6:.7;if(info.kind==="race")f=.4;
  /* höchstens ca. +12 % pro Woche beim langen Lauf (grosse Sprünge erhöhen das Verletzungsrisiko, z. B. Nielsen et al. 2014) */
  const wk=Math.max(0,total-W);const capL=start*Math.pow(1.12,wk);const raw=Math.min(start+(peak-start)*k,after?peak*.6:capL);
  if(after)f=1;const long=r5(Math.max(25,raw*f));const easy=r5(Math.max(dist>=21?30:20,Math.min(60,long*.45)));
  const roles=n<=3?["easy","quality","long"]:n===4?["easy","quality","strength","long"]:n===5?["easy","quality","easy","strength","long"]:["easy","quality","easy","strength","easy","long"];
  const role=idx===n-1?"long":roles[Math.min(idx,roles.length-2)];
  const ph=info.kind;const zone=info.phase;
  if(role==="long")return[{sport:"run",title:ph==="race"?"Kurzer lockerer Lauf":"Langer Lauf",detail:ph==="race"?"Nur locker, Beine frisch halten.":"Zone 2, Gesprächstempo – lieber zu langsam als zu schnell."+(long>=75?" Alle 20–30 min trinken und 30–60 g Kohlenhydrate pro Stunde üben, genau wie am Renntag.":"")+(dist>=21&&ph==="build"&&!beg?" Die letzten 15 min im Renntempo.":""),min:long,zone}];
  if(role==="strength")return[{sport:"strength",title:"Kraft für Läufer",detail:"Stärkt Hüfte, Waden und Rumpf – schützt vor Verletzungen. 2–3 Runden.",ex:["lunge","rdl","heel","bridge","sideplank"],sets:beg?2:3,min:r5(Math.max(20,easy*.7)),zone}];
  if(role==="quality"){let t,dt;
    if(ph==="race"){t="Renntempo antesten";dt="15 min locker, 4×1 min im Renntempo mit 2 min Trab, 5 min aus."}
    else if(ph==="taper"){t="Kurz und knackig";dt="15 min locker, 4×3 min im Renntempo, 2 min Trab. Frische holen, nicht müde machen."}
    else if(ph==="build"){t=dist<=10?"Intervalle":"Renntempo";dt=dist<=5?"15 min ein, 6×2 min schnell (5-km-Tempo), 2 min Trab, 10 min aus.":dist<=10?"15 min ein, 5×3 min im 10-km-Tempo, 2 min Trab, 10 min aus.":dist<=21.1?"15 min ein, 3×10 min im Halbmarathon-Tempo, 3 min locker, 10 min aus.":"15 min ein, 2×20 min im Marathon-Tempo, 5 min locker, 10 min aus."}
    else if(ph==="recover"){t="Lockerer Lauf mit Steigerungen";dt="Zone 2, am Schluss 4×20 s Steigerungen. Erholungswoche!"}
    else{t=k<.35?"Fahrtspiel":"Tempo-Dauerlauf";dt=k<.35?"10 min ein, dann 8× 1 min etwas schneller / 1 min locker, 10 min aus. Nach Gefühl.":"10 min ein, 15–20 min zügig aber kontrolliert (du kannst noch kurze Sätze sprechen), 10 min aus."}
    return[{sport:"run",title:t,detail:dt,min:r5(Math.max(30,Math.min(70,easy+15))),zone}]}
  return[{sport:"run",title:"Lockerer Lauf",detail:"Zone 2, Gesprächstempo. Wenn du möchtest: am Schluss 4×20 s Steigerungen.",min:easy,zone}]}
{const _b=baseSessions;baseSessions=function(d,prof){const p=prof||P();if(isRunEvent(p))return runPlan(d,p);return _b(d,prof)}}
{const _w=weekInfo;weekInfo=function(d){const p=P();const r=_w(d);if(!isRunEvent(p))return r;
  const N={base:"Grundlage: viel locker laufen (80 %), einmal pro Woche etwas schneller. Der lange Lauf wird jede Woche ein bisschen länger.",build:"Aufbau: jetzt kommt Renntempo dazu. Der lange Lauf erreicht bald seine längste Dauer.",recover:"Erholungswoche: weniger Umfang. Genau jetzt wird dein Körper stärker.",taper:"Tapering: weniger Umfang, Tempo bleibt. Du kommst frisch an den Start.",race:"Rennwoche: wenig laufen, viel schlafen, gut essen. Du bist bereit!"};
  return Object.assign({},r,{note:N[r.kind]||r.note})}}
{const _vt=vTraining;vTraining=function(){const h=_vt();const mark='<div class="section"><div class="alert info">';const i=h.indexOf(mark);return i>=0?h.slice(0,i)+evCard()+h.slice(i):evCard()+h}}
window.ChangeRunPlan=(n)=>{const L=[];for(let i=0;i<(n||14);i++){const x=addDays(today(),i);L.push(iso(x)+" "+sessionsFor(x).map(s=>s.title+" "+s.min).join("+"))}return L};
