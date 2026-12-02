/* ============ Meine Ziele: Schwerpunkte, eigene Tagesziele, eigene Zahlen ============ */
const FOCI={
 fit:["Fitter werden","fitness"],wettkampf:["Für einen Wettkampf trainieren","race"],abnehmen:["Gewicht verlieren","weight"],muskeln:["Muskeln aufbauen","muscle"],
 essen:["Gesünder essen","food"],schlaf:["Besser schlafen","sleep"],schule:["Schule & Lernen","mod:school"],handy:["Weniger Handy","mod:screen"],
 erholung:["Mehr Freizeit & Erholung","mod:freetime"],stress:["Weniger Stress","stress"],hobby:["Neues lernen & Hobbys","mod:goals"],zyklus:["Meinen Zyklus verstehen","mod:cycle"],stil:["Mein Stil","mod:look"]};
const TPRE=[{name:"Wasser trinken",target:2,unit:"l",step:.25,dir:"min",period:"tag",f:["essen","abnehmen","fit"]},
 {name:"Gemüse & Obst",target:5,unit:"Portionen",step:1,dir:"min",period:"tag",f:["essen","abnehmen"]},
 {name:"Schritte",target:8000,unit:"Schritte",step:1000,dir:"min",period:"tag",f:["fit","abnehmen"]},
 {name:"Süsses",target:1,unit:"Portion",step:1,dir:"max",period:"tag",f:["abnehmen","essen"]},
 {name:"Draussen sein",target:30,unit:"min",step:10,dir:"min",period:"tag",f:["erholung","schlaf","stress"]},
 {name:"Atmen / Meditation",target:10,unit:"min",step:5,dir:"min",period:"tag",f:["stress","schlaf"]},
 {name:"Lesen",target:20,unit:"min",step:10,dir:"min",period:"tag",f:["hobby","schule"]},
 {name:"Pünktlich ins Bett",target:1,unit:"×",step:1,dir:"min",period:"tag",f:["schlaf"]},
 {name:"Krafttraining",target:2,unit:"×",step:1,dir:"min",period:"woche",f:["muskeln","fit"]},
 {name:"Zeit mit Freunden",target:2,unit:"×",step:1,dir:"min",period:"woche",f:["erholung"]}];
let editTracker=null,editGoal=null;
function trk(){S.trackers=S.trackers||[];S.trackLog=S.trackLog||{};return S.trackers}
function tVal(t,d){const L=S.trackLog||{};if(t.period==="woche"){const m=mondayOf(d);let s=0;for(let i=0;i<7;i++){s+=+(((L[iso(addDays(m,i))]||{})[t.id])||0)}return s}
  if(/^schritte$/i.test(t.name)){const h=hval(iso(d),"steps");const own=+(((L[iso(d)]||{})[t.id])||0);return Math.max(own,h||0)}
  return +(((L[iso(d)]||{})[t.id])||0)}
function tMet(t,d){const v=tVal(t,d);return t.dir==="max"?v<=t.target:v>=t.target}
function tStreak(t){if(t.period!=="tag")return 0;let n=0;let d=today();if(!tMet(t,d))d=addDays(d,-1);
  for(let i=0;i<365;i++){const di=iso(d);if(!(S.trackLog||{})[di]&&t.dir==="max")break;if(!tMet(t,d))break;n++;d=addDays(d,-1)}return n}
function nfmt(v){return Number.isInteger(v)?v.toLocaleString("de-CH"):String(Math.round(v*100)/100).replace(".",",")}
function trackerRow(t){const d=today();const v=tVal(t,d);const pct=t.dir==="max"?(v<=t.target?100:Math.max(0,100-(v-t.target)/t.target*100)):Math.min(100,v/t.target*100);const met=tMet(t,d);const st=tStreak(t);
  return`<div class="trk"><div class="row" style="justify-content:space-between;flex-wrap:nowrap;gap:8px"><div style="min-width:0"><b>${esc(t.name)}</b><span class="small muted num" style="display:block">${nfmt(v)} ${t.dir==="max"?"von max. ":"/ "}${nfmt(t.target)} ${esc(t.unit)}${t.period==="woche"?" diese Woche":""}${st>1?` · ${st} Tage in Folge`:""}</span></div>
   <div class="row" style="gap:6px;flex-wrap:nowrap"><button class="btn sm" data-act="trk" data-v="${t.id}" data-n="-1" aria-label="${esc(t.name)} weniger">−</button><button class="btn sm ${met&&t.dir!=="max"?"":"primary"}" data-act="trk" data-v="${t.id}" data-n="1" aria-label="${esc(t.name)} mehr">+${nfmt(t.step)}</button></div></div>
   <div class="meter" style="margin-top:6px"><i style="width:${pct}%;background:${t.dir==="max"&&!met?"var(--bad)":met?"var(--ok)":"var(--accent)"}"></i></div></div>`}
function focusSuggestions(){
  const p=P();const f=p.focus||[];const out=[];const has=n=>trk().some(t=>t.name===n);
  f.forEach(k=>{const a=(FOCI[k]||[])[1];
    if(a==="fitness"&&p.mode!=="fitness")out.push([`Trainingsplan auf „Fitter werden“ umstellen`,"focus-fit"]);
    if(a==="race"&&!p.raceDate)out.push(["Wettkampf und Datum im Profil eintragen","open-profile"]);
    if(a==="weight"&&!p.targetWeight)out.push(["Zielgewicht und Datum festlegen","open-profile"]);
    if(a==="muscle"&&p.goal!=="aufbauen")out.push(["Kalorien auf Muskelaufbau stellen (+250 kcal)","focus-muscle"]);
    if(a==="sleep")out.push([`Bettzeit ${fmt(bedtimeMin())} – Schlafbedarf im Profil anpassen`,"open-profile"]);
  });
  TPRE.filter(x=>x.f.some(z=>f.includes(z))&&!has(x.name)).slice(0,4).forEach(x=>out.push([`Tagesziel „${x.name}“ hinzufügen (${nfmt(x.target)} ${x.unit}${x.period==="woche"?"/Woche":""})`,"trk-preset",x.name]));
  return out;
}
function vMeine(){
  const p=P();const f=p.focus||[];const T=trk();const sug=focusSuggestions();const t=targets(today());
  const ed=editTracker?T.find(x=>x.id===editTracker):null;
  return`${demoBanner()}
  <div class="hero" style="margin-top:14px"><span class="label">Meine Ziele</span><h1>Was ist dir wichtig?</h1><p class="muted">Wähle deine Schwerpunkte und stell deine eigenen Ziele ein. Die App richtet Tagesplan, Startseite und Coach danach aus.</p></div>
  <div class="section"><h2>Schwerpunkte</h2><div class="card stack" style="gap:10px"><div class="days wide">${Object.entries(FOCI).map(([k,v])=>`<label><input type="checkbox" data-act="focus" value="${k}" ${f.includes(k)?"checked":""}><span>${v[0]}</span></label>`).join("")}</div>
   ${sug.length?`<div><span class="label">Passt dazu</span><div class="list">${sug.map(s=>`<div class="li" style="grid-template-columns:1fr auto;padding:8px 0"><span class="small">${esc(s[0])}</span><button class="btn sm" data-act="${s[1]}" ${s[2]?`data-v="${esc(s[2])}"`:""}>Machen</button></div>`).join("")}</div></div>`:""}</div></div>
  <div class="section"><div class="section-h"><h2>Eigene Tagesziele</h2><span class="small muted">erscheinen auf der Startseite</span></div>
   <div class="card stack" style="gap:14px">${T.length?T.map(x=>`<div>${trackerRow(x)}<div class="row" style="gap:6px;margin-top:4px"><button class="btn sm ghost" data-act="trk-edit" data-v="${x.id}">Bearbeiten</button><button class="btn sm ghost" data-act="trk-del" data-v="${x.id}">Löschen</button></div></div>`).join(""):`<p class="small muted">Noch keine. Wähl eine Vorlage oder erstell dein eigenes, zum Beispiel „2 l Wasser“ oder „max. 1 Süssigkeit“.</p>`}</div>
   <form data-form="tracker" id="trk-form" class="card stack" style="gap:10px;margin-top:10px"><h3>${ed?"Tagesziel bearbeiten":"Neues Tagesziel"}</h3>
    ${ed?"":`<div class="row" style="gap:6px">${TPRE.filter(x=>!T.some(t=>t.name===x.name)).slice(0,6).map(x=>`<button type="button" class="btn sm" data-act="trk-preset" data-v="${esc(x.name)}">${esc(x.name)}</button>`).join("")}</div>`}
    <div class="grid2"><div class="f"><label for="tr-n">Was?</label><input id="tr-n" name="name" required value="${esc(ed?ed.name:"")}" placeholder="z. B. Vokabeln lernen"></div>
    <div class="f"><label for="tr-dir">Art</label><select id="tr-dir" name="dir"><option value="min" ${ed&&ed.dir==="max"?"":"selected"}>mindestens</option><option value="max" ${ed&&ed.dir==="max"?"selected":""}>höchstens</option></select></div>
    <div class="f"><label for="tr-t">Ziel</label><input id="tr-t" name="target" type="text" inputmode="decimal" required value="${ed?ed.target:""}" placeholder="2"></div>
    <div class="f"><label for="tr-u">Einheit</label><input id="tr-u" name="unit" value="${esc(ed?ed.unit:"")}" placeholder="l, min, ×, Seiten"></div>
    <div class="f"><label for="tr-s">Schritt pro Tipp</label><input id="tr-s" name="step" type="text" inputmode="decimal" value="${ed?ed.step:1}"></div>
    <div class="f"><label for="tr-p">Zeitraum</label><select id="tr-p" name="period"><option value="tag" ${ed&&ed.period==="woche"?"":"selected"}>pro Tag</option><option value="woche" ${ed&&ed.period==="woche"?"selected":""}>pro Woche</option></select></div></div>
    <div class="row"><button class="btn primary" type="submit">${ed?"Speichern":"Hinzufügen"}</button>${ed?`<button class="btn ghost" type="button" data-act="trk-cancel">Abbrechen</button>`:""}</div></form></div>
  ${chTrackers()}
  <form data-form="numbers" class="section card stack" style="gap:10px"><h2>Deine Zahlen</h2><p class="small muted">Leer lassen heisst: Die App rechnet automatisch. Eigene Werte haben Vorrang.</p>
   <div class="grid2">
    <div class="f"><label for="nu-k">Kalorien pro Tag (ohne Training)</label><input id="nu-k" name="kcalOverride" type="number" min="0" step="50" value="${esc(p.kcalOverride||"")}" placeholder="auto: ${Math.round((t.kcal-t.train)/10)*10}"></div>
    <div class="f"><label for="nu-p">Protein (g)</label><input id="nu-p" name="proteinOverride" type="number" min="0" step="5" value="${esc(p.proteinOverride||"")}" placeholder="auto: ${t.protein}"></div>
    <div class="f"><label for="nu-s">Schlaf (h)</label><input id="nu-s" name="sleepNeed" type="text" inputmode="decimal" value="${esc(p.sleepNeed||"")}" placeholder="auto: ${sleepNeedH()}"></div>
    <div class="f"><label for="nu-w">Training pro Woche (h)</label><input id="nu-w" name="weeklyHours" type="text" inputmode="decimal" value="${esc(p.weeklyHours||"")}"></div>
    <div class="f"><label for="nu-f">Freizeit Werktag (min)</label><input id="nu-f" name="freeMin" type="number" min="0" step="15" value="${esc(p.freeMin||60)}"></div>
    <div class="f"><label for="nu-fl">Lernblock (min)</label><input id="nu-fl" name="focusLen" type="number" min="15" max="90" step="5" value="${esc(p.focusLen||45)}"></div></div>
   <p class="small muted">Sicherheitsgrenze: Die App geht nie unter die Energiemenge, die dein Körper für Gesundheit und Training braucht (${Math.round(30*p.weightKg*(p.sex==="m"?.82:.75))} kcal + Training).</p>
   <div><button class="btn primary" type="submit">Speichern</button></div></form>`;
}

