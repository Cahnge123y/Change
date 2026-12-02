/* ============ Change für alle: Gesundheit & Sicherheit + Schrift & Bedienung ============
   1) Gesundheits-Situationen (freiwillig, bleiben auf dem Gerät): Plan, Kalorien und Coach werden vorsichtiger.
   2) Grössere Schrift und „Einfache Ansicht“ (grosse Knöpfe, mehr Kontrast, weniger Ablenkung). */
const HS=[
  ["heart","❤️","Herz oder Bluthochdruck","Kein hartes Intervalltraining ohne ärztliches OK, Training locker und gleichmässig."],
  ["diabetes","🩸","Diabetes","Hinweise zu Blutzucker rund ums Training. Keine Insulin- oder Medikamenten-Tipps."],
  ["pregnant","🤰","Schwanger oder stillend","Kein Kaloriendefizit, kein hartes Training, Hinweis auf Hebamme oder Ärztin."],
  ["ed","🫶","Essstörung (jetzt oder früher)","Keine Diät-Ziele, kein Defizit. Der Coach spricht nicht über Gewicht verlieren."],
  ["joints","🦵","Gelenke oder Rücken","Gelenkschonende Varianten (Velo, Schwimmen, Gehen) statt Sprüngen."],
  ["asthma","🌬️","Asthma","Länger aufwärmen, Notfallspray dabei, bei Kälte und Pollen ruhiger."],
  ["kidney","🫘","Nierenerkrankung","Weniger Protein (höchstens 0.8 g pro kg), keine Eiweiss-Shakes."],
  ["senior","🧓","Über 65 oder unsicher auf den Beinen","Gleichgewicht und Kraft im Alltag, sanfter Einstieg, keine Sprünge."]];
function hs(){const p=P();p.hs=p.hs||{};return p.hs}
const hsOn=k=>{try{return !!(S&&S.profile&&S.profile.hs&&S.profile.hs[k])}catch(e){return false}};
const anyHs=()=>HS.some(x=>hsOn(x[0]));
const noDeficit=()=>hsOn("pregnant")||hsOn("ed");
const INTENSE=/intervall|hiit|schwelle|vo2|sprint|tempolauf|tempodauerlauf|fartlek|bergl[äa]ufe/i;
const JUMPY=/sprung|spr[uü]nge|burpee|jump|seilspring|plyo/i;
/* Kalorien und Protein vorsichtiger */
{const _t=targets;targets=function(d){const t=_t(d);if(!S||!S.profile)return t;
  if(noDeficit()&&t.adj<0){t.kcal=Math.round((t.kcal-t.adj)/10)*10;t.adj=0;t.safe=true}
  if(hsOn("kidney")){const cap=Math.round((+P().weightKg||60)*.8);if(t.protein>cap){t.carbs+=t.protein-cap;t.protein=cap;t.safe=true}}
  return t}}
/* Training anpassen */
function hsNote(){const n=[];if(hsOn("diabetes"))n.push("Blutzucker vor und nach dem Training messen, Traubenzucker dabei.");if(hsOn("asthma"))n.push("10 min länger aufwärmen, Notfallspray dabei.");
  if(hsOn("joints"))n.push("Gelenkschonend: ohne Sprünge, bei Schmerz Velo oder Schwimmen statt Laufen.");if(hsOn("senior"))n.push("Sanft einsteigen, für Gleichgewicht eine Wand oder Stuhllehne in der Nähe.");return n.join(" ")}
{const _s=sessionsFor;sessionsFor=function(d,prof){const L=_s(d,prof);if(prof||!S||!S.profile||!anyHs())return L;
  const careful=hsOn("heart")||hsOn("pregnant")||hsOn("senior");const note=hsNote();
  return L.map(s=>{if(s.sport==="rest")return s;let o=s;
    if(careful&&!/locker|ruhig|erholung/i.test(s.title||"")&&(INTENSE.test(s.title||"")||/intervall|hiit|vo2|schwelle/i.test(s.detail||""))){o=Object.assign({},o,{title:"Locker: "+String(s.title||"Training").replace(/\s*\((locker|intensiv)\)/i,""),detail:"Ruhig und gleichmässig, du kannst dabei noch sprechen. Intensive Einheiten nur nach Rücksprache mit deiner Ärztin oder Hebamme.",min:Math.min(s.min||45,hsOn("senior")?40:60),hsAdj:true})}
    if((hsOn("joints")||hsOn("senior")||hsOn("pregnant"))&&JUMPY.test((o.title||"")+" "+(o.detail||"")))o=Object.assign({},o,{detail:String(o.detail||"").replace(/\b(Sprünge|Burpees?|Jumping Jacks|Seilspringen)\b/gi,"Schritte zur Seite"),hsAdj:true});
    if(note)o=Object.assign({},o,{detail:(o.detail?o.detail+" ":"")+note});return o})}}
/* Der Coach kennt die Situation und hält sich an die Regeln */
{const _c=context;context=function(){const base=_c();if(!S||!S.profile||!anyHs())return base;
  const on=HS.filter(x=>hsOn(x[0])).map(x=>x[2]);
  const rules=["Gib keine Diagnosen und keine Medikamenten- oder Insulin-Dosierungen. Bei Fragen zu Medikamenten, Beschwerden oder Grenzwerten: an Ärztin/Arzt verweisen."];
  if(hsOn("heart"))rules.push("Herz/Bluthochdruck: keine maximalen oder sehr harten Belastungen empfehlen, auf Warnzeichen (Brustschmerz, Atemnot, Schwindel) achten → sofort Notruf 144/112.");
  if(hsOn("diabetes"))rules.push("Diabetes: auf regelmässige Mahlzeiten und Blutzucker rund ums Training hinweisen; keine Kohlenhydrat-Extremdiäten.");
  if(hsOn("pregnant"))rules.push("Schwangerschaft/Stillzeit: kein Kaloriendefizit, kein Abnehmen, keine Bauchlage-Übungen ab dem 2. Trimester, keine Kontaktsportarten; auf Hebamme/Ärztin verweisen.");
  if(hsOn("ed"))rules.push("Essstörung: NIE über Abnehmen, Kalorienreduktion, Gewichtsziele oder 'gute/schlechte' Lebensmittel sprechen. Ton warm, ohne Zahlen zu Gewicht. Bei Anzeichen auf Fachstellen verweisen.");
  if(hsOn("joints"))rules.push("Gelenke/Rücken: gelenkschonende Varianten, keine Sprünge, Schmerz ist ein Stoppsignal.");
  if(hsOn("asthma"))rules.push("Asthma: langes Aufwärmen, Notfallspray, bei Kälte/Pollen Intensität senken.");
  if(hsOn("kidney"))rules.push("Nierenerkrankung: keine Protein-Shakes oder eiweissreichen Diäten empfehlen, Salz moderat, auf Ärztin verweisen.");
  if(hsOn("senior"))rules.push("Ältere Person: Gleichgewicht, Kraft im Alltag, Sturzvorbeugung; einfache Sprache, kurze Antworten.");
  return base+"\nGesundheits-Situation der Person (selbst angegeben): "+on.join(", ")+". Regeln: "+rules.join(" ")}}
/* Einstellungsseite */
function vHealthSafe(){const h=hs();const n=HS.filter(x=>h[x[0]]).length;
  return`<div class="stack" style="gap:12px"><p class="small muted">Freiwillig. Bleibt auf deinem Gerät. Change passt Training, Kalorien und den Coach vorsichtiger an. Ersetzt keine ärztliche Beratung.</p>
   <div class="stack" style="gap:8px">${HS.map(([k,e,t,dsc])=>`<button type="button" class="snd nf-row" data-act="hs-tog" data-v="${k}" aria-pressed="${!!h[k]}"><span class="ic" aria-hidden="true">${e}</span><span><b>${t}</b><small>${dsc}</small></span><span class="nf-sw${h[k]?" on":""}" aria-hidden="true"></span></button>`).join("")}</div>
   ${n?`<div class="card hs-note"><p class="small"><b>Angepasst:</b> ${[noDeficit()?"kein Kaloriendefizit":"",hsOn("heart")||hsOn("pregnant")||hsOn("senior")?"intensive Einheiten werden locker":"",hsOn("kidney")?"Protein begrenzt":"",hsNote()?"Hinweise im Training":"","Coach hält sich an Sicherheitsregeln"].filter(Boolean).join(" · ")}.</p><p class="small" style="margin-top:6px">Sprich dein Training und deine Ernährung mit deiner Ärztin, deinem Arzt oder deiner Hebamme ab. Bei Brustschmerz, Atemnot oder Ohnmacht: <b>Notruf 144</b> (EU 112).</p></div>`:""}
   <div class="f"><label for="hs-other">Anderes, das der Coach wissen soll (optional)</label><input id="hs-other" maxlength="200" value="${esc(P().conditions||"")}" placeholder="z. B. Erdbeerallergie, Migräne"></div>
  </div>`}
const FS=[["1","Normal"],["1.15","Gross"],["1.3","Sehr gross"]];
function vEase(){const u=UI();const z=String(u.zoom||"1");
  return`<div class="stack" style="gap:14px"><div class="f"><span class="flabel">Schriftgrösse</span><div class="row" style="gap:6px;flex-wrap:wrap">${FS.map(([v,l])=>`<button type="button" class="btn sm${z===v?" primary":""}" data-act="ease-zoom" data-v="${v}" aria-pressed="${z===v}" style="font-size:${13*+v}px">${l}</button>`).join("")}</div></div>
   <button type="button" class="snd nf-row" data-act="ease-simple" aria-pressed="${!!u.simple}"><span class="ic" aria-hidden="true">👆</span><span><b>Einfache Ansicht</b><small>Grössere Knöpfe, mehr Kontrast, weniger Beispiele und Extras auf dem Bildschirm.</small></span><span class="nf-sw${u.simple?" on":""}" aria-hidden="true"></span></button>
   <button type="button" class="snd nf-row" data-act="ease-motion" aria-pressed="${!!u.calm}"><span class="ic" aria-hidden="true">🌙</span><span><b>Weniger Bewegung</b><small>Keine Animationen und kein Konfetti.</small></span><span class="nf-sw${u.calm?" on":""}" aria-hidden="true"></span></button>
   <p class="small muted">Tipp: Die Schriftgrösse des Handys (Einstellungen → Anzeige) wirkt zusätzlich.</p></div>`}
function applyEase(){const u=UI();const b=document.body;if(!b)return;const z=+u.zoom||1;
  b.style.zoom=z===1?"":String(z);b.classList.toggle("ease-z",z>1);b.classList.toggle("ease-simple",!!u.simple);b.classList.toggle("ease-calm",!!u.calm)}
{const _a=window.applyUI;window.applyUI=function(){try{_a&&_a.apply(this,arguments)}catch(e){}applyEase()}}
try{applyEase();setTimeout(applyEase,500)}catch(e){}
function sheetFill(k,title,html){const h=document.querySelector("#sheet .sheet-h h2");if(h)h.textContent=T(title);const sh=document.querySelector("#sheet .sheet");if(sh)sh.setAttribute("aria-label",T(title));
  const ai=document.querySelector("#sheet .ai-note");if(ai)ai.remove();const f=document.querySelector('#sheet form[data-form="chat"]');if(f)f.remove();const b=document.getElementById("sheet-body");if(b)b.innerHTML=html}
{const _o=openSheet;openSheet=function(k){_o(k);if(k==="hsafe")sheetFill(k,"Gesundheit & Sicherheit",vHealthSafe());if(k==="ease")sheetFill(k,"Schrift & Bedienung",vEase())}}
const reHs=()=>{const b=document.getElementById("sheet-body");if(sheetOpen==="hsafe"&&b)b.innerHTML=vHealthSafe();if(sheetOpen==="ease"&&b)b.innerHTML=vEase()};
{const _t=trustLinks;trustLinks=function(){const n=S&&S.profile&&S.profile.hs?HS.filter(x=>S.profile.hs[x[0]]).length:0;const u=UI();
  return`<div class="section stack" style="gap:8px"><button type="button" class="snd" data-act="open-hsafe"><span class="ic" aria-hidden="true">🩺</span><span><b>Gesundheit & Sicherheit</b><small>${n?n+" angegeben · Plan und Coach passen sich an":"Herz, Diabetes, Schwangerschaft, Gelenke … (freiwillig)"}</small></span><span class="small" style="font-weight:700;color:var(--accent)">Ändern</span></button>
   <button type="button" class="snd" data-act="open-ease"><span class="ic" aria-hidden="true">🔠</span><span><b>Schrift & Bedienung</b><small>${(FS.find(x=>x[0]===String(u.zoom||"1"))||FS[0])[1]}e Schrift${u.simple?" · Einfache Ansicht":""}</small></span><span class="small" style="font-weight:700;color:var(--accent)">Ändern</span></button></div>`+_t()}}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-act]");if(!b)return;const a=b.dataset.act;
  if(a==="open-hsafe"){openSheet("hsafe");return}
  if(a==="open-ease"){openSheet("ease");return}
  if(a==="hs-tog"){const h=hs();const k=b.dataset.v;h[k]=!h[k];if(!h[k])delete h[k];commit();reHs();toast(h[k]?"Plan und Coach passen sich an":"Ausgeschaltet");return}
  if(a==="ease-zoom"){setUI("zoom",b.dataset.v);applyEase();reHs();return}
  if(a==="ease-simple"){setUI("simple",!UI().simple);applyEase();reHs();render();return}
  if(a==="ease-motion"){setUI("calm",!UI().calm);applyEase();reHs();return}});
document.addEventListener("change",e=>{if(e.target&&e.target.id==="hs-other"){P().conditions=String(e.target.value||"").slice(0,200);commit()}});
/* Weniger Bewegung: auch kein Konfetti */
{const _c=typeof celebrate==="function"?celebrate:null;if(_c)celebrate=function(){if(UI().calm)return;return _c.apply(this,arguments)}}
window.ChangeForAll={targets:d=>targets(d||today()),sessions:d=>sessionsFor(d||today()),hsOn};
try{const st=document.createElement("style");st.textContent=`.hs-note{background:var(--surface-2)}
body.ease-simple .qi-ex,body.ease-simple .qi-k{display:none!important}
body.ease-simple .btn,body.ease-simple .snd,body.ease-simple .tab{min-height:48px}
body.ease-simple .btn{font-size:16px}body.ease-simple .small,body.ease-simple small{font-size:14px!important}
body.ease-simple{--muted:color-mix(in srgb,var(--ink,#1B1530) 80%,transparent)}
.ready>*{min-width:0}body.ease-z{overflow-x:clip}html:has(body.ease-z){overflow-x:clip}body.ease-z .segtabs,body.ease-simple .segtabs{flex-wrap:wrap}body.ease-z .segtabs button{flex:1 1 auto}.ready .btn{white-space:normal;max-width:100%}
body.ease-z .brand-t{display:none}body.ease-simple .brand-t small,body.ease-simple .sync span,body.ease-z .sync span{display:none}body.ease-simple .top-in>.wx{display:none!important}body.ease-z .top-in>.wx{display:none!important}body.ease-z .sync span{display:none}
@media (max-width:340px){.brand-t small{display:none}.top-in>.wx{flex-shrink:1;min-width:0;overflow:hidden}}
body.ease-calm *,body.ease-calm *::before,body.ease-calm *::after{animation:none!important;transition:none!important}`;document.head.appendChild(st)}catch(e){}
