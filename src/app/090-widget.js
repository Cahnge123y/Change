/* ============ Widget ============ */
function isWidget(){return location.hash==="#widget"}
function vWidget(){
  const d=today();const p=P();const items=timeline(d);const nm=nowMin();const w=toMin(p.wake);
  const nowN=nm<w-60?nm+1440:nm;const next=items.filter(i=>i.sort>=nowN-10).slice(0,3);
  const ev=eventsOn(d);const tm=eventsOn(addDays(d,1));const rd=readiness(d);const t=targets(d);const e=eaten(d);
  const sess=sessionsFor(d).filter(s=>s.sport!=="rest");const gs=goalsForDay(d);
  return`<div class="widget stack" style="gap:12px;margin-top:14px">
   <div class="row" style="justify-content:space-between"><div><span class="label">${esc(dlong(d))}</span><h1 style="font-size:24px">${p.name?"Hallo "+esc(p.name):"Dein Tag"}</h1></div>${ring(rd?rd.score:null)}</div>
   ${ev.concat(tm).map(x=>`<div class="alert warn"><div><h3>${daysBetween(d,parseISO(x.date))===0?"Heute":"Morgen"}${x.time?" "+esc(x.time):""}: ${esc(x.title)}</h3></div></div>`).join("")}
   <div class="card"><span class="label">Als Nächstes</span><ul class="tl" style="margin-top:6px">${next.map(i=>`<li class="k-${i.k}"><span class="t">${fmt(i.t)}</span><span class="dot"></span><div class="c"><b>${esc(i.title)}</b></div></li>`).join("")}</ul></div>
   <div class="grid3 keep3">
    <div class="card metric"><span class="label">Training</span><b class="small">${sess.length?esc(sess[0].title):"Ruhetag"}</b></div>
    <div class="card metric"><span class="label">kcal übrig</span><div class="v num" style="font-size:22px">${Math.max(0,t.kcal-e.kcal)}</div></div>
    <div class="card metric"><span class="label">Bett</span><div class="v num" style="font-size:22px">${fmt(bedtimeMin())}</div></div></div>
   ${gs.length?`<div class="card"><span class="label">Ziele heute</span><p class="small" style="margin-top:4px">${gs.map(x=>esc(x.g.title)).join(" · ")}</p></div>`:""}
   <a class="btn primary" href="#" data-act="widget-close" style="justify-content:center">Ganze App öffnen</a>
  </div>`;
}

