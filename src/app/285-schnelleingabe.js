/* ============ Schnell-Eingabe: einfach sagen, was ansteht ============ */
/* Versteht Sätze wie „Morgen 14 Uhr Präsentation Bio“, „Am Freitag Matheprüfung“,
   „Zum Mittag Pasta gegessen“, „62,5 kg“, „7,5 h geschlafen“, „Milch und Brot kaufen“.
   1) Ein lokaler Parser (ohne Internet, ohne KI-Kosten) erkennt die häufigen Fälle.
   2) Nur wenn er nichts findet, fragt die App die KI (falls verfügbar).
   3) Nichts wird ohne Bestätigung gespeichert: Es erscheint eine Karte „Eintragen?“. */
const WDN=["sonntag","montag","dienstag","mittwoch","donnerstag","freitag","samstag"];
const MON_RX=[["jan","januar"],["feb","februar"],["mär","märz","maerz"],["apr","april"],["mai"],["jun","juni"],["jul","juli"],["aug","august"],["sep","sept","september"],["okt","oktober"],["nov","november"],["dez","dezember"]];
const MON_WORD=new RegExp("(?:^|[^\\d])(\\d{1,2})(?:\\.\\s*|\\s+)("+MON_RX.flat().sort((a,b)=>b.length-a.length).join("|")+")\\.?(?![a-zäöüß])");
const QI_KIND={pruefung:/\b(prüfung|pruefung|test|klausur|probe|examen|exam|lernkontrolle|matura|abschlussprüfung)\b|(prüfung|klausur|test)\b/i,
  vortrag:/\b(präsentation|praesentation|vortrag|referat|präsentieren|pitch)\b|(präsentation|vortrag|referat)\b/i,
  bewerbung:/\b(vorstellungsgespräch|bewerbungsgespräch|bewerbung|schnupper\w*)\b/i,
  wettkampf:/\b(wettkampf|rennen|triathlon|marathon|turnier|match|spiel gegen)\b/i,
  fest:/\b(party|geburtstag|fest|ausgang|feier|hochzeit|konzert)\b/i,
  termin:/ärzt|\b(termin|arzt|zahnarzt|physio|meeting|besprechung|sitzung|coiffeur|friseur|elternabend|treffen)\b/i};
const QI_TASK=/\b(abgabe|abgeben|hausaufgabe|hausaufgaben|aufgabe|erledigen|nicht vergessen|erinner\w*|muss ich|ich muss|to ?do)\b/i;
const QI_MEAL=/\b(gegessen|getrunken|zum frühstück|zum zmorge|zmorge|zum mittag\w*|zmittag|zum abend\w*|znacht|als snack|snack|gefrühstückt)\b/i;
function qiDate(t){const now=today();let d=null,m;const lo=t.toLowerCase();
  if(/(^|[^a-zäöüß])übermorgen(?![a-zäöüß])/.test(lo))d=addDays(now,2);else if(/\bmorgen\b/.test(lo)&&!/\bmorgens\b/.test(lo)&&!/\bguten morgen\b/.test(lo))d=addDays(now,1);else if(/\bheute\b/.test(lo))d=now;
  if(!d&&(m=lo.match(/\bin\s+(\d+|einer|einem|zwei|drei|vier|fünf)\s+(tag|tagen|woche|wochen)\b/))){const n={einer:1,einem:1,zwei:2,drei:3,vier:4,fünf:5}[m[1]]||+m[1];d=addDays(now,/woche/.test(m[2])?n*7:n)}
  if(!d&&(m=lo.match(/\b(\d{4})-(\d{2})-(\d{2})\b/)))d=parseISO(m[0]);
  const mk=(y,mo,da)=>{const x=new Date(y,mo,da);return x.getMonth()===mo&&x.getDate()===da?x:null};
  if(!d&&(m=lo.match(/\b(\d{1,2})\.\s?(\d{1,2})\.(\d{2,4})?(?!\d)/))){let y=m[3]?+m[3]:now.getFullYear();if(y<100)y+=2000;d=mk(y,+m[2]-1,+m[1]);if(d&&!m[3]&&d<now)d=mk(y+1,+m[2]-1,+m[1])}
  if(!d&&(m=lo.match(MON_WORD))){const i=MON_RX.findIndex(a=>a.includes(m[2]));const y=now.getFullYear();d=mk(y,i,+m[1]);if(d&&d<now)d=mk(y+1,i,+m[1])}
  const nw=/nächste[nm]?\s+woche/.test(lo);
  if(!d){for(let i=0;i<7;i++){if(new RegExp("\\b"+WDN[i]+"s?\\b").test(lo)){if(nw)d=addDays(mondayOf(now),7+(i+6)%7);else{let diff=(i-now.getDay()+7)%7;if(diff===0)diff=7;d=addDays(now,diff)}break}}}
  if(!d&&nw)d=addDays(mondayOf(now),7);
  return d&&!isNaN(d)?iso(d):null}
function qiTime(t){let m=t.match(/\b(?:um\s*)?([01]?\d|2[0-3])(?:[:.]([0-5]\d))?\s*uhr\b/i)||t.match(/\b([01]?\d|2[0-3])[:.]([0-5]\d)\b(?![.\d])/);
  if(!m){const h=t.match(/\bhalb\s+(\d{1,2})\b/i);if(h){let x=+h[1]-1;if(x<7)x+=12;return pad(x)+":30"}return null}
  let h=+m[1];const mi=m[2]?+m[2]:0;if(/\b(nachmittags?|abends?|am abend|am nachmittag)\b/i.test(t)&&h<12)h+=12;return pad(h)+":"+pad(mi)}
function qiNum(s){return parseFloat(String(s).replace(/[’'\s]/g,"").replace(",","."))}
function qiTitle(t){let s=" "+t+" ";s=s.replace(/(^|[^a-zäöüß])übermorgen(?![a-zäöüß])/gi,"$1 ");
  s=s.replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g," ").replace(/\b\d{1,2}\.\s?\d{1,2}\.(\d{2,4})?/g," ")
   .replace(new RegExp("\\b(am|bis|ab)?\\s*"+MON_WORD.source.replace("(?:^|[^\\d])",""),"gi")," ")
   .replace(/\b(um\s*)?([01]?\d|2[0-3])([:.][0-5]\d)?\s*uhr\b/gi," ").replace(/\b([01]?\d|2[0-3])[:.][0-5]\d\b(?![.\d])/g," ").replace(/\bhalb\s+\d{1,2}\b/gi," ")
   .replace(/\b(heute|morgen|übermorgen|nächste[nmrs]?\s+woche|in\s+\S+\s+(tagen?|wochen?)|nachmittags?|abends?|morgens|vormittags?|am abend|am nachmittag|am morgen)\b/gi," ")
   .replace(new RegExp("\\b(am|an|diesen|nächsten|kommenden)?\\s*("+WDN.join("|")+")s?\\b","gi")," ")
   .replace(/\b(ich|wir|habe|hab|haben|hat|da|ist|es|gibt|gibts|eine|einen|ein|einem|der|die|das|den|am|um|noch|wieder|nicht vergessen|erinnere mich( an)?|erinner mich( an)?|bitte|bis|muss|ich muss|steht|mal|so|also|und zwar|dann)\b/gi," ")
   .replace(/[!?.,;:–-]+\s*$/,"").replace(/^\s*[,;:–-]+/,"").replace(/\s{2,}/g," ").trim();
  return s?s.charAt(0).toUpperCase()+s.slice(1):""}
function qiSplit(text){return String(text||"").replace(/([^\d\s][.!?])\s+(?=[A-ZÄÖÜ])/g,"$1\n").split(/\n+|;\s*|\s+und\s+(?=(?:am|morgen|heute|übermorgen|nächste|ich|wir|um)\b)/i).map(x=>x.trim()).filter(Boolean)}
function parseLocal(text){const out=[];
  qiSplit(text).forEach(seg0=>{const qOnly=/\?\s*$/.test(seg0)&&!/[,–-]\s*(was|wie|wann|kannst|könntest|soll|sollte|hilf|gib|mach|hast)\b/i.test(seg0);if(qOnly||/^(was|wie|wann|wo|warum|wieso|weshalb|welche[rsnm]?|kannst|könntest|kann|soll|sollte|sollen|darf|hilf|gib|mach|hast|bist|ist es|gibt es|meinst)\b/i.test(seg0))return;const seg=seg0.replace(/\s*[,–-]\s*(was|wie|wann|kannst|könntest|soll|sollte|hilf|gib|mach|hast)\b.*$/i,"").replace(/\?.*$/,"").trim()||seg0;const lo=seg.toLowerCase();let m;const date=qiDate(seg),time=qiTime(seg);
    // Messwerte
    let hit=false;
    if(!/kauf/.test(lo)&&(m=lo.match(/(\d{2,3}(?:[.,]\d)?)\s*(kg|kilo)\b/))){const v=qiNum(m[1]);if(v>=25&&v<=300){out.push({t:"health",k:"weight",v,date:date||iso(today())});hit=true}}
    if((m=lo.match(/(\d{1,2}(?:[.,]\d+)?)\s*(h|std|stunden)\b[^.]*\b(geschlafen|schlaf)|\b(geschlafen|schlaf)\w*[^.\d]*(\d{1,2}(?:[.,]\d+)?)\s*(h|std|stunden)\b/))){const v=qiNum(m[1]||m[5]);if(v>0&&v<=16){out.push({t:"health",k:"sleep",v,date:date||iso(today())});hit=true}}
    if((m=lo.match(/(\d[\d'’.]{2,7})\s*schritte\b/))){const v=Math.round(qiNum(String(m[1]).replace(/[.'’]/g,"")));if(v>0&&v<100000){out.push({t:"health",k:"steps",v,date:date||iso(today())});hit=true}}
    if((m=lo.match(/ruhepuls\D{0,12}(\d{2,3})/))){out.push({t:"health",k:"rhr",v:+m[1],date:date||iso(today())});hit=true}
    if(hit)return;
    // Einkauf
    if((m=seg.match(/^(?:einkaufen|kaufen|einkaufsliste|auf die einkaufsliste|noch kaufen)\s*[:\-]?\s*(.+)$/i))||(m=seg.match(/^(.+?)\s+(?:noch\s+)?(?:kaufen|einkaufen|auf die einkaufsliste(?: setzen)?)\s*[.!]?$/i))){
      m[1].split(/,|\s+und\s+|\s+&\s+/).map(x=>x.trim().replace(/^(noch|bitte)\s+/i,"")).filter(Boolean).forEach(n=>out.push({t:"shop",n:n.charAt(0).toUpperCase()+n.slice(1)}));return}
    // Mahlzeit
    if(QI_MEAL.test(lo)){const slot=/frühstück|zmorge|gefrühstückt/.test(lo)?"Frühstück":/mittag/.test(lo)?"Mittagessen":/abend|znacht/.test(lo)?"Abendessen":/snack/.test(lo)?"Snack":curSlot();
      const k=lo.match(/(\d{2,4})\s*kcal/);let name=seg.replace(/\b(\d{2,4})\s*kcal\b/i,"").replace(new RegExp(QI_MEAL.source,"gi")," ").replace(/\b(ich|habe|hab|zum|zu|als|heute|gerade|eben|mittag|abend|frühstück)\b/gi," ").replace(/\s{2,}/g," ").replace(/[.!]+$/,"").trim();
      if(name){out.push({t:"meal",name:name.charAt(0).toUpperCase()+name.slice(1),slot,kcal:k?+k[1]:null,date:date||iso(today())});return}}
    // Termine & Aufgaben
    let type=null;for(const k of ["pruefung","vortrag","bewerbung","wettkampf","fest","termin"])if(QI_KIND[k].test(seg)){type=k;break}
    const isTask=QI_TASK.test(lo)&&!(type&&type!=="termin");
    if(isTask){const title=qiTitle(seg.replace(/\b(abgeben|erledigen|nicht vergessen|erinner\w*( mich)?( an)?|muss ich|ich muss|to ?do)\b/gi," "))||"Aufgabe";out.push({t:"task",title,due:date||iso(today()),time:time||""});return}
    if(type||date||time){const title=qiTitle(seg)||(EVT[type||"termin"]||EVT.termin)[0];out.push({t:"event",title,type:type||"termin",date:date||iso(today()),time:time||""})}
  });return out}
async function parseAI(text){if(!sampleFn)return[];
  const prompt=`Heute ist ${WDL[today().getDay()]}, ${iso(today())}. Lies die Eingabe einer Person für ihre Planungs-App und gib zurück, was eingetragen werden soll.
Eingabe: """${String(text).slice(0,600)}"""
Antworte NUR als JSON: {"aktionen":[
 {"typ":"termin","titel":"kurz","art":"pruefung|vortrag|bewerbung|wettkampf|fest|termin","datum":"YYYY-MM-DD","zeit":"HH:MM oder leer"},
 {"typ":"aufgabe","titel":"kurz","bis":"YYYY-MM-DD"},
 {"typ":"mahlzeit","name":"...","mahlzeit":"Frühstück|Mittagessen|Snack|Abendessen","kcal":Zahl oder null},
 {"typ":"messwert","art":"weight|sleep|steps|rhr","wert":Zahl},
 {"typ":"einkauf","name":"..."}]}
Nur was eindeutig gemeint ist. Wenn nichts passt: {"aktionen":[]}.`;
  try{const r=await sampleFn.json(prompt,{modelTier:"quick",cache:false});const ok=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||"");
    return(r&&r.aktionen||[]).slice(0,8).map(a=>{
      if(a.typ==="termin"&&a.titel&&ok(a.datum))return{t:"event",title:String(a.titel).slice(0,80),type:EVT[a.art]?a.art:"termin",date:a.datum,time:/^\d{2}:\d{2}$/.test(a.zeit||"")?a.zeit:""};
      if(a.typ==="aufgabe"&&a.titel)return{t:"task",title:String(a.titel).slice(0,80),due:ok(a.bis)?a.bis:iso(today()),time:""};
      if(a.typ==="mahlzeit"&&a.name)return{t:"meal",name:String(a.name).slice(0,80),slot:SLOT_SHARE[a.mahlzeit]!=null?a.mahlzeit:curSlot(),kcal:+a.kcal>0?Math.round(+a.kcal):null,date:iso(today())};
      if(a.typ==="messwert"&&["weight","sleep","steps","rhr"].includes(a.art)&&+a.wert>0)return{t:"health",k:a.art,v:+a.wert,date:iso(today())};
      if(a.typ==="einkauf"&&a.name)return{t:"shop",n:String(a.name).slice(0,60)};
      return null}).filter(Boolean)}catch(e){return[]}}
window.ChangeParse=parseLocal;
const QI_LBL={weight:["Gewicht","kg"],sleep:["Schlaf","h"],steps:["Schritte",""],rhr:["Ruhepuls","/min"]};
function qiDesc(a){const dl=x=>{const d=parseISO(x);const n=daysBetween(today(),d);return n===0?"heute":n===1?"morgen":n===2?"übermorgen":WD[d.getDay()]+", "+d.getDate()+". "+MON[d.getMonth()]};
  if(a.t==="event")return[(EVT[a.type]||EVT.termin)[0],a.title,dl(a.date)+(a.time?" · "+a.time:"")];
  if(a.t==="task")return["Aufgabe",a.title,"bis "+dl(a.due)];
  if(a.t==="meal")return["Mahlzeit",a.name,a.slot+(a.kcal?" · "+a.kcal+" kcal":" · Kalorien werden geschätzt")];
  if(a.t==="health")return[QI_LBL[a.k][0],String(a.v).replace(".",",")+(QI_LBL[a.k][1]?" "+QI_LBL[a.k][1]:""),dl(a.date)];
  if(a.t==="shop")return["Einkauf",a.n,"auf die Einkaufsliste"];return["","",""]}
let qi={text:"",items:[],busy:false,src:"",where:"",empty:false};
function qiCard(where){if(qi.where!==where)return"";
  if(qi.busy)return`<div class="card qi-card"><p class="small muted">Ich lese das…</p></div>`;
  if(qi.empty)return where==="heute"?`<div class="card qi-card"><p class="small">Dafür habe ich nichts zum Eintragen gefunden.</p><div class="row" style="gap:8px;margin-top:8px">${sampleFn?`<button class="btn sm primary" data-act="qi-coach">Den Coach fragen</button>`:""}<button class="btn sm ghost" data-act="qi-clear">Schliessen</button></div></div>`:"";
  if(!qi.items.length)return"";
  return`<div class="card qi-card" role="group" aria-label="Eintragen?"><div class="row" style="justify-content:space-between"><b>Soll ich das eintragen?</b><span class="small muted">${qi.src==="ki"?"erkannt vom Coach":"automatisch erkannt"}</span></div>
   <div class="list" style="margin-top:6px">${qi.items.map((a,i)=>{const[k,t,s]=qiDesc(a);return`<label class="li qi-li"><input type="checkbox" data-qi="${i}" ${a._off?"":"checked"}><div class="main"><span class="qi-k">${esc(k)}</span><b>${esc(t)}</b><span class="small muted">${esc(s)}</span></div></label>`}).join("")}</div>
   <div class="row" style="gap:8px;margin-top:10px"><button class="btn primary" data-act="qi-apply">Eintragen</button><button class="btn ghost" data-act="qi-clear">Verwerfen</button></div></div>`}
function qiRefresh(w){if((w||qi.where)==="coach"){if(sheetOpen==="coach"){const b=$("#sheet-body");if(b){b.innerHTML=vCoach();scrollChat()}}}else render()}
async function qiFromText(text,where){text=String(text||"").trim();if(!text)return;try{localStorage.setItem("change-qi","1")}catch(e){}qi={text,items:parseLocal(text),busy:false,src:"lokal",where,empty:false};
  if(!qi.items.length&&sampleFn&&where==="heute"&&(true||/\b(morgen|heute|übermorgen|uhr|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|gegessen|kg|schritte|geschlafen|kaufen|prüfung|termin|vortrag)\b|\d{1,2}\.\d{1,2}\./i.test(text))){
    qi.busy=true;qiRefresh();const ai=await parseAI(text);qi.busy=false;qi.items=ai;qi.src="ki"}
  qi.empty=!qi.items.length;qiRefresh()}
async function qiApply(){const sel=qi.items.filter(a=>!a._off);const where=qi.where;qi={text:"",items:[],where:""};if(where==="coach")qiRefresh("coach");else render();if(!sel.length)return;
  ensureOwn();let n=0;
  for(const a of sel){
    if(a.t==="event"){S.events=S.events||[];const ev={id:uid(),title:a.title,type:a.type,date:a.date,time:a.time||"",notes:"",checklist:[]};S.events.push(ev);linkExam(ev);n++}
    else if(a.t==="task"){S.tasks=S.tasks||[];S.tasks.push({id:uid(),title:a.title,subject:"",kind:"aufgabe",area:"",due:a.due,mins:60,done:false});n++}
    else if(a.t==="meal"){let kcal=a.kcal,p=0;if(!kcal){const est=await estimateMeal(a.name);if(est){kcal=est.kcal;p=est.p}}
      (S.meals[a.date]=S.meals[a.date]||[]).push({id:uid(),slot:a.slot,name:a.name,kcal:kcal||0,p,est:!a.kcal});n++}
    else if(a.t==="health"){S.health[a.date]=Object.assign({},S.health[a.date],{[a.k]:a.v});if(a.k==="weight")S.profile.weightKg=a.v;n++}
    else if(a.t==="shop"){S.shopping=S.shopping||[];S.shopping.push({id:uid(),n:a.n,g:0,ing:[a.n,0,"g","vorrat"],cat:"vorrat",done:false,from:"Schnell-Eingabe"});n++}}
  commit();if(where==="coach")qiRefresh("coach");
  toast(n===1?"Eingetragen":n+" Einträge gespeichert");try{celebrate()}catch(e){}}
function quickBar(){const sr=!!(window.SpeechRecognition||window.webkitSpeechRecognition);
  return`<form data-form="quick" class="quick" autocomplete="off"><label for="qi-in" class="sr-only">Schnell eintragen</label>
   <input id="qi-in" name="q" placeholder="Was steht an? z. B. „Morgen 14 Uhr Vortrag“" enterkeyhint="send" value="${esc(qi.where==="heute"&&!qi.items.length?"":"")}">
   ${sr?`<button type="button" class="iconbtn qi-mic" data-act="qi-mic" aria-label="Sprechen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button>`:""}
   <button class="iconbtn qi-go" type="submit" aria-label="Eintragen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form>${qi.where!=="heute"&&!qiUsed()?`<div class="qi-ex">${["Morgen 14 Uhr Vortrag Bio","Pasta zum Mittag gegessen","Freitag Matheprüfung","7 h geschlafen"].map(x=>`<button type="button" class="chip" data-act="qi-ex" data-v="${esc(x)}">${esc(x)}</button>`).join("")}</div>`:""}${qiCard("heute")}`}
function qiUsed(){try{return localStorage.getItem("change-qi")==="1"}catch(e){return false}}
let qiRec=null;
function qiMic(btn){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return;
  if(qiRec){try{qiRec.stop()}catch(e){}return}
  qiRec=new SR();qiRec.lang=({de:"de-CH",en:"en-US",fr:"fr-CH",it:"it-CH"})[curLang()]||"de-CH";qiRec.interimResults=true;qiRec.maxAlternatives=1;btn.classList.add("rec");
  const inp=$("#qi-in");qiRec.onresult=e=>{let t="";for(const r of e.results)t+=r[0].transcript;if(inp)inp.value=t;if(e.results[e.results.length-1].isFinal){qiRec.stop();qiFromText(t,"heute")}};
  qiRec.onend=()=>{qiRec=null;btn.classList.remove("rec")};qiRec.onerror=()=>{toast("Spracheingabe ist hier nicht verfügbar.")};try{qiRec.start()}catch(e){qiRec=null;btn.classList.remove("rec")}}
document.addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(!b)return;const a=b.dataset.act;
  if(a==="qi-apply")qiApply();else if(a==="qi-clear"){const w=qi.where;qi={text:"",items:[],where:""};if(w==="coach")qiRefresh("coach");else render()}
  else if(a==="qi-coach"){const t=qi.text;qi={text:"",items:[],where:""};render();ask(t)}else if(a==="qi-mic")qiMic(b);
  else if(a==="qi-ex"){const inp=$("#qi-in");if(inp){inp.value=b.dataset.v;inp.focus()}}});
document.addEventListener("change",e=>{const i=e.target&&e.target.dataset&&e.target.dataset.qi;if(i!=null&&qi.items[+i])qi.items[+i]._off=!e.target.checked});
document.addEventListener("submit",e=>{const f=e.target;if(!f||f.dataset.form!=="quick")return;e.preventDefault();const v=String(new FormData(f).get("q")||"").trim();if(!v)return;f.reset();qiFromText(v,"heute")});
