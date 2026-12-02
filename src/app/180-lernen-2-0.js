/* ============ Lernen 2.0: Scan, Themen, Kurztests, Bereitschaft, Vortrag üben ============ */
let scanSt={status:"idle"},quizSt=null,presSt=null,openExam=null;
function topicMastery(tp){const sc=tp.scores||[];if(!sc.length)return tp.ok?80:null;const last=sc[sc.length-1].pct;const prev=sc.length>1?sc[sc.length-2].pct:last;return Math.round(last*.7+prev*.3)}
function readiness2(t){if(t.kind==="praesentation"){const fb=t.feedback||[];if(!fb.length)return 0;return Math.round(fb[fb.length-1].avg*20)}
  const tps=t.topics||[];if(!tps.length)return null;return Math.round(tps.reduce((a,tp)=>a+(topicMastery(tp)||0),0)/tps.length)}
function sqClass(v){return v==null?"sq0":v>=80?"sq3":v>=50?"sq2":"sq1"}
function squares(t){if(t.kind==="praesentation"){const fb=(t.feedback||[]).slice(-1)[0];return fb?`<div class="sqs">${fb.scores.map(x=>`<i class="${sqClass(x.p*20)}" title="${esc(x.k)}: ${x.p}/5"></i>`).join("")}</div>`:`<div class="sqs"><i class="sq0"></i><i class="sq0"></i><i class="sq0"></i><i class="sq0"></i><i class="sq0"></i></div>`}
  return`<div class="sqs">${(t.topics||[]).map(tp=>`<i class="${sqClass(topicMastery(tp))}" title="${esc(tp.name)}"></i>`).join("")||'<span class="small muted">Noch keine Themen</span>'}</div>`}
function weakest(t){return(t.topics||[]).slice().sort((a,b)=>(topicMastery(a)??-1)-(topicMastery(b)??-1))[0]}
/* ---- Scan ---- */
async function onScan(ev){
  const files=[...(ev.target.files||[])];if(!files.length||!sampleFn)return;
  let max=4;try{const l=await sampleFn.limits();if(l&&l.images)max=l.images.maxCount}catch(e){}
  const blobs=[];for(const f of files.slice(0,max)){try{blobs.push(await shrink(f))}catch(e){blobs.push(f)}}
  scanSt={status:"busy",n:blobs.length};render();
  const forExam=ev.target.dataset.exam||"";const ex=forExam?S.tasks.find(t=>t.id===forExam):null;
  const prompt=`Lies die Fotos (Prüfungsankündigung, Lernziele, Stoffliste, Prüfungsplan oder Folien). Heute ist ${iso(today())}.
${ex?`Es geht um die bestehende Prüfung "${ex.title}" (${ex.subject||""}). Extrahiere nur deren Themen.`:"Erkenne ALLE Prüfungen und Präsentationen auf den Fotos (ein Prüfungsplan kann viele enthalten)."}
Teile den Stoff in 3–10 klar abgegrenzte, prüfbare Themen mit kurzer Beschreibung, was man können muss.
Antworte NUR als JSON: {"pruefungen":[{"titel":"...","fach":"...","art":"pruefung"|"praesentation","datum":"YYYY-MM-DD" oder "","themen":[{"name":"...","details":"was genau gekonnt werden muss"}]}],"hinweis":"" oder kurzer Hinweis, falls etwas unleserlich ist}`;
  try{const r=await sampleFn.json(prompt,{images:blobs,cache:false});
    const list=(r&&r.pruefungen||[]).slice(0,15).map(x=>({_on:true,title:String(x.titel||"Prüfung"),subject:String(x.fach||""),kind:x.art==="praesentation"?"praesentation":"pruefung",due:/^\d{4}-\d{2}-\d{2}$/.test(x.datum||"")?x.datum:"",topics:(x.themen||[]).slice(0,12).map(t=>({name:String(t.name||""),details:String(t.details||"")}))}));
    scanSt={status:"done",list,hint:String(r&&r.hinweis||""),exam:forExam};
  }catch(e){scanSt={status:"error",err:e&&e.code==="not_granted"?"Für das Scannen braucht die App deine Erlaubnis, Bilder an Claude zu senden.":"Das Foto konnte nicht gelesen werden. Versuch es heller und gerade von oben."}}
  render();
}
function applyScan(){ensureOwn();const sc=scanSt;let n=0;
  if(sc.exam){const t=S.tasks.find(x=>x.id===sc.exam);if(t){t.topics=t.topics||[];sc.list.forEach(x=>x.topics.forEach(tp=>{if(!t.topics.some(y=>y.name===tp.name)){t.topics.push({id:uid(),name:tp.name,details:tp.details,scores:[],ok:false});n++}}))}}
  else sc.list.filter(x=>x._on).forEach(x=>{n++;S.tasks.push({id:uid(),title:x.title,subject:x.subject,kind:x.kind,due:x.due||iso(addDays(today(),14)),mins:x.kind==="praesentation"?120:Math.max(90,x.topics.length*30),done:false,topics:x.topics.map(tp=>({id:uid(),name:tp.name,details:tp.details,scores:[],ok:false}))})});
  scanSt={status:"idle"};commit();toast(sc.exam?n+" Themen ergänzt":n+" hinzugefügt – Lernzeit eingeplant")}
function scanCard(){
  if(!photoCap)return"";
  if(scanSt.status==="busy")return`<div class="card"><p class="small muted pulse">Die App liest ${scanSt.n>1?scanSt.n+" Fotos":"das Foto"}… (10–40 s)</p></div>`;
  if(scanSt.status==="done"){const L=scanSt.list;return`<div class="card stack" style="gap:10px;border-color:var(--accent)"><h3>${scanSt.exam?"Gefundene Themen":"Gefunden: "+L.length}</h3>${scanSt.hint?`<p class="small muted">${esc(scanSt.hint)}</p>`:""}
   ${L.map((x,i)=>`<div class="stack" style="gap:4px;border-bottom:1px solid var(--line);padding-bottom:8px">${scanSt.exam?"":`<label class="row small" style="gap:8px;cursor:pointer"><input type="checkbox" data-act="scan-toggle" value="${i}" ${x._on?"checked":""}><span><b>${esc(x.title)}</b> · ${x.kind==="praesentation"?"Präsentation":"Prüfung"}${x.subject?" · "+esc(x.subject):""} · ${x.due?esc(x.due.split("-").reverse().join(".")):"Datum fehlt (in 14 Tagen)"}</span></label>`}
    <div class="row" style="gap:4px">${x.topics.map(tp=>`<span class="chip">${esc(tp.name)}</span>`).join("")}</div></div>`).join("")||'<p class="small muted">Nichts erkannt.</p>'}
   <div class="row"><button class="btn primary" data-act="scan-apply" ${L.length?"":"disabled"}>Übernehmen</button><button class="btn ghost" data-act="scan-cancel">Verwerfen</button></div></div>`}
  return`<div class="card stack" style="gap:10px">${scanSt.status==="error"?`<div class="alert warn"><div><p class="small">${esc(scanSt.err)}</p></div></div>`:""}
   <div><h3>Prüfung scannen</h3><p class="small muted">Fotografier das Prüfungsblatt, die Lernziele oder einen ganzen Prüfungsplan. Die App erkennt Fach, Datum und Themen, auch mehrere Prüfungen auf einmal.</p></div>
   <div><label class="btn primary" for="scan-in">${CAM} Fotos scannen</label><input id="scan-in" type="file" accept="image/*" multiple hidden></div></div>`;
}
/* ---- Kurztest ---- */
async function startQuiz(tid,pid){
  const t=S.tasks.find(x=>x.id===tid);const tp=t&&(t.topics||[]).find(x=>x.id===pid);if(!tp||!sampleFn)return;
  quizSt={tid,pid,status:"busy",start:Date.now()};openSheet("quiz");
  const prev=(tp.scores||[]).slice(-1)[0];
  const prompt=`Erstelle einen kurzen Verständnis-Test (ca. 10 Minuten) für eine Prüfung. Fach: ${t.subject||"?"}; Prüfung: "${t.title}"; Thema: "${tp.name}" – ${tp.details||""}. Person: ${age()} Jahre${dayInfo(today()).type?"":""}. ${prev?"Letzter Test: "+prev.pct+" %"+(prev.weak?", Schwächen: "+prev.weak:"")+". Fokussiere auf die Schwächen.":""}
Prüfe echtes Verständnis (Anwenden, Erklären, Rechnen), nicht nur Auswendiglernen. 8 Fragen: 5 Multiple Choice (4 Optionen, genau eine richtig, plausible Distraktoren) und 3 offene Kurzfragen (Antwort in 1–3 Sätzen oder eine Rechnung). Sprache Deutsch (Schweizer Schreibweise).
Antworte NUR als JSON: {"fragen":[{"typ":"mc","frage":"...","optionen":["...","...","...","..."],"richtig":Index 0–3,"erklaerung":"kurz, warum"},{"typ":"offen","frage":"...","loesung":"Musterlösung kurz","kriterien":"woran man eine richtige Antwort erkennt"}]}`;
  try{const r=await sampleFn.json(prompt,{cache:false});const qs=(r&&r.fragen||[]).filter(q=>q&&q.frage).slice(0,10).map(q=>q.typ==="mc"&&Array.isArray(q.optionen)&&q.optionen.length>=2?{type:"mc",q:String(q.frage),opts:q.optionen.map(String).slice(0,5),correct:Math.max(0,Math.min(q.optionen.length-1,+q.richtig||0)),ex:String(q.erklaerung||"")}:{type:"open",q:String(q.frage),ans:String(q.loesung||""),crit:String(q.kriterien||"")});
    if(!qs.length)throw 0;quizSt=Object.assign(quizSt,{status:"run",qs,i:0,res:[],pick:null,shown:false})}
  catch(e){quizSt={status:"error",err:e&&e.code==="not_granted"?"Der Coach braucht deine Erlaubnis.":"Test konnte nicht erstellt werden. Versuch es nochmal."}}
  rerenderSheet();
}
function finishQuiz(){const q=quizSt;const t=S.tasks.find(x=>x.id===q.tid);const tp=t&&(t.topics||[]).find(x=>x.id===q.pid);
  const pct=Math.round(q.res.reduce((a,b)=>a+b,0)/q.qs.length*100);const weak=q.qs.filter((x,i)=>q.res[i]<1).map(x=>x.q.slice(0,60)).slice(0,3).join(" | ");
  if(tp){tp.scores=(tp.scores||[]).concat({d:iso(today()),pct,weak});if(pct>=80)tp.ok=true}
  q.status="done";q.pct=pct;if(pct>=80)setTimeout(celebrate,200);q.mins=Math.round((Date.now()-q.start)/60000);commit()}
function vQuiz(){const q=quizSt;if(!q)return"";
  const t=q.tid&&S.tasks.find(x=>x.id===q.tid);const tp=t&&(t.topics||[]).find(x=>x.id===q.pid);
  const head=tp?`<div><span class="label">${esc(t.subject||t.title)} · 10-Minuten-Test</span><h2 style="font-size:22px;margin-top:2px">${esc(tp.name)}</h2></div>`:"";
  if(q.status==="busy")return head+`<p class="small muted pulse">Test wird erstellt…</p>`;
  if(q.status==="error")return`<div class="alert warn"><div><p class="small">${esc(q.err)}</p></div></div>`;
  if(q.status==="done"){const ok=q.pct>=80;return`${head}<div class="card stack" style="gap:8px;align-items:flex-start"><span class="label">Ergebnis</span><div class="v num" style="font-family:var(--f-display);font-size:44px;font-weight:700;color:${ok?"var(--ok)":q.pct>=50?"var(--warn)":"var(--bad)"}">${q.pct} %</div>
   <p>${ok?"Verstanden! Das Thema ist abgehakt. Wiederhol es kurz vor der Prüfung noch einmal.":q.pct>=50?"Guter Anfang. Schau dir die Fehler an und mach den Test in 1–2 Tagen nochmal.":"Hier fehlt noch das Verständnis. Lies die Erklärungen, frag den Coach und versuch es morgen erneut."}</p>
   <span class="small muted">${q.mins} min · Abrufen und Wiederholen mit Abstand ist die wirksamste Lernmethode.</span></div>
   <div class="stack" style="gap:6px">${q.qs.map((x,i)=>`<div class="row small" style="flex-wrap:nowrap;gap:8px;align-items:flex-start"><i class="sqi ${q.res[i]>=1?"sq3":q.res[i]>0?"sq2":"sq1"}"></i><span>${esc(x.q)}</span></div>`).join("")}</div>
   <div class="row"><button class="btn primary" data-act="close">Fertig</button><button class="btn" data-act="quiz-again">Neuer Test</button></div>`}
  const x=q.qs[q.i];const n=q.qs.length;
  const prog=`<div class="row" style="justify-content:space-between"><div class="sqs">${q.qs.map((_,i)=>`<i class="${i<q.i?(q.res[i]>=1?"sq3":q.res[i]>0?"sq2":"sq1"):i===q.i?"sqcur":"sq0"}"></i>`).join("")}</div><span class="small muted num">${q.i+1}/${n}</span></div>`;
  let body;
  if(x.type==="mc"){body=`<div class="stack" style="gap:8px">${x.opts.map((o,j)=>{let cls="";if(q.pick!=null){if(j===x.correct)cls="right";else if(j===q.pick)cls="wrong"}return`<button class="opt ${cls}" data-act="quiz-pick" data-v="${j}" ${q.pick!=null?"disabled":""}>${esc(o)}</button>`}).join("")}</div>
    ${q.pick!=null?`<div class="alert ${q.pick===x.correct?"ok":"warn"}"><div><h3>${q.pick===x.correct?"Richtig":"Nicht ganz"}</h3><p class="small">${esc(x.ex)}</p></div></div><button class="btn primary" data-act="quiz-next">${q.i+1<n?"Weiter":"Auswerten"}</button>`:""}`}
  else{body=`<div class="f"><label for="qz-a">Deine Antwort (aus dem Kopf)</label><textarea id="qz-a" rows="3">${esc(q.draft||"")}</textarea></div>
    ${q.shown?`<div class="alert info"><div><h3>Musterlösung</h3><p class="small">${esc(x.ans)}</p>${x.crit?`<p class="small muted">Darauf kommt es an: ${esc(x.crit)}</p>`:""}</div></div><span class="flabel">Wie gut war deine Antwort?</span><div class="row" style="gap:6px"><button class="btn" data-act="quiz-self" data-v="1">Richtig</button><button class="btn" data-act="quiz-self" data-v="0.5">Teilweise</button><button class="btn" data-act="quiz-self" data-v="0">Falsch</button></div>`:`<button class="btn primary" data-act="quiz-show">Lösung zeigen</button>`}`}
  return`${head}${prog}<div class="card stack" style="gap:12px"><p style="font-size:16.5px;font-weight:600">${esc(x.q)}</p>${body}</div>`;
}
/* ---- Präsentation üben ---- */
const PFOCUS=["Struktur","Verständlichkeit","Einstieg & Schluss","Zeit","Sprache & Füllwörter","Folien","Überzeugungskraft"];
let presTimer=null;
function vPres(){const t=S.tasks.find(x=>x.id===presSt.tid);if(!t)return"";const P2=presSt;const el=P2.running?Math.round((Date.now()-P2.t0)/1000):P2.sec||0;const fb=(t.feedback||[]).slice(-1)[0];
  return`<div><span class="label">Präsentation üben</span><h2 style="font-size:22px;margin-top:2px">${esc(t.title)}</h2></div>
  <div class="card stack" style="gap:10px;align-items:flex-start"><span class="flabel">1. Laut vorsprechen, Zeit stoppen</span><div class="row" style="gap:12px"><div class="timer num" id="pres-timer">${fmtSec(el*1000)}</div><span class="small muted">Ziel: ${t.target||10} min</span></div>
   <div class="row"><button class="btn ${P2.running?"":"primary"}" data-act="pres-timer">${P2.running?"Stopp":"Start"}</button><input id="pres-target" type="number" min="1" max="60" value="${t.target||10}" style="width:80px" aria-label="Zielzeit in Minuten"><span class="small muted">min Ziel</span></div></div>
  <div class="card stack" style="gap:10px"><span class="flabel">2. Was hast du gesagt?</span><p class="small muted">Die App kann deine Stimme nicht hören. Füg deinen Text oder deine Stichworte ein (oder diktier sie mit der Diktierfunktion deiner Tastatur).</p>
   <textarea id="pres-text" rows="6" placeholder="Guten Morgen zusammen. Heute erzähle ich euch …">${esc(P2.text||t.script||"")}</textarea>
   ${photoCap?`<div class="row"><label class="btn sm" for="pres-img">${CAM} Folien-Fotos (optional)</label><input id="pres-img" type="file" accept="image/*" multiple hidden><span class="small muted">${(P2.imgs||[]).length?(P2.imgs.length+" Fotos gewählt"):""}</span></div>`:""}</div>
  <div class="card stack" style="gap:10px"><span class="flabel">3. Worauf soll ich achten?</span><div class="days wide">${PFOCUS.map(f=>`<label><input type="checkbox" data-act="pres-focus" value="${esc(f)}" ${(P2.focus||[]).includes(f)?"checked":""}><span>${esc(f)}</span></label>`).join("")}</div>
   <span class="flabel">Wie hast du dich gefühlt? (1–5)</span>${["Sicherheit","Tempo","Blickkontakt"].map(k=>`<div class="row" style="gap:6px"><span class="small" style="width:92px">${k}</span>${[1,2,3,4,5].map(v=>`<button class="btn sm ${(P2.self||{})[k]===v?"primary":""}" data-act="pres-self" data-k="${k}" data-v="${v}">${v}</button>`).join("")}</div>`).join("")}
   <button class="btn primary" data-act="pres-fb" ${P2.busy?"disabled":""}>${P2.busy?"Coach hört zu…":"Feedback holen"}</button></div>
  ${fb?`<div class="card stack" style="gap:10px"><div class="row" style="justify-content:space-between"><h3>Feedback</h3><span class="chip">${esc(fb.d.split("-").reverse().slice(0,2).join("."))}${fb.sec?" · "+fmtSec(fb.sec*1000):""}</span></div>
   <p>${esc(fb.overall)}</p>
   <div class="list">${fb.scores.map(x=>`<div class="li" style="grid-template-columns:1fr auto;padding:8px 0"><div class="main"><b style="font-weight:600">${esc(x.k)}</b><span class="small muted">${esc(x.c||"")}</span></div><div class="sqs">${[1,2,3,4,5].map(i=>`<i class="${i<=x.p?sqClass(x.p*20):"sq0"}"></i>`).join("")}</div></div>`).join("")}</div>
   ${fb.good&&fb.good.length?`<div><span class="label">Stark</span><ul class="small" style="margin:4px 0 0;padding-left:18px">${fb.good.map(g=>`<li>${esc(g)}</li>`).join("")}</ul></div>`:""}
   ${fb.better&&fb.better.length?`<div><span class="label">Besser machen</span><ul class="small" style="margin:4px 0 0;padding-left:18px">${fb.better.map(g=>`<li>${esc(g)}</li>`).join("")}</ul></div>`:""}
   ${fb.next?`<div class="alert info"><div><p class="small"><b>Nächster Durchgang:</b> ${esc(fb.next)}</p></div></div>`:""}</div>`:""}`}
async function presFeedback(){
  const t=S.tasks.find(x=>x.id===presSt.tid);if(!t||!sampleFn)return;const P2=presSt;const ta=$("#pres-text");P2.text=ta?ta.value:P2.text;
  if(!P2.text||P2.text.trim().length<20){toast("Füg zuerst deinen Text oder Stichworte ein.");return}
  const tg=$("#pres-target");t.target=+((tg&&tg.value)||t.target||10);t.script=P2.text;P2.busy=true;rerenderSheet();
  const focus=(P2.focus&&P2.focus.length?P2.focus:["Struktur","Verständlichkeit","Einstieg & Schluss","Zeit"]);
  const prompt=`Du bist eine erfahrene, ermutigende Präsentations-Trainerin. Gib Feedback zu diesem Vortrag (Schule/Beruf). Titel: "${t.title}"${t.subject?", Fach "+t.subject:""}. Zielzeit ${t.target} min, gesprochene Zeit ${P2.sec?fmtSec(P2.sec*1000)+" min":"nicht gemessen"} (Wortzahl ${P2.text.trim().split(/\s+/).length}; ca. 130 Wörter pro Minute sind gut). Selbsteinschätzung: ${Object.entries(P2.self||{}).map(([k,v])=>k+" "+v+"/5").join(", ")||"keine"}.${(P2.imgs||[]).length?" Fotos der Folien sind angehängt.":""}
Bewerte NUR diese Kriterien: ${focus.join(", ")}. Konkret, mit Zitaten aus dem Text, wo möglich.
Text:
"""${P2.text.slice(0,12000)}"""
Antworte NUR als JSON: {"gesamt":"2 Sätze","bewertungen":[{"kriterium":"...","punkte":1-5,"kommentar":"1 Satz"}],"staerken":["..."],"verbessern":["konkret, umsetzbar"],"naechster_schritt":"1 Satz"}`;
  try{const r=await sampleFn.json(prompt,{images:(P2.imgs||[]).length?P2.imgs:undefined,cache:false});
    const scores=(r.bewertungen||[]).map(b=>({k:String(b.kriterium),p:Math.max(1,Math.min(5,Math.round(+b.punkte||3))),c:String(b.kommentar||"")}));
    const avg=scores.length?scores.reduce((a,b)=>a+b.p,0)/scores.length:0;
    t.feedback=(t.feedback||[]).concat({d:iso(today()),sec:P2.sec||0,overall:String(r.gesamt||""),scores,avg,good:(r.staerken||[]).map(String),better:(r.verbessern||[]).map(String),next:String(r.naechster_schritt||"")}).slice(-10);
  }catch(e){toast(e&&e.code==="not_granted"?"Der Coach braucht deine Erlaubnis.":"Feedback hat nicht geklappt.")}
  P2.busy=false;commit();rerenderSheet();}
function rerenderSheet(){const b=$("#sheet-body");if(!b)return;if(sheetOpen==="quiz")b.innerHTML=vQuiz();if(sheetOpen==="pres"){b.innerHTML=vPres();const pi=$("#pres-img");if(pi)pi.addEventListener("change",async e=>{const fs=[...e.target.files].slice(0,4);presSt.imgs=[];for(const f of fs){try{presSt.imgs.push(await shrink(f))}catch(x){presSt.imgs.push(f)}}rerenderSheet()})}}
/* ---- Karte pro Prüfung ---- */
function examCard(t){const d=today();const dl=daysBetween(d,parseISO(t.due));const rd=readiness2(t);const open=openExam===t.id;const isP=t.kind==="praesentation";
  return`<div class="card stack exam" style="gap:10px"><div class="row" style="justify-content:space-between;flex-wrap:nowrap;align-items:flex-start"><button class="linkish" data-act="exam-open" data-v="${t.id}" style="min-width:0"><span class="small muted">${isP?"Präsentation":"Prüfung"}${t.subject?" · "+esc(t.subject):""} · ${dl<0?"vorbei":dl===0?"heute":dl===1?"morgen":"in "+dl+" Tagen"}</span><b style="font-family:var(--f-display);font-size:18px">${esc(t.title)}</b></button>
   <div class="ready-pct num ${rd==null?"":rd>=80?"g":rd>=50?"y":"r"}">${rd==null?"–":rd+" %"}</div></div>
   ${squares(t)}
   ${open?(isP?`<div class="row" style="gap:8px"><button class="btn primary" data-act="pres-open" data-v="${t.id}">Vortrag üben & Feedback</button>${(t.feedback||[]).length?`<span class="small muted">${t.feedback.length}× geübt</span>`:""}</div>`:
   `<div class="list">${(t.topics||[]).map(tp=>{const m=topicMastery(tp);const last=(tp.scores||[]).slice(-1)[0];return`<div class="li"><button class="check ${tp.ok?"on":""}" data-act="topic-ok" data-v="${t.id}" data-p="${tp.id}" aria-label="Verstanden">${tp.ok?ICON.check:""}</button><div class="main"><b style="font-weight:500">${esc(tp.name)}</b><span class="small muted">${last?"Letzter Test "+last.pct+" %":"Noch nicht getestet"}${tp.details?" · "+esc(tp.details):""}</span></div>${sampleFn?`<button class="btn sm ${m!=null&&m>=80?"":"primary"}" data-act="quiz" data-v="${t.id}" data-p="${tp.id}">Test</button>`:"<span></span>"}</div>`}).join("")}</div>
   <form data-form="topic" data-t="${t.id}" class="row" style="flex-wrap:nowrap;gap:6px"><input name="name" required placeholder="Thema hinzufügen" aria-label="Thema hinzufügen"><button class="btn" type="submit">+</button></form>
   ${photoCap?`<div><label class="btn sm ghost" for="scan-${t.id}">${CAM} Themen per Foto ergänzen</label><input id="scan-${t.id}" class="scan-ex" data-exam="${t.id}" type="file" accept="image/*" multiple hidden></div>`:""}`)+
   `<div class="row" style="gap:6px"><button class="btn sm ghost" data-act="task-done" data-v="${t.id}">Erledigt</button><button class="btn sm ghost" data-act="del-task" data-v="${t.id}">Löschen</button></div>`:""}
  </div>`}
function bulkParse(text){const out=[];String(text||"").split(/\n+/).map(l=>l.trim()).filter(Boolean).forEach(l=>{
  let due="";const m1=l.match(/(\d{4})-(\d{2})-(\d{2})/),m2=l.match(/(\d{1,2})\.(\d{1,2})\.(\d{2,4})?/);
  if(m1)due=m1[0];else if(m2){let y=m2[3]?+m2[3]:today().getFullYear();if(y<100)y+=2000;due=y+"-"+pad(+m2[2])+"-"+pad(+m2[1]);if(!m2[3]&&due<iso(today()))due=(y+1)+"-"+pad(+m2[2])+"-"+pad(+m2[1])}
  const title=l.replace(m1?m1[0]:m2?m2[0]:"","").replace(/[,;–-]\s*$/,"").replace(/^\s*[,;–-]\s*/,"").trim()||l;
  out.push({title,kind:/präsentation|vortrag|referat|presentation|présentation|exposé|presentazione|relazione/i.test(l)?"praesentation":/aufgabe|abgabe|hausaufgabe|homework|assignment|devoir|compit/i.test(l)?"aufgabe":"pruefung",due:due||iso(addDays(today(),14))})});return out}

