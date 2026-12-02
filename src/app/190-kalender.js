/* ============ Kalender ============ */
let calMonth=null,calSel=null;
const CALT={race:["Wettkampf","var(--accent)"],pruefung:["Prüfung","var(--bad)"],praesentation:["Präsentation","var(--warn)"],event:["Termin","var(--swim)"],aufgabe:["Abgabe","var(--bike)"],goal:["Ziel","var(--bike)"],train:["Training","var(--run)"],cycle:["Periode","var(--run)"],shop:["Einkauf","var(--muted)"]};
function dayItems(d){const di=iso(d);const p=P();const out=[];
  if(p.raceDate===di&&p.mode!=="fitness")out.push({t:"race",l:p.raceName||"Wettkampf",prio:1});
  (S.tasks||[]).filter(t=>!t.done&&t.due===di&&!t.linkedEvent).forEach(t=>out.push({t:t.kind==="aufgabe"?"aufgabe":t.kind,l:t.title,prio:t.kind==="aufgabe"?2:1,tab:"lernen"}));
  eventsOn(d).forEach(e=>out.push({t:["pruefung","wettkampf"].includes(e.type)?(e.type==="wettkampf"?"race":"pruefung"):e.type==="vortrag"?"praesentation":"event",l:(e.time?e.time+" ":"")+e.title,prio:1}));
  (S.goals||[]).filter(g=>!g.done).forEach(g=>{if(g.due===di)out.push({t:"goal",l:"Ziel: "+g.title,prio:1});(g.milestones||[]).filter(m=>!m.done&&m.due===di).forEach(m=>out.push({t:"goal",l:"Etappe: "+m.t,prio:2}))});
  if(p.targetDate===di&&p.targetWeight)out.push({t:"goal",l:"Gewichtsziel "+p.targetWeight+" kg",prio:2});
  sessionsFor(d).filter(s=>s.sport!=="rest"&&s.sport!=="race").forEach(s=>out.push({t:"train",l:s.title+" · "+s.min+" min",prio:3,tab:"training"}));
  if(mod("cycle")){const cs=cycleStats();if(!cs.none){const inLog=cs.ps.some(x=>di>=x.start&&di<=(x.end||iso(addDays(parseISO(x.start),cs.plen-1))));const nd=daysBetween(cs.next,d);if(inLog||(nd>=0&&nd<cs.plen&&d>=today()))out.push({t:"cycle",l:inLog?"Periode":"Periode erwartet",prio:3})}}
  if(S.week&&S.week.planned&&S.week.shopDay===di)out.push({t:"shop",l:"Wocheneinkauf "+(S.week.shopTime||""),prio:3});
  return out.sort((a,b)=>a.prio-b.prio)}
function vKalender(){
  const t0=today();if(!calMonth)calMonth=new Date(t0.getFullYear(),t0.getMonth(),1);if(!calSel)calSel=iso(t0);
  const first=calMonth;const start=mondayOf(first);const cells=[];for(let i=0;i<42;i++){const x=addDays(start,i);if(i>=35&&x.getMonth()!==first.getMonth())break;cells.push(x)}
  const sel=parseISO(calSel);const its=dayItems(sel);
  const up=[];for(let i=0;i<60;i++){const x=addDays(t0,i);dayItems(x).filter(it=>it.prio===1).forEach(it=>up.push({d:x,it}))}
  return`<div class="hero" style="margin-top:14px"><span class="label">Kalender</span><h1>${MON[first.getMonth()]} ${first.getFullYear()}</h1></div>
  <div class="section"><div class="card cal">
   <div class="row" style="justify-content:space-between;margin-bottom:8px"><button class="iconbtn" data-act="cal-m" data-v="-1" aria-label="Vorheriger Monat">‹</button><button class="btn sm ghost" data-act="cal-today">Heute</button><button class="iconbtn" data-act="cal-m" data-v="1" aria-label="Nächster Monat">›</button></div>
   <div class="calgrid">${["Mo","Di","Mi","Do","Fr","Sa","So"].map(w=>`<span class="cw">${w}</span>`).join("")}
   ${cells.map(x=>{const di=iso(x);const it=dayItems(x);const top=it.find(y=>y.prio===1);const kinds=[...new Set(it.map(y=>y.t))].slice(0,4);
     return`<button class="cd2 ${x.getMonth()!==first.getMonth()?"out":""} ${di===iso(t0)?"today":""} ${di===calSel?"sel":""}" data-act="cal-day" data-v="${di}" aria-label="${x.getDate()}. ${MON[x.getMonth()]}${it.length?", "+it.length+" Einträge":""}"><b class="num">${x.getDate()}</b>${top?`<span class="cl" style="background:${CALT[top.t][1]}">${esc(top.l.replace(/^\d\d:\d\d /,""))}</span>`:""}<span class="dots">${kinds.map(k=>`<i style="background:${CALT[k][1]}"></i>`).join("")}</span></button>`}).join("")}</div>
   <div class="row small muted" style="gap:10px;margin-top:10px">${["race","pruefung","praesentation","event","train","goal"].map(k=>`<span><i class="lgd" style="background:${CALT[k][1]}"></i>${CALT[k][0]}</span>`).join("")}${mod("cycle")?`<span><i class="lgd" style="background:${CALT.cycle[1]}"></i>Periode</span>`:""}</div></div></div>
  <div class="section"><div class="section-h"><h2>${calSel===iso(t0)?"Heute":esc(dlong(sel))}</h2>${calSel===iso(t0)?`<button class="btn sm ghost" data-act="tab" data-v="heute">Tagesplan</button>`:""}</div>
   <div class="card">${its.length?`<div class="list">${its.map(it=>`<div class="li" style="grid-template-columns:auto 1fr auto"><i class="lgd" style="background:${CALT[it.t][1]};width:10px;height:10px"></i><div class="main"><b style="font-weight:${it.prio===1?700:500}">${esc(it.l)}</b><span class="small muted">${CALT[it.t][0]}</span></div>${it.tab?`<button class="btn sm ghost" data-act="tab" data-v="${it.tab}">Öffnen</button>`:"<span></span>"}</div>`).join("")}</div>`:`<p class="small muted">Nichts eingetragen.</p>`}
   <form data-form="cal-event" class="stack" style="gap:8px;margin-top:12px;border-top:1px solid var(--line);padding-top:12px"><div class="grid3"><div class="f" style="grid-column:span 2"><label for="ce-t">Wichtiges an diesem Tag</label><input id="ce-t" name="title" required placeholder="z. B. Zahnarzt, Klausur Bio"></div><div class="f"><label for="ce-tm">Uhrzeit</label><input id="ce-tm" name="time" type="time"></div></div>
    <div class="row"><select name="type" aria-label="Art" style="width:auto">${Object.entries(EVT).map(([k,v])=>`<option value="${k}" ${k==="termin"?"selected":""}>${v[0]}</option>`).join("")}</select><button class="btn primary" type="submit">Eintragen</button></div></form></div></div>
  ${chartCard("Konstanz","letzte 12 Wochen",heatmap())}
  <div class="section"><h2>Als Nächstes</h2><div class="card">${up.length?`<div class="list">${up.slice(0,12).map(({d,it})=>{const dl=daysBetween(t0,d);return`<button class="li linkrow" data-act="cal-day" data-v="${iso(d)}" style="grid-template-columns:64px 1fr auto"><span class="small num muted">${dl===0?"Heute":dl===1?"Morgen":WD[d.getDay()]+" "+d.getDate()+"."+(d.getMonth()+1)+"."}</span><div class="main"><b style="font-weight:600">${esc(it.l)}</b><span class="small muted">${CALT[it.t][0]}</span></div><span class="chip num">${dl===0?"heute":"in "+dl+" T."}</span></button>`}).join("")}</div>`:`<p class="small muted">In den nächsten 60 Tagen steht nichts Wichtiges an.</p>`}</div></div>`;
}


