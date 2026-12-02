/* ============ Shop: Change Plus & freischaltbare Extras ============ */
/* Modell (Freemium, wie bei erfolgreichen Gesundheits-Apps):
   • Gratis für immer: Tagesplan, Training, Essen, Ziele, Kalender, Schnell-Eingabe, Coach mit Tageslimit, Statistik 7 Tage.
   • Einzeln freischalten (einmalig): The Look, Periodentracker, Lern-Turbo, Statistik Pro.
   • Change Plus (Abo): alles inklusive + Coach ohne Tageslimit.
   Wo bezahlt wird:
   • iPhone/Android-App: über App Store / Google Play (Pflicht laut Store-Regeln), angebunden mit RevenueCat → native.js.
   • Web-App: Stripe-Zahlungslink → dein KI-Server stellt einen signierten Lizenz-Code aus.
   • claude.ai: Vorschau-Modus mit Testkauf (kostenlos), damit man alles ausprobieren kann.
   Solange in config.js kein Shop eingeschaltet ist, ist in der eigenen App alles frei. */
const SHOP_CFG=(()=>{const c=(window.KOMPASS_CONFIG||{}).shop;if(window.KOMPASS_CONFIG)return Object.assign({enabled:false,test:false,currency:"CHF"},c||{});return{enabled:true,test:true,currency:"CHF"}})();
const PRODUCTS={
  plus:{name:"Change Plus",tag:"Alles drin",price:"4.90 / Monat",alt:"oder 39.– / Jahr (2 Monate gratis)",col:["#FF8A3D","#FF4D9D","#7357FF"],
    pts:["Alle Extras freigeschaltet: The Look, Periodentracker, Lern-Turbo, Statistik Pro","Coach ohne Tageslimit","Alle künftigen Extras inklusive","Jederzeit kündbar"]},
  look:{name:"The Look",tag:"Stil-Beratung",price:"3.–",alt:"einmalig",col:["#FFB3C7","#FF5C8A","#C2185B"],
    pts:["Selfie hochladen: Gesichtsform und Farbtyp","Frisuren, Make-up, Schmuck und Brillen, die zu dir passen","Deine Farben als Palette","Outfit-Tipps für Schule, Arbeit und Ausgang"]},
  cycle:{name:"Periodentracker",tag:"Zyklus",price:"2.–",alt:"einmalig",col:["#FFC2D4","#E87BA4","#B03A6F"],
    pts:["Periode und Symptome eintragen","Vorhersage der nächsten Periode","Training und Essen passen sich deinem Zyklus an","Alles bleibt privat auf deinem Gerät"]},
  learn:{name:"Lern-Turbo",tag:"Schule & Studium",price:"3.–",alt:"einmalig",col:["#2EC4D6","#2E86FF","#4B3DF5"],
    pts:["Prüfungsblatt fotografieren: Themen automatisch erkannt","10-Minuten-Kurztests mit Erklärungen","Bereitschaft pro Prüfung in %","Feedback zu deiner Präsentation"]},
  stats:{name:"Statistik Pro",tag:"Trends",price:"2.–",alt:"einmalig",col:["#A3D94A","#22B573","#0E8C8C"],
    pts:["30 und 90 Tage statt nur 7","Langzeit-Trends für Schlaf, Training, Gewicht","Konstanz-Kalender über Monate","Tabellen-Ansicht aller Werte"]}};
(function(){const o=SHOP_CFG.products||{};Object.keys(o).forEach(k=>{if(PRODUCTS[k])Object.assign(PRODUCTS[k],o[k])})})();
let ENT=(()=>{try{return JSON.parse(localStorage.getItem("change-ent")||"{}")||{}}catch(e){return{}}})();ENT.items=ENT.items||{};
function entSave(){try{localStorage.setItem("change-ent",JSON.stringify(ENT))}catch(e){}if(S&&S.profile){S.profile.ent=JSON.parse(JSON.stringify(ENT));save()}}
function entFromState(){if(S&&S.profile&&S.profile.ent&&S.profile.ent.items){ENT.items=Object.assign({},S.profile.ent.items,ENT.items);if(S.profile.ent.token&&!ENT.token)ENT.token=S.profile.ent.token;try{localStorage.setItem("change-ent",JSON.stringify(ENT))}catch(e){}}}
function has(k){if(!SHOP_CFG.enabled)return true;return!!(ENT.items.plus||ENT.items[k])}
function isPlus(){return!SHOP_CFG.enabled||!!ENT.items.plus}
function grant(list,src,token){(list||[]).forEach(k=>{if(PRODUCTS[k])ENT.items[k]={src:src||"code"}});if(token)ENT.token=token;entSave()}
/* Store-Anbindung (native.js stellt window.KompassStore bereit, sonst Web/Test) */
const STORE=()=>window.KompassStore||null;
function tokInfo(t){try{return JSON.parse(atob(String(t).split(".")[0].replace(/-/g,"+").replace(/_/g,"/")))}catch(e){return null}}
async function licRefresh(){const st=STORE();if(!ENT.token||!st||!st.redeem)return;const ti=tokInfo(ENT.token);if(!ti||!ti.exp||ti.exp>Date.now()+3*864e5)return;
  try{const r=await st.redeem(ENT.token);if(r&&r.ents&&r.ents.length){ENT.token=r.token||ENT.token;entSave()}else if(r&&r.expired&&ti.exp<Date.now()){(ti.ents||[]).forEach(k=>{const v=ENT.items[k];if(v&&v.src==="code")delete ENT.items[k]});ENT.token="";entSave();render();toast("Dein Change-Plus-Abo ist abgelaufen.")}}catch(e){}}
async function shopSync(){licRefresh();const st=STORE();if(!st||!st.entitlements)return;try{const e=await st.entitlements();if(Array.isArray(e)){Object.keys(ENT.items).forEach(k=>{const v=ENT.items[k];if(v&&v.src==="store"&&!e.includes(k))delete ENT.items[k]});grant(e,"store");render()}}catch(e){}}
async function buy(k){const p=PRODUCTS[k];if(!p)return;
  if(!SHOP_CFG.enabled||SHOP_CFG.test){grant([k],"test");closeSheet();render();toast((SHOP_CFG.test?"Testkauf: ":"")+p.name+" freigeschaltet");try{celebrate()}catch(e){}return}
  const st=STORE();
  if(st&&st.purchase){shopBusy=k;rerenderShop();try{const e=await st.purchase(k);if(e&&e.length){grant(e,"store");closeSheet();render();toast(p.name+" freigeschaltet – danke!");try{celebrate()}catch(_){}}}
    catch(e){if(!(e&&e.userCancelled))toast(e&&e.message?e.message:"Kauf hat nicht geklappt.")}shopBusy=null;rerenderShop();return}
  const iosApp=!!(window.Capacitor&&window.Capacitor.getPlatform&&window.Capacitor.getPlatform()==="ios");const link=iosApp?"":(SHOP_CFG.links||{})[k];if(link){if(!shopWaiver){shopNeedWaiver=k;rerenderShop();toast("Bitte kurz bestätigen");return}location.href=link+(link.includes("?")?"&":"?")+"client_reference_id="+encodeURIComponent(deviceId());return}
  toast("Der Shop ist noch nicht eingerichtet.")}
async function restore(){const st=STORE();if(st&&st.restore){try{const e=await st.restore();grant(e||[],"store");toast(e&&e.length?"Käufe wiederhergestellt":"Keine Käufe gefunden")}catch(e){toast("Wiederherstellen hat nicht geklappt.")}render();rerenderShop();return}
  if(ENT.token){toast("Deine Freischaltungen sind auf diesem Gerät gespeichert.");return}toast("Auf einem neuen Gerät: Lizenz-Code unten einlösen.")}
async function redeem(code){code=String(code||"").trim();if(!code)return;const st=STORE();
  if(st&&st.redeem){try{const r=await st.redeem(code);const ok=(r&&r.ents||[]).filter(k=>PRODUCTS[k]);if(ok.length){grant(ok,"code",r.token);toast("Code eingelöst: "+ok.map(k=>PRODUCTS[k].name).join(", "));closeSheet();render();try{celebrate()}catch(e){}return}toast("Dieser Code ist ungültig.")}catch(e){toast("Code konnte nicht geprüft werden – Internet?")}return}
  if(SHOP_CFG.test&&/^TEST-/i.test(code)){grant(["plus"],"test");toast("Test-Code: Change Plus aktiv");closeSheet();render();return}toast("Codes kann man in der Handy- oder Web-App einlösen.")}
function deviceId(){try{let d=localStorage.getItem("change-device");if(!d){d=(crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random().toString(16).slice(2));localStorage.setItem("change-device",d)}return d}catch(e){return"anon"}}
/* Lizenz aus dem Zahlungs-Rücksprung (#lizenz=…) übernehmen */
(function(){const m=location.hash.match(/lizenz=([A-Za-z0-9_\-.]+)/);if(!m)return;try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}
  /* Signatur prüft der Server – erst dann freischalten */
  setTimeout(async()=>{const st=STORE();if(!st||!st.redeem)return;try{const r=await st.redeem(m[1]);const ok=(r&&r.ents||[]).filter(k=>PRODUCTS[k]);if(ok.length){grant(ok,"code",r.token||m[1]);render();toast("Danke! Freigeschaltet: "+ok.map(k=>PRODUCTS[k].name).join(", "));try{celebrate()}catch(_){}}else toast("Lizenz konnte nicht bestätigt werden.")}catch(e){toast("Lizenz wird beim nächsten Start geprüft.");try{sessionStorage.setItem("change-lic-pending",m[1])}catch(_){}}},1200)})();
/* Ansichten */
let shopBusy=null,shopFocus=null,shopWaiver=false,shopNeedWaiver=null;
const WEBSHOP=()=>SHOP_CFG.enabled&&!SHOP_CFG.test&&!(STORE()&&STORE().purchase);
function prodArt(k,sz=56){const c=PRODUCTS[k].col;const ic={plus:'<path d="M50 28v44M28 50h44" stroke="#fff" stroke-width="10" stroke-linecap="round"/>',look:'<circle cx="50" cy="44" r="16" fill="none" stroke="#fff" stroke-width="7"/><path d="M26 78c4-12 14-18 24-18s20 6 24 18" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><circle cx="72" cy="26" r="6" fill="#FFD36B"/>',
  cycle:'<circle cx="50" cy="50" r="24" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="120 31" stroke-linecap="round"/><circle cx="50" cy="26" r="7" fill="#FFD36B"/>',
  learn:'<path d="M22 40l28-12 28 12-28 12z" fill="#fff"/><path d="M34 47v13c0 5 8 9 16 9s16-4 16-9V47" fill="none" stroke="#fff" stroke-width="6"/><circle cx="76" cy="62" r="6" fill="#FFD36B"/>',
  stats:'<rect x="24" y="52" width="12" height="22" rx="4" fill="#fff" opacity=".75"/><rect x="44" y="40" width="12" height="34" rx="4" fill="#fff" opacity=".9"/><rect x="64" y="28" width="12" height="46" rx="4" fill="#fff"/>'}[k];
  return`<svg width="${sz}" height="${sz}" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="pa-${k}-${sz}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset=".5" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient></defs><rect width="100" height="100" rx="26" fill="url(#pa-${k}-${sz})"/>${ic}</svg>`}
function lockBadge(){return`<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>`}
function buyLabel(k){const p=PRODUCTS[k];if(shopBusy===k)return"Einen Moment…";if(SHOP_CFG.test)return"Testkauf – gratis freischalten";return k==="plus"?"Plus starten · "+SHOP_CFG.currency+" "+p.price:"Freischalten · "+SHOP_CFG.currency+" "+p.price}
function vShop(){const k=shopFocus;const ks=Object.keys(PRODUCTS);
  const testNote=SHOP_CFG.test?`<div class="alert info"><div><h3>Vorschau-Modus</h3><p class="small">Hier wird nichts bezahlt. In der fertigen App läuft der Kauf über App Store, Google Play oder die Web-Kasse.</p></div></div>`:"";
  const one=k&&k!=="plus"?(()=>{const p=PRODUCTS[k];return`<div class="shop-hero" style="--a:${p.col[0]};--b:${p.col[1]};--c:${p.col[2]}">${prodArt(k,72)}<div><span class="shop-tag">${esc(p.tag)}</span><h2>${esc(p.name)}</h2><p>${has(k)?"Freigeschaltet":esc(SHOP_CFG.currency+" "+p.price+" · "+p.alt)}</p></div></div>
    <ul class="shop-pts">${p.pts.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>
    ${has(k)?`<p class="small muted">Schon freigeschaltet – viel Spass!</p>`:`<button class="btn primary shop-buy" data-act="shop-buy" data-v="${k}" ${shopBusy?"disabled":""}>${buyLabel(k)}</button>`}`})():"";
  const plus=PRODUCTS.plus;
  return`<div class="stack" style="gap:16px">${testNote}${one}
   <div class="shop-plus${isPlus()?" on":""}"><div class="row" style="gap:12px;align-items:center">${prodArt("plus",52)}<div><span class="shop-tag">Bestes Angebot</span><h3>Change Plus</h3><p class="small">${isPlus()?"Aktiv – alles freigeschaltet":esc(SHOP_CFG.currency+" "+plus.price+" "+plus.alt)}</p></div></div>
    <ul class="shop-pts">${plus.pts.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>${isPlus()?"":`<button class="btn primary shop-buy" data-act="shop-buy" data-v="plus" ${shopBusy?"disabled":""}>${buyLabel("plus")}</button>`}</div>
   <h3>Einzeln freischalten</h3>
   <div class="stack" style="gap:8px">${ks.filter(x=>x!=="plus").map(x=>{const p=PRODUCTS[x];return`<button class="snd shop-row" data-act="shop-open" data-v="${x}">${prodArt(x,40)}<span><b>${esc(p.name)}</b><small>${esc(p.pts[0])}</small></span><span class="small" style="font-weight:800;color:${has(x)?"var(--good,#16a34a)":"var(--accent)"}">${has(x)?"Frei":esc(p.price)}</span></button>`}).join("")}</div>
   ${WEBSHOP()?`<label class="li cons${shopNeedWaiver?" need-c":""}"><input type="checkbox" id="shop-waiver" ${shopWaiver?"checked":""}><span class="small">Ich möchte, dass die Freischaltung sofort beginnt. Mir ist bekannt, dass ich damit mein 14-tägiges Widerrufsrecht verliere (gilt für Kundinnen und Kunden in der EU).</span></label>`:""}
   <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn sm ghost" data-act="shop-restore">Käufe wiederherstellen</button>${isPlus()&&SHOP_CFG.enabled&&!SHOP_CFG.test?(STORE()&&STORE().purchase?`<a class="btn sm ghost" href="${/iP(hone|ad)/.test(navigator.userAgent)?"https://apps.apple.com/account/subscriptions":"https://play.google.com/store/account/subscriptions"}" target="_blank" rel="noopener">Abo verwalten / kündigen</a>`:(SHOP_CFG.manageUrl?`<a class="btn sm ghost" href="${esc(SHOP_CFG.manageUrl)}" target="_blank" rel="noopener">Abo verwalten / kündigen</a>`:"")):""}<button class="btn sm ghost" data-act="open-terms">Nutzungsbedingungen</button></div>
   ${STORE()&&STORE().canRedeem===false?"":`<form data-form="redeem" class="row" style="gap:8px"><label class="sr-only" for="rd-c">Code</label><input id="rd-c" name="code" placeholder="Geschenk- oder Lizenz-Code" autocomplete="off" style="flex:1"><button class="btn" type="submit">Einlösen</button></form>`}
   <p class="small muted">Einmalkäufe gehören dir für immer. Das Abo verlängert sich automatisch und ist jederzeit im App Store bzw. bei Google Play kündbar. Preise inkl. MwSt.</p></div>`}
function rerenderShop(){if(sheetOpen==="shop"){const b=$("#sheet-body");if(b)b.innerHTML=vShop()}}
function openShop(k){shopFocus=k||null;openSheet("shop")}
function teaser(k){const p=PRODUCTS[k];return`<div class="section"><div class="card teaser" style="--a:${p.col[0]};--b:${p.col[1]};--c:${p.col[2]}">
  <div class="teaser-top">${prodArt(k,64)}<div><span class="shop-tag">${lockBadge()} Extra</span><h2>${esc(p.name)}</h2></div></div>
  <ul class="shop-pts">${p.pts.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>
  <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn primary" data-act="shop-open" data-v="${k}">Freischalten · ${esc(SHOP_CFG.currency+" "+p.price)}</button><button class="btn ghost" data-act="shop-open" data-v="plus">Mit Plus: alles</button></div></div></div>`}
/* Sperren ohne den Rest des Codes anzufassen: Ansichten umhüllen, Klicks abfangen */
{const _l=vLook;vLook=function(){return has("look")?_l():teaser("look")}}
{const _z=vZyklus;vZyklus=function(){return has("cycle")?_z():teaser("cycle")}}
const LOCKS=[{sel:'label[for^="scan-"]',k:"learn"},{sel:'[data-act="quiz"],[data-act="quiz-again"],[data-act="pres-fb"]',k:"learn"},{sel:'[data-act="stat-range"][data-v="30"],[data-act="stat-range"][data-v="90"]',k:"stats"}];
document.addEventListener("click",e=>{for(const L of LOCKS){const el=e.target.closest&&e.target.closest(L.sel);if(el&&!has(L.k)){e.preventDefault();e.stopImmediatePropagation();if(sheetOpen)closeSheet();openShop(L.k);return}}},true);
document.addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(!b)return;const a=b.dataset.act;
  if(a==="shop-open"){if(sheetOpen==="shop"){shopFocus=b.dataset.v==="plus"?null:b.dataset.v;rerenderShop();const sb=$("#sheet-body");if(sb)sb.scrollTop=0}else openShop(b.dataset.v==="plus"?null:b.dataset.v)}
  else if(a==="shop-buy")buy(b.dataset.v);else if(a==="shop-restore")restore()});
document.addEventListener("submit",e=>{const f=e.target;if(!f||f.dataset.form!=="redeem")return;e.preventDefault();redeem(new FormData(f).get("code"))});
/* Kleine Hinweise auf gesperrte Bereiche (Schloss im Statistik-Zeitraum) */
function lockMark(k){return has(k)?"":` <span class="lockmark" aria-label="Extra">${lockBadge()}</span>`}
document.addEventListener("change",e=>{if(e.target&&e.target.id==="shop-waiver"){shopWaiver=e.target.checked;if(shopWaiver&&shopNeedWaiver){const k=shopNeedWaiver;shopNeedWaiver=null;buy(k)}}});
