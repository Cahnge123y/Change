/* ============ Events ============ */
function ensureOwn(){if(S.demo){const prof=S.profile;const mods=S.modules;S=normalize({profile:prof,modules:mods});S.demo=false;S.tasks=[];S.habits=[];S.health={};S.meals={};S.training={};S.goals=[];S.events=[];S.shopping=[];S.mealPlan={};S.recipes=[];S.trackers=[];S.trackLog={};S.reports={};S.week=null;S.metrics=[];S.mlog={};S.reviews={};S.planMods=[];S.customEx={}}}
document.addEventListener("click",async ev=>{
  const b=ev.target.closest("[data-act]");if(!b)return;const a=b.dataset.act;
  if(a==="close-bg"&&ev.target!==b)return;
  if(b.tagName==="A"&&b.getAttribute("href")==="#")ev.preventDefault();
  switch(a){
   case"tab":goTab(b.dataset.v);break;
   case"sub":sub[b.dataset.t]=b.dataset.v;render();break;
   case"open-profile":openSheet("profile");break;
   case"open-design":openSheet("design");break;
   case"wel-next":{if(welStep===1&&!UI().consent){toast("Bitte beide Punkte bestätigen.");break}welStep=Math.min(5,welStep+1);const bb=$("#sheet-body");if(bb){bb.innerHTML=vWelcome();bb.scrollTop=0}break}
   case"wel-back":{welStep=Math.max(0,welStep-1);const bb=$("#sheet-body");if(bb)bb.innerHTML=vWelcome();break}
   case"wel-skip":welDone();closeSheet();break;
   case"wel-profile":welDone();closeSheet();openSheet("profile");break;
   case"ui-look":setUI("look",b.dataset.v);toast(b.dataset.v==="joy"?"Stil: Joy":"Stil: Studio");break;
   case"ui-scheme":setUI("scheme",b.dataset.v);toast("Farbschema: "+((SCHEMES.find(x=>x[0]===b.dataset.v)||[])[1]||""));break;
   case"ui-mode":setUI("mode",b.dataset.v);break;
   case"ui-sound":{const v=b.dataset.v;window.ChangeSound&&ChangeSound.unlock();setUI("sound",v);if(v!=="aus"&&window.ChangeSound)ChangeSound.play(v);break}
   case"open-coach":openSheet("coach");break;
   case"close":case"close-bg":closeSheet();break;
   case"start-own":openSheet("profile");break;
   case"selday":selDay=b.dataset.v||null;render();break;
   case"done":{const k=b.dataset.k;const r=S.training[k]||{rpe:5,min:+b.dataset.min};r.done=!r.done;r.min=r.min||+b.dataset.min;S.training[k]=r;if(r.done){toast("Stark! Einheit erledigt.");celebrate()}commit();break}
   case"rpe":{const k=b.dataset.k;const r=S.training[k]||{min:+b.dataset.min};r.rpe=+b.dataset.v;r.done=true;S.training[k]=r;commit();break}
   case"add-idea":{const i=JSON.parse(b.dataset.v);const di=iso(today());(S.meals[di]=S.meals[di]||[]).push({id:uid(),slot:i.slot,name:i.name,kcal:i.kcal,p:i.p});commit();toast("Eingetragen");break}
   case"del-meal":{const di=iso(today());S.meals[di]=(S.meals[di]||[]).filter(m=>m.id!==b.dataset.v);commit();break}
   case"ai-meal":ask("Was soll ich jetzt konkret essen? Berücksichtige meine verbleibenden Kalorien und Protein, mein Training heute und wo ich gerade bin (Arbeit/Schule/zu Hause). Gib 2–3 konkrete Optionen mit kcal, inkl. einer Take-away-Option.");break;
   case"task-done":{const t=S.tasks.find(x=>x.id===b.dataset.v);if(t){t.done=!t.done;if(t.done){toast("Erledigt ✓");celebrate()}}commit();break}
   case"del-task":S.tasks=S.tasks.filter(x=>x.id!==b.dataset.v);commit();break;
   case"del-habit":S.habits=S.habits.filter(x=>x.id!==b.dataset.v);commit();break;
   case"energy":{document.querySelectorAll("#energy button").forEach(x=>x.classList.toggle("on",x===b));break}
   case"timer":toggleTimer();break;
   case"goto":tab=b.dataset.t;sub[b.dataset.t]=b.dataset.v;closeSheet();render();window.scrollTo(0,0);break;
   case"mod-toggle":{S.modules=Object.assign({},S.modules);S.modules[b.dataset.v]=!S.modules[b.dataset.v];if(S.modules[b.dataset.v]){toast(MODS[b.dataset.v][0]+" eingeschaltet");if(b.dataset.v==="cycle"){tab="ich";sub.ich="zyklus"}if(b.dataset.v==="screen"){tab="ich";sub.ich="screen"}}commit();break}
   case"goal-preset":{const x=PRESETS[+b.dataset.v];const f=$("#goal-form");if(f){f.title.value=x.title;f.cat.value=x.cat;f.current.value=x.current;f.target.value=x.target;f.minPerWeek.value=x.minPerWeek;f.sessionMin.value=x.sessionMin;f.pref.value=x.pref;f.title.focus()}break}
   case"goal-done":{const g=S.goals.find(x=>x.id===b.dataset.v);if(g){g.log=g.log||{};const k=iso(today());if(g.log[k])delete g.log[k];else{g.log[k]=+g.sessionMin||30;toast("Super, dranbleiben!");celebrate()}}commit();break}
   case"goal-del":S.goals=S.goals.filter(x=>x.id!==b.dataset.v);commit();break;
   case"goal-finish":{const g=S.goals.find(x=>x.id===b.dataset.v);if(g){g.done=true;toast("Ziel erreicht – stark!");celebrate()}commit();break}
   case"goal-adj":{const g=S.goals.find(x=>x.id===b.dataset.v);if(g)g.minPerWeek=Math.max(15,(+g.minPerWeek||60)+(+b.dataset.n));commit();break}
   case"goal-ai":aiGoal(b.dataset.v);break;
   case"ms-toggle":{const g=S.goals.find(x=>x.id===b.dataset.v);const m=g&&(g.milestones||[]).find(x=>x.id===b.dataset.m);if(m){m.done=!m.done;if(m.done){toast("Etappe geschafft!");celebrate()}}commit();break}
   case"cyc-start":{ensureOwn();const c=cyc();const k=iso(today());if(!c.periods.some(p=>p.start===k))c.periods.push({start:k,end:null});commit();toast("Eingetragen");break}
   case"cyc-end":{const c=cyc();const ps=[...c.periods].sort((a,b)=>a.start<b.start?-1:1);const l=ps[ps.length-1];if(l)l.end=iso(today());commit();break}
   case"cyc-del":{const c=cyc();c.periods=c.periods.filter(p=>p.start!==b.dataset.v);commit();break}
   case"sym":{const c=cyc();const k=iso(today());const a=new Set(c.symptoms[k]||[]);a.has(b.dataset.v)?a.delete(b.dataset.v):a.add(b.dataset.v);c.symptoms[k]=[...a];commit();break}
   case"ev-form":showEvForm=!showEvForm;render();if(showEvForm){const t=$("#ev-t");if(t)t.focus()}break;
   case"ev-del":S.events=(S.events||[]).filter(x=>x.id!==b.dataset.v);S.tasks=(S.tasks||[]).filter(t=>t.linkedEvent!==b.dataset.v);commit();break;
   case"ev-check":{const e=(S.events||[]).find(x=>x.id===b.dataset.v);if(e){if(!e.checklist||!e.checklist.length)e.checklist=(EVT[e.type]||EVT.termin)[1].map((t,i)=>({id:"t"+i,t,done:false}));const c=e.checklist.find(x=>x.id===b.dataset.c);if(c)c.done=!c.done}commit();break}
   case"ev-ai":aiEvent(b.dataset.v);break;
   case"look-focus":{const L=lk();const v=b.value;L.focus=b.checked?[...new Set(L.focus.concat(v))]:L.focus.filter(x=>x!==v);save();return}
   case"widget-open":location.hash="widget";render();window.scrollTo(0,0);break;
   case"widget-close":try{history.replaceState(null,"",location.pathname+location.search)}catch(e){location.hash=""}render();break;
   case"copy-widget":{const u=APP_URL+"#widget";if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(()=>toast("Link kopiert"),()=>toast("Link markieren und kopieren"));else toast("Link markieren und kopieren");break}
   case"recipe":openRecipe(b.dataset.v);break;
   case"rv-port":rv.portions=Math.max(1,Math.min(8,rv.portions+(+b.dataset.v)));render();break;
   case"rv-fit":rv.fit=b.checked;render();return;
   case"units":S.profile.units=b.dataset.v;commit();break;
   case"rv-shop":{const r=recipeById(rv.id);if(r){ensureOwn();shopAdd(r,recFactor(r));commit();toast(r.ing.length+" Zutaten auf der Einkaufsliste")}break}
   case"rv-plan":{const r=recipeById(rv.id);if(!r)break;ensureOwn();const day=$("#rv-day").value,slot=$("#rv-slot").value,shop=$("#rv-shopping").checked;S.mealPlan=S.mealPlan||{};(S.mealPlan[day]=S.mealPlan[day]||[]).push({id:uid(),recipe:r.id,slot,shop});if(shop)shopAdd(r,recFactor(r));commit();toast("Eingeplant"+(shop?" – Einkauf und Kochen stehen im Tagesplan":""));break}
   case"rv-eat":{const r=recipeById(rv.id);if(r){const f=recFactor(r);const di=iso(today());(S.meals[di]=S.meals[di]||[]).push({id:uid(),slot:r.slot||curSlot(),name:r.name,kcal:Math.round(r.kcal*f),p:Math.round(r.p*f)});closeSheet();commit();toast("Eingetragen")}break}
   case"shop-done":{const x=(S.shopping||[]).find(y=>y.id===b.dataset.v);if(x)x.done=true;commit();break}
   case"shop-clear":S.shopping=(S.shopping||[]).filter(x=>!x.done);commit();break;
   case"plan-del":{const a=(S.mealPlan||{})[b.dataset.v];if(a)S.mealPlan[b.dataset.v]=a.filter(x=>x.id!==b.dataset.i);commit();break}
   case"focus":{ensureOwn();const p=S.profile;const v=b.value;p.focus=b.checked?[...new Set((p.focus||[]).concat(v))]:(p.focus||[]).filter(x=>x!==v);
     const a=(FOCI[v]||[])[1]||"";if(b.checked&&a.startsWith("mod:")){S.modules=Object.assign({},S.modules,{[a.slice(4)]:true})}save();setTimeout(render,0);return}
   case"focus-fit":S.profile.mode="fitness";S.profile.planStart=iso(today());if(!(S.profile.trainDays||[]).length)S.profile.trainDays=[1,3,5];commit();toast("Trainingsplan: Fitter werden");break;
   case"focus-muscle":S.profile.goal="aufbauen";S.profile.goals=[...new Set((S.profile.goals||[]).concat("kraft"))];commit();toast("Auf Muskelaufbau gestellt");break;
   case"trk":{ensureOwn();const t=trk().find(x=>x.id===b.dataset.v);if(t){const k=t.period==="woche"?iso(today()):iso(today());const L=S.trackLog;L[k]=Object.assign({},L[k]);const cur=+(L[k][t.id]||0);const nv=Math.max(0,Math.round((cur+(+b.dataset.n)*t.step)*100)/100);L[k][t.id]=nv;
     if(+b.dataset.n>0&&tMet(t,today())&&!(t.dir==="max")){toast(t.name+": Ziel erreicht!");if(Math.abs(tVal(t,today())-t.target)<t.step)celebrate()}else if(t.dir==="max"&&!tMet(t,today()))toast(t.name+": über deinem Limit")}commit();break}
   case"trk-preset":{const x=TPRE.find(y=>y.name===b.dataset.v);if(x){ensureOwn();trk().push({id:uid(),name:x.name,target:x.target,unit:x.unit,step:x.step,dir:x.dir,period:x.period});commit();toast("„"+x.name+"“ hinzugefügt")}break}
   case"trk-edit":editTracker=b.dataset.v;render();{const f=$("#trk-form");if(f)f.scrollIntoView({block:"center"})}break;
   case"trk-cancel":editTracker=null;render();break;
   case"trk-del":S.trackers=trk().filter(x=>x.id!==b.dataset.v);commit();break;
   case"goal-edit":{const g=(S.goals||[]).find(x=>x.id===b.dataset.v);if(!g)break;editGoal=g.id;render();const f=$("#goal-form");if(f){f.title.value=g.title;f.cat.value=g.cat;f.current.value=g.current||"";f.target.value=g.target||"";f.due.value=g.due||"";f.minPerWeek.value=g.minPerWeek;f.sessionMin.value=g.sessionMin;f.pref.value=g.pref||"auto";f.querySelectorAll("input[name=gday]").forEach(c=>c.checked=(g.days||[]).includes(+c.value));f.scrollIntoView({block:"center"})}break}
   case"goal-cancel":editGoal=null;render();break;
   case"mood":{const ta=$("#rep-t");if(ta){const v=b.dataset.v;ta.value=ta.value?ta.value.replace(/\s*$/,"")+", "+v:v;repDraft=ta.value;ta.focus()}break}
   case"report-redo":if(S.reports)delete S.reports[iso(today())];commit();break;
   case"like":{const W=wk();const v=b.dataset.v;W.liked=W.liked.includes(v)?W.liked.filter(x=>x!==v):W.liked.concat(v);commit();break}
   case"wk-opt":{const W=wk();W[b.value]=b.checked;save();return}
   case"plan-week":{const W=wk();W.shopDay=$("#wk-day").value;W.shopTime=$("#wk-time").value||"17:30";planWeek();break}
   case"more-ideas":moreIdeas();break;
   case"swap":{const W=wk();const a=(S.mealPlan[b.dataset.d]||[]);const pl=a.find(x=>x.id===b.dataset.v);if(pl){const pool=W.liked.map(recipeById).filter(r=>r&&(r.slot===pl.slot||W.liked.length<3));if(pool.length>1){const i=pool.findIndex(r=>r.id===pl.recipe);pl.recipe=pool[(i+1)%pool.length].id}else toast("Markier mehr Gerichte mit ♡ zum Tauschen.")}commit();break}
   case"metric-preset":{const x=MPRE.find(y=>y.name===b.dataset.v);if(x){ensureOwn();mets().push(Object.assign({id:uid()},x));commit();toast("„"+x.name+"“ wird verfolgt")}break}
   case"metric-del":S.metrics=mets().filter(x=>x.id!==b.dataset.v);commit();break;
   case"mlog-del":{const a=(S.mlog||{})[b.dataset.v];if(a)S.mlog[b.dataset.v]=a.filter(x=>x.d!==b.dataset.d);commit();break}
   case"review-ai":reviewAI();break;
   case"prop-make":proposePlan();break;
   case"prop-toggle":if(proposal&&proposal.items[+b.value])proposal.items[+b.value]._on=b.checked;return;
   case"prop-apply":applyProposal();break;
   case"prop-cancel":proposal=null;rerenderCoach();break;
   case"mod-undo":undoMod(b.dataset.v);break;
   case"scan-toggle":if(scanSt.list&&scanSt.list[+b.value])scanSt.list[+b.value]._on=b.checked;return;
   case"scan-apply":applyScan();break;
   case"scan-cancel":scanSt={status:"idle"};render();break;
   case"exam-open":openExam=openExam===b.dataset.v?null:b.dataset.v;render();break;
   case"topic-ok":{const t=S.tasks.find(x=>x.id===b.dataset.v);const tp=t&&(t.topics||[]).find(x=>x.id===b.dataset.p);if(tp){tp.ok=!tp.ok;if(tp.ok)toast("Abgehakt – mach zur Sicherheit noch einen Kurztest")}commit();break}
   case"quiz":startQuiz(b.dataset.v,b.dataset.p);break;
   case"quiz-again":startQuiz(quizSt.tid,quizSt.pid);break;
   case"quiz-pick":{const q=quizSt;q.pick=+b.dataset.v;q.res[q.i]=q.pick===q.qs[q.i].correct?1:0;rerenderSheet();break}
   case"quiz-show":{const ta=$("#qz-a");quizSt.draft=ta?ta.value:"";quizSt.shown=true;rerenderSheet();break}
   case"quiz-self":{const q=quizSt;q.res[q.i]=+b.dataset.v;q.i++;q.shown=false;q.draft="";q.pick=null;if(q.i>=q.qs.length)finishQuiz();rerenderSheet();$("#sheet-body").scrollTop=0;break}
   case"quiz-next":{const q=quizSt;q.i++;q.pick=null;if(q.i>=q.qs.length)finishQuiz();rerenderSheet();$("#sheet-body").scrollTop=0;break}
   case"pres-open":presSt={tid:b.dataset.v,focus:["Struktur","Verständlichkeit","Einstieg & Schluss","Zeit"],self:{}};openSheet("pres");rerenderSheet();break;
   case"pres-timer":{const P2=presSt;const ta=$("#pres-text");if(ta)P2.text=ta.value;if(P2.running){P2.running=false;P2.sec=Math.round((Date.now()-P2.t0)/1000);clearInterval(presTimer);presTimer=null}else{P2.running=true;P2.t0=Date.now();presTimer=setInterval(()=>{const el=$("#pres-timer");if(el)el.textContent=fmtSec(Date.now()-P2.t0)},500)}rerenderSheet();break}
   case"pres-focus":{const P2=presSt;const v=b.value;P2.focus=b.checked?[...new Set((P2.focus||[]).concat(v))]:(P2.focus||[]).filter(x=>x!==v);return}
   case"pres-self":{const ta=$("#pres-text");if(ta)presSt.text=ta.value;presSt.self=Object.assign({},presSt.self,{[b.dataset.k]:+b.dataset.v});rerenderSheet();break}
   case"pres-fb":presFeedback();break;
   case"cal-m":{calMonth=new Date(calMonth.getFullYear(),calMonth.getMonth()+(+b.dataset.v),1);render();break}
   case"cal-today":{const t=today();calMonth=new Date(t.getFullYear(),t.getMonth(),1);calSel=iso(t);render();break}
   case"cal-day":{calSel=b.dataset.v;const x=parseISO(calSel);if(!calMonth||x.getMonth()!==calMonth.getMonth()||x.getFullYear()!==calMonth.getFullYear())calMonth=new Date(x.getFullYear(),x.getMonth(),1);if(tab!=="kalender"){tab="kalender";closeSheet()}render();break}
   case"sched-preset":{const sel=$("#p-sit");const T=SCHED[sel&&sel.value];if(!T){toast("Bei Schichtarbeit trag deine Zeiten bitte selbst ein.");break}
     [0,1,2,3,4,5,6].forEach(i=>{const f=document.querySelector(`[name=d${i}type]`);if(!f)return;let r=null;T.forEach(([a,b,ty,s1,e1])=>{const k=i===0?7:i;if(k>=a&&k<=b)r=[ty,s1,e1]});f.value=r?r[0]:"frei";document.querySelector(`[name=d${i}start]`).value=r?r[1]:"";document.querySelector(`[name=d${i}end]`).value=r?r[2]:""});toast("Wochenplan eingetragen – unten prüfen und speichern");break}
   case"wx":tab="heute";closeSheet();render();window.scrollTo(0,0);loadWeather(true);break;
   case"exam-form":showExamForm=!showExamForm;render();if(showExamForm){const t=$("#eq-t");if(t){t.scrollIntoView({block:"center"});t.focus()}}break;
   case"stat-range":statRange=+b.dataset.v;render();break;
   case"photo-cancel":if(ph.url)URL.revokeObjectURL(ph.url);ph={status:"idle"};render();break;
   case"ask":ask(b.dataset.v);break;
   case"reset-ask":$("#reset-confirm").innerHTML=`<button class="btn sm" style="color:var(--bad)" data-act="reset">Ja, endgültig löschen</button>`;break;
   case"reset":S=normalize({profile:defaultProfile()});S.demo=false;S.tasks=[];S.habits=[];S.health={};S.meals={};S.training={};S.goals=[];flush();closeSheet();render();toast("Alles gelöscht");break;
  }
});
document.addEventListener("submit",async ev=>{
  const f=ev.target.closest("form[data-form]");if(!f)return;ev.preventDefault();
  {const bad=[...f.querySelectorAll("input[required],select[required],textarea[required]")].find(x=>!String(x.value||"").trim());
   if(bad){const lab=(f.querySelector(`label[for="${bad.id}"]`)||{}).textContent||bad.getAttribute("aria-label")||bad.placeholder||"Ein Feld";toast(lab.replace(/\s*\(.*\)$/,"")+" fehlt noch");try{bad.focus()}catch(e){}bad.classList.add("need");setTimeout(()=>bad.classList.remove("need"),1600);return}}
  const fd=new FormData(f);const kind=f.dataset.form;const di=iso(today());
  if(kind==="chat"){const q=fd.get("q");f.reset();ask(String(q||""));return}
  if(kind==="profile"){
    const p=Object.assign({},P());
    ["name","sex","goal","wake","home","city","workPlace","schoolPlace","commuteLine","transitUrl","raceName","raceDate"].forEach(k=>p[k]=String(fd.get(k)||"").trim());
    ["birthYear","heightCm","weightKg","commuteMin","weeklyHours","focusLen","getReady","buffer"].forEach(k=>{const v=numIn(fd.get(k));if(!isNaN(v))p[k]=v});
    p.sleepNeed=String(fd.get("sleepNeed")||"").replace(",",".");p.hrMax=String(fd.get("hrMax")||"");
    p.days={};[0,1,2,3,4,5,6].forEach(i=>p.days[i]={type:fd.get("d"+i+"type")||"frei",start:fd.get("d"+i+"start")||"",end:fd.get("d"+i+"end")||"",wake:fd.get("d"+i+"wake")||""});p.situation=fd.get("situation")||p.situation;
    p.smartAlarm=!!fd.get("smartAlarm");p.commuteMode=fd.get("commuteMode")||"oev";p.autoAdapt=!!fd.get("autoAdapt");p.autoTests=!!fd.get("autoTests");p.diet=fd.getAll("diet");p.conditions=String(fd.get("conditions")||"").trim();
    ["mode","sport","level","targetDate","units"].forEach(k=>p[k]=String(fd.get(k)||p[k]||"").trim());
    const sm=numIn(fd.get("sessionMin"));if(!isNaN(sm))p.sessionMin=sm;
    const tw=String(fd.get("targetWeight")||"").trim().replace(",",".");
    p.goals=fd.getAll("goals");p.trainDays=fd.getAll("tday").map(Number);
    if(p.mode!=="triathlon"&&!p.trainDays.length){toast("Wähle mindestens einen Trainingstag.");return}
    if(p.mode==="fitness"&&!p.goals.length){toast("Wähle mindestens ein Ziel.");return}
    const old=P();if(p.mode!==old.mode||String(p.goals)!==String(old.goals||[])||p.sport!==old.sport||!p.planStart)p.planStart=iso(today());
    if(tw!==String(old.targetWeight||"")||!p.startWeight)p.startWeight=p.weightKg;p.targetWeight=tw;
    const wasDemo=S.demo;ensureOwn();S.profile=p;flush();closeSheet();render();toast(wasDemo?"Profil angelegt – jetzt mit deinen Werten":"Gespeichert");return}
  if(kind==="photo"){const kcal=numIn(fd.get("kcal")),pr=numIn(fd.get("p"));const r=ph.res||{};
    (S.meals[di]=S.meals[di]||[]).push({id:uid(),slot:fd.get("slot"),name:String(fd.get("name")||"Mahlzeit"),kcal:isNaN(kcal)?0:Math.round(kcal),p:isNaN(pr)?0:Math.round(pr),c:Math.round(+r.carbs||0),f:Math.round(+r.fat||0),photo:!!ph.blob});
    if(ph.url)URL.revokeObjectURL(ph.url);ph={status:"idle",after:r.rest_des_tages||""};commit();toast("Eingetragen");return}
  if(kind==="goal"&&editGoal){const g=(S.goals||[]).find(x=>x.id===editGoal);if(g)Object.assign(g,{title:String(fd.get("title")).trim(),cat:fd.get("cat"),current:String(fd.get("current")||"").trim(),target:String(fd.get("target")||"").trim(),due:fd.get("due")||"",minPerWeek:+fd.get("minPerWeek")||60,sessionMin:+fd.get("sessionMin")||30,pref:fd.get("pref")||"auto",days:fd.getAll("gday").map(Number)});editGoal=null;commit();toast("Ziel aktualisiert");return}
  if(kind==="tracker"){ensureOwn();trk();const o={name:String(fd.get("name")).trim(),dir:fd.get("dir"),target:numIn(fd.get("target"))||1,unit:String(fd.get("unit")||"").trim(),step:numIn(fd.get("step"))||1,period:fd.get("period")};
    if(editTracker){const t=S.trackers.find(x=>x.id===editTracker);if(t)Object.assign(t,o);editTracker=null;toast("Gespeichert")}else{S.trackers.push(Object.assign({id:uid()},o));toast("Tagesziel hinzugefügt")}commit();return}
  if(kind==="numbers"){const p=S.profile;["kcalOverride","proteinOverride","sleepNeed"].forEach(k=>p[k]=String(fd.get(k)||"").trim().replace(",","."));["weeklyHours","freeMin","focusLen"].forEach(k=>{const v=numIn(fd.get(k));if(!isNaN(v))p[k]=v});commit();toast("Gespeichert");return}
  if(kind==="goal"){ensureOwn();S.goals=S.goals||[];S.goals.push({id:uid(),title:String(fd.get("title")).trim(),cat:fd.get("cat"),current:String(fd.get("current")||"").trim(),target:String(fd.get("target")||"").trim(),due:fd.get("due")||"",minPerWeek:+fd.get("minPerWeek")||60,sessionMin:+fd.get("sessionMin")||30,pref:fd.get("pref")||"auto",days:fd.getAll("gday").map(Number),log:{},milestones:[]});commit();toast("Ziel eingeplant");return}
  if(kind==="freetime"){S.profile.freeMin=+fd.get("freeMin")||0;S.profile.freeMinWeekend=+fd.get("freeMinWeekend")||0;commit();toast("Gespeichert");return}
  if(kind==="cycle"){ensureOwn();const c=cyc();const st=fd.get("start"),en=fd.get("end");if(en&&en<st){toast("Ende liegt vor dem Beginn.");return}c.periods=c.periods.filter(p=>p.start!==st);c.periods.push({start:st,end:en||null});commit();toast("Nachgetragen");return}
  if(kind==="screen-log"||kind==="screen-limits"){const o={};["total","social","games","video"].forEach(k=>{const v=numIn(fd.get(k));if(!isNaN(v))o[k]=v});const s=scr();
    if(kind==="screen-log"){ensureOwn();scr().log[iso(addDays(today(),-1))]=o}else s.limits=Object.assign({},s.limits,o);commit();toast("Gespeichert");return}
  if(kind==="event"){ensureOwn();S.events=S.events||[];const ev={id:uid(),title:String(fd.get("title")).trim(),type:fd.get("type"),date:fd.get("date"),time:fd.get("time")||"",notes:String(fd.get("notes")||"").trim(),checklist:[]};S.events.push(ev);linkExam(ev);showEvForm=false;commit();toast(["pruefung","vortrag"].includes(ev.type)?"Eingetragen – auch unter Ziele → Schule mit Lernplan":"Eingetragen – die App bereitet dich vor");return}
  if(kind==="ai-recipe"){aiRecipe(String(fd.get("name")).trim(),fd.get("slot"));f.reset();return}
  if(kind==="shop-add"){ensureOwn();S.shopping=S.shopping||[];const n=String(fd.get("n")).trim();S.shopping.push({id:uid(),n,g:0,ing:[n,0,"g","vorrat"],cat:"vorrat",done:false,from:"eigener Eintrag"});commit();return}
  if(kind==="testlog"){ensureOwn();const n=f.dataset.n;let m=mets().find(x=>x.name===n);if(!m){const pre=MPRE.find(x=>x.name===n)||{name:n,unit:"",better:"hoch"};m=Object.assign({id:uid()},pre);S.metrics.push(m)}
    const v=mParse(m,fd.get("v"));if(isNaN(v)){toast(m.unit==="min:s"?"Bitte als min:s eingeben, z. B. 27:45":"Bitte eine Zahl eingeben");return}const d=iso(today());S.mlog[m.id]=(S.mlog[m.id]||[]).filter(x=>x.d!==d).concat({d,v});const sr=mSeries(m);commit();if(sr.length>1&&v===mBest(m,sr))celebrate();toast(sr.length>1&&v===mBest(m,sr)?"Neuer Bestwert!":"Ergebnis gespeichert");return}
  if(kind==="metric"){ensureOwn();mets().push({id:uid(),name:String(fd.get("name")).trim(),unit:fd.get("unit"),better:fd.get("better")});commit();toast("Messwert hinzugefügt");return}
  if(kind==="mlog"){const m=mets().find(x=>x.id===f.dataset.m);if(!m)return;const v=mParse(m,fd.get("v"));if(isNaN(v)){toast(m.unit==="min:s"?"Bitte als min:s eingeben, z. B. 27:45":"Bitte eine Zahl eingeben");return}const d=fd.get("d")||iso(today());
    if(m.src){S.health[d]=Object.assign({},S.health[d],{[m.src]:v});if(m.src==="weight"&&d===iso(today()))S.profile.weightKg=v}
    else{S.mlog[m.id]=(S.mlog[m.id]||[]).filter(x=>x.d!==d).concat({d,v})}
    const sr=mSeries(m);const best=mBest(m,sr);commit();if(v===best&&sr.length>1)celebrate();toast(v===best&&sr.length>1?"Neuer Bestwert! 🎉".replace(" 🎉",""):"Eingetragen");return}
  if(kind==="gprog"){const g=(S.goals||[]).find(x=>x.id===f.dataset.g);if(g){const pct=numIn(fd.get("pct"));g.progress=(g.progress||[]).concat({d:iso(today()),note:String(fd.get("note")).trim(),pct:isNaN(pct)?null:Math.max(0,Math.min(100,pct))});commit();toast("Fortschritt gespeichert")}return}
  if(kind==="review"){S.reviews=S.reviews||{};const k=iso(mondayOf(today()));S.reviews[k]=Object.assign({},S.reviews[k],{good:String(fd.get("good")||""),next:String(fd.get("next")||"")});commit();toast("Rückblick gespeichert");return}
  if(kind==="exam-quick"){ensureOwn();const kd=fd.get("kind");const tps=String(fd.get("topics")||"").split(",").map(x=>x.trim()).filter(Boolean);
    const t={id:uid(),title:String(fd.get("title")).trim(),subject:String(fd.get("subject")||"").trim(),kind:kd,due:fd.get("due"),mins:kd==="praesentation"?120:Math.max(120,tps.length*40),done:false,topics:tps.map(n=>({id:uid(),name:n,details:"",scores:[],ok:false}))};
    S.tasks.push(t);openExam=t.id;showExamForm=false;commit();toast(kd==="praesentation"?"Präsentation gespeichert – Übungszeit eingeplant":"Prüfung gespeichert – Lernplan erstellt");return}
  if(kind==="topic"){const t=S.tasks.find(x=>x.id===f.dataset.t);if(t){t.topics=(t.topics||[]).concat({id:uid(),name:String(fd.get("name")).trim(),details:"",scores:[],ok:false});commit()}return}
  if(kind==="bulk"){ensureOwn();const L=bulkParse(fd.get("text"));L.forEach(x=>S.tasks.push({id:uid(),title:x.title,subject:"",kind:x.kind,due:x.due,mins:x.kind==="aufgabe"?60:120,done:false,topics:[]}));commit();toast(L.length+" hinzugefügt");return}
  if(kind==="cal-event"){ensureOwn();S.events=S.events||[];const ev={id:uid(),title:String(fd.get("title")).trim(),type:fd.get("type"),date:calSel||iso(today()),time:fd.get("time")||"",notes:"",checklist:[]};S.events.push(ev);linkExam(ev);commit();toast("Eingetragen");return}
  if(kind==="report"){submitReport(fd.get("text"));return}
  if(kind==="habit"){ensureOwn();S.habits.push({id:uid(),title:String(fd.get("title")).trim(),time:fd.get("time"),days:fd.getAll("day").map(Number),note:String(fd.get("note")||"").trim()});save();render();toast("Routine hinzugefügt");return}
  if(kind==="task"){ensureOwn();S.tasks.push({id:uid(),title:String(fd.get("title")).trim(),subject:String(fd.get("subject")||"").trim(),kind:fd.get("kind"),area:fd.get("area")||"",due:fd.get("due"),mins:+fd.get("mins")||60,done:false});commit();toast("Hinzugefügt – Zeit eingeplant");return}
  if(kind==="health"){
    const e={};["sleep","rhr","hrv","steps","weight"].forEach(k=>{const v=parseFloat(String(fd.get(k)).replace(",","."));if(!isNaN(v))e[k]=v});
    const on=document.querySelector("#energy button.on");if(on)e.energy=+on.dataset.v;
    S.health[di]=Object.assign({},S.health[di],e);if(e.weight){S.profile.weightKg=e.weight}commit();toast("Check-in gespeichert");return}
  if(kind==="meal"){
    const name=String(fd.get("name")).trim();let kcal=numIn(fd.get("kcal")),p=numIn(fd.get("p"));const slot=fd.get("slot");
    if(isNaN(kcal)){const btn=f.querySelector("button[type=submit]");btn.disabled=true;btn.textContent="Schätze…";const est=await estimateMeal(name);btn.disabled=false;
      if(!est){toast("Bitte kcal eintragen – Schätzen geht hier gerade nicht.");btn.textContent="Eintragen";return}kcal=est.kcal;if(isNaN(p))p=est.p;toast(`Geschätzt: ${kcal} kcal, ${p} g Protein`)}
    (S.meals[di]=S.meals[di]||[]).push({id:uid(),slot,name,kcal:Math.round(kcal),p:isNaN(p)?0:Math.round(p)});commit();return}
});
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>{tab=b.dataset.tab;render();window.scrollTo(0,0)}));
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&sheetOpen)closeSheet()});

function importCSV(ev){
  const file=ev.target.files[0];if(!file)return;const rd=new FileReader();
  rd.onload=()=>{const lines=String(rd.result).split(/\r?\n/).filter(Boolean);if(lines.length<2){toast("Datei ist leer");return}
    const sep=lines[0].includes(";")?";":",";const hdr=lines[0].split(sep).map(h=>h.trim().toLowerCase().replace(/"/g,""));
    const map={date:["date","datum","day","tag"],sleep:["sleep","schlaf","sleep_hours"],rhr:["rhr","ruhepuls","resting_hr","resting heart rate"],hrv:["hrv"],steps:["steps","schritte"],weight:["weight","gewicht"],energy:["energy","energie"]};
    const idx={};Object.entries(map).forEach(([k,al])=>{idx[k]=hdr.findIndex(h=>al.includes(h))});
    if(idx.date<0){toast("Spalte 'date' fehlt");return}
    let n=0;ensureOwn();lines.slice(1).forEach(l=>{const c=l.split(sep).map(x=>x.trim().replace(/"/g,""));const ds=(c[idx.date]||"").slice(0,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(ds))return;
      const e=Object.assign({},S.health[ds]);["sleep","rhr","hrv","steps","weight","energy"].forEach(k=>{if(idx[k]>=0){const v=parseFloat((c[idx[k]]||"").replace(",","."));if(!isNaN(v))e[k]=v}});S.health[ds]=e;n++});
    commit();toast(n+" Tage importiert")};
  rd.readAsText(file);
}
function toggleTimer(){
  if(timer.running){timer.running=false;clearInterval(timer.iv);timer.phase="Fokus";render();return}
  const len=+P().focusLen||45;timer={running:true,end:Date.now()+len*60000,phase:"Fokus",iv:null,len};
  timer.iv=setInterval(()=>{const left=timer.end-Date.now();const el=$("#timer");
    if(left<=0){if(timer.phase==="Fokus"){timer.phase="Pause";timer.end=Date.now()+(len>=45?10:5)*60000;toast("Pause! Steh auf und beweg dich.")}else{timer.running=false;clearInterval(timer.iv);timer.phase="Fokus";toast("Pause vorbei – nächster Block?")}render();return}
    if(el)el.textContent=fmtSec(left)},1000);
  render();
}

window.addEventListener("pagehide",()=>{if(saveTimer)flush()});document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden"&&saveTimer)flush()});
window.addEventListener("hashchange",()=>{render();window.scrollTo(0,0)});
new MutationObserver(()=>document.querySelectorAll("form[data-form]:not([novalidate])").forEach(f=>f.noValidate=true)).observe(document.body,{childList:true,subtree:true});
