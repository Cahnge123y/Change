/* ============ Fokus: Jetzt dran & Wochenrückblick mit Aufholplan ============ */
/* „Heute“ soll auf einen Blick sagen, was als Nächstes kommt (weniger Denken, mehr Tun),
   und Lebensziele sollen nicht still zurückfallen: Wer hinter dem Wochenplan liegt, bekommt einen
   konkreten Aufholvorschlag (Implementation Intentions: wann + wie lange). */
function nextCard(){if(S.demo)return"";const d=today();let items;try{items=timeline(d)}catch(e){return""}
  const p=P();const nm=nowMin();const w=toMin(p.wake)||420;const nowN=nm<w-60?nm+1440:nm;
  const cur=items.filter(i=>i.sort<=nowN&&i.sort+(+i.dur||0)>nowN&&i.k!=="sleep").slice(-1)[0];
  const nxt=items.filter(i=>i.sort>nowN).slice(0,2);if(!cur&&!nxt.length)return"";
  const inm=m=>{const x=m-nowN;return x<60?"in "+x+" min":"in "+Math.floor(x/60)+" h"+(x%60?" "+x%60+" min":"")};
  return`<div class="card nextc" aria-label="Jetzt dran">
   ${cur?`<div class="nx now"><span class="nx-l">Jetzt</span><b>${esc(cur.title)}</b>${cur.sub?`<span class="small muted">${esc(String(cur.sub).slice(0,70))}</span>`:""}</div>`:""}
   ${nxt.map((i,j)=>`<div class="nx"><span class="nx-l">${j===0?"Als Nächstes":"Danach"} · <span class="num">${fmt(i.t)}</span> <span class="muted">(${inm(i.sort)})</span></span><b>${esc(i.title)}</b></div>`).join("")}</div>`}
/* Lebensziele: Wochenstand */
function goalWeekStatus(g,d){d=d||today();const m=mondayOf(d);const done=goalWeekMin(g,d);const goal=+g.minPerWeek||60;
  const daysLeft=[];for(let i=0;i<7;i++){const x=addDays(m,i);if(iso(x)>iso(d)||(iso(x)===iso(d)&&nowMin()<toMin("20:30")))daysLeft.push(x)}
  let planned=0;daysLeft.forEach(x=>{if(iso(x)===iso(d)&&+((g.log||{})[iso(d)]||0)>0)return;const e=goalsForDay(x).find(y=>y.g===g);if(e)planned+=e.min});
  const gap=Math.max(0,goal-done-planned);const elapsed=Math.min(7,daysBetween(m,d)+1);
  return{done,goal,planned,gap,daysLeft,behind:gap>=10&&elapsed>=3,pct:Math.round(done/goal*100)}}
function catchupPlan(g){const st=goalWeekStatus(g);let rest=st.gap;const out={};const days=st.daysLeft.slice();const chunk=Math.max(15,Math.min(+g.sessionMin||30,45));
  for(let r=0;r<3&&rest>0;r++)for(const x of days){if(rest<=0)break;const di=iso(x);const add=Math.min(chunk,rest);out[di]=(out[di]||0)+add;rest-=add}
  return out}
function weekReviewCard(){if(S.demo||!mod("goals"))return"";const d=today();const gs=(S.goals||[]).filter(g=>!g.done);if(!gs.length)return"";
  const wd=d.getDay();let lastWeek="";
  if(wd===1){const ld=addDays(d,-1);const rows=gs.map(g=>{const s=goalWeekMin(g,ld);const goal=+g.minPerWeek||60;return{t:g.title,p:Math.round(s/goal*100),s,goal}});
    const avg=Math.round(rows.reduce((a,r)=>a+Math.min(100,r.p),0)/rows.length);
    lastWeek=`<p class="small"><b>Letzte Woche: ${avg} % deiner Zielzeit.</b> ${avg>=90?"Stark – genau so weiter!":avg>=60?"Solide. Ein Termin mehr pro Woche macht den Unterschied.":"Neue Woche, neuer Start – plane die erste Einheit gleich heute."}</p>`}
  const behind=gs.map(g=>({g,st:goalWeekStatus(g)})).filter(x=>x.st.behind&&!(x.g.catchup&&x.g.catchup._w===iso(mondayOf(d))));
  if(!behind.length&&!lastWeek)return"";
  return`<div class="card wr"><div class="row" style="justify-content:space-between"><h3>Lebensziele diese Woche</h3><button class="btn sm ghost" data-act="tab" data-v="ziele">Ziele</button></div>${lastWeek}
   ${behind.map(({g,st})=>{const plan=catchupPlan(g);const txt=Object.entries(plan).map(([di,m])=>WD[parseISO(di).getDay()]+" "+m+" min").join(", ");
     return`<div class="wr-g"><div class="row" style="justify-content:space-between"><b>${esc(g.title)}</b><span class="small num">${st.done}/${st.goal} min</span></div>
     <div class="meter" aria-hidden="true"><i style="width:${Math.min(100,st.pct)}%"></i></div>
     <p class="small muted">Es fehlen ${st.gap} min. Vorschlag: ${esc(txt||"nächste Woche etwas mehr einplanen")}.</p>
     ${txt?`<button class="btn sm primary" data-act="catchup" data-v="${esc(g.id)}">Aufholen einplanen</button>`:""}</div>`}).join("")}</div>`}
/* Aufhol-Minuten fliessen in den Tagesplan ein */
{const _g=goalsForDay;goalsForDay=function(d){const base=_g(d);if(!mod("goals"))return base;const di=iso(d);
  (S.goals||[]).forEach(g=>{const c=g.catchup&&g.catchup[di];if(c&&!g.done){const ex=base.find(x=>x.g===g);if(ex)ex.min=(+ex.min||0)+c;else base.push({g,min:c})}});return base}}
document.addEventListener("click",e=>{const b=e.target.closest('[data-act="catchup"]');if(!b)return;const g=(S.goals||[]).find(x=>x.id===b.dataset.v);if(!g)return;
  const plan=catchupPlan(g);g.catchup=Object.assign({_w:iso(mondayOf(today()))},plan);commit();toast("Eingeplant – du schaffst das!")});
