/* ============ Statistik: Überblick, Diagramme, Tabelle ============ */
let statRange=30;
const SCAT=[["swim","Schwimmen"],["bike","Rad"],["run","Laufen"],["strength","Kraft"],["other","Andere"]];
function catOf(sp){return["swim","bike","run","strength"].includes(sp)?sp:"other"}
let dsCache={};
function dayStats(d){const ck=iso(d);if(dsCache[ck])return dsCache[ck];return dsCache[ck]=dayStats0(d)}
function dayStats0(d){const di=iso(d);const h=S.health[di]||{};const tr={swim:0,bike:0,run:0,strength:0,other:0};let done=0,plan=0;
  sessionsFor(d).forEach((s,j)=>{if(s.sport==="rest")return;if(d<=today())plan++;const r=S.training[di+":"+j];if(r&&r.done){done++;tr[catOf(s.sport)]+=+r.min||s.min}});
  const k=(S.meals[di]||[]).reduce((a,m)=>a+(+m.kcal||0),0);
  let tm=0,tt=0;(S.trackers||[]).filter(t=>t.period==="tag").forEach(t=>{tt++;if(tMet(t,d))tm++});
  let gm=0;(S.goals||[]).forEach(g=>gm+=+((g.log||{})[di]||0));
  return{d,di,sleep:h.sleep??null,rhr:h.rhr??null,hrv:h.hrv??null,weight:h.weight??null,energy:h.energy??null,steps:h.steps??null,tr,trMin:Object.values(tr).reduce((a,b)=>a+b,0),done,plan,kcal:k||null,track:tt?tm/tt:null,goalMin:gm}}
function rangeDays(n,off=0){const out=[];for(let i=n-1;i>=0;i--)out.push(dayStats(addDays(today(),-i-off)));return out}
const avg=a=>{const b=a.filter(x=>x!=null);return b.length?b.reduce((s,x)=>s+x,0)/b.length:null};
const sum=a=>a.reduce((s,x)=>s+(x||0),0);
function bucket(days){if(days.length<=31)return days.map(x=>Object.assign({lab:x.d.getDate()+"."+(x.d.getMonth()+1)+".",short:WD[x.d.getDay()][0]},x));
  const out=[];for(let i=0;i<days.length;i+=7){const w=days.slice(i,i+7);const tr={};SCAT.forEach(([k])=>tr[k]=sum(w.map(x=>x.tr[k])));
    out.push({lab:"KW ab "+w[0].d.getDate()+"."+(w[0].d.getMonth()+1)+".",short:w[0].d.getDate()+".",sleep:avg(w.map(x=>x.sleep)),rhr:avg(w.map(x=>x.rhr)),hrv:avg(w.map(x=>x.hrv)),weight:avg(w.map(x=>x.weight)),energy:avg(w.map(x=>x.energy)),kcal:avg(w.map(x=>x.kcal)),tr,trMin:sum(w.map(x=>x.trMin)),done:sum(w.map(x=>x.done)),plan:sum(w.map(x=>x.plan))})}
  return out}
const nice2=v=>{if(v<=0)return 1;const p=Math.pow(10,Math.floor(Math.log10(v)));const f=v/p;return(f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*p};
const fmtN=(v,dec=0)=>v==null?"–":(dec?v.toFixed(dec):Math.round(v).toLocaleString("de-CH")).replace(".",dec?",":".");
/* Säulen (eine Reihe) mit optionaler Ziel-Linie */
function colChart(items,{key,unit="",dec=0,color="var(--c-acc)",target=null,targetLab="",h=150,yMax=null}){
  const W=340,padL=30,padR=8,padT=14,padB=22,iw=W-padL-padR,ih=h-padT-padB;const vals=items.map(x=>x[key]);const mx=yMax||nice2(Math.max(target||0,...vals.filter(v=>v!=null),1));
  const Y=v=>padT+ih*(1-v/mx);const bw=Math.min(22,iw/items.length*.62);const step=iw/items.length;
  let g="";[0,.5,1].forEach(f=>{const v=mx*f;g+=`<line x1="${padL}" x2="${W-padR}" y1="${Y(v)}" y2="${Y(v)}" class="grid"/><text x="${padL-6}" y="${Y(v)+3.5}" class="ax" text-anchor="end">${fmtN(v,mx<10?1:0)}</text>`});
  items.forEach((x,i)=>{const v=x[key];const cx=padL+step*i+step/2;
    if(v!=null&&v>0){const y=Y(v),bh=Y(0)-y,r=Math.min(4,bh);g+=`<path d="M${cx-bw/2} ${Y(0)}V${y+r}Q${cx-bw/2} ${y} ${cx-bw/2+r} ${y}H${cx+bw/2-r}Q${cx+bw/2} ${y} ${cx+bw/2} ${y+r}V${Y(0)}Z" fill="${color}"/>`}
    g+=`<rect x="${cx-step/2}" y="${padT}" width="${step}" height="${ih}" fill="transparent" data-tip="${esc(x.lab)}: ${v==null?"keine Daten":fmtN(v,dec)+" "+unit}"/>`;
    if(items.length<=10||i===0||i===items.length-1||i===Math.floor(items.length/2))g+=`<text x="${cx}" y="${h-6}" class="ax" text-anchor="middle">${esc(items.length<=10?x.short:x.lab.replace(/^KW ab /,""))}</text>`});
  if(target)g+=`<line x1="${padL}" x2="${W-padR}" y1="${Y(target)}" y2="${Y(target)}" class="ref"/><text x="${W-padR}" y="${Y(target)-4}" class="ax ref-t" text-anchor="end">${esc(targetLab)}</text>`;
  g+=`<line x1="${padL}" x2="${W-padR}" y1="${Y(0)}" y2="${Y(0)}" class="base"/>`;
  return`<svg viewBox="0 0 ${W} ${h}" class="viz" role="img">${g}</svg>`}
/* Gestapelte Säulen: Training nach Sportart */
function stackChart(items,h=170){
  const W=340,padL=30,padR=8,padT=12,padB=22,iw=W-padL-padR,ih=h-padT-padB;const mx=nice2(Math.max(...items.map(x=>x.trMin),30));const Y=v=>padT+ih*(1-v/mx);
  const step=iw/items.length,bw=Math.min(22,step*.62);let g="";
  [0,.5,1].forEach(f=>{const v=mx*f;g+=`<line x1="${padL}" x2="${W-padR}" y1="${Y(v)}" y2="${Y(v)}" class="grid"/><text x="${padL-6}" y="${Y(v)+3.5}" class="ax" text-anchor="end">${fmtN(v)}</text>`});
  items.forEach((x,i)=>{const cx=padL+step*i+step/2;let acc=0;const segs=SCAT.filter(([k])=>x.tr[k]>0);
    segs.forEach(([k],si)=>{const v=x.tr[k];const y0=Y(acc),y1=Y(acc+v);const top=si===segs.length-1;const gap=si>0?2:0;const hh=Math.max(0,y0-y1-gap);const y=y1;
      if(top){const r=Math.min(4,hh);g+=`<path d="M${cx-bw/2} ${y+hh}V${y+r}Q${cx-bw/2} ${y} ${cx-bw/2+r} ${y}H${cx+bw/2-r}Q${cx+bw/2} ${y} ${cx+bw/2} ${y+r}V${y+hh}Z" class="s-${k}"/>`}
      else g+=`<rect x="${cx-bw/2}" y="${y}" width="${bw}" height="${hh}" class="s-${k}"/>`;acc+=v});
    g+=`<rect x="${cx-step/2}" y="${padT}" width="${step}" height="${ih}" fill="transparent" data-tip="${esc(x.lab)}: ${x.trMin?SCAT.filter(([k])=>x.tr[k]).map(([k,l])=>l+" "+x.tr[k]+" min").join(", "):"kein Training"}"/>`;
    if(items.length<=10||i===0||i===items.length-1||i===Math.floor(items.length/2))g+=`<text x="${cx}" y="${h-6}" class="ax" text-anchor="middle">${esc(items.length<=10?x.short:x.lab.replace(/^KW ab /,""))}</text>`});
  g+=`<line x1="${padL}" x2="${W-padR}" y1="${Y(0)}" y2="${Y(0)}" class="base"/>`;
  return`<svg viewBox="0 0 ${W} ${h}" class="viz" role="img">${g}</svg><div class="legend">${SCAT.map(([k,l])=>`<span><i class="s-${k}"></i>${l}</span>`).join("")}</div>`}
/* Linie mit Normalbereich */
function lineChart(items,{key,unit="",dec=0,band=null,h=130,color="var(--c-acc)"}){
  const W=340,padL=30,padR=40,padT=12,padB=22,iw=W-padL-padR,ih=h-padT-padB;const pts=items.map((x,i)=>[i,x[key]]).filter(p=>p[1]!=null);
  if(pts.length<2)return`<p class="small muted">Noch zu wenig Daten. Trag ein paar Tage ein, dann erscheint hier dein Verlauf.</p>`;
  let mn=Math.min(...pts.map(p=>p[1])),mx=Math.max(...pts.map(p=>p[1]));if(band){mn=Math.min(mn,band[0]);mx=Math.max(mx,band[1])}const sp=(mx-mn)||1;mn-=sp*.15;mx+=sp*.15;
  const X=i=>padL+(items.length===1?iw/2:i*iw/(items.length-1)),Y=v=>padT+ih*(1-(v-mn)/(mx-mn));let g="";
  [mn+ (mx-mn)*.1,(mn+mx)/2,mx-(mx-mn)*.1].forEach(v=>{g+=`<line x1="${padL}" x2="${W-padR}" y1="${Y(v)}" y2="${Y(v)}" class="grid"/><text x="${padL-6}" y="${Y(v)+3.5}" class="ax" text-anchor="end">${fmtN(v,dec)}</text>`});
  if(band)g+=`<rect x="${padL}" y="${Y(band[1])}" width="${iw}" height="${Math.max(1,Y(band[0])-Y(band[1]))}" class="band"/>`;
  const line=pts.map((p,k)=>(k?"L":"M")+X(p[0]).toFixed(1)+" "+Y(p[1]).toFixed(1)).join(" ");
  g+=`<path d="${line} L${X(pts[pts.length-1][0])} ${padT+ih} L${X(pts[0][0])} ${padT+ih}Z" fill="${color}" opacity=".1"/><path d="${line}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
  const last=pts[pts.length-1];g+=`<circle cx="${X(last[0])}" cy="${Y(last[1])}" r="4.5" fill="${color}" stroke="var(--c-surf)" stroke-width="2"/><text x="${X(last[0])+8}" y="${Y(last[1])+4}" class="val">${fmtN(last[1],dec)}</text>`;
  const step=iw/Math.max(1,items.length-1);items.forEach((x,i)=>{const v=x[key];g+=`<rect x="${X(i)-step/2}" y="${padT}" width="${step}" height="${ih}" fill="transparent" data-tip="${esc(x.lab)}: ${v==null?"keine Daten":fmtN(v,dec)+" "+unit}"/>`;
    if(i===0||i===items.length-1||(items.length>2&&i===Math.floor(items.length/2)))g+=`<text x="${X(i)}" y="${h-6}" class="ax" text-anchor="${i===0?"start":i===items.length-1?"end":"middle"}">${esc(items.length<=10?x.short:x.lab.replace(/^KW ab /,""))}</text>`});
  return`<svg viewBox="0 0 ${W} ${h}" class="viz" role="img">${g}</svg>`}
/* Konstanz-Kalender (12 Wochen) */
function heatmap(){const end=today();const start=addDays(mondayOf(end),-77);let g="";const cs=13,gp=3,W=12*(cs+gp)+28,H=7*(cs+gp)+4;
  for(let w=0;w<12;w++)for(let dd=0;dd<7;dd++){const d=addDays(start,w*7+dd);if(d>end)continue;const s=dayStats(d);
    const score=(s.done>0?2:0)+(s.track!=null&&s.track>=.99?1:0)+((s.goalMin||0)>0?1:0)+(s.sleep!=null&&s.sleep>=sleepNeedH()-.5?1:0);
    const lvl=Math.min(4,score);g+=`<rect x="${28+w*(cs+gp)}" y="${dd*(cs+gp)}" width="${cs}" height="${cs}" rx="3.5" class="q${lvl}" data-tip="${dlong(d)}: ${[s.done?s.done+" Training":"",s.sleep!=null?fmtN(s.sleep,1)+" h Schlaf":"",s.track!=null?Math.round(s.track*100)+" % Tagesziele":"",s.goalMin?s.goalMin+" min Ziele":""].filter(Boolean).join(", ")||"nichts eingetragen"}"/>`}
  ["Mo","","Mi","","Fr","","So"].forEach((l,i)=>{if(l)g+=`<text x="0" y="${i*(cs+gp)+10}" class="ax">${l}</text>`});
  return`<svg viewBox="0 0 ${W} ${H}" class="viz heat" role="img">${g}</svg><div class="legend"><span class="muted small">weniger</span>${[0,1,2,3,4].map(q=>`<i class="q${q} sq"></i>`).join("")}<span class="muted small">mehr</span></div>`}
function hbars(rows,{unit=""}={}){if(!rows.length)return`<p class="small muted">Noch keine Daten.</p>`;
  return`<div class="hb">${rows.map(r=>`<div class="hb-r" data-tip="${esc(r.l)}: ${esc(r.tip||"")}"><span class="hb-l">${esc(r.l)}</span><div class="hb-t"><i style="width:${Math.max(2,Math.min(100,r.pct))}%;background:${r.col||"var(--c-acc)"}"></i>${r.goal!=null?`<b style="left:${Math.min(100,r.goal)}%"></b>`:""}</div><span class="hb-v num">${esc(r.v)}</span></div>`).join("")}</div>`}
function kpi(label,val,unitTxt,cur,prev,goodUp=true,dec=0){let dl="";if(cur!=null&&prev!=null&&Math.abs(cur-prev)>(dec?0.05:0.5)){const up=cur>prev;const good=up===goodUp;dl=`<span class="dl ${good?"g":"b"}">${up?"▲":"▼"} ${fmtN(Math.abs(cur-prev),dec)}</span>`}
  return`<div class="card kpi"><span class="label">${label}</span><div class="v num">${val}<small>${unitTxt}</small></div>${dl||`<span class="dl n">wie zuvor</span>`}</div>`}
function vStatistik(){
  const n=statRange;const cur=rangeDays(n),prev=rangeDays(n,n);const B=bucket(cur);
  const sTr=sum(cur.map(x=>x.done)),pTr=sum(prev.map(x=>x.done)),sMin=sum(cur.map(x=>x.trMin)),pMin=sum(prev.map(x=>x.trMin));
  const aSl=avg(cur.map(x=>x.sleep)),pSl=avg(prev.map(x=>x.sleep)),aEn=avg(cur.map(x=>x.energy)),pEn=avg(prev.map(x=>x.energy));
  const tq=avg(cur.map(x=>x.track)),ptq=avg(prev.map(x=>x.track));const plan=sum(cur.map(x=>x.plan));
  const need=sleepNeedH();const rb=avg(cur.map(x=>x.rhr)),hb=avg(cur.map(x=>x.hrv));const t=targets(today());
  const tw=parseFloat(P().targetWeight);
  const share=SCAT.map(([k,l])=>({k,l,m:sum(cur.map(x=>x.tr[k]))})).filter(x=>x.m>0);const tot=sum(share.map(x=>x.m))||1;
  const gs=(S.goals||[]).filter(g=>!g.done).map(g=>{const m=goalWeekMin(g);return{l:g.title,pct:m/(+g.minPerWeek||60)*100,v:m+"/"+(g.minPerWeek||60)+" min",tip:"diese Woche"}});
  const ex=(S.tasks||[]).filter(x=>!x.done&&x.kind!=="aufgabe").map(x=>{const r=readiness2(x);return{l:x.title,pct:r||0,v:r==null?"–":r+" %",col:r==null?"var(--c-muted)":r>=80?"var(--ok)":r>=50?"var(--warn)":"var(--bad)",tip:"bereit"}});
  return`<div class="hero" style="margin-top:14px"><span class="label">Statistik</span><h1>Dein Überblick</h1><p class="muted">Alles auf einen Blick. Tipp auf ein Diagramm, um genaue Werte zu sehen.</p></div>
  <div class="section"><div class="segtabs" role="tablist" aria-label="Zeitraum">${[[7,"7 Tage"],[30,"30 Tage"],[90,"90 Tage"]].map(([v,l])=>`<button role="tab" aria-selected="${statRange===v}" data-act="stat-range" data-v="${v}">${l}${v>7?lockMark("stats"):""}</button>`).join("")}</div></div>
  <div class="section"><div class="grid2 kpis">
   ${kpi("Trainings",sTr,plan?` / ${plan}`:"",sTr,pTr,true)}
   ${kpi("Trainingszeit",fmtN(sMin/60,1),"h",sMin/60,pMin/60,true,1)}
   ${kpi("Ø Schlaf",fmtN(aSl,1),"h",aSl,pSl,true,1)}
   ${kpi(tq!=null?"Tagesziele":"Ø Energie",tq!=null?Math.round(tq*100):fmtN(aEn,1),tq!=null?"%":"/5",tq!=null?tq*100:aEn,tq!=null&&ptq!=null?ptq*100:pEn,true,tq!=null?0:1)}
  </div><p class="small muted" style="margin-top:6px">▲▼ im Vergleich zu den ${n} Tagen davor.</p></div>
  <div class="section"><div class="card"><div class="section-h"><h2>Training</h2><span class="small muted">Minuten ${n>31?"pro Woche":"pro Tag"}</span></div>${stackChart(B)}
   ${share.length?`<div class="sharebar" role="img" aria-label="Anteil nach Sportart">${share.map(x=>`<i class="s-${x.k}" style="flex:${x.m}" data-tip="${x.l}: ${x.m} min (${Math.round(x.m/tot*100)} %)"></i>`).join("")}</div><p class="small muted">${share.map(x=>x.l+" "+Math.round(x.m/tot*100)+" %").join(" · ")}</p>`:""}</div></div>
  <div class="section"><div class="card"><div class="section-h"><h2>Schlaf</h2><span class="small muted">Stunden · Ziel ${fmtN(need,1)} h</span></div>${colChart(B,{key:"sleep",unit:"h",dec:1,target:need,targetLab:"Ziel "+fmtN(need,1)+" h",color:"var(--c-sleep)",yMax:Math.max(10,Math.ceil(need+1))})}</div></div>
  <div class="section"><div class="card"><div class="section-h"><h2>Konstanz</h2><span class="small muted">letzte 12 Wochen</span></div><p class="small muted" style="margin-bottom:8px">Je dunkler, desto mehr hast du an dem Tag geschafft: Training, Tagesziele, Lebensziele, genug Schlaf.</p>${heatmap()}</div></div>
  <div class="section"><div class="grid2 two">
   <div class="card"><h3>Ruhepuls</h3><p class="small muted">${rb?"Ø "+fmtN(rb)+" bpm":""}</p>${lineChart(B,{key:"rhr",unit:"bpm",color:"var(--c-heart)",h:120})}</div>
   <div class="card"><h3>HRV</h3><p class="small muted">${hb?"Ø "+fmtN(hb)+" ms":""}</p>${lineChart(B,{key:"hrv",unit:"ms",color:"var(--c-acc)",h:120})}</div></div>
   <p class="small muted" style="margin-top:6px">Zwei Diagramme statt einem: Ruhepuls und HRV haben unterschiedliche Skalen.</p></div>
  <div class="section"><div class="card"><div class="section-h"><h2>Essen</h2><span class="small muted">kcal ${n>31?"Ø pro Tag je Woche":"pro Tag"} · Ziel ${t.kcal}</span></div>${colChart(B,{key:"kcal",unit:"kcal",target:t.kcal,targetLab:"Ziel "+t.kcal,color:"var(--c-food)"})}</div></div>
  <div class="section"><div class="card"><div class="section-h"><h2>Gewicht</h2><span class="small muted">${tw>0?"Ziel "+fmtN(tw,1)+" kg":"kg"}</span></div>${lineChart(B,{key:"weight",unit:"kg",dec:1,band:tw>0?[tw-.3,tw+.3]:null,color:"var(--c-weight)"})}</div></div>
  <div class="section"><div class="card"><div class="section-h"><h2>Energie & Stimmung</h2><span class="small muted">1–5</span></div>${colChart(B,{key:"energy",unit:"/5",dec:1,color:"var(--c-energy)",yMax:5,h:120})}</div></div>
  ${gs.length?`<div class="section"><div class="card"><div class="section-h"><h2>Lebensziele</h2><span class="small muted">diese Woche</span></div>${hbars(gs)}</div></div>`:""}
  ${ex.length?`<div class="section"><div class="card"><div class="section-h"><h2>Prüfungen</h2><span class="small muted">wie gut vorbereitet</span></div>${hbars(ex)}</div></div>`:""}
  <div class="section"><details class="card"><summary>Alle Werte als Tabelle</summary><div class="tbl-wrap"><table class="tbl"><thead><tr><th>${n>31?"Woche":"Tag"}</th><th>Schlaf</th><th>Puls</th><th>HRV</th><th>Training</th><th>kcal</th><th>Energie</th></tr></thead><tbody>
   ${B.slice().reverse().map(x=>`<tr><td>${esc(x.lab)}</td><td class="num">${fmtN(x.sleep,1)}</td><td class="num">${fmtN(x.rhr)}</td><td class="num">${fmtN(x.hrv)}</td><td class="num">${x.trMin||"–"}</td><td class="num">${fmtN(x.kcal)}</td><td class="num">${fmtN(x.energy,1)}</td></tr>`).join("")}</tbody></table></div></details></div>`;
}
function weekMini(){const days=[...Array(7)].map((_,i)=>dayStats(addDays(mondayOf(today()),i)));const items=days.map(x=>Object.assign({lab:WDL[x.d.getDay()],short:WD[x.d.getDay()]},x));
  const tmin=sum(days.map(x=>x.trMin)),sl=avg(days.filter(x=>x.d<=today()).map(x=>x.sleep));
  return`<div class="section"><button class="card weekmini" data-act="goto" data-t="ich" data-v="statistik"><div class="row" style="justify-content:space-between;width:100%"><h3>Deine Woche</h3><span class="small muted">Alle Statistiken ›</span></div>
   <div class="grid2" style="width:100%"><div><span class="label">Training</span><div class="v num">${tmin}<small> min</small></div>${colChart(items,{key:"trMin",unit:"min",color:"var(--c-acc)",h:70})}</div>
   <div><span class="label">Schlaf</span><div class="v num">${fmtN(sl,1)}<small> h Ø</small></div>${colChart(items,{key:"sleep",unit:"h",dec:1,color:"var(--c-sleep)",h:70,yMax:10})}</div></div></button></div>`}
/* Tooltip für alle Diagramme */
(function(){let tip=null;function show(el,x,y){if(!tip){tip=document.createElement("div");tip.className="ttip";document.body.appendChild(tip)}tip.textContent=el.getAttribute("data-tip");tip.hidden=false;
  const w=tip.offsetWidth;tip.style.left=Math.max(8,Math.min(innerWidth-w-8,x-w/2))+"px";tip.style.top=Math.max(8,y-44)+"px";document.querySelectorAll(".tip-on").forEach(e=>e.classList.remove("tip-on"));el.classList.add("tip-on")}
  function hide(){if(tip)tip.hidden=true;document.querySelectorAll(".tip-on").forEach(e=>e.classList.remove("tip-on"))}
  document.addEventListener("pointermove",e=>{const el=e.target.closest&&e.target.closest("[data-tip]");if(el&&e.pointerType==="mouse")show(el,e.clientX,e.clientY);else if(e.pointerType==="mouse")hide()});
  document.addEventListener("pointerdown",e=>{const el=e.target.closest&&e.target.closest("[data-tip]");if(el&&e.pointerType!=="mouse")show(el,e.clientX,e.clientY);else if(!el)hide()});
  addEventListener("scroll",hide,{passive:true})})();

