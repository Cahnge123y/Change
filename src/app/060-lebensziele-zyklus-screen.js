/* ============ Module: Lebensziele, Freizeit, Zyklus, Bildschirmzeit ============ */
const MODS={goals:["Lebensziele","Sprache, Instrument, Familie, Projekte: Die App plant Zeit dafür ein."],freetime:["Freizeit schützen","Plant jeden Tag echte Freizeit ein, in der du nichts musst."],school:["Schule, Studium & Arbeit","Aufgaben, Deadlines, Prüfungen, Präsentationen, Fokusblöcke und Timer."],screen:["Bildschirmzeit","Handy-Limits festlegen, Verlauf sehen, Anleitung fürs Handy."],cycle:["Periodentracker","Zyklus, Vorhersage, Symptome und passende Tipps."],look:["The Look","Foto von dir: Frisuren, Make-up, Schmuck und Farben, die zu dir passen."]};
const mod=k=>!!(S.modules||{})[k];
const GCAT={sprache:["Sprache","var(--swim)"],musik:["Musik","var(--run)"],lernen:["Wissen & Skills","var(--accent)"],familie:["Familie & Freunde","var(--bike)"],gesundheit:["Gesundheit","var(--ok)"],kreativ:["Kreativ","var(--run)"],beruf:["Beruf","var(--swim)"],andere:["Andere","var(--muted)"]};
const PRESETS=[
 {title:"Französisch auf B2-Niveau",cat:"sprache",current:"B1",target:"B2, fliessend im Gespräch",minPerWeek:150,sessionMin:25,pref:"auto"},
 {title:"Ein Klavierstück spielen können",cat:"musik",current:"Grundlagen",target:"Stück ohne Fehler vorspielen",minPerWeek:120,sessionMin:20,pref:"abend"},
 {title:"Mehr Zeit mit der Familie",cat:"familie",current:"",target:"bewusste Zeit ohne Handy",minPerWeek:180,sessionMin:60,pref:"abend"},
 {title:"Jeden Monat ein Buch lesen",cat:"lernen",current:"",target:"12 Bücher im Jahr",minPerWeek:140,sessionMin:20,pref:"abend"}];
function goalOrderDays(g){const n=Math.max(1,Math.ceil((+g.minPerWeek||60)/(+g.sessionMin||30)));
  if(g.days&&g.days.length)return g.days.map(Number);const wk=[1,2,3,4,5,6,0];const out=[];for(let i=0;i<Math.min(7,n);i++)out.push(wk[Math.floor(i*7/Math.min(7,n))]);return out}
function goalsForDay(d){if(!mod("goals"))return[];const wd=d.getDay();
  return(S.goals||[]).filter(g=>!g.done&&(!g.due||g.due>=iso(d))&&goalOrderDays(g).includes(wd)).map(g=>({g,min:+g.sessionMin||30}))}
function goalWeekMin(g,d){const m=mondayOf(d||today());let s=0;for(let i=0;i<7;i++)s+=+((g.log||{})[iso(addDays(m,i))]||0);return s}
function freeMinFor(d){const p=P();const we=dayInfo(d).type==="frei";return +(we?p.freeMinWeekend:p.freeMin)||(we?150:60)}
/* Lücken im Tag finden und Ziele + Freizeit einplanen */
function placeFlexible(items,d){
  const p=P();const w=toMin(wakeFor(d));const bm=bedtimeMin(d);const bed=bm<w?bm+1440:bm;
  const norm=x=>x<w-60?x+1440:x;
  const busy=items.filter(i=>i.dur>0).map(i=>[norm(i.t),norm(i.t)+i.dur]).sort((a,b)=>a[0]-b[0]);
  let gaps=[];let cur=w+60;const end=bed-60;
  busy.forEach(([a,b])=>{if(a>cur)gaps.push([cur,Math.min(a,end)]);cur=Math.max(cur,b)});if(end>cur)gaps.push([cur,end]);
  gaps=gaps.filter(g=>g[1]-g[0]>=20);
  const unplaced=[];const out=[];
  const take=(len,pref)=>{let cand=gaps.map((g,i)=>({g,i})).filter(x=>x.g[1]-x.g[0]>=len+10);
    if(!cand.length)return null;
    if(pref==="morgen")cand.sort((a,b)=>a.g[0]-b.g[0]);
    else if(pref==="abend")cand.sort((a,b)=>b.g[1]-a.g[1]);
    else{const aft=cand.filter(x=>x.g[0]>=toMin("16:00"));if(aft.length)cand=aft}
    const {g,i}=cand[0];let st=pref==="abend"?g[1]-5-len:g[0]+5;st=r5(st);
    const before=[g[0],st-5],after=[st+len+5,g[1]];gaps.splice(i,1,...[before,after].filter(x=>x[1]-x[0]>=20));gaps.sort((a,b)=>a[0]-b[0]);return st};
  goalsForDay(d).forEach(({g,min})=>{const st=take(min,g.pref);if(st==null)unplaced.push(g.title);else out.push({t:st%1440,title:g.title,sub:min+" min"+(g.target?" · Ziel: "+g.target:""),k:"goal",dur:min,extra:{tab:"ziele",goal:g.id}})});
  if(mod("freetime")){const want=freeMinFor(d);gaps.sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]));const g=gaps[0];
    if(g&&g[1]-g[0]>=30){const len=Math.min(want,g[1]-g[0]-10);const st=r5(g[0]+5);out.push({t:st%1440,title:"Freizeit ("+len+" min)",sub:"Nichts müssen. Freunde, Hobby, rausgehen, Musik, einfach sein. Erholung ist kein Luxus.",k:"free",dur:len})}
    else unplaced.push("Freizeit")}
  return{out,unplaced};
}
/* ---- Zyklus ---- */
function cyc(){S.cycle=S.cycle||{periods:[],symptoms:{}};return S.cycle}
function cycleStats(){
  const c=cyc();const ps=[...c.periods].sort((a,b)=>a.start<b.start?-1:1);
  const lens=[];for(let i=1;i<ps.length;i++){const L=daysBetween(parseISO(ps[i-1].start),parseISO(ps[i].start));if(L>=15&&L<=90)lens.push(L)}
  const last6=lens.slice(-6);const avg=last6.length?Math.round(last6.reduce((a,b)=>a+b,0)/last6.length):28;
  const pl=ps.filter(x=>x.end).map(x=>daysBetween(parseISO(x.start),parseISO(x.end))+1).slice(-6);
  const plen=pl.length?Math.round(pl.reduce((a,b)=>a+b,0)/pl.length):5;
  if(!ps.length)return{none:true,avg,plen,lens};
  const lastP=ps[ps.length-1];const last=parseISO(lastP.start);const day=daysBetween(last,today())+1;
  const next=addDays(last,avg);const ovu=addDays(next,-14);const toNext=daysBetween(today(),next);
  const od=daysBetween(today(),ovu);
  let phase;const inPeriod=lastP.end?today()<=parseISO(lastP.end):day<=plen;
  if(inPeriod)phase="Menstruation";else if(od>1)phase="Follikelphase";else if(od>=-1)phase="Eisprung (geschätzt)";else phase="Lutealphase";
  const irregular=last6.length>=3&&(Math.max(...last6)-Math.min(...last6)>9);
  return{avg,plen,day,next,ovu,toNext,phase,inPeriod,lens,irregular,ps,open:!lastP.end&&day<=10};
}
const PHASE_TIPS={
 "Menstruation":"Bewegung und Wärme können Krämpfe lindern. Eisenreich essen (Hülsenfrüchte, Fleisch, Haferflocken) und dazu Vitamin C. Training nach Gefühl, lockerer ist völlig ok.",
 "Follikelphase":"Viele fühlen sich jetzt energiegeladen. Wenn es dir gut geht: gute Zeit für harte Einheiten und Neues.",
 "Eisprung (geschätzt)":"Rund um den Eisprung fühlen sich manche besonders fit. Achte beim Aufwärmen gut auf die Gelenke.",
 "Lutealphase":"Körpertemperatur leicht höher: mehr trinken. Mehr Hunger ist normal, proteinreiche Snacks helfen. Vor der Periode darf das Training sanfter sein."};
const SYMS=["Krämpfe","Kopfweh","Müdigkeit","Blähungen","Stimmungstief","Heisshunger","Unreine Haut","Rückenschmerzen","Brustspannen"];
function cycleWarnings(){if(!mod("cycle"))return[];const s=cycleStats();if(s.none)return[];const out=[];
  if(s.toNext<-7&&!s.inPeriod)out.push({lvl:s.toNext<-20?"bad":"warn",t:"Periode ist "+(-s.toNext)+" Tage über der Zeit",b:"Stress, Krankheit oder Reisen können das verschieben. Bei viel Training kann es auch heissen, dass dein Körper zu wenig Energie bekommt (RED-S). Bleibt sie länger aus oder bist du unsicher: ärztlich abklären."});
  if(s.lens.length>=3&&(s.avg<21||s.avg>35))out.push({lvl:"warn",t:"Zykluslänge ausserhalb von 21–35 Tagen",b:`Dein Schnitt liegt bei ${s.avg} Tagen. Das kann normal sein, sprich es aber bei der nächsten gynäkologischen Kontrolle an.`});
  return out}
/* ---- Bildschirmzeit ---- */
function scr(){S.screen=S.screen||{limits:{total:180,social:60,games:30,video:60},log:{}};return S.screen}
function screenWarnings(){if(!mod("screen"))return[];const s=scr();const y=s.log[iso(addDays(today(),-1))];if(!y||!y.total||!s.limits.total)return[];
  return y.total>s.limits.total*1.3?[{lvl:"warn",t:"Gestern viel Bildschirmzeit",b:`${fmtH(y.total)} statt ${fmtH(s.limits.total)}. Leg das Handy heute bei Lernblöcken und ab ${fmt(bedtimeMin()-60)} in einen anderen Raum.`}]:[]}
function fmtH(m){m=Math.round(m);return m>=60?Math.floor(m/60)+" h "+pad(m%60)+" min":m+" min"}

/* ---- Views ---- */
function segs(tabKey,list){const cur=sub[tabKey];return`<div class="segtabs" role="tablist">${list.map(([k,l])=>`<button role="tab" aria-selected="${cur===k}" data-act="sub" data-t="${tabKey}" data-v="${k}">${l}</button>`).join("")}</div>`}
function vZiele(){
  const list=[["meine","Meine Ziele"],["fortschritt","Fortschritt"]];if(mod("goals")||mod("freetime"))list.push(["ziele","Lebensziele"]);if(mod("school"))list.push(["schule",schoolLabel()]);
  if(!list.length)return`<div class="section"><div class="card"><h2>Keine Module aktiv</h2><p class="small muted">Schalte Lebensziele oder Schule unter Profil → Module ein.</p></div></div>`;
  if(!list.some(x=>x[0]===sub.ziele))sub.ziele=list[0][0];
  return(list.length>1?`<div style="margin-top:14px">${segs("ziele",list)}</div>`:"")+(sub.ziele==="schule"?vLernen():sub.ziele==="meine"?vMeine():sub.ziele==="fortschritt"?vFortschritt():vGoals());
}
let planning=null;
function vGoals(){
  const d=today();const gs=(S.goals||[]).filter(g=>!g.done);const doneG=(S.goals||[]).filter(g=>g.done);
  const tl=timeline(d);const todays=tl.filter(i=>i.k==="goal");const free=tl.find(i=>i.k==="free");
  const weekPlanned=gs.reduce((a,g)=>a+(+g.minPerWeek||0),0);
  return`${demoBanner()}
  <div class="hero" style="margin-top:14px"><span class="label">Lebensziele</span><h1>${gs.length?`${gs.length} Ziel${gs.length>1?"e":""} in Arbeit`:"Was willst du erreichen?"}</h1>
  <p class="muted">${gs.length?fmtH(weekPlanned)+" pro Woche eingeplant":"Sprache, Instrument, Familie, ein Projekt: Die App findet die Zeit dafür in deinem Tag."}</p></div>
  ${mod("goals")&&(todays.length||tl.unplaced.length)?`<div class="section"><h2>Heute eingeplant</h2><div class="card"><div class="list">
   ${todays.map(i=>{const g=(S.goals||[]).find(x=>x.id===i.extra.goal);const done=g&&(g.log||{})[iso(d)];return`<div class="li"><button class="check ${done?"on":""}" data-act="goal-done" data-v="${g.id}" aria-label="Erledigt">${done?ICON.check:""}</button><div class="main"><b>${esc(g.title)}</b><span class="small muted num">${fmt(i.t)} · ${i.dur} min</span></div><span class="dotc" style="background:${GCAT[g.cat]?GCAT[g.cat][1]:"var(--muted)"}"></span></div>`}).join("")}
   ${tl.unplaced.filter(x=>x!=="Freizeit").map(t=>`<div class="li"><span class="chip warn">kein Platz</span><div class="main"><b>${esc(t)}</b><span class="small muted">Heute ist dein Tag voll. Die App schlägt es an einem anderen Tag vor, oder wähl im Ziel feste Tage.</span></div><span></span></div>`).join("")}
  </div></div></div>`:""}
  ${mod("freetime")?`<div class="section"><div class="alert ${free?"ok":"warn"}"><div><h3>${free?`Freizeit heute: ${fmt(free.t)}, ${free.dur} min`:"Heute kaum Freizeit"}</h3><p class="small muted">${free?"Diese Zeit ist geschützt. Die App plant da nichts anderes hinein.":"Dein Tag ist voll. Streich etwas oder gönn dir bewusst 20 Minuten Pause."} Regelmässiges Abschalten senkt Stress und beugt Erschöpfung vor.</p></div></div></div>`:""}
  ${mod("goals")?chGoals():""}
  ${mod("goals")?`<div class="section"><div class="stack">${gs.map(goalCard).join("")}</div></div>
  <div class="section"><div class="section-h"><h2 id="goal-h">${editGoal?"Ziel bearbeiten":"Neues Ziel"}</h2></div><div class="card stack" style="gap:12px">
   <div class="row" style="gap:6px">${PRESETS.map((x,i)=>`<button class="btn sm" data-act="goal-preset" data-v="${i}">${esc(x.title)}</button>`).join("")}</div>
   <form data-form="goal" class="stack" style="gap:10px" id="goal-form">
    <div class="f"><label for="g-title">Ziel</label><input id="g-title" name="title" required placeholder="z. B. Gitarre: 5 Lieder begleiten"></div>
    <div class="grid2"><div class="f"><label for="g-cat">Bereich</label><select id="g-cat" name="cat">${Object.entries(GCAT).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join("")}</select></div>
    <div class="f"><label for="g-due">Bis wann? (optional)</label><input id="g-due" name="due" type="date"></div>
    <div class="f"><label for="g-cur">Wo stehst du jetzt?</label><input id="g-cur" name="current" placeholder="z. B. A2"></div>
    <div class="f"><label for="g-tar">Wo willst du hin?</label><input id="g-tar" name="target" placeholder="z. B. B2"></div>
    <div class="f"><label for="g-mpw">Minuten pro Woche</label><input id="g-mpw" name="minPerWeek" type="number" min="15" step="15" value="120"></div>
    <div class="f"><label for="g-sm">Minuten pro Einheit</label><input id="g-sm" name="sessionMin" type="number" min="10" step="5" value="30"></div>
    <div class="f"><label for="g-pref">Tageszeit</label><select id="g-pref" name="pref"><option value="auto">automatisch</option><option value="morgen">eher früh</option><option value="abend">eher abends</option></select></div></div>
    <div class="f"><span class="flabel">Feste Tage (optional, sonst verteilt die App)</span><div class="days">${[1,2,3,4,5,6,0].map(i=>`<label><input type="checkbox" name="gday" value="${i}"><span>${WD[i]}</span></label>`).join("")}</div></div>
    <div class="row"><button class="btn primary" type="submit">${editGoal?"Änderungen speichern":"Ziel hinzufügen"}</button>${editGoal?`<button class="btn ghost" type="button" data-act="goal-cancel">Abbrechen</button>`:""}<span class="small muted">Danach kann der Coach einen Plan mit Etappen erstellen.</span></div>
   </form></div></div>`:""}
  ${mod("freetime")?`<div class="section"><form data-form="freetime" class="card stack" style="gap:10px"><h3>Freizeit pro Tag</h3><div class="grid2">
   <div class="f"><label for="ft-w">Arbeits-/Schultage (min)</label><input id="ft-w" name="freeMin" type="number" min="0" step="15" value="${esc(P().freeMin||60)}"></div>
   <div class="f"><label for="ft-we">Freie Tage (min)</label><input id="ft-we" name="freeMinWeekend" type="number" min="0" step="15" value="${esc(P().freeMinWeekend||150)}"></div></div>
   <div><button class="btn sm" type="submit">Speichern</button></div></form></div>`:""}
  ${doneG.length?`<div class="section"><details class="card"><summary>Erreicht (${doneG.length})</summary><div class="list">${doneG.map(g=>`<div class="li"><span class="chip ok">erreicht</span><div class="main"><b>${esc(g.title)}</b></div><button class="x" data-act="goal-del" data-v="${g.id}" aria-label="Löschen">${ICON.x}</button></div>`).join("")}</div></details></div>`:""}
  <div class="section"><details class="card guide"><summary>Warum das funktioniert</summary><dl>
   <dt>Fester Platz im Kalender</dt><dd>Wer genau festlegt, wann und wo er etwas tut („Wenn-Dann-Plan“), setzt Ziele deutlich häufiger um.</dd>
   <dt>Kleine, regelmässige Einheiten</dt><dd>4× 25 min Sprache oder Instrument pro Woche bringen mehr als einmal 2 h. Das Gehirn festigt zwischen den Einheiten.</dd>
   <dt>Etappen</dt><dd>Grosse Ziele in Etappen teilen. Jede erledigte Etappe motiviert für die nächste.</dd>
   <dt>Beziehungen</dt><dd>Gute Beziehungen gehören zu den stärksten Faktoren für Gesundheit und Lebenszufriedenheit. Zeit mit Familie und Freunden ist genauso planbar wie Training.</dd></dl></details></div>`;
}
function goalCard(g){
  const d=today();const wm=goalWeekMin(g,d);const goal=+g.minPerWeek||60;const c=GCAT[g.cat]||GCAT.andere;
  const dl=g.due?daysBetween(d,parseISO(g.due)):null;const ms=g.milestones||[];const msDone=ms.filter(m=>m.done).length;
  return`<div class="card stack" style="gap:10px"><div class="row" style="justify-content:space-between;align-items:flex-start;flex-wrap:nowrap"><div style="min-width:0"><span class="chip" style="color:color-mix(in srgb,${c[1]} 68%,var(--ink))">${c[0]}</span><h3 style="margin-top:6px;font-size:17px">${esc(g.title)}</h3>
   <p class="small muted">${g.current?esc(g.current)+" → ":""}${esc(g.target||"")}${dl!=null?` · ${dl>=0?"noch "+dl+" Tage":"Datum vorbei"}`:""}</p></div><button class="x" data-act="goal-del" data-v="${g.id}" aria-label="Ziel löschen">${ICON.x}</button></div>
   <div class="macro"><div class="row"><span class="small">Diese Woche</span><span class="small num muted">${wm} / ${goal} min</span></div><div class="meter"><i style="width:${Math.min(100,wm/goal*100)}%;background:${c[1]}"></i></div></div>
   <div class="row" style="gap:6px"><span class="small muted">${goalOrderDays(g).map(x=>WD[x]).join(" ")} · ${g.sessionMin} min</span><span style="flex:1"></span><button class="btn sm" data-act="goal-adj" data-v="${g.id}" data-n="-15" aria-label="15 Minuten weniger pro Woche">−15</button><button class="btn sm" data-act="goal-adj" data-v="${g.id}" data-n="15" aria-label="15 Minuten mehr pro Woche">+15</button></div>
   ${ms.length?`<div><span class="label">Etappen ${msDone}/${ms.length}</span><div class="list">${ms.map(m=>`<div class="li" style="padding:7px 0"><button class="check ${m.done?"on":""}" data-act="ms-toggle" data-v="${g.id}" data-m="${m.id}" aria-label="Etappe erledigt">${m.done?ICON.check:""}</button><div class="main"><b style="font-weight:500">${esc(m.t)}</b>${m.due?`<span class="small muted num">bis ${esc(m.due.split("-").reverse().join("."))}</span>`:""}</div><span></span></div>`).join("")}</div></div>`:""}
   ${(g.steps||[]).length?`<div><span class="label">Erste Schritte</span><ul class="small" style="margin:6px 0 0;padding-left:18px">${g.steps.map(s=>`<li>${esc(s)}</li>`).join("")}</ul></div>`:""}
   ${g.tip?`<p class="small muted">${esc(g.tip)}</p>`:""}
   <div class="row" style="gap:8px">${sampleFn?`<button class="btn sm ${ms.length?"":"primary"}" data-act="goal-ai" data-v="${g.id}" ${planning?"disabled":""}>${planning===g.id?"Plant…":ms.length?"Plan neu erstellen":"Plan mit Etappen erstellen"}</button>`:""}<button class="btn sm ghost" data-act="goto" data-t="ziele" data-v="fortschritt">Fortschritt eintragen</button><button class="btn sm ghost" data-act="goal-edit" data-v="${g.id}">Bearbeiten</button><button class="btn sm ghost" data-act="goal-finish" data-v="${g.id}">Als erreicht markieren</button></div>
  </div>`;
}
async function aiGoal(id){
  const g=(S.goals||[]).find(x=>x.id===id);if(!g||!sampleFn||planning)return;planning=id;render();
  const p=P();
  const prompt=`Erstelle einen realistischen, motivierenden Plan für dieses persönliche Ziel. Stütze dich auf Lernforschung (verteiltes Üben, Abrufen, gezieltes Üben).
Ziel: "${g.title}" (Bereich: ${(GCAT[g.cat]||GCAT.andere)[0]}). Ausgangslage: ${g.current||"unbekannt"}. Zielniveau: ${g.target||"nicht angegeben"}. Bis: ${g.due||"kein Datum"} (heute ${iso(today())}). Person: ${age()} Jahre, ${p.days?Object.values(p.days).filter(x=>x.type!=="frei").length:5} Arbeits-/Schultage pro Woche, trainiert zusätzlich. Aktuell geplant: ${g.minPerWeek} min/Woche in Einheiten à ${g.sessionMin} min.
Antworte NUR als JSON: {"minuten_pro_woche": Zahl (realistisch, passend zum Datum), "minuten_pro_einheit": Zahl, "meilensteine": [{"titel": kurz und messbar, "bis": "YYYY-MM-DD"}] (3–6 Stück, gleichmässig bis zum Zieldatum bzw. über 3–6 Monate), "erste_schritte": [3 konkrete Dinge für die nächsten 7 Tage], "tipp": ein Satz, ggf. ehrlich wenn das Datum zu knapp ist}`;
  try{const r=await sampleFn.json(prompt,{cache:false});
    if(r){if(r.minuten_pro_woche>0)g.minPerWeek=Math.round(r.minuten_pro_woche/5)*5;if(r.minuten_pro_einheit>0)g.sessionMin=Math.round(r.minuten_pro_einheit/5)*5;
      g.milestones=(r.meilensteine||[]).slice(0,8).map(m=>({id:uid(),t:String(m.titel||""),due:/^\d{4}-\d{2}-\d{2}$/.test(m.bis||"")?m.bis:"",done:false}));
      g.steps=(r.erste_schritte||[]).slice(0,5).map(String);g.tip=String(r.tipp||"");toast("Plan erstellt")}}
  catch(e){toast(e&&e.code==="not_granted"?"Der Coach braucht deine Erlaubnis.":"Plan konnte nicht erstellt werden. Versuch es nochmal.")}
  planning=null;commit();
}
function vIch(){
  const list=[["gesundheit","Gesundheit"],["statistik","Statistik"]];if(mod("cycle"))list.push(["zyklus","Zyklus"]);if(mod("screen"))list.push(["screen","Bildschirm"]);if(mod("look"))list.push(["look","Look"]);
  if(!list.some(x=>x[0]===sub.ich))sub.ich="gesundheit";
  const off=Object.keys(MODS).filter(k=>!mod(k));
  const body=sub.ich==="statistik"?vStatistik():sub.ich==="look"?vLook():sub.ich==="zyklus"?vZyklus():sub.ich==="screen"?vScreen():vGesundheit();
  return(list.length>1?`<div style="margin-top:14px">${segs("ich",list)}</div>`:"")+body+
  `<div class="section"><button type="button" class="snd" data-act="open-design"><span class="ic">${SPLAY}</span><span><b>Design & Ton</b><small>Farbschema, hell/dunkel und dein Start-Ton</small></span><span class="small" style="font-weight:700;color:var(--accent)">Öffnen</span></button>${SHOP_CFG.enabled?`<button type="button" class="snd" data-act="shop-open" data-v="plus" style="margin-top:8px"><span class="ic">${lockBadge()}</span><span><b>${isPlus()?"Change Plus aktiv":"Change Plus & Extras"}</b><small>${isPlus()?"Alles freigeschaltet":"The Look, Periodentracker, Lern-Turbo, Statistik Pro"}</small></span><span class="small" style="font-weight:700;color:var(--accent)">Shop</span></button>`:""}</div>`+trustLinks()+
  (off.length?`<div class="section"><h2>Weitere Module</h2><div class="grid2">${off.map(k=>`<div class="card stack" style="gap:8px"><h3>${MODS[k][0]}${PRODUCTS[k]&&!has(k)?` <span class="chip">Extra</span>`:""}</h3><p class="small muted">${MODS[k][1]}</p><div><button class="btn sm primary" data-act="mod-toggle" data-v="${k}">Einschalten</button></div></div>`).join("")}</div></div>`:"");
}
function vZyklus(){
  const s=cycleStats();const c=cyc();const d=today();const ts=c.symptoms[iso(d)]||[];
  const strip=[];for(let i=-3;i<32;i++){const x=addDays(d,i);let cls="";
    if(!s.none){const di=iso(x);const inLogged=s.ps.some(p=>di>=p.start&&di<=(p.end||iso(addDays(parseISO(p.start),s.plen-1))));
      const nd=daysBetween(s.next,x);const od=daysBetween(s.ovu,x);
      if(inLogged)cls="per";else if(nd>=0&&nd<s.plen&&x>=d)cls="per-p";else if(od>=-5&&od<=1)cls="fert"}
    strip.push(`<div class="cd ${cls} ${i===0?"now":""}"><span>${WD[x.getDay()]}</span><b class="num">${x.getDate()}</b></div>`)}
  const ws=cycleWarnings();
  return`${demoBanner()}
  <div class="hero" style="margin-top:14px"><span class="label">Periodentracker</span>
  <h1>${s.none?"Noch keine Daten":s.inPeriod?`Periode · Tag ${s.day}`:`Zyklustag <span class="num">${s.day}</span>`}</h1>
  <p class="muted">${s.none?"Trag den ersten Tag deiner letzten Periode ein. Je mehr Zyklen, desto genauer die Vorhersage.":`${esc(s.phase)} · nächste Periode ${s.toNext>0?"in ca. "+s.toNext+" Tagen":s.toNext===0?"etwa heute":"seit "+(-s.toNext)+" Tagen erwartet"} · Ø Zyklus ${s.avg} Tage`}</p></div>
  ${ws.length?`<div class="section">${ws.map(alertHTML).join("")}</div>`:""}
  <div class="section"><div class="card stack" style="gap:12px">
   <div class="row">${s.open?`<button class="btn primary" data-act="cyc-end">Periode heute beendet</button>`:`<button class="btn primary" data-act="cyc-start">Periode hat heute begonnen</button>`}</div>
   ${s.none?"":`<div class="cstrip" aria-label="Kalender nächste Wochen">${strip.join("")}</div><div class="row small muted" style="gap:14px"><span><i class="lg per"></i>Periode</span><span><i class="lg per-p"></i>erwartet</span><span><i class="lg fert"></i>fruchtbare Tage (geschätzt)</span></div>`}
  </div></div>
  ${s.none?"":`<div class="section"><div class="alert info"><div><h3>${esc(s.phase)}</h3><p class="small muted">${esc(PHASE_TIPS[s.phase]||"")} Studien zeigen im Schnitt nur kleine Unterschiede zwischen den Phasen. Entscheidend ist, wie du dich fühlst.</p></div></div></div>`}
  <div class="section"><h2>Wie geht's dir heute?</h2><div class="card"><div class="row" style="gap:6px">${SYMS.map(x=>`<button class="btn sm ${ts.includes(x)?"primary":""}" data-act="sym" data-v="${x}" aria-pressed="${ts.includes(x)}">${x}</button>`).join("")}</div></div></div>
  ${chCycle()}
  <div class="section"><div class="section-h"><h2>Verlauf</h2></div><div class="card">
   <div class="list">${[...(s.ps||[])].reverse().slice(0,8).map((p,i,arr)=>{const nx=arr[i-1];const L=nx?daysBetween(parseISO(p.start),parseISO(nx.start)):null;return`<div class="li"><span class="chip num">${p.start.split("-").reverse().slice(0,2).join(".")}</span><div class="main"><b class="num">${L?L+" Tage Zyklus":"aktueller Zyklus"}</b><span class="small muted">${p.end?"Periode "+(daysBetween(parseISO(p.start),parseISO(p.end))+1)+" Tage":"Ende nicht eingetragen"}</span></div><button class="x" data-act="cyc-del" data-v="${p.start}" aria-label="Löschen">${ICON.x}</button></div>`}).join("")||'<p class="small muted">Noch keine Einträge.</p>'}</div>
   <form data-form="cycle" class="stack" style="gap:10px;margin-top:12px;border-top:1px solid var(--line);padding-top:12px"><span class="flabel">Frühere Periode nachtragen</span>
    <div class="grid2"><div class="f"><label for="c-s">Beginn</label><input id="c-s" name="start" type="date" required max="${iso(d)}"></div><div class="f"><label for="c-e">Ende (optional)</label><input id="c-e" name="end" type="date" max="${iso(d)}"></div></div>
    <div><button class="btn sm" type="submit">Nachtragen</button></div></form></div></div>
  <p class="foot">Die Vorhersage ist eine Schätzung aus deinen bisherigen Zyklen. Sie ist nicht zur Verhütung geeignet. Deine Daten sind privat und nur für dich sichtbar.</p>`;
}
function vScreen(){
  const s=scr();const d=today();const y=iso(addDays(d,-1));const yl=s.log[y]||{};const L=s.limits;
  const last14=[...Array(14)].map((_,i)=>{const e=s.log[iso(addDays(d,i-14))];return e&&e.total!=null?+e.total:null});
  const bed=bedtimeMin();
  const st=(v,l)=>v==null||!l?"":v<=l?`<span class="chip ok">im Limit</span>`:`<span class="chip warn">+${Math.round(v-l)} min</span>`;
  const fld=(id,lbl,obj,k)=>`<div class="f"><label for="${id}">${lbl}</label><input id="${id}" name="${k}" type="number" min="0" step="5" value="${obj[k]!=null?esc(obj[k]):""}"></div>`;
  return`${demoBanner()}
  <div class="hero" style="margin-top:14px"><span class="label">Bildschirmzeit</span><h1>${yl.total!=null?`Gestern ${fmtH(yl.total)}`:"Handy im Griff"}</h1>
  <p class="muted">Tageslimit ${fmtH(L.total||0)}. Die App kann dein Handy nicht selbst sperren. Die echten Limits stellst du in den Handy-Einstellungen ein, die Anleitung mit deinen Werten steht unten.</p></div>
  <div class="section"><div class="grid2">
   <div class="card metric"><span class="label">Gestern gesamt</span><div class="v num">${yl.total!=null?Math.round(yl.total):"–"}<small>min</small></div>${st(yl.total,L.total)}</div>
   <div class="card metric"><span class="label">Social Media</span><div class="v num">${yl.social!=null?Math.round(yl.social):"–"}<small>min</small></div>${st(yl.social,L.social)}</div></div></div>
  ${chScreen()}
  <form data-form="screen-log" class="section card stack" style="gap:10px"><h3>Gestern eintragen</h3><p class="small muted">iPhone: Einstellungen → Bildschirmzeit → Alle Aktivitäten → Tag wählen. Android: Digital Wellbeing.</p>
   <div class="grid2">${fld("sl-t","Gesamt (min)",yl,"total")}${fld("sl-s","Social Media (min)",yl,"social")}${fld("sl-g","Spiele (min)",yl,"games")}${fld("sl-v","Video/Streaming (min)",yl,"video")}</div>
   <div><button class="btn primary" type="submit">Speichern</button></div></form>
  <form data-form="screen-limits" class="section card stack" style="gap:10px"><h3>Deine Limits pro Tag</h3>
   <div class="grid2">${fld("lim-t","Gesamt (min)",L,"total")}${fld("lim-s","Social Media (min)",L,"social")}${fld("lim-g","Spiele (min)",L,"games")}${fld("lim-v","Video (min)",L,"video")}</div>
   <div><button class="btn sm" type="submit">Limits speichern</button></div></form>
  <div class="section"><h2>Handyfreie Zeiten</h2><div class="card"><div class="list">
   <div class="li"><span class="chip num">${fmt(toMin(P().wake))}</span><div class="main"><b>Erste 30 min nach dem Aufstehen</b><span class="small muted">Erst Licht, Wasser, Frühstück. Dann Nachrichten.</span></div><span></span></div>
   <div class="li"><span class="chip">Lernen</span><div class="main"><b>Während Lern- und Zielblöcken</b><span class="small muted">Schon ein sichtbares Handy senkt die Konzentration. Anderer Raum.</span></div><span></span></div>
   <div class="li"><span class="chip num">${fmt(bed-60)}</span><div class="main"><b>Ab Runterfahren bis ${esc(P().wake)}</b><span class="small muted">Bildschirmlicht und Inhalte verzögern das Einschlafen.</span></div><span></span></div></div></div></div>
  <div class="section"><details class="card guide" open><summary>So stellst du die Limits auf dem Handy ein</summary><dl>
   <dt>iPhone: App-Limits</dt><dd>Einstellungen → Bildschirmzeit → App-Limits → Limit hinzufügen → „Soziale Netzwerke“ wählen → ${fmtH(L.social||60)}. Dasselbe für „Spiele“ (${fmtH(L.games||30)}) und „Unterhaltung“ (${fmtH(L.video||60)}).</dd>
   <dt>iPhone: Auszeit</dt><dd>Einstellungen → Bildschirmzeit → Auszeit → Geplant: ${fmt(bed-60)} bis ${esc(P().wake)}. Nur Telefon, Nachrichten und Wecker erlauben.</dd>
   <dt>iPhone: Fokus</dt><dd>Kontrollzentrum → Fokus → „Lernen“ anlegen. Während Lernblöcken einschalten, nur wichtige Kontakte erlauben.</dd>
   <dt>Android</dt><dd>Einstellungen → Digital Wellbeing & Jugendschutz → Dashboard → App auswählen → App-Timer. Unter „Schlafenszeitmodus“ ${fmt(bed-60)} bis ${esc(P().wake)} einstellen.</dd>
   <dt>Warum</dt><dd>Bei Jugendlichen und jungen Erwachsenen hängt viel Social Media (über ~3 h pro Tag) mit schlechterem Schlaf und mehr Stress zusammen. Feste Grenzen helfen mehr als Willenskraft.</dd></dl></details></div>`;
}

