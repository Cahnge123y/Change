/* ============ Rückmeldungen: an den Coach (👍/👎) und an das Change-Team ============ */
/* 1) Unter jeder Coach-Antwort: hilfreich / nicht hilfreich + Grund. Der Coach passt seinen Stil daran an.
   2) „Rückmeldung geben“: Idee, Fehler, Lob – geht an den eigenen Server, sonst per E-Mail an den Anbieter. */
const FB_WHY=[["lang","Zu lang"],["kompliziert","Zu kompliziert"],["passt","Passt nicht zu mir"],["falsch","Stimmt nicht"],["allgemein","Zu allgemein"]];
let fbOpen=-1;
function cfb(){S.coachFb=S.coachFb||{up:0,down:0,why:{},notes:[]};return S.coachFb}
{const _v=vCoach;vCoach=function(){const h=_v();const idx=[];chat.forEach((m,i)=>{if(m.role==="assistant")idx.push(i)});let n=0;
  return h.replace(/<div class="msg a">([\s\S]*?)<\/div>/g,(all)=>{const i=idx[n++];const m=chat[i];if(!m||m.content==="…"||coachBusy&&i===chat.length-1)return all;
    const row=`<div class="fb-row" role="group" aria-label="Rückmeldung zur Antwort"><button type="button" class="fb-b" data-act="cfb" data-i="${i}" data-v="up" aria-pressed="${m.fb==="up"}" aria-label="Hilfreich">👍</button><button type="button" class="fb-b" data-act="cfb" data-i="${i}" data-v="down" aria-pressed="${m.fb==="down"}" aria-label="Nicht hilfreich">👎</button>${m.fb==="up"?`<span class="small muted">Danke!</span>`:""}</div>`+
     (fbOpen===i?`<div class="fb-why"><span class="small">Was war nicht gut?</span><div class="row" style="gap:6px">${FB_WHY.map(([k,l])=>`<button type="button" class="chip" data-act="cfb-why" data-i="${i}" data-v="${k}">${l}</button>`).join("")}</div><form data-form="cfb-note" data-i="${i}" class="row" style="gap:6px"><input name="t" maxlength="200" aria-label="Was war nicht gut?" placeholder="Oder kurz schreiben…" style="flex:1;min-width:0"><button class="btn sm" type="submit">OK</button></form></div>`:"");
    return all+row})}}
/* Der Coach weiss, was gut ankommt */
{const _c=context;context=function(){const f=S&&S.coachFb;if(!f||!(f.up+f.down))return _c();
  const why=Object.entries(f.why||{}).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).map(([k,v])=>((FB_WHY.find(x=>x[0]===k)||[k,k])[1])+" ×"+v).join(", ");
  return _c()+`\nRückmeldungen der Person zu deinen bisherigen Antworten: ${f.up}× hilfreich, ${f.down}× nicht hilfreich${why?" (Gründe: "+why+")":""}${(f.notes||[]).length?". Notizen: "+f.notes.slice(-3).map(x=>"„"+x+"“").join(" "):""}. Passe Länge, Ton und Detailtiefe daran an.`}}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-act]");if(!b)return;const a=b.dataset.act;
  if(a==="cfb"){const i=+b.dataset.i;const m=chat[i];if(!m)return;const f=cfb();const v=b.dataset.v;
    if(m.fb===v){f[v]=Math.max(0,f[v]-1);delete m.fb;fbOpen=-1}else{if(m.fb)f[m.fb]=Math.max(0,f[m.fb]-1);m.fb=v;f[v]++;fbOpen=v==="down"?i:-1;if(v==="up")toast("Danke! Der Coach merkt sich das.")}
    save();rerenderCoach()}
  if(a==="cfb-why"){const f=cfb();f.why[b.dataset.v]=(f.why[b.dataset.v]||0)+1;fbOpen=-1;save();rerenderCoach();toast("Danke! Der Coach passt sich an.")}
  if(a==="open-feedback")openSheet("feedback")});
document.addEventListener("submit",e=>{const f=e.target;if(!f||f.dataset.form!=="cfb-note")return;e.preventDefault();const t=String(new FormData(f).get("t")||"").trim().slice(0,200);if(!t)return;
  const c=cfb();c.notes=(c.notes||[]).concat(t).slice(-10);fbOpen=-1;save();rerenderCoach();toast("Danke! Der Coach passt sich an.")});
try{const st=document.createElement("style");st.textContent=`.fb-row{display:flex;gap:6px;align-items:center;margin:-2px 0 8px 4px}.fb-b{border:1px solid var(--line);background:var(--surface);border-radius:999px;padding:3px 10px;font-size:14px;cursor:pointer;line-height:1.4}
.fb-b[aria-pressed="true"]{background:var(--accent-soft);border-color:var(--accent)}.fb-why{display:flex;flex-direction:column;gap:6px;margin:0 0 10px 4px;padding:10px;border-radius:14px;background:var(--surface-2)}
.stars{display:flex;gap:4px}.stars button{font-size:28px;line-height:1;background:none;border:0;cursor:pointer;padding:2px;filter:grayscale(1);opacity:.45}.stars button[aria-pressed="true"]{filter:none;opacity:1}`;document.head.appendChild(st)}catch(e){}

/* ---- Rückmeldung an das Change-Team ---- */
const FB_KIND=[["idee","💡 Idee"],["fehler","🐞 Fehler"],["lob","❤️ Lob"],["anderes","💬 Anderes"]];
let fbDraft={stars:0,kind:"idee",sent:null};
const FB_SERVER=!!(window.KOMPASS_CONFIG&&window.KOMPASS_CONFIG.aiUrl);
function fbMail(){const C=window.KOMPASS_CONFIG||{};return(C.operator&&C.operator.email)||C.privacyContact||""}
function fbMeta(){return{v:"49",lang:LANG,ua:String(navigator.userAgent).slice(0,140),w:innerWidth,look:UI().look||"studio",app:!!window.KOMPASS_CONFIG,tab}}
function vFeedback(){const mine=(S.feedback||[]).slice(-5).reverse();
  if(fbDraft.sent)return`<div class="stack" style="gap:14px"><div class="card stack" style="gap:8px;text-align:center"><div style="font-size:44px">💛</div><h3>Danke für deine Rückmeldung!</h3><p class="small muted">${esc(fbDraft.sent)}</p></div>
   ${fbDraft.copy?`<textarea readonly rows="6" style="font-size:12px" aria-label="Rückmeldung">${esc(fbDraft.copy)}</textarea><button type="button" class="btn sm" data-act="fb-copy">Text kopieren</button>`:""}
   <button type="button" class="btn ghost" data-act="fb-again">Noch eine Rückmeldung</button></div>`;
  return`<form data-form="feedback" class="stack" style="gap:14px">
   <p class="small muted">Was gefällt dir, was fehlt, was klappt nicht? Jede Rückmeldung hilft, Change besser zu machen.</p>
   <div class="stack" style="gap:6px"><span class="label">Wie gefällt dir Change?</span><div class="stars" role="group" aria-label="Bewertung">${[1,2,3,4,5].map(n=>`<button type="button" data-act="fb-star" data-v="${n}" aria-pressed="${fbDraft.stars>=n}" aria-label="${n} von 5">⭐</button>`).join("")}</div></div>
   <div class="stack" style="gap:6px"><span class="label">Worum geht es?</span><div class="row" style="gap:6px">${FB_KIND.map(([k,l])=>`<button type="button" class="chip${fbDraft.kind===k?" on":""}" aria-pressed="${fbDraft.kind===k}" data-act="fb-kind" data-v="${k}">${l}</button>`).join("")}</div></div>
   <div class="f"><label for="fb-t">Deine Rückmeldung</label><textarea id="fb-t" name="t" rows="5" maxlength="2000" placeholder="${fbDraft.kind==="fehler"?"Was hast du gemacht, und was ist passiert?":"Schreib einfach los…"}">${esc(fbDraft.t||"")}</textarea></div>
   <div class="f"><label for="fb-c">E-Mail für Rückfragen (optional)</label><input id="fb-c" name="c" type="email" maxlength="120" value="${esc(fbDraft.c||"")}" placeholder="nur wenn du eine Antwort möchtest"></div>
   <label class="row small" style="gap:8px;cursor:pointer"><input type="checkbox" name="meta" ${fbDraft.meta===false?"":"checked"}> <span>Technische Infos mitschicken (Version, Sprache, Gerätetyp) – hilft bei Fehlern</span></label>
   <button class="btn primary" type="submit">Senden</button>
   <p class="small muted">${FB_SERVER?"Geht direkt an das Change-Team.":fbMail()?"Öffnet deine E-Mail-App mit der fertigen Nachricht.":"In dieser Vorschau gibt es noch keinen Server: Die Rückmeldung wird hier gespeichert, und du kannst sie kopieren und weiterschicken."} Bitte keine Gesundheitsdaten von anderen Personen hineinschreiben.</p>
   ${mine.length?`<details class="guide"><summary>Deine letzten Rückmeldungen (${(S.feedback||[]).length})</summary><div class="list">${mine.map(x=>`<div class="li" style="grid-template-columns:1fr;padding:6px 0"><span class="small"><b>${esc((FB_KIND.find(k=>k[0]===x.kind)||["",""])[1])}</b> ${x.stars?"· "+"⭐".repeat(x.stars):""} · <span class="muted num">${x.at.split("-").reverse().join(".")}</span></span><span class="small muted" data-noi18n>${esc(x.text.slice(0,140))}</span></div>`).join("")}</div></details>`:""}</form>`}
function fbRefresh(){const b=document.getElementById("sheet-body");if(sheetOpen==="feedback"&&b)b.innerHTML=vFeedback()}
{const _o=openSheet;openSheet=function(k){_o(k);if(k!=="feedback")return;const h=document.querySelector("#sheet .sheet-h h2");if(h)h.textContent=T("Rückmeldung geben");const s=document.querySelector("#sheet .sheet");if(s)s.setAttribute("aria-label",T("Rückmeldung geben"));
  const ai=document.querySelector("#sheet .ai-note");if(ai)ai.remove();fbDraft.sent=null;const b=document.getElementById("sheet-body");if(b)b.innerHTML=vFeedback()}}
function fbKeep(){const t=document.getElementById("fb-t"),c=document.getElementById("fb-c"),m=document.querySelector('form[data-form="feedback"] [name=meta]');if(t)fbDraft.t=t.value;if(c)fbDraft.c=c.value;if(m)fbDraft.meta=m.checked}
document.addEventListener("click",async e=>{const b=e.target.closest&&e.target.closest("[data-act]");if(!b)return;const a=b.dataset.act;
  if(a==="fb-star"){fbKeep();fbDraft.stars=+b.dataset.v;fbRefresh()}
  if(a==="fb-kind"){fbKeep();fbDraft.kind=b.dataset.v;fbRefresh()}
  if(a==="fb-again"){fbDraft={stars:0,kind:"idee",sent:null};fbRefresh()}
  if(a==="fb-copy"){try{await navigator.clipboard.writeText(fbDraft.copy);toast("Kopiert")}catch(_){const ta=document.querySelector("#sheet-body textarea");if(ta){ta.select();try{document.execCommand("copy");toast("Kopiert")}catch(__){}}}}});
document.addEventListener("submit",async e=>{const f=e.target;if(!f||f.dataset.form!=="feedback")return;e.preventDefault();fbKeep();
  const text=String(fbDraft.t||"").trim();if(text.length<3&&!fbDraft.stars){toast("Schreib kurz etwas oder gib Sterne");return}
  const contact=String(fbDraft.c||"").trim();if(contact&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)){toast("Diese E-Mail-Adresse stimmt nicht ganz");return}
  const item={at:iso(today()),kind:fbDraft.kind,stars:fbDraft.stars,text:text.slice(0,2000),contact:contact||undefined,meta:fbDraft.meta===false?undefined:fbMeta()};
  const btn=f.querySelector("button[type=submit]");if(btn){btn.disabled=true;btn.textContent=T("Sende…")}
  let sent=false;
  if(FB_SERVER){try{const C=window.KOMPASS_CONFIG;const r=await fetch(String(C.aiUrl).replace(/\/$/,"")+"/feedback",{method:"POST",headers:{"content-type":"application/json","x-kompass-token":C.aiToken||"","x-change-device":(typeof deviceId==="function"?deviceId():"anon")},body:JSON.stringify(item)});sent=r.ok}catch(_){}}
  ensureOwn();S.feedback=(S.feedback||[]).concat(Object.assign({},item,{meta:undefined,sent})).slice(-30);save();
  const body=`${(FB_KIND.find(k=>k[0]===item.kind)||["",""])[1]} · ${"⭐".repeat(item.stars||0)}\n\n${item.text}\n\n${contact?"Kontakt: "+contact+"\n":""}${item.meta?"Infos: "+JSON.stringify(item.meta):""}`;
  if(sent){fbDraft={stars:0,kind:"idee",sent:T("Ist angekommen. Wenn du eine E-Mail angegeben hast, kann sich das Team bei dir melden.")}}
  else if(fbMail()){location.href="mailto:"+encodeURIComponent(fbMail())+"?subject="+encodeURIComponent("Change – Rückmeldung ("+item.kind+")")+"&body="+encodeURIComponent(body);fbDraft={stars:0,kind:"idee",sent:T("Deine E-Mail-App öffnet sich mit der Nachricht – dort noch auf Senden tippen."),copy:body}}
  else fbDraft={stars:0,kind:"idee",sent:T("Gespeichert. Kopier den Text und schick ihn der Person, die dir Change gezeigt hat."),copy:body};
  fbRefresh();try{celebrate()}catch(_){}});
/* Einstiege: Ich-Tab und Coach */
{const _t=trustLinks;trustLinks=function(){return _t().replace(/<\/div><\/div>$/,`<button type="button" class="snd" data-act="open-feedback"><span class="ic" aria-hidden="true" style="font-size:18px">💬</span><span><b>Rückmeldung geben</b><small>Idee, Fehler oder Lob – direkt ans Change-Team</small></span><span class="small" style="font-weight:700;color:var(--accent)">Öffnen</span></button></div></div>`)}}
window.ChangeFeedback={open:()=>openSheet("feedback")};
{const _p=vPrivacy;vPrivacy=function(){return _p().replace('<h3>Wofür?</h3>','<h3>Rückmeldungen</h3><p class="small">Bei „Rückmeldung geben“ gehen Sterne, Art, dein Text und – nur wenn du willst – eine E-Mail für Rückfragen und technische Infos an das Change-Team. Gespeichert höchstens 400 Tage, nur zum Verbessern der App und zum Antworten; Löschung auf Anfrage. 👍/👎 zum Coach bleiben auf deinem Gerät.</p><h3>Budget</h3><p class="small">Budget und Ausgaben bleiben auf deinem Gerät. Die KI bekommt nur den Hinweis auf Betrag und Restbudget, damit sie günstige Rezepte vorschlägt.</p><h3>Wofür?</h3>')}}
