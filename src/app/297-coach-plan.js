/* ============ Coach versteht Trainingsänderungen sofort ============ */
/* „Heute habe ich Lauftraining“ → heutige Einheit wird ersetzt (z. B. Schwimmen → Laufen) und steht sofort im Training.
   „Jeden Dienstag Laufen statt Schwimmen“ → gilt für alle kommenden Wochen. Rückgängig mit einem Tipp. */
const PI_SPORT=[["run",/(lauf|jogg|joggen|\brenn(en|e|t)?\b|running|footing|corsa|intervall)/],["swim",/schwimm|swim|natation|nuoto/],["bike",/(velo|radfahr|radtraining|radtour|\brad\b|bike|cycling|spinning|vélo|bici)/],
 ["strength",/(kraft|gym\b|fitnessstudio|fitness-studio|muskel|hanteln)/],["mobility",/(yoga|mobility|dehnen|stretching|pilates)/],
 ["team",/(fussball|fußball|handball|volleyball|basketball|unihockey|eishockey|hockey|tennis|badminton|turnen|leichtathletik|vereinstraining|teamtraining|training im verein)/]];
const PI_REC=/(\bjede[nrs]?\b|jede woche|\bimmer\b|ab jetzt|ab sofort|wöchentlich|künftig|in zukunft|regelmässig|regelmäßig|jeweils|montags|dienstags|mittwochs|donnerstags|freitags|samstags|sonntags)/;
const PI_WD=[["sonntag",0],["montag",1],["dienstag",2],["mittwoch",3],["donnerstag",4],["freitag",5],["samstag",6]];
const PI_GENERIC={endurance:["Training","Dein fixes Training. Danach eintragen, wie anstrengend es war."],run:["Lauftraining","Locker im Gesprächstempo (Zone 2). Mit Gruppe/Verein: einfach mitmachen und danach ehrlich eintragen, wie streng es war."],
 swim:["Schwimmtraining","Technik und lockere Ausdauer, 2–3 Serien mit kurzen Pausen."],bike:["Velotraining","Zone 2, gleichmässig treten, 85–95 Umdrehungen pro Minute."],
 strength:["Krafttraining","Ganzkörper: 2–3 Runden, saubere Technik, die letzten Wiederholungen anstrengend."],mobility:["Mobility / Yoga","Ruhig bewegen, Hüfte, Rücken und Schultern."],
 team:["Teamtraining","Training im Verein. Danach eintragen, wie anstrengend es war."]};
const PI_REST=/(ruhetag|kein training|kein sport|keine zeit (fürs|für das|zum|für) training|trainingsfrei|pause vom training|pause machen|ausruhen|bin krank|ich bin verletzt|bin verletzt|zu müde|kann\b.{0,20}\bnicht\b.{0,15}(trainier|sport)|kann (heute |morgen )?kein training|training (heute |morgen )?ausfallen|fällt\b.{0,25}\baus\b|absagen|frei vom training)/;
const PI_REQ=/(kannst du|könntest du|kann man|würdest du|bitte|\btrag\b|trag(e)? .{0,30}\bein\b|eintrag|änder|ersetz|tausch|verschieb|einplan|übernehm|anpass|streich|mach .{0,20}(draus|daraus))/;
const PI_PAST=/(\bwar\b|\bbin\b.{0,30}(gelaufen|gejoggt|geschwommen|gefahren|gerannt)|gelaufen|gejoggt|geschwommen|gespielt|trainiert|absolviert|\bhatte\b|habe .{0,30}gemacht|hab .{0,30}gemacht)/;
const PI_WORDMIN=[[/dreiviertel ?stunde/,45],[/halbe ?stunde/,30],[/(anderthalb|eineinhalb) ?stunden?/,90],[/zwei ?stunden/,120],[/drei ?stunden/,180],[/(eine|1) ?stunde\b/,60],[/viertel ?stunde/,15]];
function planIntent(raw){let t=String(raw||"").toLowerCase().replace(/ß/g,"ss");if(LANG!=="de"&&window.ChangeToDE)t=window.ChangeToDE(raw).toLowerCase();
  const req=PI_REQ.test(t);
  if(!req&&(/\?\s*$/.test(t)||/^(soll|kann ich|darf|wie|was|warum|wann|welche|ist es|meinst|lohnt)\b/.test(t)))return null;
  if(/^(soll|wie|was|warum|wann|welche|meinst|lohnt)\b/.test(t))return null;
  const rec=PI_REC.test(t);let date=null,wd=null;
  for(const [n,i] of PI_WD)if(new RegExp("\\b"+n+"s?\\b").test(t)){wd=i;break}
  if(/(^|\s)übermorgen\b/.test(t))date=addDays(today(),2);else if(/\bmorgen\b/.test(t)&&!/\bmorgens\b/.test(t))date=addDays(today(),1);else if(/\bgestern\b/.test(t))date=addDays(today(),-1);else if(/\bheute\b|\bjetzt\b|\bgerade\b/.test(t))date=today();
  if(wd!=null&&!date){date=today();while(date.getDay()!==wd)date=addDays(date,1)}
  if(!date&&!rec&&!req)return null;if(!date)date=today();
  const rest=PI_REST.test(t);
  const occ=[];for(const [k,r] of PI_SPORT){const g=new RegExp(r.source,"g");let m;while((m=g.exec(t)))occ.push([m.index,k])}occ.sort((x,y)=>x[0]-y[0]);
  let inS=null,outS=null;const st=t.match(/\b(statt|anstatt|anstelle|instead of|au lieu de|invece di|anziché)\b/);
  if(st){const o=occ.find(x=>x[0]>st.index);outS=o?o[1]:null;const i=occ.find(x=>x!==o&&x[1]!==outS);inS=i?i[1]:null}else{const au=t.match(/\bauf\s+(\w+)\s+(ändern|umstellen|wechseln|tauschen)/);inS=au?(occ.find(x=>x[0]>=au.index)||[])[1]||null:(occ.length?occ[0][1]:null)}
  if(!rest&&!inS&&/(training|trainier|einheit|sport\b)/.test(t))inS="generic";
  if(!rest&&!inS)return null;
  if(!rest&&!rec&&!req&&!/(training|trainier|habe|hab |mach|geh|will|werde|ist|gibt|sport|statt|einheit|plan|session|\bich\b|\bwar\b|\bbin\b)/.test(t))return null;
  const dm=t.match(/(\d{2,3})\s*(min|minuten|')(?![a-z])/);const dh=t.match(/(\d(?:[.,]\d)?)\s*(h|std|stunden?)\b/);let min=dm?Math.min(240,+dm[1]):dh?Math.min(300,Math.round(parseFloat(dh[1].replace(",","."))*60)):null;
  if(min==null)for(const [r,v] of PI_WORDMIN)if(r.test(t)){min=v;break}
  const km=t.match(/(\d{1,3}(?:[.,]\d)?)\s*(km|kilometer)\b/);if(min==null&&km&&inS){const k=parseFloat(km[1].replace(",","."));min=Math.round(k*(inS==="run"?6.5:inS==="bike"?2.5:inS==="swim"?25:8))}
  const done=!rest&&PI_PAST.test(t)&&iso(date)<=iso(today());
  return{rest,inS:rest?"rest":inS,outS,date,rec:rec&&!done,wd:date.getDay(),min,done,req,raw:t}}
function piTemplate(sport,d){for(let k=0;k<=21;k++)for(const sg of [1,-1]){const x=addDays(d,k*sg);const f=baseSessions(x).find(s=>s.sport===sport);if(f)return f}return null}
let coachAuto=[];
const kcalOf=d=>{try{return targets(d).kcal}catch(e){return 0}};
function markDone(d,sport,min){const di=iso(d);const L=sessionsFor(d);const j=L.findIndex(s=>s.sport===sport);if(j<0)return false;const k=di+":"+j;const r=S.training[k]||{rpe:5};r.done=true;r.min=min||r.min||L[j].min;S.training[k]=r;return true}
function mainSport(){const p=P();return p.mode==="sport"?({laufen:"run",rad:"bike",schwimmen:"swim",kraft:"strength",teamsport:"team"}[p.sport]||"endurance"):"endurance"}
function applyIntent(it){if(it.inS==="generic"){const c0=sessionsFor(it.date).filter(s=>s.sport!=="rest"&&s.sport!=="race");it.inS=c0[0]?c0[0].sport:mainSport();it.generic=true}ensureOwn();const d=it.date;const di=iso(d);const cur=sessionsFor(d).filter(s=>s.sport!=="rest");const kb=kcalOf(d);
  if(cur.some(s=>s.sport==="race")){return{msg:"An diesem Tag ist dein Wettkampf – den lasse ich so."}}
  if(!it.rest&&cur.some(s=>s.sport===it.inS)&&!it.rec){
    if(it.done){markDone(d,it.inS,it.min);const id="d"+uid();coachAuto.push({ci:chat.length,id,done:true,label:(PI_GENERIC[it.inS]||["Training"])[0]+" "+di.split("-").reverse().slice(0,2).join(".")+(it.min?" · "+it.min+" min":""),kb,ka:kcalOf(d),di,sport:it.inS});save();return{id}}
    if(it.min){const m=mods();const cs=cur.find(s=>s.sport===it.inS);const id=uid();m.push({id,kind:"replace",date:di,s:Object.assign({},cs,{min:it.min,coach:undefined}),out:it.inS,keepOthers:true,desc:"Vom Coach-Gespräch: Dauer angepasst",auto:true,created:iso(today())});coachAuto.push({ci:chat.length,id,rec:false,wd:it.wd,kb,ka:kcalOf(d),di});save();return{id}}
    return{msg:(PI_GENERIC[it.inS]||["Das"])[0]+" steht da schon im Plan ✓"}}
  const out=it.outS&&it.outS!==it.inS?it.outS:(cur[0]?cur[0].sport:undefined);const id=uid();let s;
  if(it.rest)s={sport:"rest",title:"Ruhetag (mit Coach geplant)",detail:"Erholung. Leicht bewegen ist okay.",min:0};
  else{const tp=piTemplate(it.inS,d);const g=PI_GENERIC[it.inS];const rep=cur.find(c=>c.sport===out);
    s={sport:it.inS,title:it.generic?(/verein|club/i.test(it.raw||"")?"Vereinstraining":g[0]):tp?tp.title:g[0],detail:it.generic?g[1]:tp?tp.detail:g[1],min:it.min||(rep?rep.min:tp?tp.min:45)};if(tp&&tp.ex){s.ex=tp.ex;s.sets=tp.sets}}
  const desc="Vom Coach-Gespräch: "+(it.rest?"Ruhetag":s.title)+(out&&!it.rest?" statt "+(SPORT_NAME[out]||"Plan"):"");
  const m=it.rec?{id,kind:"replace",weekday:it.wd,from:di,s,out:it.rest?undefined:out,keepOthers:!it.rest,desc,auto:true}:{id,kind:"replace",date:di,s,out:it.rest?undefined:out,keepOthers:!it.rest,desc,auto:true};
  if(it.rest&&!it.rec){m.kind="rest";delete m.s}
  mods().push(m);m.created=iso(today());
  if(it.done&&!it.rest)markDone(d,it.inS,it.min);
  coachAuto.push({ci:chat.length,id,rec:it.rec,wd:it.wd,kb,ka:kcalOf(d),di,done:it.done});save();
  return{id,msg:null}}
function autoLabel(a){if(a.label)return a.label;const m=mods().find(x=>x.id===a.id);return m?modLabel(m):""}
function kcalLine(a){if(!a.kb||!a.ka||a.kb===a.ka)return"";const dd=a.ka-a.kb;const isT=a.di===iso(today());
  return`<p class="small"><span>🍽️ ${isT?"Kalorienziel heute":"Kalorienziel an diesem Tag"}:</span> <b class="num">${a.ka} kcal</b> <span class="num ${dd>0?"":"muted"}">(${dd>0?"+":"−"}${Math.abs(dd)})</span></p>`}
function coachAutoCard(){const L=coachAuto.filter(a=>a.done&&a.label||mods().some(m=>m.id===a.id));if(!L.length)return"";
  return L.map(a=>{const m=mods().find(x=>x.id===a.id);return`<div class="card stack" style="gap:8px;border-color:var(--ok,#22a06b)"><div class="row" style="gap:8px;align-items:flex-start"><span aria-hidden="true">✅</span><div style="min-width:0;flex:1"><b>${a.done?"Als erledigt eingetragen":"Im Trainingsplan eingetragen"}</b><p class="small">${esc(autoLabel(a))}</p>${kcalLine(a)}<p class="small muted">${a.rec?"Gilt ab jetzt jede Woche.":"Steht schon im Training-Tab und auf Heute."}</p></div></div>
   <div class="row" style="gap:8px">${m&&!a.rec&&m.date&&!a.done&&!a.skip?`<button type="button" class="btn sm primary" data-act="ca-rec" data-v="${a.id}">${esc(T("Jeden "+WDL[a.wd]+" so"))}</button>`:""}<button type="button" class="btn sm ghost" data-act="ca-undo" data-v="${a.id}">Rückgängig</button></div></div>`}).join("")}
{const _v=vCoach;vCoach=function(){let h=_v();if(coachAuto.some(x=>x.ci>=chat.length-2))h=h.replace(/<div><button class="btn" data-act="prop-make">[^<]*<\/button><\/div>/,"");const c=coachAutoCard();if(!c)return h;const i=h.indexOf('</div>',h.lastIndexOf('<div class="msg'));return i>0?h.slice(0,i+6)+c+h.slice(i+6):h+c}}
/* Coach weiss, was die App schon eingetragen hat – und behauptet nichts, was nicht passiert ist */
{const _c=context;context=function(){let base=_c();
  base=base.replace(/sag am Ende, dass sie mit dem Knopf „In den Trainingsplan übernehmen“ alles einfügen kann\./,"die App trägt eindeutige Änderungen automatisch ein und zeigt dazu eine Bestätigungskarte. Behaupte nie selbst, dass du etwas eingetragen oder geändert hast, wenn es nicht unten unter „Bereits im Trainingsplan eingetragen“ steht – sag dann: „Ich schlage dir das unten zum Übernehmen vor.“");
  const L=mods().filter(m=>!(m.date&&m.date<iso(today()))).slice(-8).map(modLabel).filter(Boolean);
  return base+(L.length?`\nBereits im Trainingsplan eingetragen (von der App oder früheren Gesprächen): ${L.join("; ")}. Kalorienziel heute dadurch: ${kcalOf(today())} kcal. Wenn die App gerade etwas automatisch eingetragen hat, bestätige das kurz und frag bei einmaligen Änderungen, ob das jede Woche so ist.`:"")}}
const PI_TRAIN=/(training|trainier|plan|einheit|statt|ersetz|ruhetag|lauf|jogg|schwimm|velo|rad|kraft|gym|wettkampf|marathon|woche|verein|sport|fussball|tennis|yoga)/i;
/* Fallback: KI liest das Gespräch und trägt bei klarer Bitte automatisch ein (mit Rückgängig) */
async function aiAutoApply(){const before=new Set(mods().map(m=>m.id));const kb=kcalOf(today());await proposePlan();
  if(!proposal||!proposal.items||!proposal.items.length)return false;applyProposal();
  mods().filter(m=>!before.has(m.id)).forEach(m=>{const di=m.date||iso(today());coachAuto.push({ci:chat.length-2,id:m.id,rec:m.weekday!=null&&!m.date,wd:m.weekday!=null?m.weekday:parseISO(di).getDay(),kb,ka:kcalOf(today()),di:iso(today()),ai:true})});save();rerenderCoach();return true}
{const _a=ask;ask=async function(q){const it=planIntent(q);let res=null;
  if(it){res=applyIntent(it);render()}
  const p=_a(q);if(it){rerenderCoach()}
  await p;
  if(res&&res.msg){chat.push({role:"assistant",content:T(res.msg)});rerenderCoach()}
  else if(!it&&sampleFn&&PI_TRAIN.test(q)&&!proposal&&!propBusy){const t=q.toLowerCase();if(PI_REQ.test(t)&&!LOG_RX.test(q))aiAutoApply();else if(!/\?\s*$/.test(q.trim()))proposePlan()}}}
/* Schnell-Eingabe im Coach: „heute Lauftraining“ ist eine Planänderung, kein zweites Training */
{const _q=qiFromText;qiFromText=async function(t,w){await _q(t,w);if(w==="coach"&&planIntent(t)&&qi&&qi.items){qi.items=qi.items.filter(a=>a.t==="meal"||a.t==="health"||a.t==="shop"||((a.t==="event"||a.t==="task")&&/\d{1,2}[:.]\d{2}|\buhr\b/i.test(t)));qi.empty=!qi.items.length;qiRefresh("coach")}}}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-act]");if(!b)return;const a=b.dataset.act;
  if(a==="ca-undo"){const id=b.dataset.v;const c=coachAuto.find(x=>x.id===id);
    if(c&&c.done&&c.label){Object.keys(S.training).forEach(k=>{if(k.startsWith(c.di+":")){const L=sessionsFor(parseISO(c.di));const j=+k.split(":")[1];if(L[j]&&L[j].sport===c.sport)S.training[k].done=false}});coachAuto=coachAuto.filter(x=>x.id!==id);commit();rerenderCoach();toast("Rückgängig gemacht");return}
    if(c&&c.done)Object.keys(S.training).forEach(k=>{if(k.startsWith(c.di+":"))S.training[k].done=false});
    coachAuto=coachAuto.filter(x=>x.id!==id);if(mods().some(x=>x.id===id))undoMod(id);else commit();rerenderCoach()}
  if(a==="ca-rec"){const m=mods().find(x=>x.id===b.dataset.v);if(!m)return;const di=m.date;delete m.date;if(m.kind==="rest"){m.kind="replace";m.s={sport:"rest",title:"Ruhetag (mit Coach geplant)",detail:m.desc||"Erholung.",min:0}}
    m.weekday=parseISO(di).getDay();m.from=di;const c=coachAuto.find(x=>x.id===m.id);if(c)c.rec=true;commit();rerenderCoach();toast(T("Jeden "+WDL[m.weekday]+" so")+" ✓")}});
window.ChangePlanIntent=t=>{const r=planIntent(t);return r&&Object.assign({},r,{date:iso(r.date)})};

/* Kalorien: erledigtes Training zählt mit der echten Dauer */
{const _tk=trainKcal;trainKcal=function(d){const di=iso(d);let extra=0;try{sessionsFor(d).forEach((s,j)=>{const r=S.training&&S.training[di+":"+j];if(r&&r.done&&+r.min>0&&+r.min!==s.min&&MET[s.sport])extra+=Math.max(0,MET[s.sport]-1)*P().weightKg*(+r.min-s.min)/60})}catch(e){}return _tk(d)+extra}}
