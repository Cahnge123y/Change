/* ============ Mitteilungen: Erinnerungen passend zu deinem Tagesplan ============
   Die Zeiten kommen aus deinem Zeitplan (Aufstehen, Schule/Arbeit, Training, Essen, Schlafen).
   Handy-App: echte Mitteilungen, auch wenn die App zu ist. Link/Web: Hinweise, solange Change offen ist. */
const NOTIF_CAT=[
  ["meal","🍽️","Essen eintragen","Nach Frühstück, Mittag- und Abendessen – nur wenn noch nichts eingetragen ist."],
  ["train","🏃","Training","5 Minuten vorher, mit dem heutigen Training."],
  ["events","📅","Termine & Arbeitsweg","Vor Terminen, Lernblöcken und wann du losmusst."],
  ["morning","☀️","Guten Morgen","Beim Aufstehen: kurzer Check-in, dann plant Change den Tag."],
  ["water","💧","Wasser trinken","Um 10, 15 und 17 Uhr."],
  ["flame","🔥","Flamme retten","Abends, wenn heute noch nichts eingetragen ist."],
  ["evening","📝","Tagesabschluss","Vor dem Runterfahren: Schritte und Training eintragen."],
  ["sleep","🌙","Schlafenszeit","1 Stunde vor dem Schlafen: Runterfahren."]];
function nf(){S.notif=S.notif||{};const n=S.notif;if(!n.on)n.on={meal:true,train:true,events:true,morning:true,water:false,flame:true,evening:true,sleep:true};if(n.delay==null)n.delay=30;return n}
const hhmm=m=>{m=((Math.round(m)%1440)+1440)%1440;return String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0")};
const MEAL_SLOTS=["Frühstück","Mittagessen","Abendessen"];
function hasMeal(d,slot){return mealsOf(d).some(m=>m.slot===slot)}
function hasHealth(d,k){const h=S.health&&S.health[iso(d)];return !!(h&&h[k])}
/* Alle Erinnerungen für einen Tag: {at (ms), min, cat, title, body, go} */
function notifPlan(d,all){const n=nf();const on=n.on;const out=[];let its=[];try{its=timeline(d)}catch(e){return out}
  const base=new Date(d);base.setHours(0,0,0,0);const at=m=>base.getTime()+m*60000;const isToday=iso(d)===iso(today());
  const push=(cat,m,title,body,go)=>{if(all||on[cat])out.push({at:at(m),min:m,cat,title,body:body||"",go:go||null})};
  let wake=null,bed=null;
  its.forEach(x=>{const m=x.sort;
    if(x.title==="Aufstehen"||/^Wecker – Aufstehen/.test(x.title)){wake=m;push("morning",m,"Guten Morgen – wie geht es dir heute?","Gib deinen Lagebericht ab, die App plant deinen Tag.",{a:"heute"})}
    else if(x.k==="food"&&MEAL_SLOTS.includes(x.title)){if(!(isToday&&hasMeal(d,x.title)))push("meal",m+(+n.delay||30),x.title+" eintragen?","Was gab es? Ein paar Worte oder ein Foto reichen – Change rechnet die Kalorien.",{a:"meal",slot:x.title})}
    else if(x.k==="train")push("train",m-5,x.title,x.sub||"",{a:"training"});
    else if(x.k==="commute")push("events",m-10,x.title,x.sub||"",{a:"heute"});
    else if(x.k==="event")push("events",m-30,x.title,x.sub||"",{a:"kalender"});
    else if(x.k==="goal"||x.k==="study")push("events",m-5,x.title,x.sub||"",{a:"heute"});
    else if(x.title==="Runterfahren")push("sleep",m,"Runterfahren",x.sub||"",{a:"heute"});
    else if(x.title==="Schlafen gehen")bed=m});
  if(bed==null)bed=(wake!=null?wake:420)+16*60;
  ["10:00","15:00","17:00"].forEach(t=>{const m=toMinS(t);if((wake==null||m>wake)&&m<bed-60)push("water",m,"💧 Zeit für ein Glas Wasser","Kurz trinken – dein Kopf dankt es dir.",{a:"water"})});
  const active=isToday&&streakInfoSafe().today;
  if(!active){const st=isToday?streakInfoSafe().n:0;push("flame",Math.min(bed-150,toMinS("20:00")),st>0?"🔥 Deine Flamme ("+st+") wartet":"🔥 Heute schon etwas eingetragen?","Ein Eintrag reicht – Essen, Schritte oder Training.",{a:"heute"})}
  if(!(isToday&&hasHealth(d,"steps")))push("evening",bed-90,"📝 Tagesabschluss","Wie viele Schritte waren es heute? Hast du trainiert? Kurz eintragen.",{a:"evening"});
  out.sort((a,b)=>a.at-b.at);return out}
function toMinS(t){const[h,m]=String(t).split(":").map(Number);return h*60+(m||0)}
function streakInfoSafe(){try{return streakInfo()}catch(e){return{n:0,today:false}}}

/* Handy-App: plant die Mitteilungen (ersetzt die alte Planung, Wecker bleibt gleich) */
nativeSchedule=function(){if(!window.KompassNative||!S||S.demo)return;clearTimeout(nativeT);nativeT=setTimeout(()=>{try{
  const now=Date.now();const out=[];if(nf().paused!==true)for(let i=0;i<3;i++)notifPlan(addDays(today(),i)).forEach(x=>{if(x.at>now)out.push({at:x.at,title:x.title,body:x.body,extra:x.go})});
  const alarms=[];for(let i=0;i<2;i++){const d=addDays(today(),i);const al=alarmInfo(d);if(al){const at=new Date(d);at.setMinutes(al.at);if(at.getTime()>now)alarms.push({at:at.getTime(),arrive:(()=>{const x=new Date(d);x.setMinutes(al.arrive);return x.getTime()})(),body:al.parts,what:al.what})}}
  const p=P();window.KompassNative.schedule(out.sort((a,b)=>a.at-b.at).slice(0,60),{alarms,getReady:+p.getReady||45,buffer:+p.buffer||10,mode:p.commuteMode||"oev",from:p.home||"",to:p.workPlace||p.schoolPlace||"",normal:+p.commuteMin||0})}catch(e){}},1500)};

/* Tippen auf eine Mitteilung → passende Stelle in der App */
function notifGo(g){if(!g||!g.a)return;if(sheetOpen)closeSheet();
  if(g.a==="meal"){tab="essen";sub.essen="heute";render();window.scrollTo(0,0);setTimeout(()=>{const s=document.getElementById("m-slot");if(s&&g.slot)s.value=g.slot;const i=document.getElementById("m-name");if(i){i.scrollIntoView({block:"center"});i.focus()}},200);return}
  if(g.a==="training"){tab="training";render();window.scrollTo(0,0);return}
  if(g.a==="kalender"){tab="kalender";render();window.scrollTo(0,0);return}
  if(g.a==="evening"){tab="heute";render();setTimeout(()=>{const i=document.getElementById("qi-in");if(i){i.scrollIntoView({block:"center"});i.focus()}},200);return}
  tab="heute";render();window.scrollTo(0,0)}
window.ChangeNotif={go:notifGo,plan:d=>notifPlan(d||today()),env:()=>notifEnv()};

/* Wo funktionieren echte Mitteilungen? */
function notifEnv(){const C=window.Capacitor;const native=!!(C&&C.isNativePlatform&&C.isNativePlatform());
  if(native)return"app";if(!window.KompassNative)return"claude";return"web"}
let notifTimer=null,notifShown={};
/* Link/Web: solange Change offen ist, erscheint die fällige Erinnerung als Hinweis (und als Mitteilung, falls erlaubt) */
function notifTick(){if(!S||S.demo||notifEnv()==="app"||nf().paused)return;const now=Date.now();
  notifPlan(today()).forEach(x=>{const k=iso(today())+x.cat+x.min;if(x.at<=now&&now-x.at<15*60000&&!notifShown[k]){notifShown[k]=1;
    let sys=false;try{if(notifEnv()==="web"&&"Notification"in window&&Notification.permission==="granted"){const nn=new Notification(x.title,{body:x.body,tag:k});nn.onclick=()=>{window.focus();notifGo(x.go)};sys=true}}catch(e){}
    if(!sys)notifBanner(x)}})}
function notifBanner(x){let el=document.getElementById("nf-banner");if(!el){el=document.createElement("div");el.id="nf-banner";el.setAttribute("role","status");document.body.appendChild(el)}
  el.innerHTML=`<button type="button" class="nf-b" data-act="nf-go"><b>${esc(T(x.title))}</b><span>${esc(T(x.body))}</span></button><button type="button" class="nf-x" data-act="nf-x" aria-label="Schliessen">×</button>`;el._go=x.go;el.hidden=false;clearTimeout(el._t);el._t=setTimeout(()=>{el.hidden=true},20000)}
try{notifTimer=setInterval(notifTick,30000);setTimeout(notifTick,3000)}catch(e){}

/* Einstellungen: Ich → Mitteilungen */
function vNotif(){const n=nf();const env=notifEnv();const d=today();const plan=notifPlan(d,false);const now=Date.now();const next=plan.filter(x=>x.at>now);
  const perm="Notification"in window?Notification.permission:"none";
  const envTxt=env==="app"?`<p class="small">✓ Mitteilungen kommen aufs Handy, auch wenn Change geschlossen ist.</p>`
   :env==="claude"?`<div class="card nf-note"><p class="small"><b>Hier im Link</b> erinnert dich Change mit einem Hinweis oben, solange die App offen ist. Mitteilungen bei geschlossener App gehen nur in der Handy-App aus dem App Store.</p></div>`
   :`<div class="card nf-note"><p class="small">${perm==="granted"?"✓ Mitteilungen erlaubt – sie kommen, solange Change offen ist (auch im Hintergrund-Tab).":"Erlaube Mitteilungen, dann meldet sich Change, solange die App offen ist."} Bei geschlossener App: Handy-App aus dem App Store.</p>${perm!=="granted"&&perm!=="none"?`<button type="button" class="btn sm primary" data-act="nf-perm" style="margin-top:8px">Mitteilungen erlauben</button>`:""}</div>`;
  return`<div class="stack" style="gap:14px">${envTxt}
   <div class="row" style="justify-content:space-between;gap:10px"><b>Alle Erinnerungen</b><button type="button" class="btn sm${n.paused?"":" primary"}" data-act="nf-pause" aria-pressed="${!n.paused}">${n.paused?"Aus":"An"}</button></div>
   <div class="stack" style="gap:8px${n.paused?";opacity:.5":""}">${NOTIF_CAT.map(([k,e,t,dsc])=>`<button type="button" class="snd nf-row" data-act="nf-tog" data-v="${k}" aria-pressed="${!!n.on[k]}"><span class="ic" aria-hidden="true">${e}</span><span><b>${t}</b><small>${dsc}</small></span><span class="nf-sw${n.on[k]?" on":""}" aria-hidden="true"></span></button>`).join("")}</div>
   <div class="f"><label for="nf-delay">Essen-Erinnerung nach der geplanten Essenszeit</label><select id="nf-delay" data-act="nf-delay">${[15,30,45,60,90].map(v=>`<option value="${v}" ${+n.delay===v?"selected":""}>${v} min</option>`).join("")}</select></div>
   <div class="card stack" style="gap:6px"><h3>Heute noch</h3>${n.paused?`<p class="small muted">Erinnerungen sind aus.</p>`:next.length?`<div class="list">${next.slice(0,12).map(x=>`<div class="li nf-li"><span class="num"><b>${hhmm(x.min)}</b></span><div class="main"><b>${esc(x.title)}</b><span class="small muted">${esc(x.body)}</span></div></div>`).join("")}</div>`:`<p class="small muted">Für heute ist nichts mehr geplant.</p>`}
    <p class="small muted">Die Zeiten kommen aus deinem Tagesplan (Aufstehen, Schule/Arbeit, Training, Essen, Schlafen). Ändern im Profil.</p>
    <div class="row" style="gap:6px"><button type="button" class="btn sm" data-act="nf-test">Test-Erinnerung</button><button type="button" class="btn sm ghost" data-act="open-profile">Zeitplan ändern</button></div></div>
  </div>`}
function nfRefresh(){const b=document.getElementById("sheet-body");if(sheetOpen==="notif"&&b)b.innerHTML=vNotif()}
{const _o=openSheet;openSheet=function(k){_o(k);if(k!=="notif")return;const h=document.querySelector("#sheet .sheet-h h2");if(h)h.textContent=T("Mitteilungen");
  const sh=document.querySelector("#sheet .sheet");if(sh)sh.setAttribute("aria-label",T("Mitteilungen"));const ai=document.querySelector("#sheet .ai-note");if(ai)ai.remove();
  const f=document.querySelector('#sheet form[data-form="chat"]');if(f)f.remove();const b=document.getElementById("sheet-body");if(b)b.innerHTML=vNotif()}}
{const _t=trustLinks;trustLinks=function(){const n=S&&S.notif;const cnt=n?Object.values(n.on||{}).filter(Boolean).length:6;
  return`<div class="section"><button type="button" class="snd" data-act="open-notif"><span class="ic" aria-hidden="true">🔔</span><span><b>Mitteilungen</b><small>${n&&n.paused?"Aus":"Essen eintragen, Training, Wasser, Flamme · "+cnt+" an"}</small></span><span class="small" style="font-weight:700;color:var(--accent)">Ändern</span></button></div>`+_t()}}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-act]");if(!b)return;const a=b.dataset.act;
  if(a==="open-notif"){openSheet("notif");return}
  if(a==="nf-tog"){const n=nf();n.on[b.dataset.v]=!n.on[b.dataset.v];commit();nfRefresh();toast((NOTIF_CAT.find(x=>x[0]===b.dataset.v)||[,,""])[2]+": "+(n.on[b.dataset.v]?T("an"):T("aus")));return}
  if(a==="nf-pause"){const n=nf();n.paused=!n.paused;commit();nfRefresh();toast(n.paused?"Erinnerungen aus":"Erinnerungen an");return}
  if(a==="nf-perm"){try{Notification.requestPermission().then(()=>nfRefresh())}catch(_){}return}
  if(a==="nf-test"){const x={title:"🍽️ Mittagessen eintragen?",body:"So sieht eine Erinnerung aus. Tippen öffnet die richtige Stelle.",go:{a:"meal",slot:"Mittagessen"}};
    if(notifEnv()==="app"&&window.KompassNative&&window.KompassNative.notifyTest){window.KompassNative.notifyTest(x);toast("Kommt in 5 Sekunden – App ruhig schliessen");return}
    try{if(notifEnv()==="web"&&"Notification"in window&&Notification.permission==="granted"){const nn=new Notification(x.title,{body:x.body});nn.onclick=()=>{window.focus();notifGo(x.go)};return}}catch(_){}
    closeSheet();notifBanner(x);return}
  if(a==="nf-go"){const el=document.getElementById("nf-banner");if(el){el.hidden=true;notifGo(el._go)}return}
  if(a==="nf-x"){const el=document.getElementById("nf-banner");if(el)el.hidden=true;return}});
document.addEventListener("change",e=>{const c=e.target;if(!c||c.id!=="nf-delay")return;nf().delay=+c.value||30;commit();nfRefresh()});
try{const st=document.createElement("style");st.textContent=`#nf-banner{position:fixed;left:12px;right:12px;top:calc(env(safe-area-inset-top,0px) + 10px);z-index:60;display:flex;gap:6px;align-items:stretch;max-width:520px;margin:0 auto;background:var(--surface);border:1px solid var(--line);border-radius:18px;box-shadow:0 10px 30px rgba(0,0,0,.18);padding:6px;animation:nfin .25s ease-out}
#nf-banner[hidden]{display:none}.nf-b{flex:1;display:flex;flex-direction:column;gap:2px;text-align:left;background:none;border:0;padding:8px 10px;cursor:pointer;color:inherit;font:inherit}.nf-b span{font-size:13px;opacity:.75}
.nf-x{background:none;border:0;font-size:22px;padding:0 10px;cursor:pointer;color:inherit}@keyframes nfin{from{transform:translateY(-20px);opacity:0}}
.nf-row{width:100%}.nf-sw{flex:none;width:42px;height:26px;border-radius:99px;background:var(--line);position:relative;transition:.2s}.nf-sw::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:.2s;box-shadow:0 1px 3px rgba(0,0,0,.2)}
.nf-sw.on{background:var(--accent)}.nf-sw.on::after{left:19px}.nf-li{grid-template-columns:52px 1fr!important}.nf-note{background:var(--surface-2)}
@media (prefers-reduced-motion:reduce){#nf-banner{animation:none}.nf-sw,.nf-sw::after{transition:none}}`;document.head.appendChild(st)}catch(e){}
