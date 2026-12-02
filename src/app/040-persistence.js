/* ============ Persistence ============ */
function setSync(on,txt){const el=$("#sync");el.className="sync"+(on?" on":"");el.querySelector("span").textContent=txt}
function shrinkState(){const cut=iso(addDays(today(),-45));["health","meals"].forEach(k=>Object.keys(S[k]||{}).forEach(d=>{if(d<cut)delete S[k][d]}));
  Object.keys(S.training||{}).forEach(k=>{if(k.slice(0,10)<cut)delete S.training[k]});Object.keys(S.trackLog||{}).forEach(k=>{if(k<cut)delete S.trackLog[k]});
  if(S.recipes)S.recipes=S.recipes.slice(-12);(S.tasks||[]).forEach(t=>{if(t.feedback)t.feedback=t.feedback.slice(-3)});if(S.reviews){const ks=Object.keys(S.reviews).sort();ks.slice(0,-6).forEach(k=>delete S.reviews[k])}}
function pruneOld(){
  const cut=iso(addDays(today(),-150));
  ["health","meals"].forEach(k=>Object.keys(S[k]).forEach(d=>{if(d<cut)delete S[k][d]}));
  Object.keys(S.training).forEach(k=>{if(k.slice(0,10)<cut)delete S.training[k]});
  const cut2=iso(addDays(today(),-400));
  if(S.planMods)S.planMods=S.planMods.filter(m=>!(m.date&&m.date<cut)&&!(m.kind==="volume"&&m.to<cut));
  if(S.reports)Object.keys(S.reports).forEach(k=>{if(k<cut)delete S.reports[k]});
  if(S.trackLog)Object.keys(S.trackLog).forEach(k=>{if(k<cut2)delete S.trackLog[k]});
  if(S.mealPlan)Object.keys(S.mealPlan).forEach(k=>{if(k<iso(addDays(today(),-7)))delete S.mealPlan[k]});
  if(S.events)S.events=S.events.filter(e=>e.date>=iso(addDays(today(),-30)));
  if(S.screen)Object.keys(S.screen.log).forEach(d=>{if(d<cut)delete S.screen.log[d]});
  (S.goals||[]).forEach(g=>Object.keys(g.log||{}).forEach(d=>{if(d<cut2)delete g.log[d]}));
  if(S.cycle)Object.keys(S.cycle.symptoms).forEach(d=>{if(d<cut2)delete S.cycle.symptoms[d]});
}
function save(){adaptMemo={};clearTimeout(saveTimer);saveTimer=setTimeout(flush,700)}
async function flush(){
  clearTimeout(saveTimer);saveTimer=null;if(window.__changeWipe)return;
  pruneOld();
  if(store.mode==="db"&&store.ref){
    if(saving){saveAgain=true;return}
    saving=true;setSync(true,"Speichert…");
    S.savedAt=Date.now();localSave();try{let body=JSON.stringify(S);if(body.length>230000){shrinkState();body=JSON.stringify(S)}await withTimeout(store.ref.set(JSON.parse(body)),10000);setSync(true,"Gespeichert");lastErr=""}
    catch(e){
      if(e&&e.code==="quota_exceeded")toast("Speicher voll – alte Einträge löschen.");
      else if(e&&e.code==="invalid_argument"){shrinkState();try{await withTimeout(store.ref.set(JSON.parse(JSON.stringify(S))),10000);setSync(true,"Gespeichert");localSave();saving=false;return}catch(e2){}store.mode="local";setSync(false,"Nur dieses Gerät");toast("Speichern im Konto klappt gerade nicht – auf diesem Gerät gesichert.")}
      else setSync(false,"Offline – lokal gesichert");
      lastErr=(e&&(e.code||e.message))||String(e);localSave();
    }
    saving=false;nativeSchedule();if(saveAgain){saveAgain=false;flush()}
  }else{S.savedAt=Date.now();localSave();setSync(false,window.KompassNative?"Auf diesem Handy gespeichert":"Nur dieses Gerät");nativeSchedule()}
}
/* Native-App-Brücke: plant Erinnerungen, wenn die App als iOS/Android-App läuft */
let nativeT=null;
function nativeSchedule(){if(!window.KompassNative||!S||S.demo)return;clearTimeout(nativeT);nativeT=setTimeout(()=>{try{
  const out=[];const now=Date.now();
  for(let i=0;i<3;i++){const d=addDays(today(),i);const its=timeline(d);
    its.filter(x=>["train","event","commute","goal","study"].includes(x.k)||x.title==="Runterfahren"||x.title==="Aufstehen").forEach(x=>{
      const at=new Date(d);at.setMinutes(x.sort);const lead=x.k==="commute"?10:x.k==="event"?30:x.title==="Aufstehen"?0:5;const t=at.getTime()-lead*60000;
      if(t>now)out.push({at:t,title:x.title==="Aufstehen"?"Guten Morgen – wie geht es dir heute?":x.title,body:x.title==="Aufstehen"?"Gib deinen Lagebericht ab, die App plant deinen Tag.":x.sub||""})})}
  const alarms=[];for(let i=0;i<2;i++){const d=addDays(today(),i);const al=alarmInfo(d);if(al){const at=new Date(d);at.setMinutes(al.at);if(at.getTime()>now)alarms.push({at:at.getTime(),arrive:(()=>{const x=new Date(d);x.setMinutes(al.arrive);return x.getTime()})(),body:al.parts,what:al.what})}}
  const p=P();window.KompassNative.schedule(out.filter(x=>!/Wecker/.test(x.title)).slice(0,60),{alarms,getReady:+p.getReady||45,buffer:+p.buffer||10,mode:p.commuteMode||"oev",from:p.home||"",to:p.workPlace||p.schoolPlace||"",normal:+p.commuteMin||0})}catch(e){}},1500)}
let lastErr="";function withTimeout(p,ms){return Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej({code:"timeout"}),ms))])}
function localSave(){try{localStorage.setItem("kompass-state",JSON.stringify(S))}catch(e){}}
function localLoad(){try{const x=localStorage.getItem("kompass-state");if(x){const o=JSON.parse(x);if(o&&o.profile)return o}}catch(e){}return null}
function normalize(o){try{o=JSON.parse(JSON.stringify(o||{}))}catch(e){o={}}const d=demoState();const r=Object.assign({},d,o);r.profile=Object.assign(defaultProfile(),o.profile||{});r.profile.days=Object.assign({},defaultProfile().days,(o.profile||{}).days||{});
  ["health","meals","training"].forEach(k=>r[k]=o[k]||{});r.tasks=o.tasks||[];r.habits=o.habits||[];r.goals=o.goals||[];r.modules=Object.assign({goals:true,freetime:true,school:true,screen:false,cycle:false,look:false},o.modules||{});r.events=o.events||[];r.look=o.look||null;r.shopping=o.shopping||[];r.trackers=o.trackers||[];r.reports=o.reports||{};r.metrics=o.metrics||[];r.planMods=o.planMods||[];r.customEx=o.customEx||{};r.mlog=o.mlog||{};r.reviews=o.reviews||{};r.week=o.week||null;r.trackLog=o.trackLog||{};r.mealPlan=o.mealPlan||{};r.recipes=o.recipes||[];r.cycle=o.cycle||{periods:[],symptoms:{}};r.screen=o.screen||{limits:{total:180,social:60,games:30,video:60},log:{}};return r}
async function initStore(){
  const loc=localLoad();if(loc){S=normalize(loc);uiFromState();entFromState();render()}
  try{
    if(!window.claude||!window.claude.use){setSync(false,"Nur dieses Gerät");return}
    const [user,db,sample]=await Promise.all([claude.use("user"),claude.use("db"),claude.use("sample")]);
    sampleFn=langSample(sample);if(sample&&sample.limits)sample.limits().then(l=>{photoCap=!!(l&&l.images);if(photoCap&&tab==="essen")render()}).catch(()=>{});
    if(db&&user){const id=await user.id();
      if(id){store.ref=db.doc("data/users/"+id+"/kompass");
        const snap0=await store.ref.get();const snap=snap0.exists&&(snap0.data()||{}).deleted?{exists:false,data:()=>undefined}:snap0;store.mode="db";
        if(snap.exists&&loc&&!loc.demo&&(+loc.savedAt||0)>(+(snap.data()||{}).savedAt||0)){S=normalize(loc);setSync(true,"Synchronisiert");flush()}
        else if(snap.exists){S=normalize(snap.data());setSync(true,window.KOMPASS_CONFIG?"Auf dem Handy gespeichert":"Synchronisiert")}
        else if(loc&&!loc.demo){setSync(true,window.KOMPASS_CONFIG?"Auf dem Handy gespeichert":"Synchronisiert");flush()}
        else setSync(true,"Bereit");
        uiFromState();entFromState();render();nativeSchedule();return}}
    setSync(false,"Nur dieses Gerät");render();nativeSchedule();
  }catch(e){setSync(false,"Nur dieses Gerät")}
}
document.addEventListener("visibilitychange",async()=>{if(document.visibilityState==="visible"&&store.mode==="db"&&store.ref&&!saving&&!saveTimer){try{const s=await store.ref.get();if(s.exists&&(+(s.data()||{}).savedAt||0)>(+S.savedAt||0)){S=normalize(s.data());render()}}catch(e){}}else if(document.visibilityState==="visible")render()});
function commit(){save();render()}

