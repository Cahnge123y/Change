/* ============ Change Plus als Abo: Jahr (7 Tage gratis) oder Monat ============
   Preise kommen in der Handy-App direkt aus App Store / Google Play (Landeswährung), sonst aus config.js → shop.plans.
   Zeigt alles, was Apple/Google bei Abos verlangen: Preis, Dauer, automatische Verlängerung, Kündigen, AGB, Datenschutz. */
const PLAN_CFG=Object.assign({yearly:"49.90",monthly:"7.90",trialDays:7,founder:""},SHOP_CFG.plans||{});
Object.assign(PRODUCTS.plus,{price:PLAN_CFG.monthly+" / Monat",alt:"oder "+PLAN_CFG.yearly+" / Jahr ("+PLAN_CFG.trialDays+" Tage gratis)",
  pts:["Stärkerer Coach (beste KI) und bis 60 Fragen pro Tag","Foto- und Video-Analyse ohne Limit","Alle Extras: The Look, Periodentracker, Lern-Turbo, Statistik Pro","Alle künftigen Extras inklusive","Jederzeit kündbar"]});
let plusPlan="yearly",storePrices={},storePricesAsked=false;
const cur=()=>SHOP_CFG.currency||"CHF";
function planPrice(k){const sp=storePrices["plus_"+k];if(sp)return sp;const v=k==="yearly"&&PLAN_CFG.founder?PLAN_CFG.founder:PLAN_CFG[k];return cur()+" "+v}
function perMonth(){const v=parseFloat(String(PLAN_CFG.founder||PLAN_CFG.yearly).replace(",","."));return isFinite(v)?(v/12).toFixed(2):""}
function savePct(){const y=parseFloat(PLAN_CFG.founder||PLAN_CFG.yearly),m=parseFloat(PLAN_CFG.monthly);return y&&m?Math.round((1-y/(m*12))*100):0}
function loadStorePrices(){if(storePricesAsked)return;storePricesAsked=true;const st=STORE();if(!st||!st.prices)return;st.prices().then(p=>{storePrices=p||{};rerenderShop()}).catch(()=>{})}
function plusBox(){if(isPlus())return`<div class="shop-plus on"><div class="row" style="gap:12px;align-items:center">${prodArt("plus",52)}<div><span class="shop-tag">Aktiv</span><h3>Change Plus</h3><p class="small">Alles freigeschaltet – danke, dass du Change unterstützt!</p></div></div></div>`;
  loadStorePrices();const y=plusPlan==="yearly";const trial=+PLAN_CFG.trialDays||0;
  const cta=SHOP_CFG.test?"Testkauf – gratis freischalten":shopBusy==="plus"?"Einen Moment…":y&&trial?trial+" Tage gratis testen":"Plus starten · "+planPrice(plusPlan)+(y?" / Jahr":" / Monat");
  return`<div class="shop-plus plus-pay"><div class="row" style="gap:12px;align-items:center">${prodArt("plus",52)}<div><span class="shop-tag">Bestes Angebot</span><h3>Change Plus</h3><p class="small">Mehr Coach, alle Extras</p></div></div>
   <ul class="shop-pts">${PRODUCTS.plus.pts.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>
   <div class="plans" role="radiogroup" aria-label="Abo wählen">
    <button type="button" class="plan${y?" on":""}" role="radio" aria-checked="${y}" data-act="plus-plan" data-v="yearly">${savePct()>0?`<span class="plan-badge">Spare ${savePct()} %</span>`:""}
     <b>Jährlich</b><span class="plan-p">${PLAN_CFG.founder&&!storePrices.plus_yearly?`<s>${esc(cur()+" "+PLAN_CFG.yearly)}</s> `:""}${esc(planPrice("yearly"))}<small> / Jahr</small></span><small class="muted">${storePrices.plus_yearly?"":"nur "+esc(cur()+" "+perMonth())+" pro Monat"}</small>${trial?`<small class="plan-t">${trial} Tage gratis</small>`:""}${PLAN_CFG.founder?`<small class="plan-f">Gründerpreis für die ersten Mitglieder</small>`:""}</button>
    <button type="button" class="plan${y?"":" on"}" role="radio" aria-checked="${!y}" data-act="plus-plan" data-v="monthly"><b>Monatlich</b><span class="plan-p">${esc(planPrice("monthly"))}<small> / Monat</small></span><small class="muted">flexibel, monatlich kündbar</small></button>
   </div>
   <button class="btn primary shop-buy" data-act="plus-buy" ${shopBusy?"disabled":""}>${esc(cta)}</button>
   <p class="small muted plan-legal">${y&&trial?`Die ersten ${trial} Tage sind gratis, danach ${esc(planPrice("yearly"))} pro Jahr. `:""}Das Abo verlängert sich automatisch um ${y?"ein Jahr":"einen Monat"}, wenn du nicht mindestens 24 Stunden vor Ablauf kündigst. Kündigen jederzeit in den Einstellungen von ${/iP(hone|ad)/.test(navigator.userAgent)?"App Store":"Google Play"} (Abonnements). Bezahlt wird über dein ${/iP(hone|ad)/.test(navigator.userAgent)?"Apple-ID-":"Google-"}Konto.
    <button type="button" class="linkish" data-act="open-terms">Nutzungsbedingungen</button> · <button type="button" class="linkish" data-act="open-privacy">Datenschutz</button></p>
  </div>`}
{const _v=vShop;vShop=function(){const h=_v();const a=h.indexOf('<div class="shop-plus');const b=h.indexOf("<h3>Einzeln freischalten</h3>");return a>=0&&b>a?h.slice(0,a)+plusBox()+h.slice(b):h}}
async function plusBuy(){if(shopBusy)return;const k="plus_"+plusPlan;
  if(!SHOP_CFG.enabled||SHOP_CFG.test){grant(["plus"],"test");closeSheet();render();toast((SHOP_CFG.test?"Testkauf: ":"")+"Change Plus freigeschaltet");try{celebrate()}catch(e){}return}
  const st=STORE();
  if(st&&st.purchase){shopBusy="plus";rerenderShop();try{const e=await st.purchase(k);if(e&&e.length){grant(e,"store");closeSheet();render();toast("Change Plus ist aktiv – danke!");try{celebrate()}catch(_){}}}
    catch(e){if(!(e&&e.userCancelled))toast(e&&e.message?e.message:"Kauf hat nicht geklappt.")}shopBusy=null;rerenderShop();return}
  const links=SHOP_CFG.links||{};const iosApp=!!(window.Capacitor&&window.Capacitor.getPlatform&&window.Capacitor.getPlatform()==="ios");
  if(!iosApp&&(links[k]||links.plus)){buy("plus");return}
  toast("Der Shop ist noch nicht eingerichtet.")}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-act]");if(!b)return;const a=b.dataset.act;
  if(a==="plus-plan"){plusPlan=b.dataset.v==="monthly"?"monthly":"yearly";rerenderShop();return}
  if(a==="plus-buy"){plusBuy();return}
  if(a==="plus-nudge-x"){UIset("plusNudge",iso(today()));render();return}
  if(a==="plus-nudge"){UIset("plusNudge",iso(today()));openShop(null);return}});
function UIset(k,v){try{S.ui=S.ui||{};S.ui[k]=v;save()}catch(e){}}
/* Im richtigen Moment zeigen: nach 3 Tagen Flamme (einmal, wegklickbar) – nie beim ersten Öffnen */
{const _h=vHeute;vHeute=function(){const h=_h();try{if(!S||S.demo||!SHOP_CFG.enabled||isPlus()||(S.ui&&S.ui.plusNudge))return h;const s=streakInfo();if(s.n<3)return h;
  const card=`<div class="section"><div class="card plus-nudge"><div class="row" style="gap:12px;align-items:center">${prodArt("plus",44)}<div style="flex:1;min-width:0"><b>🔥 ${s.n} Tage am Stück – stark!</b><p class="small" style="margin:2px 0 0">Mit Change Plus hast du den stärksten Coach. ${+PLAN_CFG.trialDays?PLAN_CFG.trialDays+" Tage gratis testen.":""}</p></div><button type="button" class="iconbtn" data-act="plus-nudge-x" aria-label="Schliessen">×</button></div>
   <button type="button" class="btn sm primary" data-act="plus-nudge" style="margin-top:10px">Plus ansehen</button></div></div>`;
  const i=h.indexOf('<div class="section">',1);return i>0?h.slice(0,i)+card+h.slice(i):card+h}catch(e){return h}}}
/* Coach: Gratis-Fragen aufgebraucht → Knopf zu Plus */
{const _v=vCoach;vCoach=function(){const h=_v();if(!SHOP_CFG.enabled||isPlus())return h;const last=chat[chat.length-1];
  if(last&&last.role==="assistant"&&/Gratis-Coach-Nachrichten aufgebraucht|Change Plus/.test(String(last.content||"")))return h+`<div class="plus-cta"><button type="button" class="btn primary" data-act="shop-open" data-v="plus">Change Plus ansehen${+PLAN_CFG.trialDays?" · "+PLAN_CFG.trialDays+" Tage gratis":""}</button></div>`;return h}}
window.ChangePlus={plan:()=>plusPlan,prices:()=>storePrices};
try{const st=document.createElement("style");st.textContent=`.plans{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:6px 0 12px}
.plan{position:relative;display:flex;flex-direction:column;gap:3px;text-align:left;padding:14px 12px 12px;border-radius:16px;border:2px solid var(--line);background:var(--surface);cursor:pointer;color:inherit;font:inherit}
.plan.on{border-color:var(--accent);background:var(--accent-soft);box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 18%,transparent)}
.plan-p{font-family:var(--f-display);font-size:18px;font-weight:700;white-space:nowrap}.plan-t{font-weight:700;color:var(--accent)}.plan-p small{font-size:12px;font-weight:500;opacity:.7}.plan-p s{font-size:13px;opacity:.55;font-weight:500}
.plan-badge{position:absolute;top:-10px;left:10px;width:max-content;max-width:calc(100% - 20px);font-size:11px;font-weight:800;padding:3px 8px;border-radius:99px;background:linear-gradient(90deg,#FF8A3D,#FF4D9D);color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.plan-f{color:var(--accent);font-weight:700}.plan-legal{font-size:11.5px;line-height:1.45;margin-top:10px}.plan-legal .linkish{display:inline;font-size:11.5px;padding:0;background:none;border:0;color:var(--accent);text-decoration:underline;cursor:pointer}
.plus-nudge{border:1.5px solid color-mix(in srgb,var(--accent) 35%,transparent)}.plus-cta{display:flex;justify-content:center;margin:6px 0 12px}
@media (max-width:360px){.plans{grid-template-columns:1fr}}`;document.head.appendChild(st)}catch(e){}
