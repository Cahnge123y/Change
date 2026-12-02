/* ============ Kalorien erst ab 16 ============
   Unter 16 (Geburtsjahr im Profil), bei „Essstörung“ unter Gesundheit & Sicherheit oder auf eigenen Wunsch:
   keine Kalorienzahlen in der App, kein Kalorien-Fokus im Coach. Stattdessen „Gut essen, ohne zu zählen“ (Teller-Modell).
   Intern rechnet die App weiter (z. B. damit niemand zu wenig isst), zeigt die Zahlen aber nicht. */
const KC_AGE=16;
function kcalAgeLocked(){try{const by=+P().birthYear;return !!by&&(new Date().getFullYear()-by)<KC_AGE}catch(e){return false}}
function kcalHidden(){try{if(!S||!S.profile)return false;return kcalAgeLocked()||hsOn("ed")||!!P().hideKcal}catch(e){return false}}
const KC_RX=/\s*(?:ca\.\s*|~\s*|≈\s*)?\d[\d'’.,]*(?:\s*[–-]\s*\d[\d'’.,]*)?\s*(?:\/\s*\d[\d'’.,]*\s*)?kcal\b(?:\s*(?:übrig|pro Tag|\/\s*Tag|am Tag))?/gi;
function kcText(s){let t=s.replace(KC_RX,"");if(t===s&&!/kcal|Kalorien/i.test(s))return s;
  t=t.replace(/Kalorien schätzen/g,"Essen eintragen").replace(/\bKalorien\b(?!-)/g,"Essen").replace(/\bkcal\b/gi,"");
  return t.replace(/(\s*·\s*){2,}/g," · ").replace(/^\s*·\s*/,"").replace(/\s*·\s*$/,"").replace(/\(\s*\)/g,"")}
function kcPlate(){const d=today();const ms=mealsOf(d);const has=s=>ms.some(m=>m.slot===s);const tr=(sessionsFor(d)||[]).some(s=>s.sport!=="rest");
  return`<div class="section kc-plate"><div class="card stack" style="gap:10px"><h3>🍽️ Dein Teller-Kompass</h3>
   <div class="kc-row"><span class="kc-dot" style="background:#3FB37F"></span><span><b>½ Gemüse und Obst</b><small>bunt, roh oder gekocht</small></span></div>
   <div class="kc-row"><span class="kc-dot" style="background:#7357FF"></span><span><b>¼ Eiweiss</b><small>Ei, Fisch, Poulet, Tofu, Bohnen, Joghurt, Käse</small></span></div>
   <div class="kc-row"><span class="kc-dot" style="background:#FF8A3D"></span><span><b>¼ Vollkorn oder Kartoffeln</b><small>Brot, Reis, Pasta, Haferflocken – plus etwas gutes Fett</small></span></div>
   <p class="small">3 Mahlzeiten und 1–2 Snacks am Tag, dazu Wasser. ${tr?"Heute ist Training: vorher ein kleiner Snack, danach eine richtige Mahlzeit mit Eiweiss.":"Iss, bis du angenehm satt bist – dein Körper wächst noch und braucht Energie."}</p>
   <p class="small muted">Heute eingetragen: ${["Frühstück","Mittagessen","Abendessen"].map(s=>(has(s)?"✓ ":"○ ")+s).join(" · ")}</p></div></div>`}
function kcApply(root){if(!root||!kcalHidden())return;
  if(root.id==="view"&&tab==="essen"&&(!sub.essen||sub.essen==="heute")){
    const hero=root.querySelector(".hero");if(hero&&!hero.dataset.kc){hero.dataset.kc="1";hero.innerHTML=`<span class="label">Ernährung</span><h1>Gut essen, ohne zu zählen</h1><p class="muted">${kcalAgeLocked()?"Bis "+KC_AGE+" zeigt Change keine Kalorien.":"Kalorien-Zahlen sind ausgeblendet."} Wichtig ist, dass du regelmässig und abwechslungsreich isst.</p>`}
    const mac=root.querySelector(".macro");const sec=mac&&mac.closest(".section");if(sec&&!sec.dataset.kc){sec.dataset.kc="1";sec.insertAdjacentHTML("beforebegin",kcPlate());sec.hidden=true}}
  root.querySelectorAll('label[for="m-kcal"],label[for="ph-k"]').forEach(l=>{const f=l.closest(".f");if(f)f.hidden=true});
  root.querySelectorAll(".section-h h2,.card h3,h3").forEach(h=>{if(/^\s*(Kalorien|Essen \(kcal\))\s*$/i.test(h.textContent)){const n=h.nextElementSibling;h.hidden=true;if(n&&!n.matches("h3,h2"))n.hidden=true}});
  root.querySelectorAll(".section-h").forEach(h=>{if(/kcal/i.test(h.textContent)){const s=h.closest(".section");if(s)s.hidden=true}});
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const p=n.parentElement;if(!p||p.closest("script,style,textarea,input,.kc-plate,[data-kc]"))return NodeFilter.FILTER_REJECT;return /kcal|Kalorien/i.test(n.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT}});
  const L=[];while(w.nextNode())L.push(w.currentNode);L.forEach(n=>{const v=kcText(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v});
  root.querySelectorAll("svg text").forEach(t=>{if(/kcal/i.test(t.textContent))t.textContent=""})}
let kcBusy=false;
function kcRun(){if(kcBusy)return;kcBusy=true;try{kcApply(document.getElementById("view"));kcApply(document.getElementById("sheet"));const nb=document.getElementById("nf-banner");if(nb)kcApply(nb)}catch(e){}kcBusy=false}
try{const mo=new MutationObserver(()=>{if(!kcBusy&&kcalHidden())requestAnimationFrame(kcRun)});const start=()=>{["view","sheet"].forEach(id=>{const el=document.getElementById(id);if(el)mo.observe(el,{childList:true,subtree:true,characterData:true})})};if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start()}catch(e){}
{const _r=render;render=function(){_r.apply(this,arguments);if(kcalHidden())kcRun()}}
/* Coach: keine Kalorien-Zahlen */
{const _c=context;context=function(){const b=_c();if(!kcalHidden())return b;
  return b+"\nWICHTIG: Nenne dieser Person KEINE Kalorienzahlen und keine Kalorien-Ziele, empfiehl kein Kalorienzählen und kein Abnehmen"+(kcalAgeLocked()?" (sie ist unter "+KC_AGE+")":"")+". Sprich stattdessen über ausgewogene Teller (½ Gemüse/Obst, ¼ Eiweiss, ¼ Vollkorn), regelmässige Mahlzeiten, Hunger und Sättigung und Energie für Schule und Sport."}}
/* Widget und Mitteilungen ohne Kalorien */
{const _w=widgetData;widgetData=function(){const d=_w();if(kcalHidden()){d.kcalGoal=0;d.kcalEaten=0;d.kcalLeft=0}return d}}
{const _p=notifPlan;notifPlan=function(d,all){const L=_p(d,all);if(!kcalHidden())return L;return L.map(x=>x.cat==="meal"?Object.assign({},x,{body:"Was gab es? Ein paar Worte oder ein Foto reichen."}):x)}}
/* Schalter für alle (Gesundheit & Sicherheit) */
{const _v=vHealthSafe;vHealthSafe=function(){const h=_v();const locked=kcalAgeLocked();const on=!!P().hideKcal||locked;
  const row=`<button type="button" class="snd nf-row" data-act="kc-tog" aria-pressed="${on}" ${locked?"disabled":""}><span class="ic" aria-hidden="true">🔢</span><span><b>Kalorien-Zahlen ausblenden</b><small>${locked?"Bis "+KC_AGE+" automatisch ausgeblendet.":hsOn("ed")?"Wegen Essstörung automatisch ausgeblendet.":"Essen ohne Zählen: Teller-Kompass statt Zahlen."}</small></span><span class="nf-sw${on||hsOn("ed")?" on":""}" aria-hidden="true"></span></button>`;
  const i=h.indexOf('<div class="f">');return i>0?h.slice(0,i)+row+h.slice(i):h+row}}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest('[data-act="kc-tog"]');if(!b||kcalAgeLocked())return;P().hideKcal=!P().hideKcal;commit();const sb=document.getElementById("sheet-body");if(sheetOpen==="hsafe"&&sb)sb.innerHTML=vHealthSafe();toast(P().hideKcal?"Kalorien-Zahlen ausgeblendet":"Kalorien-Zahlen sichtbar")});
window.ChangeKcal={hidden:kcalHidden,ageLocked:kcalAgeLocked,coachRule:()=>context().includes("KEINE Kalorienzahlen")};
try{const st=document.createElement("style");st.textContent=`.kc-row{display:flex;gap:10px;align-items:flex-start}.kc-row span:last-child{display:flex;flex-direction:column}.kc-row small{opacity:.75}.kc-dot{flex:none;width:14px;height:14px;border-radius:50%;margin-top:4px}`;document.head.appendChild(st)}catch(e){}
