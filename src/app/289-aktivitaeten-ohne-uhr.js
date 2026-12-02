/* ============ Spontane Aktivitäten & Nutzung ohne Smartwatch ============ */
/* 1) Alles, was nicht im Plan stand (Kajak, Velo zur Schule, Fussball mit Freunden …), lässt sich eintragen.
      Energie: MET × Körpergewicht × Stunden (Compendium of Physical Activities, Ainsworth et al. 2011 / Herrmann et al. 2024).
      Gezählt wird nur der Mehrverbrauch gegenüber Ruhe (MET − 1), damit Kalorien nicht doppelt zählen.
      Belastung: Minuten × gefühlte Anstrengung (sRPE, Foster 2001) – fliesst in die Trainingssteuerung ein.
   2) Ohne Uhr: Schlaf aus Bett- und Aufstehzeit, Schritte aus Handy oder Schätzung.
      Ruhepuls und HRV nur mit Uhr (von Hand zählen ist zu ungenau). */
const ACTS=[
 ["Kajak / Kanu","kajak",5,"other"],["Stand-up-Paddling","sup",6,"other"],["Rudern","rudern",7,"other"],["Velo / Radfahren","velo",7,"bike"],["Mountainbike","mtb",8.5,"bike"],["E-Bike","ebike",4,"bike"],
 ["Joggen / Laufen","joggen",9,"run"],["Spazieren","spazieren",3.5,"other"],["Wandern","wandern",6,"other"],["Schwimmen","schwimmen",7,"swim"],["Krafttraining / Fitness","kraft",5,"strength"],
 ["Fussball","fussball",7,"other"],["Unihockey","unihockey",7.5,"other"],["Basketball","basketball",6.5,"other"],["Volleyball","volleyball",4,"other"],["Handball","handball",8,"other"],
 ["Tennis","tennis",7.3,"other"],["Badminton","badminton",5.5,"other"],["Tischtennis","tischtennis",4,"other"],["Klettern / Bouldern","klettern",7.5,"other"],["Tanzen","tanzen",5,"other"],
 ["Yoga","yoga",2.8,"other"],["Pilates","pilates",3,"other"],["Reiten","reiten",5.5,"other"],["Inlineskaten","inline",7.5,"other"],["Skifahren","ski",5.3,"other"],["Snowboarden","snowboard",5.3,"other"],
 ["Langlauf","langlauf",9,"other"],["Eislaufen","eislaufen",5.5,"other"],["Kampfsport","kampfsport",10,"other"],["Turnen","turnen",3.8,"other"],["Gartenarbeit","garten",4,"other"],["Putzen / Aufräumen","putzen",3.3,"other"]];
const ACT_WORDS={kajak:"kajak",kanu:"kajak",paddel:"kajak",sup:"sup",ruder:"rudern",velo:"velo",radfahr:"velo",radel:"velo",geradelt:"velo",fahrrad:"velo",bike:"mtb",mountainbike:"mtb",ebike:"ebike",
 jogg:"joggen",lauf:"joggen",renn:"joggen",spazier:"spazieren",wander:"wandern",schwimm:"schwimmen",geschwommen:"schwimmen",kraft:"kraft",fitness:"kraft",gym:"kraft",
 fussball:"fussball",tschutt:"fussball",unihockey:"unihockey",basketball:"basketball",volleyball:"volleyball",handball:"handball",tennis:"tennis",badminton:"badminton",tischtennis:"tischtennis",
 kletter:"klettern",boulder:"klettern",tanz:"tanzen",yoga:"yoga",pilates:"pilates",reit:"reiten",inline:"inline",ski:"ski",snowboard:"snowboard",langlauf:"langlauf",eislauf:"eislaufen",
 gewandert:"wandern",gejoggt:"joggen",gepaddelt:"kajak",gerudert:"rudern",geklettert:"klettern",gebouldert:"klettern",getanzt:"tanzen",geturnt:"turnen",geritten:"reiten",geputzt:"putzen",gespaziert:"spazieren",geskatet:"inline",judo:"kampfsport",karate:"kampfsport",boxen:"kampfsport",kampfsport:"kampfsport",turn:"turnen",garten:"garten",putz:"putzen"};
const INT=[["locker",.8,3],["mittel",1,5],["hart",1.2,7]];
function actDef(key){return ACTS.find(a=>a[1]===key)||null}
function actKcal(a){const d=actDef(a.key);const met=(d?d[2]:5)*(INT[a.int??1]||INT[1])[1];return Math.round(Math.max(0,met-1)*P().weightKg*(+a.min||0)/60)}
function actsOn(di){return(S.acts&&S.acts[di])||[]}
/* Einbinden in Kalorienziel, Trainingsbelastung und Statistik */
{const _tk=trainKcal;trainKcal=function(d){return _tk(d)+actsOn(iso(d)).reduce((s,a)=>s+actKcal(a),0)}}
{const _dl=dayLoad;dayLoad=function(di){return _dl(di)+actsOn(di).reduce((s,a)=>s+(+a.rpe||5)*(+a.min||0),0)}}
{const _ds=dayStats0;dayStats0=function(d){const r=_ds(d);actsOn(iso(d)).forEach(a=>{const c=(actDef(a.key)||[0,0,0,"other"])[3];r.tr[c]=(r.tr[c]||0)+(+a.min||0);r.trMin+=(+a.min||0)});return r}}
/* Training: Abschnitt „Weitere Aktivitäten“ */
let actForm=false;
function actSection(d){const di=iso(d||today());const L=actsOn(di);
  return`<div class="section"><div class="section-h"><h2>Weitere Aktivitäten</h2><button class="btn sm ghost" data-act="act-form">${actForm?"Schliessen":"+ Eintragen"}</button></div>
  ${L.length?`<div class="card" style="padding:4px 14px"><div class="list">${L.map(a=>`<div class="li" style="grid-template-columns:1fr auto auto;align-items:center"><div class="main"><b>${esc(a.name)}</b><span class="small muted">${a.min} min · ${INT[a.int??1][0]} · ca. ${actKcal(a)} kcal</span></div><span class="chip ok">zählt mit</span><button class="iconbtn" data-act="act-del" data-v="${esc(a.id)}" data-d="${di}" aria-label="Löschen">${ICON.x}</button></div>`).join("")}</div></div>`:
   actForm?"":`<p class="small muted">Spontan Kajak gefahren, mit dem Velo zur Schule oder Fussball mit Freunden? Trag es hier ein – oder schreib es oben auf „Heute“, z. B. „1 h Kajak gefahren“. Es zählt für Kalorien, Erholung und Statistik.</p>`}
  ${actForm?`<form data-form="act" class="card stack" style="gap:10px">
   <div class="f"><label for="ac-n">Was hast du gemacht?</label><input id="ac-n" name="name" list="ac-list" required placeholder="z. B. Kajak" autocomplete="off"><datalist id="ac-list">${ACTS.map(a=>`<option value="${esc(a[0])}">`).join("")}</datalist></div>
   <div class="grid3"><div class="f"><label for="ac-m">Minuten</label><input id="ac-m" name="min" type="text" inputmode="numeric" required placeholder="60"></div>
    <div class="f"><label for="ac-d">Tag</label><input id="ac-d" name="date" type="date" value="${di}"></div></div>
   <div class="f"><span class="flabel">Wie anstrengend?</span><div class="seg" id="ac-int">${INT.map((x,i)=>`<label><input type="radio" name="int" value="${i}" ${i===1?"checked":""}><span>${x[0]}</span></label>`).join("")}</div></div>
   <button class="btn primary" type="submit">Speichern</button></form>`:""}</div>`}
function actKeyFor(name){const lo=String(name).toLowerCase();const ex=ACTS.find(a=>a[0].toLowerCase()===lo);if(ex)return ex[1];
  for(const w of Object.keys(ACT_WORDS).sort((a,b)=>b.length-a.length))if(lo.includes(w))return ACT_WORDS[w];return""}
function addAct(o){ensureOwn();S.acts=S.acts||{};const di=o.date||iso(today());const key=o.key||actKeyFor(o.name);const def=actDef(key);
  const a={id:uid(),key,name:def?def[0].split(" / ")[0]:String(o.name).trim().slice(0,40),min:Math.max(1,Math.min(600,Math.round(+o.min||0))),int:o.int==null?1:+o.int};a.rpe=INT[a.int][2];
  (S.acts[di]=S.acts[di]||[]).push(a);return a}
/* Schnell-Eingabe versteht Aktivitäten: „1 h Kajak gefahren“, „45 min Velo“, „Fussball 90 Minuten“ */
/* Kurze Wortstämme brauchen ein Wortende, sonst wird „Suppe“ zu SUP, „Gymi“ zu Gym, „Turnier“ zu Turnen … */
const ACT_END={sup:"sup(?![a-zäöüß])",gym:"gym(?![a-zäöüß])",ski:"ski(?![a-zäöüß])|skifahr|skitour",turn:"turnen|turnstunde|turntraining",putz:"putzen(?![a-zäöüß])|geputzt",reit:"reiten|reitstunde|ausreit",renn:"rennen(?![a-zäöüß])|rennvelo",tanz:"tanz(?![a-zäöüß])|tanzen|tanzstunde|tanztraining|tanzkurs",lauf:"lauf(?![a-zäöüß])|laufen|lauftraining",rad:"rad(?![a-zäöüß])",kraft:"krafttraining|kraft(?![a-zäöüß])",fitness:"fitness(?![a-zäöüß])|fitnessstudio",garten:"garten(?![a-zäöüß])|gartenarbeit",inline:"inline(?![a-zäöüß])|inlineskat"};
const ACT_RX=Object.keys(ACT_WORDS).sort((a,b)=>b.length-a.length).map(w=>[new RegExp("(^|[^a-zäöüß])("+(ACT_END[w]||w)+")"),ACT_WORDS[w]]);
function parseAct(seg){const lo=seg.toLowerCase();if(/zähne|zaehne/.test(lo))return null;let key="";for(const [r,k] of ACT_RX){if(r.test(lo)){key=k;break}}
  if(!key)return null;const verb=/(gefahren|gelaufen|gerannt|geschwommen|gespielt|trainiert|gewandert|gemacht|geklettert|getanzt|gepaddelt|gerudert|unterwegs|war\b|warn\b|bin\b)/.test(lo);
  let min=null,m;if((m=lo.match(/(\d+(?:[.,]\d+)?)\s*(h|std|stunden?)\b/)))min=Math.round(qiNum(m[1])*60);if((m=lo.match(/(\d+)\s*(min|minuten)\b/)))min=(min||0)+(+m[1]);
  if(/halbe stunde/.test(lo))min=30;if(/(eine|1) stunde\b/.test(lo)&&min==null)min=60;
  if(min==null&&!verb)return null;
  const int=/(locker|gemütlich|leicht|entspannt)/.test(lo)?0:/(hart|intensiv|streng|anstrengend|voll)/.test(lo)?2:1;
  const date=qiDate(seg)||(/\bgestern\b/.test(lo)?iso(addDays(today(),-1)):iso(today()));if(date>iso(today()))return null;
  return{t:"act",key,name:actDef(key)[0].split(" / ")[0],min:min||60,minGuess:min==null,int,date}}
{const _pl=parseLocal;parseLocal=function(text){const out=[];const rest=[];
  qiSplit(text).forEach(seg=>{const a=/\b(kg|kilo|schritte|geschlafen|kaufen)\b/i.test(seg)?null:parseAct(seg);if(a)out.push(a);else rest.push(seg)});
  return out.concat(rest.length?_pl(rest.join("\n")):[])};window.ChangeParse=parseLocal}
{const _d=qiDesc;qiDesc=function(a){if(a.t==="act")return["Aktivität",a.name,`${a.minGuess?"Dauer geschätzt: ":""}${a.min} min · ${INT[a.int][0]}`+(a.date!==iso(today())?" · "+(a.date===iso(addDays(today(),-1))?"gestern":a.date):"")];return _d(a)}}
{const _c=qiCard;qiCard=function(where){let h=_c(where);if(qi.where===where&&qi.items.some(a=>a.t==="act"&&a.minGuess)){h=h.replace('<div class="row" style="gap:8px;margin-top:10px"><button class="btn primary" data-act="qi-apply">',
  `<div class="f" style="margin-top:8px"><label for="qi-min">Wie lange? (Minuten)</label><input id="qi-min" type="text" inputmode="numeric" value="${qi.items.find(a=>a.t==="act"&&a.minGuess).min}"></div><div class="row" style="gap:8px;margin-top:10px"><button class="btn primary" data-act="qi-apply">`)}return h}}
document.addEventListener("input",e=>{if(e.target&&e.target.id==="qi-min"){const a=qi.items.find(x=>x.t==="act"&&x.minGuess);const v=parseInt(e.target.value,10);if(a&&v>0)a.min=v}});
/* qiApply kennt „act“: vor dem Speichern abfangen */
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest('[data-act="qi-apply"]');if(!b)return;
  const acts=qi.items.filter(a=>a.t==="act"&&!a._off);if(!acts.length)return;acts.forEach(a=>{addAct(a);a._off=true});
  if(!qi.items.some(a=>!a._off)){e.stopImmediatePropagation();const w=qi.where;qi={text:"",items:[],where:""};commit();if(w==="coach")qiRefresh("coach");toast(acts.length===1?acts[0].name+" eingetragen – zählt für Kalorien & Erholung":"Aktivitäten eingetragen");try{celebrate()}catch(_){}}},true);
document.addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(!b)return;const a=b.dataset.act;
  if(a==="act-form"){actForm=!actForm;render();if(actForm)setTimeout(()=>{const i=$("#ac-n");if(i)i.focus()},50)}
  else if(a==="act-del"){const L=actsOn(b.dataset.d);S.acts[b.dataset.d]=L.filter(x=>x.id!==b.dataset.v);commit()}});
document.addEventListener("submit",e=>{const f=e.target;if(!f||f.dataset.form!=="act")return;e.preventDefault();const fd=new FormData(f);
  const min=parseInt(String(fd.get("min")||""),10);if(!(min>0)){toast("Minuten fehlen noch");return}
  const a=addAct({name:String(fd.get("name")||"").trim(),min,int:+fd.get("int"),date:fd.get("date")||iso(today())});actForm=false;commit();toast(a.name+" eingetragen · ca. "+actKcal(a)+" kcal");try{celebrate()}catch(_){}});
{const _vt=vTraining;vTraining=function(){const h=_vt();const sel=selDay?parseISO(selDay):today();const mark='<div class="section"><div class="section-h"><h2>Dein Fortschritt</h2>';
  return h.includes(mark)?h.replace(mark,actSection(sel)+mark):h+actSection(sel)}}

/* ---------- Ohne Smartwatch ---------- */
const STEP_EST=[["Kaum unterwegs",3000],["Normal",6000],["Viel zu Fuss",10000],["Sehr viel",14000]];
function nwForm(e){const p=P();const bedDef=fmt(bedtimeMin());const wakeDef=p.wake||"06:30";
  return`<form data-form="health-nw" class="card stack" style="gap:14px">
   <div class="stack" style="gap:8px"><b>Schlaf letzte Nacht</b><div class="grid3">
    <div class="f"><label for="nw-b">Ins Bett gegangen</label><input id="nw-b" name="bed" type="time" value="${esc(e.bed||bedDef)}"></div>
    <div class="f"><label for="nw-w">Aufgestanden</label><input id="nw-w" name="wake" type="time" value="${esc(e.wakeT||wakeDef)}"></div>
</div>
    <p class="small muted" id="nw-sl">${e.sleep?"Gespeichert: "+String(e.sleep).replace(".",",")+" h":"Die App rechnet die Schlafdauer selbst aus."}</p></div>
   <div class="stack" style="gap:8px"><b>Schritte gestern</b><p class="small muted">Dein Handy zählt mit: iPhone → App „Health“ → Schritte. Android → „Google Fit“ oder „Samsung Health“. Oder schätze:</p>
    <div class="row" style="gap:6px;flex-wrap:wrap">${STEP_EST.map(([l,v])=>`<button type="button" class="chip nw-st${+e.steps===v?" on":""}" data-act="nw-steps" data-v="${v}">${l} <span class="muted">~${v.toLocaleString("de-CH")}</span></button>`).join("")}</div>
    <div class="f"><label for="nw-s">oder genaue Zahl</label><input id="nw-s" name="steps" type="text" inputmode="numeric" value="${e.steps!=null?esc(e.steps):""}" placeholder="z. B. 7500"></div></div>
   <div class="f"><span class="flabel">Energie & Stimmung</span><div class="seg" id="energy">${[1,2,3,4,5].map(v=>`<button type="button" data-act="energy" data-v="${v}" class="${+e.energy===v?"on":""}" aria-label="Energie ${v} von 5">${v}</button>`).join("")}</div></div>
   <div class="f"><label for="nw-g">Gewicht (kg, freiwillig)</label><input id="nw-g" name="weight" type="text" inputmode="decimal" value="${e.weight!=null?esc(e.weight):""}"></div>
   <div class="row"><button class="btn primary" type="submit">Speichern</button></div></form>`}
function sleepFrom(bed,wake,lat){const b=toMin(bed),w=toMin(wake);if(b==null||w==null)return null;let m=w-b;if(m<=0)m+=1440;m-=(+lat||0);return Math.round(Math.max(0,Math.min(16*60,m))/6)/10}
{const _vg=vGesundheit;vGesundheit=function(){let h=_vg();const nw=!!P().noWatch;const e=S.health[iso(today())]||{};
  const tog=`<div class="modes" style="margin-bottom:10px" role="group" aria-label="Messart"><button type="button" data-act="nw-mode" data-v="0" aria-pressed="${!nw}">Mit Uhr / App</button><button type="button" data-act="nw-mode" data-v="1" aria-pressed="${nw}">Ohne Uhr</button></div>`;
  const i=h.indexOf('<form data-form="health"');if(i<0)return h;const j=h.indexOf("</form>",i)+7;
  return h.slice(0,i)+tog+(nw?nwForm(e):h.slice(i,j))+h.slice(j)}}
document.addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(!b)return;const a=b.dataset.act;
  if(a==="nw-mode"){S.profile.noWatch=b.dataset.v==="1";commit()}
  else if(a==="nw-steps"){const i=$("#nw-s");if(i)i.value=b.dataset.v;document.querySelectorAll(".nw-st").forEach(x=>x.classList.toggle("on",x===b))}});
document.addEventListener("input",e=>{const t=e.target;if(!t||!["nw-b","nw-w"].includes(t.id))return;const h=sleepFrom($("#nw-b").value,$("#nw-w").value,0);const o=$("#nw-sl");if(o&&h!=null)o.textContent="Das sind etwa "+String(h).replace(".",",")+" h Schlaf.";});
document.addEventListener("submit",e=>{const f=e.target;if(!f||f.dataset.form!=="health-nw")return;e.preventDefault();const fd=new FormData(f);const di=iso(today());ensureOwn();
  const o={};const sl=sleepFrom(fd.get("bed"),fd.get("wake"),0);if(sl!=null){o.sleep=sl;o.bed=fd.get("bed");o.wakeT=fd.get("wake");o.est=true}
  const st=parseInt(String(fd.get("steps")||"").replace(/[^\d]/g,""),10);if(st>0)o.steps=st;
  const w=numIn(fd.get("weight"));if(w>20&&w<300){o.weight=w;S.profile.weightKg=w}const on=document.querySelector("#energy button.on");if(on)o.energy=+on.dataset.v;
  S.health[di]=Object.assign({},S.health[di],o);commit();toast("Check-in gespeichert"+(o.sleep?" · "+String(o.sleep).replace(".",",")+" h Schlaf":""))});
