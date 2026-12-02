/* ============ Belohnungen: 🔥 Flamme (Streak), Auszeichnungen, Monats-Challenges ============ */
/* Flamme: jeder Tag, an dem du etwas einträgst oder erledigst (Essen, Training, Schritte, Schlaf, Aufgabe, Challenge …).
   Fair statt Druck: Pro Kalenderwoche darf ein Tag fehlen, ohne dass die Flamme ausgeht (Pause-Joker).
   Heute zählt erst, wenn du etwas getan hast – bis Mitternacht bleibt die Flamme von gestern stehen. */
let lastUserAct=0;["pointerdown","keydown","submit","touchstart"].forEach(ev=>document.addEventListener(ev,()=>{lastUserAct=Date.now()},true));
function markActive(){try{if(!S||S.demo||Date.now()-lastUserAct>4000)return;S.active=S.active||{};S.active[iso(today())]=1}catch(e){}}
{const _c=commit;commit=function(){markActive();return _c.apply(this,arguments)}}
let rwKey="",rwAct=null,rwTrain=null,rwStreak=null;
function rwIndex(){const k=[S&&S.savedAt||0,...["training","meals","health","acts","active"].map(x=>Object.keys(S&&S[x]||{}).length),(S&&S.challenges||[]).length].join(":");
  if(k===rwKey&&rwAct)return;rwKey=k;rwStreak=null;const A=new Set(),Tr=new Set();
  Object.keys(S.active||{}).forEach(d=>A.add(d));Object.keys(S.meals||{}).forEach(d=>{if((S.meals[d]||[]).length)A.add(d)});
  Object.keys(S.acts||{}).forEach(d=>{if((S.acts[d]||[]).length){A.add(d);Tr.add(d)}});Object.keys(S.health||{}).forEach(d=>{const h=S.health[d];if(h&&Object.keys(h).length)A.add(d)});
  Object.keys(S.training||{}).forEach(k=>{if(S.training[k]&&S.training[k].done){const d=k.slice(0,10);A.add(d);Tr.add(d)}});
  (S.challenges||[]).forEach(c=>Object.keys(c.m||{}).forEach(d=>A.add(d)));rwAct=A;rwTrain=Tr}
function activeOn(di){if(!S)return false;rwIndex();return rwAct.has(di)}
function trainedOn(di){rwIndex();return rwTrain.has(di)}
function streakInfo(){if(!S)return{n:0,today:false,best:0,joker:[],jokerThisWeek:false};rwIndex();if(rwStreak&&rwStreak.day===iso(today()))return rwStreak;const td=today();let d=activeOn(iso(td))?td:addDays(td,-1);let n=0,jokerUsed={},usedJ=[];
  for(let i=0;i<800;i++){const di=iso(d);if(activeOn(di)){n++}else{const wk=iso(mondayOf(d));if((n>0||di===iso(addDays(td,-1)))&&!jokerUsed[wk]&&activeOn(iso(addDays(d,-1)))){jokerUsed[wk]=1;usedJ.push(di)}else break}d=addDays(d,-1)}
  const today_=activeOn(iso(td));const best=Math.max(n,+(S&&S.streakBest)||0);
  if(S&&!S.demo&&best>(+S.streakBest||0))S.streakBest=best;
  rwStreak={n,today:today_,best,joker:usedJ,jokerThisWeek:usedJ.some(x=>x>=iso(mondayOf(td))),day:iso(td)};return rwStreak}
const FLAME_MS=[3,7,14,30,60,100,200,365];
/* Auszeichnungen */
function trainDays(from,to){let n=0;for(let d=parseISO(from);iso(d)<=to;d=addDays(d,1))if(trainedOn(iso(d)))n++;return n}
function totalTrainings(){let n=0;Object.values(S.training||{}).forEach(r=>{if(r&&r.done)n++});Object.values(S.acts||{}).forEach(L=>n+=(L||[]).length);return n}
function bestWeekRun(per){let best=0,run=0;const mon=mondayOf(today());for(let w=11;w>=0;w--){const a=addDays(mon,-7*w);const c=trainDays(iso(a),iso(addDays(a,6)));if(c>=per){run++;best=Math.max(best,run)}else if(w>0)run=0}return best}
function maxSleepRun(){let best=0,run=0;for(let i=60;i>=0;i--){const di=iso(addDays(today(),-i));const s=(S.health[di]||{}).sleep;if(s&&s>=sleepNeedH()-.5){run++;best=Math.max(best,run)}else run=0}return best}
function maxSteps(){let m=0;Object.values(S.health||{}).forEach(h=>{if(h&&+h.steps>m)m=+h.steps});return m}
function mealDays(){return Object.keys(S.meals||{}).filter(k=>(S.meals[k]||[]).length).length}
function wonChallenges(){return(S.challenges||[]).filter(c=>{try{return chStat(c).won}catch(e){return false}}).length}
const BADGES=[
 {id:"first",e:"🌱",t:"Erster Schritt",d:"Dein erster Eintrag in Change.",p:()=>[Object.keys(S.active||{}).length||mealDays()?1:0,1]},
 {id:"flame3",e:"🔥",t:"Funke",d:"3 Tage am Stück aktiv.",p:()=>[streakInfo().best,3]},
 {id:"flame7",e:"🔥",t:"Wochen-Flamme",d:"7 Tage am Stück aktiv.",p:()=>[streakInfo().best,7]},
 {id:"flame30",e:"🔥",t:"Monats-Feuer",d:"30 Tage am Stück aktiv.",p:()=>[streakInfo().best,30]},
 {id:"flame100",e:"☄️",t:"Unaufhaltbar",d:"100 Tage am Stück aktiv.",p:()=>[streakInfo().best,100]},
 {id:"train10",e:"💪",t:"10 Trainings",d:"10 Trainings oder Aktivitäten erledigt.",p:()=>[totalTrainings(),10]},
 {id:"train50",e:"🏋️",t:"50 Trainings",d:"50 Trainings oder Aktivitäten erledigt.",p:()=>[totalTrainings(),50]},
 {id:"week3",e:"📅",t:"Drei pro Woche",d:"In einer Woche an 3 Tagen trainiert.",p:()=>[bestWeekRun(3)?3:Math.min(2,trainDays(iso(mondayOf(today())),iso(today()))),3]},
 {id:"month3",e:"🗓️",t:"Monats-Profi",d:"4 Wochen hintereinander je 3× trainiert.",p:()=>[bestWeekRun(3),4]},
 {id:"sleep7",e:"😴",t:"Schlaf-Champion",d:"7 Nächte hintereinander genug geschlafen.",p:()=>[maxSleepRun(),7]},
 {id:"steps10k",e:"👟",t:"10'000 Schritte",d:"An einem Tag 10'000 Schritte geschafft.",p:()=>[Math.min(10000,maxSteps()),10000]},
 {id:"meals7",e:"🥗",t:"Ess-Tagebuch",d:"An 7 Tagen Essen eingetragen.",p:()=>[mealDays(),7]},
 {id:"chall1",e:"🏆",t:"Challenge geschafft",d:"Deine erste Challenge gewonnen.",p:()=>[wonChallenges(),1]},
 {id:"chall5",e:"🥇",t:"Challenge-Profi",d:"5 Challenges gewonnen.",p:()=>[wonChallenges(),5]},
 {id:"race",e:"🏅",t:"Finisher",d:"Deinen Wettkampf geschafft.",p:()=>{const ev=P().event;return[ev&&ev.date&&ev.date<=iso(today())?1:0,1]}},
 {id:"gold",e:"⭐",t:"Gold-Level",d:"700 Challenge-Punkte gesammelt.",p:()=>[Math.min(700,chPoints()),700]}];
function badgeState(){S.badges=S.badges||{};return S.badges}
function checkBadges(silent){if(!S||S.demo)return[];const st=badgeState();const neu=[];BADGES.forEach(b=>{if(st[b.id])return;let v=[0,1];try{v=b.p()}catch(e){}if(v[0]>=v[1]){st[b.id]=iso(today());neu.push(b)}});
  if(neu.length&&!silent){save();setTimeout(()=>{toast((neu.length===1?"🏅 "+T("Neue Auszeichnung:")+" "+T(neu[0].t):"🏅 "+neu.length+" "+T("neue Auszeichnungen")));try{celebrate()}catch(_){}},400)}return neu}
/* Flamme-Meilensteine feiern (einmal) */
function checkFlame(){if(!S||S.demo)return;const s=streakInfo();S.flameSeen=S.flameSeen||0;const m=FLAME_MS.filter(x=>s.n>=x).pop()||0;if(m>S.flameSeen){S.flameSeen=m;save();setTimeout(()=>{toast("🔥 "+m+" "+T("Tage am Stück – stark!"));try{celebrate()}catch(_){}},600)}}
/* Kopfzeile: Flamme immer sichtbar */
function flameChip(){const el=document.getElementById("flame");const s=S&&!S.demo?streakInfo():{n:0,today:false};
  if(!el){const wx=document.getElementById("wx");if(!wx)return;wx.insertAdjacentHTML("beforebegin",`<button type="button" id="flame" class="flame" data-act="flame-open" aria-label="Flamme"></button>`);return flameChip()}
  el.innerHTML=`<span aria-hidden="true">${s.n?"🔥":"🌑"}</span><b class="num">${s.n}</b>`;el.classList.toggle("dim",!s.today);el.title=s.today?T("Heute schon aktiv"):T("Trag heute etwas ein, damit die Flamme weiterbrennt")}
{const _r=render;render=function(){_r.apply(this,arguments);try{flameChip()}catch(e){}if(S&&!S.demo){checkFlame();checkBadges()}}}
/* Monats-Challenges: 3× pro Woche über 4 Wochen, 30 Tage aktiv */
CH_CAT.push({k:"train3w",e:"🗓️",t:"4 Wochen je 3× trainieren",kind:"weekly",per:3,d:28,g:12,test:di=>chMove(di)>0,how:"Jede Woche an 3 Tagen trainieren – 4 Wochen lang. Trainings und Aktivitäten zählen automatisch."},
 {k:"move30",e:"📆",t:"30 Tage: an 20 Tagen 30 min Bewegung",kind:"count",d:30,g:20,test:di=>chMove(di)>=30||((S.health[di]||{}).steps||0)>=8000,how:"Ein Tag zählt mit 30 Minuten Training/Aktivität oder 8'000 Schritten."});
{const _s=chStat;chStat=function(c){const D=chDef(c);if(D.kind!=="weekly")return _s(c);const end=chEnd(c);const td=iso(today());const L=[];let dayN=0;const W=Math.ceil(c.d/7);const per=D.per||3;let val=0;const weeks=[];
  for(let w=0;w<W;w++){let k=0;for(let i=0;i<7;i++){const di=iso(addDays(parseISO(c.s),w*7+i));if(di>td)break;if(w*7+i<c.d){dayN++;const ok=!!D.test(di);if(ok)k++;L.push([di,ok])}}weeks.push(k);val+=Math.min(per,k)}
  const goal=W*per;const won=val>=goal;const over=td>end;const pts=Math.min(val,goal)*10+(won?50:0);
  return{D,goal,val,won,over,lost:over&&!won,pts,dayN,end,L,todayOk:L.length&&L[L.length-1][0]===td?L[L.length-1][1]:false,weeks}}}
/* Belohnungs-Ansicht oben in Challenges */
function rewardsTop(){const s=streakInfo();const st=badgeState();const got=BADGES.filter(b=>st[b.id]);
  const days=[...Array(7)].map((_,i)=>{const d=addDays(today(),i-6);const di=iso(d);const a=activeOn(di);const j=s.joker.includes(di);return`<div class="fd"><span class="fdot ${a?"on":j?"j":""}" aria-hidden="true">${a?"🔥":j?"💤":""}</span><small>${WD[d.getDay()]}</small></div>`}).join("");
  return`<div class="section" id="rewards"><div class="card stack" style="gap:12px">
   <div class="row" style="gap:14px;align-items:center"><div class="bigflame ${s.today?"":"dim"}" aria-hidden="true">🔥</div><div style="min-width:0;flex:1"><div class="num" style="font-size:32px;font-weight:800;line-height:1">${s.n} <small style="font-size:15px;font-weight:600">${s.n===1?"Tag":"Tage"}</small></div><p class="small muted">${s.today?"Heute schon aktiv – die Flamme brennt.":s.n?"Trag heute noch etwas ein, damit sie weiterbrennt.":"Trag heute etwas ein und zünde deine Flamme an."}</p><p class="small muted"><span>Rekord:</span> <b class="num">${s.best}</b> · <span>${s.jokerThisWeek?"Pause-Joker diese Woche gebraucht":"1 Pause-Tag pro Woche ist erlaubt"}</span></p></div></div>
   <div class="fweek">${days}</div>
   <details class="guide"><summary>Was hat gezählt?</summary><div class="list">${[...Array(10)].map((_,i)=>{const d=addDays(today(),-i);const di=iso(d);const r=dayReasons(di);const j=s.joker.includes(di);
     return`<div class="li" style="grid-template-columns:auto 1fr;padding:6px 0"><span class="small num" style="min-width:64px">${WD[d.getDay()]} ${di.slice(8)}.${di.slice(5,7)}.</span><span class="small ${r.length?"":"muted"}">${r.length?"🔥 "+r.map(x=>esc(T(x))).join(" · "):j?"💤 "+esc(T("Pause-Joker (zählt nicht als Unterbruch)")):i===0?esc(T("Heute noch nichts – trag etwas ein")):esc(T("Nichts eingetragen"))}</span></div>`}).join("")}</div>
   <p class="small muted">Es zählt jeder Tag, an dem du etwas einträgst oder erledigst: Essen, Training, Aktivität, Schritte/Schlaf/Gewicht, Challenge abhaken oder eine andere Eingabe. Nur die App öffnen zählt nicht. Pro Woche darf ein Tag fehlen.</p></details></div></div>
  <div class="section"><div class="section-h"><h2>🏅 Auszeichnungen</h2><span class="small muted num">${got.length}/${BADGES.length}</span></div>
   <div class="badges">${BADGES.map(b=>{let v=[0,1];try{v=b.p()}catch(e){}const ok=!!st[b.id];const pct=Math.min(100,Math.round(v[0]/v[1]*100));
     return`<div class="badge ${ok?"ok":""}" title="${esc(T(b.d))}"><div class="be" aria-hidden="true">${b.e}</div><b>${esc(b.t)}</b><small>${esc(b.d)}</small>${ok?`<span class="small muted num">${st[b.id].split("-").reverse().slice(0,2).join(".")}</span>`:`<div class="meter" aria-label="${pct} %"><i style="width:${pct}%"></i></div>`}</div>`}).join("")}</div></div>`}
{const _v=vChallenges;vChallenges=function(){const h=_v();const i=h.indexOf('<div class="section">');return i>=0?h.slice(0,i)+rewardsTop()+h.slice(i):h+rewardsTop()}}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest('[data-act="flame-open"]');if(!b)return;tab="ziele";sub.ziele="challenges";closeSheet&&sheetOpen&&closeSheet();render();window.scrollTo(0,0)});
/* Heute: Flamme im Challenge-Kasten bzw. kleiner Hinweis */
{const _h=vHeute;vHeute=function(){const h=_h();if(!S||S.demo)return h;const s=streakInfo();if(s.today||!s.n)return h;
  const card=`<div class="section"><div class="alert warn"><div><p class="small">🔥 <b class="num">${s.n}</b> <span>Tage am Stück – trag heute etwas ein, damit deine Flamme weiterbrennt.</span></p></div></div></div>`;
  const i=h.indexOf('<div class="section"',h.indexOf('<div class="section"')+10);return i>0?h.slice(0,i)+card+h.slice(i):h+card}}
/* ?add=1 (Kurzbefehl „Schnell eintragen“) */
try{if(new URLSearchParams(location.search).get("add")==="1")setTimeout(()=>{tab="heute";render();const i=document.getElementById("qi-in");if(i)i.focus()},4300)}catch(e){}
try{const st=document.createElement("style");st.textContent=`.flame{display:inline-flex;align-items:center;gap:3px;border:0;border-radius:999px;padding:6px 10px;background:color-mix(in srgb,#ff8a3d 18%,var(--surface));color:var(--ink);font:inherit;font-weight:700;cursor:pointer;margin-right:6px}
.flame.dim{filter:grayscale(.7);opacity:.75}.bigflame{font-size:46px;line-height:1;filter:drop-shadow(0 6px 14px rgba(255,120,40,.45))}.bigflame.dim{filter:grayscale(.8);opacity:.6}
.fweek{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center}.fd small{display:block;color:var(--muted);font-size:11px}.fdot{display:grid;place-items:center;height:30px;border-radius:10px;background:var(--surface-2);font-size:16px}.fdot.on{background:color-mix(in srgb,#ff8a3d 22%,var(--surface))}.fdot.j{background:var(--surface-2)}
.badges{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px}.badge{border:1.5px solid var(--line);border-radius:18px;padding:12px;display:flex;flex-direction:column;gap:4px;background:var(--surface);filter:grayscale(1);opacity:.7}
.badge.ok{filter:none;opacity:1;border-color:color-mix(in srgb,#ffb627 55%,var(--line));background:color-mix(in srgb,#ffb627 8%,var(--surface))}.badge .be{font-size:28px}.badge small{color:var(--muted);font-size:12px;line-height:1.3}`;document.head.appendChild(st)}catch(e){}
window.ChangeStreak=()=>streakInfo();window.ChangeBadges=()=>{checkBadges(true);return Object.keys(badgeState())};
function dayReasons(di){const r=[];const m=(S.meals[di]||[]).length;if(m)r.push(m===1?"1 Mahlzeit":m+" Mahlzeiten");
  const tr=Object.keys(S.training||{}).filter(k=>k.startsWith(di+":")&&S.training[k].done).length;if(tr)r.push("Training erledigt");
  const ac=(S.acts&&S.acts[di]||[]).length;if(ac)r.push(ac===1?"1 Aktivität":ac+" Aktivitäten");
  const h=S.health&&S.health[di]||{};if(h.steps)r.push("Schritte");if(h.sleep)r.push("Schlaf");if(h.weight)r.push("Gewicht");if(h.energy)r.push("Check-in");
  if((S.challenges||[]).some(c=>c.m&&c.m[di]))r.push("Challenge abgehakt");if(!r.length&&S.active&&S.active[di])r.push("Eintrag in der App");return r}
