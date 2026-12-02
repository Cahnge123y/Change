/* ============ Geräte-Synchronisierung ============ */
/* claude.ai: läuft automatisch über das Claude-Konto (db-Fähigkeit) – nichts einzurichten.
   Eigene App / Web-App: Ende-zu-Ende verschlüsselt über den eigenen Server.
   • Sync-Code (128 Bit Zufall) → per HKDF zwei unabhängige Werte: Speicher-ID und AES-GCM-Schlüssel.
   • Der Server sieht nur die ID und verschlüsselte Bytes. Wer den Code nicht hat, kann nichts lesen.
   • Gleichzeitige Änderungen auf zwei Geräten werden 3-Wege-zusammengeführt (Basis = letzter gemeinsamer Stand),
     damit weder neue Einträge verloren gehen noch gelöschte wieder auftauchen. */
const SYNC_ON=!!(window.KOMPASS_CONFIG&&window.KOMPASS_CONFIG.aiUrl);
const SYNC_URL=SYNC_ON?String(window.KOMPASS_CONFIG.aiUrl).replace(/\/$/,""):"";
let SY=(()=>{try{return JSON.parse(localStorage.getItem("change-sync")||"null")}catch(e){return null}})();
function sySave(){try{SY?localStorage.setItem("change-sync",JSON.stringify(SY)):localStorage.removeItem("change-sync")}catch(e){}}
function syBase(){try{return JSON.parse(localStorage.getItem("change-sync-base")||"null")}catch(e){return null}}
function sySetBase(o){try{localStorage.setItem("change-sync-base",JSON.stringify(o))}catch(e){}}
const B32="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function newSyncCode(){const b=crypto.getRandomValues(new Uint8Array(20));let s="";for(const x of b)s+=B32[x%32];return s.match(/.{4}/g).join("-")}
function normCode(c){return String(c||"").toUpperCase().replace(/[^A-Z0-9]/g,"")}
const b64e=u=>{let s="";const a=new Uint8Array(u);for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s)};
const b64d=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function syKeys(code){const raw=new TextEncoder().encode("change-sync:"+normCode(code));const base=await crypto.subtle.importKey("raw",raw,"HKDF",false,["deriveBits","deriveKey"]);
  const salt=new TextEncoder().encode("Change · You can do it");
  const idBits=await crypto.subtle.deriveBits({name:"HKDF",hash:"SHA-256",salt,info:new TextEncoder().encode("id")},base,256);
  const key=await crypto.subtle.deriveKey({name:"HKDF",hash:"SHA-256",salt,info:new TextEncoder().encode("key")},base,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
  return{id:[...new Uint8Array(idBits)].map(x=>x.toString(16).padStart(2,"0")).join(""),key}}
async function syEnc(key,obj){const iv=crypto.getRandomValues(new Uint8Array(12));const ct=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,new TextEncoder().encode(JSON.stringify(obj)));return{iv:b64e(iv),ct:b64e(ct)}}
async function syDec(key,d){const pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:b64d(d.iv)},key,b64d(d.ct));return JSON.parse(new TextDecoder().decode(pt))}
async function syCall(path,body){const h={"content-type":"application/json","x-kompass-token":(window.KOMPASS_CONFIG||{}).aiToken||"","x-change-device":deviceId()};
  const r=await fetch(SYNC_URL+"/sync/"+path,{method:"POST",headers:h,body:JSON.stringify(body)});const j=await r.json().catch(()=>({}));if(!r.ok&&r.status!==409)throw{status:r.status,error:j.error};return Object.assign({status:r.status},j)}
/* 3-Wege-Zusammenführung */
const isObj=x=>x&&typeof x==="object"&&!Array.isArray(x);
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function idList(a){return Array.isArray(a)&&a.length>0&&a.every(x=>isObj(x)&&typeof x.id==="string")}
function merge3(base,a,b,preferA){
  if(eq(a,b))return a;if(base!==undefined&&eq(base,a))return b;if(base!==undefined&&eq(base,b))return a;
  if((idList(a)||Array.isArray(a)&&!a.length)&&(idList(b)||Array.isArray(b)&&!b.length)&&(a.length||b.length)){
    const bm=new Map((Array.isArray(base)?base:[]).filter(isObj).map(x=>[x.id,x])),am=new Map(a.map(x=>[x.id,x])),bb=new Map(b.map(x=>[x.id,x]));
    const ids=[...a.map(x=>x.id),...b.map(x=>x.id).filter(id=>!am.has(id))];const out=[];
    for(const id of ids){const inA=am.has(id),inB=bb.has(id),was=bm.has(id);
      if(inA&&inB){out.push(merge3(bm.get(id),am.get(id),bb.get(id),preferA));continue}
      const it=inA?am.get(id):bb.get(id);
      if(!was){out.push(it);continue}                  /* neu auf einer Seite */
      if(!eq(it,bm.get(id)))out.push(it);              /* auf der einen Seite gelöscht, auf der anderen geändert → behalten */
    }return out}
  if(isObj(a)&&isObj(b)){const bs=isObj(base)?base:{};const out={};const keys=new Set([...Object.keys(a),...Object.keys(b)]);
    for(const k of keys){const inA=k in a,inB=k in b,was=k in bs;
      if(inA&&inB){out[k]=merge3(bs[k],a[k],b[k],preferA);continue}
      const v=inA?a[k]:b[k];if(!was||!eq(v,bs[k]))out[k]=v}
    return out}
  return preferA?a:b}
window.ChangeMerge=merge3;
function mergeStates(base,local,remote){const preferLocal=(+local.savedAt||0)>=(+remote.savedAt||0);
  const m=merge3(base||undefined,local,remote,preferLocal);m.savedAt=Math.max(+local.savedAt||0,+remote.savedAt||0);m.demo=false;return m}
/* Ablauf */
let syBusy=false,syTimer=null,syLastErr="";
function syStatus(){if(!SY)return"";if(syLastErr)return"Sync: "+syLastErr;return SY.at?"Synchronisiert "+agoTxt(SY.at):"Wird synchronisiert…"}
function agoTxt(t){const m=Math.round((Date.now()-t)/60000);return m<1?"gerade eben":m<60?"vor "+m+" Min.":m<1440?"vor "+Math.round(m/60)+" Std.":"vor "+Math.round(m/1440)+" Tagen"}
function applyRemote(st){S=normalize(st);S.savedAt=+st.savedAt||Date.now();try{localStorage.setItem("kompass-state",JSON.stringify(S))}catch(e){}uiFromState();entFromState();flushLocalOnly();render()}
function flushLocalOnly(){try{localStorage.setItem("kompass-state",JSON.stringify(S))}catch(e){}try{if(store.mode==="db"&&store.ref)store.ref.set(JSON.parse(JSON.stringify(S))).catch(()=>{})}catch(e){}}
let sySaves=0;
function syGone(){return!SY}
async function syncNow(reason,tries){tries=tries||0;if(!SYNC_ON||!SY||syBusy||!S||S.demo)return;syBusy=true;
  try{const k=await syKeys(SY.code);const r=await syCall("get",{id:k.id});if(syGone())throw{stop:1};
    if(r.wiped){SY=null;sySave();try{localStorage.removeItem("change-sync-base")}catch(_){}syBusy=false;toast("Synchronisierung wurde auf einem anderen Gerät beendet.");rerenderSync();return}
    if((r.v||0)<(SY.v||0)){SY.v=0;SY.dirty=true;sySetBase(null)}          /* Server-Kopie fehlt → einmal neu hochladen */
    if(r.v>(SY.v||0)&&r.data){const remote=await syDec(k.key,r.data);if(syGone())throw{stop:1};
      if(!SY.dirty){window.__syApplying=true;try{applyRemote(remote)}finally{window.__syApplying=false}sySetBase(remote);SY.v=r.v;SY.at=Date.now();sySave();syBusy=false;syLastErr="";return}
      const merged=mergeStates(syBase(),S,remote);S=normalize(merged);S.savedAt=Date.now();flushLocalOnly();render();sySetBase(remote);SY.v=r.v;SY.dirty=true;sySave()}
    if(SY.dirty||!r.v){const n0=sySaves;const snap=JSON.parse(JSON.stringify(S));const p=await syCall("put",{id:k.id,base:SY.v||0,data:await syEnc(k.key,snap)});if(syGone())throw{stop:1};
      if(p.status===409){syBusy=false;sySave();if(tries<3)return setTimeout(()=>syncNow("conflict",tries+1),400*(tries+1));syLastErr="Konflikt – versuche es gleich nochmal";return}
      SY.v=p.v;if(sySaves===n0)SY.dirty=false;sySetBase(snap);flushLocalOnly()}
    SY.at=Date.now();syLastErr="";sySave()}
  catch(e){if(!(e&&e.stop))syLastErr=e&&e.error==="sync_off"?"auf dem Server nicht eingerichtet":navigator.onLine===false?"offline – später":"gerade nicht erreichbar"}
  syBusy=false;if(sheetOpen==="sync"){const b=$("#sheet-body");if(b)b.innerHTML=vSync()}}
function syMark(){if(SYNC_ON&&SY&&S&&!S.demo&&!window.__syApplying){sySaves++;SY.dirty=true;sySave();clearTimeout(syTimer);syTimer=setTimeout(()=>syncNow("save"),4000)}}
{const _s=save;save=function(){_s();syMark()}}
{const _f=flush;flush=function(){const r=_f.apply(this,arguments);if(!window.__changeWipe)syMark();return r}}
if(SYNC_ON){setTimeout(()=>syncNow("start"),2500);setInterval(()=>{if(document.visibilityState==="visible")syncNow("tick")},60000);
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")syncNow("visible");else if(SY&&SY.dirty)syncNow("hide")});
  window.addEventListener("online",()=>syncNow("online"))}
async function syncStart(){if(S.demo){toast("Leg zuerst dein Profil an – dann kannst du synchronisieren.");return}
  SY={code:newSyncCode(),v:0,dirty:true};sySave();await syncNow("setup");if(syLastErr){toast("Sync: "+syLastErr)}else toast("Sync ist eingerichtet");rerenderSync()}
async function syncJoin(code){const c=normCode(code);if(c.length<20){toast("Der Code ist zu kurz.");return}
  try{const k=await syKeys(c);const r=await syCall("get",{id:k.id});if(!r.v){toast("Zu diesem Code gibt es keine Daten.");return}
    const remote=await syDec(k.key,r.data);
    if(S.demo||!S.profile){window.__syApplying=true;try{applyRemote(remote)}finally{window.__syApplying=false}}else{S=normalize(mergeStates(null,S,remote));S.savedAt=Date.now();flushLocalOnly();render()}
    SY={code:c.match(/.{4}/g).join("-"),v:r.v,dirty:!S.demo&&!eq(S,remote),at:Date.now()};sySetBase(remote);sySave();if(SY.dirty)await syncNow("join");
    toast("Verbunden – deine Daten sind da");try{celebrate()}catch(_){}rerenderSync()}
  catch(e){toast(e&&e.name==="OperationError"?"Der Code passt nicht.":"Verbindung hat nicht geklappt.")}}
async function syncStop(wipe){for(let i=0;i<40&&syBusy;i++)await new Promise(r=>setTimeout(r,250));const cur=SY;SY=null;sySave();clearTimeout(syTimer);
  if(wipe&&cur){try{const k=await syKeys(cur.code);await syCall("delete",{id:k.id})}catch(e){}}
  try{localStorage.removeItem("change-sync-base")}catch(e){}toast(wipe?"Sync beendet, Daten auf dem Server gelöscht":"Sync auf diesem Gerät beendet");rerenderSync()}
/* „Alle Daten löschen“ beendet auch die Synchronisierung und löscht die Server-Kopie */
{const _d=dataDeleteAll;dataDeleteAll=async function(){const cur=SY;SY=null;try{localStorage.removeItem("change-sync");localStorage.removeItem("change-sync-base")}catch(e){}
  if(cur&&SYNC_ON){try{const k=await syKeys(cur.code);await syCall("delete",{id:k.id})}catch(e){}}return _d()}}
/* Ansicht */
let syShowCode=false,syAskStop=false;
function vSync(){
  if(!SYNC_ON)return`<div class="stack" style="gap:12px"><div class="sync-hero"><div class="sync-ic">${syncIcon()}</div><div><b>Läuft automatisch</b><p class="small">Change speichert in deinem Claude-Konto. Öffne die App einfach auf jedem Gerät, auf dem du bei Claude angemeldet bist – Handy, Tablet, Computer. Deine Einträge sind überall gleich.</p></div></div></div>`;
  if(!SY)return`<div class="stack" style="gap:14px"><div class="sync-hero"><div class="sync-ic">${syncIcon()}</div><div><b>Auf allen deinen Geräten</b><p class="small">Handy, Tablet und Computer zeigen denselben Stand. Ende-zu-Ende verschlüsselt: Nur deine Geräte können die Daten lesen – auch der Server nicht.</p></div></div>
   <button class="btn primary" data-act="sync-start" style="width:100%;justify-content:center;min-height:48px">Auf diesem Gerät starten</button>
   <div class="card stack" style="gap:8px"><b>Schon auf einem anderen Gerät eingerichtet?</b><form data-form="sync-join" class="row" style="gap:8px"><label class="sr-only" for="sy-c">Sync-Code</label><input id="sy-c" name="code" placeholder="XXXX-XXXX-XXXX-XXXX-XXXX" autocomplete="off" autocapitalize="characters" style="flex:1;font-family:ui-monospace,monospace"><button class="btn" type="submit">Verbinden</button></form></div>
   <p class="small muted">Kein Konto, keine E-Mail: Der Sync-Code ist der Schlüssel. Bewahre ihn gut auf – ohne ihn kann niemand (auch wir nicht) die Daten wiederherstellen.</p></div>`;
  return`<div class="stack" style="gap:14px"><div class="sync-hero on"><div class="sync-ic">${syncIcon()}</div><div><b>Synchronisierung aktiv</b><p class="small">${esc(syStatus())}</p></div></div>
   <div class="card stack" style="gap:8px"><b>Neues Gerät verbinden</b><p class="small muted">Öffne Change auf dem anderen Gerät → Ich → Auf allen Geräten → Code eingeben.</p>
    ${syShowCode?`<div class="sync-code" aria-label="Sync-Code">${esc(SY.code)}</div><div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn sm" data-act="sync-copy">Kopieren</button>${navigator.share?`<button class="btn sm" data-act="sync-share">Teilen</button>`:""}<button class="btn sm ghost" data-act="sync-hide">Verbergen</button></div><p class="small muted">Nur an deine eigenen Geräte weitergeben – wer den Code hat, sieht deine Daten.</p>`:`<button class="btn sm" data-act="sync-show" style="width:fit-content">Sync-Code anzeigen</button>`}</div>
   <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn sm" data-act="sync-now">Jetzt synchronisieren</button>${syAskStop?"":`<button class="btn sm ghost" data-act="sync-stop-ask">Beenden</button>`}</div>
   ${syAskStop?`<div class="alert warn"><div><h3>Synchronisierung beenden?</h3><p class="small">Deine Daten bleiben auf diesem Gerät. Andere Geräte behalten ihren Stand.</p><div class="row" style="gap:8px;margin-top:8px;flex-wrap:wrap"><button class="btn sm" data-act="sync-stop">Nur auf diesem Gerät</button><button class="btn sm" style="background:var(--bad,#d33);color:#fff" data-act="sync-wipe">Und Server-Kopie löschen</button><button class="btn sm ghost" data-act="sync-stop-no">Abbrechen</button></div></div></div>`:""}</div>`}
function syncIcon(){return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 0 0-14.7-4.3M4 4v4h4M4 13a8 8 0 0 0 14.7 4.3M20 20v-4h-4"/></svg>`}
function rerenderSync(){if(sheetOpen==="sync"){const b=$("#sheet-body");if(b)b.innerHTML=vSync()}render()}
function syncLink(){const st=SYNC_ON?(SY?syStatus():"Handy, Tablet und Computer verbinden"):"Läuft automatisch über dein Claude-Konto";
  return`<button type="button" class="snd" data-act="open-sync"><span class="ic">${syncIcon()}</span><span><b>Auf allen Geräten</b><small>${esc(st)}</small></span><span class="small" style="font-weight:700;color:var(--accent)">${SYNC_ON&&!SY?"Einrichten":"Öffnen"}</span></button>`}
{const _t=trustLinks;trustLinks=function(){return _t().replace('<div class="stack" style="gap:8px">','<div class="stack" style="gap:8px">'+syncLink())}}
document.addEventListener("click",async e=>{const b=e.target.closest("[data-act]");if(!b)return;const a=b.dataset.act;
  if(a==="open-sync"){syShowCode=false;syAskStop=false;openSheet("sync")}
  else if(a==="sync-start")syncStart();else if(a==="sync-now"){await syncNow("manual");toast(syLastErr?"Sync: "+syLastErr:"Synchronisiert")}
  else if(a==="sync-show"){syShowCode=true;rerenderSync()}else if(a==="sync-hide"){syShowCode=false;rerenderSync()}
  else if(a==="sync-copy"){try{await navigator.clipboard.writeText(SY.code);toast("Code kopiert")}catch(_){toast("Bitte Code abschreiben")}}
  else if(a==="sync-share"){try{await navigator.share({title:"Change Sync-Code",text:SY.code})}catch(_){}}
  else if(a==="sync-stop-ask"){syAskStop=true;rerenderSync()}else if(a==="sync-stop-no"){syAskStop=false;rerenderSync()}
  else if(a==="sync-stop"){syAskStop=false;syncStop(false)}else if(a==="sync-wipe"){syAskStop=false;syncStop(true)}});
document.addEventListener("submit",e=>{const f=e.target;if(!f||f.dataset.form!=="sync-join")return;e.preventDefault();syncJoin(new FormData(f).get("code"))});
