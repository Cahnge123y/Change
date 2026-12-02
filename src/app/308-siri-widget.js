/* ============ Siri, Google Assistant & Widget – Einrichtung direkt in der App ============
   Jede Person bekommt die passenden Schritte für ihr Gerät (iPhone/Android/Computer, Link in Claude, Web-App, Handy-App),
   mit Knöpfen zum Kopieren, Öffnen und Testen. In der Handy-App funktionieren Siri und Widget ohne Einrichtung (native/). */
const SIRI_NAME="Change Coach";
function devEnv(){const ua=navigator.userAgent||"";const C=window.Capacitor;
  const native=!!(C&&C.isNativePlatform&&C.isNativePlatform());
  const os=native&&C.getPlatform?C.getPlatform():/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1)?"ios":/Android/i.test(ua)?"android":"desktop";
  const inClaude=!native&&!window.KompassNative;
  let standalone=false;try{standalone=!!(navigator.standalone||matchMedia("(display-mode: standalone)").matches)}catch(e){}
  const widgetNative=native&&!!(C.Plugins&&C.Plugins.ChangeWidget);
  return{os,native,inClaude,standalone,widgetNative,where:native?"app":inClaude?"claude":standalone?"pwa":"web"}}
function siriLink(){const E=devEnv();if(E.native)return"change://voice";const C=window.KOMPASS_CONFIG||{};
  if(E.inClaude)return C.shareUrl||"https://claude.ai/artifact/76hMUMPCmpRT8FERFzGgjM";return voiceUrl()}
function sw(){S.siri=S.siri||{done:{},os:""};return S.siri}
let siriTab="";
function siriSteps(os,E){const link=siriLink();const ok=sw().done;
  const copy=`<div class="row" style="gap:6px;margin-top:6px"><input id="siri-link" readonly value="${esc(link)}" aria-label="Link für den Kurzbefehl" style="flex:1;min-width:0;font-size:13px"><button type="button" class="btn sm primary" data-act="siri-copy">Kopieren</button></div>`;
  const later=E.inClaude?`<p class="small muted" style="margin-top:6px">Die App öffnet sich dann. Tippe auf das Mikrofon, um zu sprechen.</p>`:`<p class="small muted" style="margin-top:6px">Der Coach öffnet sich und hört sofort zu.</p>`;
  if(E.native&&os==="ios")return[
    ["s1","Siri ist schon bereit",`Sag einfach <b>„Hey Siri, ${SIRI_NAME}“</b> oder <b>„Hey Siri, in Change eintragen“</b>. Nichts einrichten nötig.`],
    ["w1","Widget hinzufügen",`Homescreen lange gedrückt halten → oben <b>+</b> tippen → <b>Change</b> suchen → Grösse wählen → <b>Widget hinzufügen</b>.`]];
  if(E.native)return[
    ["s1","Mit Google sprechen",`Sag <b>„Hey Google, öffne Change“</b>. Oder halte das Change-Icon gedrückt und tippe auf <b>Sprechen</b>.`],
    ["w1","Widget hinzufügen",`Homescreen lange gedrückt halten → <b>Widgets</b> → <b>Change</b> suchen → auf den Homescreen ziehen.`]];
  if(os==="ios")return[
    ["s1","Link kopieren","Diesen Link braucht der Kurzbefehl."+copy],
    ["s2","Kurzbefehl anlegen",`<a class="btn sm" href="shortcuts://create-shortcut" target="_top" rel="noopener" data-act="siri-mark" data-v="s2">App „Kurzbefehle“ öffnen</a><ol class="siri-ol"><li>Unten <b>Aktion hinzufügen</b> (oder oben <b>+</b>).</li><li><b>URL öffnen</b> suchen und antippen.</li><li>Auf <b>URL</b> tippen → lange drücken → <b>Einsetzen</b>.</li><li>Oben auf den Namen tippen → <b>Umbenennen</b> → <b>${SIRI_NAME}</b> → <b>Fertig</b>.</li></ol><p class="small muted">Passiert beim Tippen nichts? Öffne die App „Kurzbefehle“ selbst (blaues Symbol).</p>`],
    ["s3","Siri fragen",`Sag <b>„Hey Siri, ${SIRI_NAME}“</b>.`+later],
    ["w1","Widget auf den Homescreen",`<ol class="siri-ol"><li>Homescreen lange gedrückt halten, bis die Icons wackeln.</li><li>Oben links <b>+</b> (oder <b>Bearbeiten → Widget hinzufügen</b>).</li><li><b>Kurzbefehle</b> suchen → kleines Widget → <b>Widget hinzufügen</b>.</li><li>Widget antippen und <b>${SIRI_NAME}</b> auswählen.</li></ol><p class="small muted">Ein Tipp auf das Widget öffnet den Coach.</p>`]].concat(E.where==="web"?[["a1","Als App aufs Handy (optional)",`In Safari: <b>Teilen</b> (Quadrat mit Pfeil) → <b>Zum Home-Bildschirm</b>. Dann liegt Change wie eine App bei deinen Apps.`]]:[]);
  if(os==="android")return[
    ["s1","Als App installieren",E.standalone?"Erledigt – du nutzt Change schon als App.":E.inClaude?`Öffne den Link in <b>Chrome</b>: ${copy}<p class="small muted">Dann Menü <b>⋮</b> → <b>Zum Startbildschirm hinzufügen</b>.</p>`:`Chrome-Menü <b>⋮</b> → <b>App installieren</b> oder <b>Zum Startbildschirm hinzufügen</b>.`],
    ["s2","Mit Google sprechen",`Sag <b>„Hey Google, öffne Change“</b>. Oder halte das Change-Icon gedrückt und tippe auf <b>Sprechen</b>.`],
    ["w1","Knopf auf den Homescreen",`Change-Icon lange drücken → <b>Sprechen</b> festhalten → auf den Homescreen ziehen. Ein Tipp öffnet den Coach und er hört zu.`]];
  return[
    ["d1","Aufs Handy schicken",`Siri, Google und Widgets richtest du am Handy ein. Schick dir den Link:`+copy+`<div class="row" style="gap:6px;margin-top:6px">${navigator.share?`<button type="button" class="btn sm" data-act="siri-share">Teilen</button>`:""}<a class="btn sm" href="mailto:?subject=${encodeURIComponent("Change – You can do it")}&body=${encodeURIComponent(link)}">Per E-Mail</a></div><p class="small muted" style="margin-top:6px">Öffne dann am Handy Ich → Siri & Widget.</p>`],
    ["d2","Am Mac (optional)",`Kurzbefehle-App → <b>+</b> → <b>URL öffnen</b> → Link einsetzen → <b>${SIRI_NAME}</b> nennen. Dann geht auch hier „Hey Siri, ${SIRI_NAME}“.`]]}
function vSiri(){const E=devEnv();const s=sw();const os=siriTab||(E.os==="desktop"?"desktop":E.os);const steps=siriSteps(os,E);
  const n=steps.filter(x=>s.done[x[0]]).length;
  const where={app:"Handy-App",claude:"Link in Claude",pwa:"Web-App",web:"Browser"}[E.where];
  const osName={ios:"iPhone",android:"Android",desktop:"Computer"};
  return`<div class="stack" style="gap:12px">
   <p class="small muted">Erkannt: <b>${osName[E.os]||E.os}</b> · ${where}. Andere Anleitung:</p>
   <div class="row" style="gap:6px">${["ios","android","desktop"].map(k=>`<button type="button" class="btn sm${os===k?" primary":""}" data-act="siri-os" data-v="${k}" aria-pressed="${os===k}">${osName[k]}</button>`).join("")}</div>
   ${s.ok?`<div class="card siri-ok">✓ <b>Hat funktioniert:</b> zuletzt per Siri/Widget geöffnet am ${esc(s.ok.split("-").reverse().join("."))}.</div>`:""}
   <div class="siri-prog" role="progressbar" aria-valuemin="0" aria-valuemax="${steps.length}" aria-valuenow="${n}" aria-label="Fortschritt"><span style="width:${Math.round(n/steps.length*100)}%"></span></div>
   ${steps.map(([id,t,b],i)=>`<div class="card siri-step${s.done[id]?" done":""}"><div class="row" style="gap:10px;align-items:flex-start"><span class="siri-n">${s.done[id]?"✓":i+1}</span><div style="flex:1;min-width:0"><h3>${t}</h3><div class="small">${b}</div>
     <button type="button" class="btn sm siri-chk${s.done[id]?" primary":""}" data-act="siri-done" data-v="${id}" aria-pressed="${!!s.done[id]}" style="margin-top:10px">${s.done[id]?"✓ Erledigt":"Erledigt"}</button></div></div></div>`).join("")}
   <div class="card stack" style="gap:8px"><h3>Testen</h3><p class="small muted">So startet Change, wenn du Siri, Google oder das Widget benutzt.</p>
     <div class="row" style="gap:6px"><button type="button" class="btn primary" data-act="siri-test">Gespräch testen</button><button type="button" class="btn" data-act="siri-test-add">Eintragen testen</button></div></div>
   ${E.native?"":`<p class="small muted">Tipp: In der Handy-App aus dem App Store funktionieren Siri und das Widget mit Flamme, Training und Kalorien automatisch, ganz ohne diese Schritte.</p>`}
  </div>`}
function siriRefresh(){const b=document.getElementById("sheet-body");if(sheetOpen==="siri"&&b)b.innerHTML=vSiri()}
{const _o=openSheet;openSheet=function(k){_o(k);if(k!=="siri")return;const h=document.querySelector("#sheet .sheet-h h2");if(h)h.textContent=T("Siri & Widget");
  const sh=document.querySelector("#sheet .sheet");if(sh)sh.setAttribute("aria-label",T("Siri & Widget"));const ai=document.querySelector("#sheet .ai-note");if(ai)ai.remove();
  const f=document.querySelector('#sheet form[data-form="chat"]');if(f)f.remove();const b=document.getElementById("sheet-body");if(b)b.innerHTML=vSiri()}}
/* Eintrag unter Ich */
{const _t=trustLinks;trustLinks=function(){const s=S&&S.siri;const E=devEnv();
  return`<div class="section"><button type="button" class="snd" data-act="open-siri"><span class="ic" aria-hidden="true">🎙️</span><span><b>Siri & Widget</b><small>${s&&s.ok?"Eingerichtet ✓":E.os==="android"?"„Hey Google“ und Knopf auf dem Homescreen":"„Hey Siri, Change Coach“ und Widget"}</small></span><span class="small" style="font-weight:700;color:var(--accent)">Einrichten</span></button></div>`+_t()}}
async function siriCopy(){const i=document.getElementById("siri-link");const v=i?i.value:siriLink();let ok=false;
  try{await navigator.clipboard.writeText(v);ok=true}catch(e){}
  if(!ok&&i){try{i.focus();i.select();i.setSelectionRange(0,v.length);ok=document.execCommand("copy")}catch(e){}}
  const s=sw();s.done.s1=s.done.s1||ok;if(s.done.d1===undefined&&ok&&devEnv().os==="desktop")s.done.d1=true;save();siriRefresh();
  toast(ok?"Link kopiert":"Bitte den Link lange drücken und kopieren")}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-act]");if(!b)return;const a=b.dataset.act;
  if(a==="open-siri"){openSheet("siri");return}
  if(a==="siri-os"){siriTab=b.dataset.v;siriRefresh();return}
  if(a==="siri-copy"){siriCopy();return}
  if(a==="siri-share"){try{navigator.share({title:"Change – You can do it",url:siriLink()}).catch(()=>{})}catch(_){}return}
  if(a==="siri-mark"){sw().done[b.dataset.v]=true;save();setTimeout(siriRefresh,300);return}
  if(a==="siri-test"){closeSheet();setTimeout(()=>window.ChangeVoice&&window.ChangeVoice.start(),150);return}
  if(a==="siri-test-add"){closeSheet();setTimeout(()=>siriAction({a:"add"}),150);return}});
document.addEventListener("click",e=>{const c=e.target.closest&&e.target.closest('[data-act="siri-done"]');if(!c)return;const s=sw();const v=c.dataset.v;if(s.done[v])delete s.done[v];else{s.done[v]=true;toast("Super, Schritt erledigt")}save();siriRefresh()});

/* Start von aussen merken (Siri, Widget, Kurzbefehl) → „Hat funktioniert“ */
function siriSeen(){try{if(!S||S.demo)return;sw().ok=iso(today());save()}catch(e){}}
try{const q=new URLSearchParams(location.search);if(q.get("voice")==="1"||q.get("add")==="1")setTimeout(siriSeen,4500)}catch(e){}
/* Aktionen aus Siri/Widget in der Handy-App: voice, add, log (Text) */
function siriAction(x){if(!x||!x.a)return;siriSeen();
  if(x.a==="voice"){window.ChangeVoice&&window.ChangeVoice.start();return}
  if(x.a==="log"&&x.t&&!sampleFn){if(sheetOpen)closeSheet();tab="heute";render();setTimeout(()=>{try{qiFromText(String(x.t).slice(0,300),"heute")}catch(_){}const c=document.querySelector(".qi-card");if(c)c.scrollIntoView({block:"center"})},250);return}
  if(x.a==="log"&&x.t){openSheet("coach");setTimeout(()=>{const i=document.getElementById("chat-q");const f=i&&i.form;if(!i)return;i.value=String(x.t).slice(0,500);try{f.requestSubmit()}catch(_){f.dispatchEvent(new Event("submit",{cancelable:true,bubbles:true}))}},300);return}
  if(x.a==="add"){if(sheetOpen)closeSheet();tab="heute";render();setTimeout(()=>{const i=document.getElementById("qi-in");if(i){i.scrollIntoView({block:"center"});i.focus()}else openSheet("coach")},200)}}
window.ChangeSiri={action:siriAction,env:devEnv,link:siriLink,open:()=>openSheet("siri")};

/* Widget-Daten: Flamme, heutiges Training, Kalorien (nur Handy-App mit Widget) */
let wgT=null,wgLast="";
function widgetData(){const d=today();const L=sessionsFor(d)||[];const tr=L.filter(s=>s.sport!=="rest");const t=targets(d);const e=eaten(d);const st=streakInfo();
  const di=iso(d);const done=tr.length>0&&tr.every((s,j)=>{const r=S.training&&S.training[di+":"+L.indexOf(s)];return r&&r.done});
  return{date:di,flame:st.n,flameToday:!!st.today,training:tr.length?tr.map(s=>s.title+(s.min?" · "+s.min+" min":"")).join(" + "):(L[0]&&L[0].title)||"Ruhetag",
    trainingDone:done,kcalGoal:Math.round(t.kcal||0),kcalEaten:Math.round(e.kcal||0),kcalLeft:Math.round((t.kcal||0)-(e.kcal||0)),name:(P().name||"").split(" ")[0]}}
function widgetPush(){if(!S||S.demo||!window.KompassNative||!window.KompassNative.widget)return;clearTimeout(wgT);wgT=setTimeout(()=>{try{const d=widgetData();const j=JSON.stringify(d);if(j===wgLast)return;wgLast=j;window.KompassNative.widget(d)}catch(e){}},1200)}
{const _r=render;render=function(){_r.apply(this,arguments);widgetPush()}}
window.ChangeWidgetData=()=>widgetData();
try{const st=document.createElement("style");st.textContent=`.siri-step h3{margin:0 0 4px}.siri-step.done{opacity:.75}.siri-n{flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-weight:800;background:var(--accent-soft);color:var(--accent)}
.siri-step.done .siri-n{background:var(--accent);color:var(--accent-ink)}.siri-ol{margin:8px 0 4px;padding-left:20px;display:grid;gap:4px}
.siri-prog{height:6px;border-radius:99px;background:var(--surface-2);overflow:hidden}.siri-prog span{display:block;height:100%;background:var(--accent);transition:width .3s}
.siri-ok{background:var(--accent-soft)}`;document.head.appendChild(st)}catch(e){}
