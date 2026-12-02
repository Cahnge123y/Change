/* ============ Coach 2.0: schöner Chat, Fotos & Videos schicken, Sprachmodus im Vollbild ============ */
const APP_VERSION="49";
/* ---------- 1) Chat-Design ---------- */
function mdLite(t){let h=esc(String(t||""));
  h=h.replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/(^|\s)\*(?!\s)(.+?)\*(?=\s|$|[.,!?])/g,"$1<i>$2</i>");
  const L=h.split(/\n/);let out="",list=null;
  const close=()=>{if(list){out+=`</${list}>`;list=null}};
  L.forEach(l=>{const ul=l.match(/^\s*(?:[-•*]|–)\s+(.*)/),ol=l.match(/^\s*(\d+)[.)]\s+(.*)/),hd=l.match(/^\s*#{1,4}\s+(.*)/);
    if(ul){if(list!=="ul"){close();out+="<ul>";list="ul"}out+=`<li>${ul[1]}</li>`}
    else if(ol){if(list!=="ol"){close();out+="<ol>";list="ol"}out+=`<li>${ol[2]}</li>`}
    else{close();if(hd)out+=`<p class="mh">${hd[1]}</p>`;else if(l.trim())out+=`<p>${l}</p>`}});
  close();return out||"<p></p>"}
const COACH_AV='<span class="cav" aria-hidden="true"><svg viewBox="0 0 32 32"><circle cx="23.5" cy="9" r="3.2" fill="#FFD36B"/><path d="M8.5 16.8l4.8 4.8 10.2-10.2" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
{const _v=vCoach;vCoach=function(){let h=_v();const A=[],U=[];chat.forEach((m,i)=>{(m.role==="assistant"?A:U).push(i)});let ai=0,ui=0;
  h=h.replace(/<div class="msg a">([\s\S]*?)<\/div>/g,(all,inner)=>{const m=chat[A[ai++]];if(!m)return all;
    if(m.content==="…")return`<div class="msg a typing" aria-label="Coach schreibt">${COACH_AV}<span class="dots"><i></i><i></i><i></i></span></div>`;
    return`<div class="msg a md">${COACH_AV}<div class="mdb">${mdLite(m.content)}</div></div>`});
  h=h.replace(/<div class="msg u">([\s\S]*?)<\/div>/g,(all,inner)=>{const m=chat[U[ui++]];if(!m||!m.att||!m.att.length)return all;
    return`<div class="msg u"><div class="att">${m.att.map(src=>`<img src="${src}" alt="">`).join("")}${m.kind==="video"?`<span class="att-v">🎬 Video</span>`:""}</div>${inner}</div>`});
  if(!chat.length){const n=(P().name||"").split(" ")[0];h=h.replace(/<div class="card soft"><p class="small">Ich kenne deinen Tagesplan[\s\S]*?<\/p><\/div>/,
    `<div class="chat-hello"><div class="hello-orb" aria-hidden="true"></div><h3>${n?esc(T("Hallo"))+" "+esc(n)+"!":esc(T("Hallo!"))}</h3><p class="small muted">Frag mich alles zu Training, Essen, Schlaf oder Lernen – oder erzähl mir einfach von deinem Tag. Du kannst auch ein Foto oder Video schicken oder mit mir sprechen.</p></div>`)}
  return h}}
/* Live-Text beim Streamen ins richtige (letzte) Feld schreiben */
{const _a=ask;ask=async function(q){const ob=new MutationObserver(()=>{});let timer=setInterval(()=>{const L=[...document.querySelectorAll("#chat .msg.a")];const el=L[L.length-1];const m=chat[chat.length-1];
    if(el&&m&&m.role==="assistant"&&m.content&&m.content!=="…"&&coachBusy){if(el.classList.contains("typing")){el.classList.remove("typing");el.classList.add("md");el.innerHTML=COACH_AV+'<div class="mdb"></div>'}const b=el.querySelector(".mdb");if(b&&b.dataset.t!==m.content){b.dataset.t=m.content;b.innerHTML=mdLite(m.content);scrollChat()}}},120);
  try{return await _a(q)}finally{clearInterval(timer)}}}
/* Eingabeleiste wie eine Pille: + (Foto/Video) · Text · Mikro · Senden */
{const _o=openSheet;openSheet=function(k){_o(k);const sh=document.querySelector("#sheet .sheet");if(sh)sh.classList.toggle("coach",k==="coach");if(k!=="coach")return;
  const f=document.querySelector('#sheet form[data-form="chat"]');if(!f||f.dataset.pill)return;f.dataset.pill="1";f.classList.add("pill");
  const send=f.querySelector('button[type="submit"]');if(send){send.className="send";send.setAttribute("aria-label",T("Senden"));send.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>'}
  if(sampleFn)f.insertAdjacentHTML("afterbegin",`<label class="iconbtn att-b" for="chat-file" aria-label="Foto oder Video senden"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></label><input id="chat-file" type="file" accept="image/*,video/*" hidden>`);
  const mic=f.querySelector('[data-act="v-mic"]');if(mic&&send)send.before(mic);
  f.insertAdjacentHTML("beforebegin",`<div id="att-pend" class="att-pend" hidden></div>`);
  const inp=f.querySelector("#chat-q");if(inp)inp.setAttribute("placeholder",T(sampleFn?"Schreib oder sprich mit deinem Coach…":"Coach ist hier nicht verfügbar"))}}
/* ---------- 2) Fotos & Videos analysieren ---------- */
let pend=null;/* {kind:"video"|"image", blobs:[], thumbs:[], name} */
function blobToDataURL(b){return new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.onerror=()=>r("");fr.readAsDataURL(b)})}
function grabFrames(file,n){return new Promise((res,rej)=>{const url=URL.createObjectURL(file);const v=document.createElement("video");v.muted=true;v.playsInline=true;v.setAttribute("playsinline","");v.preload="auto";v.src=url;
  const fail=e=>{URL.revokeObjectURL(url);rej(e||"video")};const to=setTimeout(()=>fail("timeout"),25000);
  v.onerror=()=>{clearTimeout(to);fail("format")};
  v.onloadedmetadata=async()=>{try{const d=isFinite(v.duration)&&v.duration>0?v.duration:1;const k=Math.max(1,Math.min(n,Math.ceil(d/1.5)));const times=[...Array(k)].map((_,i)=>Math.min(d-0.05,(d*(i+.5))/k));
      const c=document.createElement("canvas");const sc=Math.min(1,768/Math.max(v.videoWidth||768,v.videoHeight||768));c.width=Math.round((v.videoWidth||640)*sc);c.height=Math.round((v.videoHeight||480)*sc);const g=c.getContext("2d");const out=[];
      for(const t of times){await new Promise(r=>{const ok=()=>{v.removeEventListener("seeked",ok);r()};v.addEventListener("seeked",ok);v.currentTime=t;setTimeout(ok,3000)});g.drawImage(v,0,0,c.width,c.height);
        const b=await new Promise(r=>c.toBlob(r,"image/jpeg",.82));if(b)out.push({b,t})}
      clearTimeout(to);URL.revokeObjectURL(url);if(!out.length)return rej("frames");res({frames:out,dur:d})}catch(e){clearTimeout(to);fail(e)}}})}
async function maxImgs(){try{const l=sampleFn&&sampleFn.limits?await sampleFn.limits():null;return Math.max(1,Math.min(6,(l&&l.images&&l.images.maxCount)||4))}catch(e){return 4}}
function pendRender(){const el=document.getElementById("att-pend");if(!el)return;if(!pend){el.hidden=true;el.innerHTML="";return}el.hidden=false;
  el.innerHTML=`${pend.busy?`<span class="small muted pulse">${esc(T(pend.kind==="video"?"Video wird vorbereitet…":"Bild wird vorbereitet…"))}</span>`:`<div class="att-row">${pend.thumbs.slice(0,6).map(s=>`<img src="${s}" alt="">`).join("")}<span class="small"><b>${pend.kind==="video"?"🎬 "+esc(T("Video")):"🖼️ "+esc(T("Foto"))}</b>${pend.kind==="video"?` · <span class="num">${pend.thumbs.length}</span> ${esc(T("Standbilder"))}`:""}</span><button type="button" class="x" data-act="att-x" aria-label="Entfernen">${ICON.x}</button></div><p class="small muted">${esc(T(pend.kind==="video"?"Schreib dazu, was ich anschauen soll – z. B. „Wie ist meine Lauftechnik?“ – oder tippe direkt auf Senden.":"Schreib dazu, was du wissen willst, oder tippe direkt auf Senden."))}</p>`}`}
document.addEventListener("change",async e=>{const t=e.target;if(!t||t.id!=="chat-file")return;const file=t.files&&t.files[0];t.value="";if(!file)return;
  if(!sampleFn){toast("Foto- und Videoanalyse braucht die KI.");return}
  const isV=/^video\//.test(file.type)||/\.(mov|mp4|m4v|webm|3gp)$/i.test(file.name||"");
  pend={kind:isV?"video":"image",blobs:[],thumbs:[],busy:true};pendRender();
  try{if(isV){const n=await maxImgs();const r=await grabFrames(file,n);pend.blobs=r.frames.map(x=>x.b);pend.dur=r.dur;pend.times=r.frames.map(x=>x.t)}
    else{let b;try{b=await shrink(file)}catch(_){b=file}pend.blobs=[b]}
    pend.thumbs=await Promise.all(pend.blobs.map(blobToDataURL));pend.busy=false;pendRender();const i=document.getElementById("chat-q");if(i)i.focus()}
  catch(err){pend=null;pendRender();toast(T(isV?"Dieses Video kann ich hier nicht öffnen. Versuch ein kürzeres MP4/MOV oder schick ein Foto.":"Dieses Bild kann ich nicht öffnen."))}});
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest('[data-act="att-x"]');if(b){pend=null;pendRender()}});
async function sendMedia(q){const P0=pend;pend=null;pendRender();const text=String(q||"").trim();
  chat.push({role:"user",content:text||(P0.kind==="video"?T("Was siehst du in meinem Video?"):T("Was siehst du auf meinem Foto?")),att:P0.thumbs.slice(0,6),kind:P0.kind});
  chat.push({role:"assistant",content:"…"});coachBusy=true;rerenderCoach();
  const ctxShort=`Person: ${P().name||""}, ${age()} Jahre. Training heute: ${sessionsFor(today()).map(s=>s.title).join(", ")||"Ruhetag"}. Ziel/Modus: ${P().mode||""}${P().event?", Wettkampf "+P().event.name+" am "+P().event.date:""}.`;
  const prompt=`Du bist der Coach in der App Change. ${P0.kind==="video"?`Die Person schickt ein Video (${Math.round(P0.dur||0)} s). Du siehst es als ${P0.blobs.length} Standbilder in zeitlicher Reihenfolge (bei ${(P0.times||[]).map(t=>t.toFixed(1)+" s").join(", ")}).`:"Die Person schickt ein Foto."}
${ctxShort}
Frage/Notiz der Person: "${(text||"Was siehst du? Gib mir Feedback.").replace(/"/g,"'").slice(0,500)}"
So antwortest du:
- Bei Sport oder einer Übung: Was ist gut? 2–3 konkrete Verbesserungen zur Technik (Haltung, Knie, Rücken, Füsse, Tempo/Rhythmus), eine passende Übung zum Üben, und: bei Schmerzen abbrechen und abklären lassen.${P0.kind==="video"?" Sag ehrlich, dass du nur Standbilder siehst und Bewegungsabläufe daher grob einschätzt.":""}
- Bei Essen: was es ist, grobe kcal und Protein, ein Tipp.
- Bei etwas anderem (Lernzettel, Trainingsplan, Ort …): kurz und hilfreich.
- Bewerte nie Körper, Figur, Gewicht oder Aussehen von Personen und stelle keine Diagnosen.
Antworte auf Deutsch (Schweizer Schreibweise ohne ß), freundlich, höchstens 170 Wörter, mit kurzen fetten Zwischenüberschriften (**…**) und Aufzählungen.`;
  try{const r=await sampleFn(prompt,{images:P0.blobs,cache:false,onText:({text:t})=>{chat[chat.length-1].content=t}});chat[chat.length-1].content=r.text||"…"}
  catch(e){chat[chat.length-1].content=e&&e.code==="not_granted"?T("Für Fotos und Videos braucht die App deine Erlaubnis, Bilder an Claude zu senden."):e&&e.code==="rate_limited"?T("Kurz Pause – zu viele Anfragen. Versuch es in einer Minute nochmal."):T("Die Analyse hat nicht geklappt. Versuch ein kürzeres Video oder ein Foto.")}
  coachBusy=false;rerenderCoach();if(UI().speak)try{speakText(chat[chat.length-1].content)}catch(_){}}
document.addEventListener("submit",e=>{const f=e.target;if(!f||f.dataset.form!=="chat"||!pend)return;e.preventDefault();e.stopImmediatePropagation();if(pend.busy){toast("Einen Moment – wird noch vorbereitet");return}
  const q=new FormData(f).get("q");f.reset();if(coachBusy)return;sendMedia(q)},true);
/* ---------- 3) Sprachmodus im Vollbild (ruhiges, lebendiges Orb-Design) ---------- */
voiceBox=function(){return""};
function voiceOverlay(){let el=document.getElementById("voice-ui");if(vState==="off"){if(el)el.remove();document.documentElement.classList.remove("voice-on");return}
  if(!el){el=document.createElement("div");el.id="voice-ui";el.setAttribute("role","dialog");el.setAttribute("aria-label",T("Sprachmodus"));document.body.appendChild(el);document.documentElement.classList.add("voice-on");
    el.innerHTML=`<div class="vu-top"><span class="vu-pill" id="vu-state"></span></div><div class="vu-mid"><div class="vu-orb" id="vu-orb"><i></i><i></i><i></i></div></div><div class="vu-cap" id="vu-cap" aria-live="polite"></div><p class="vu-hint small" id="vu-hint"></p>
     <div class="vu-ctl"><button type="button" class="vu-b" data-act="vu-type" aria-label="Tippen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="6" width="18" height="12" rx="3"/><path d="M7 10h.01M11 10h.01M15 10h.01M7 14h10"/></svg></button>
      <button type="button" class="vu-b big" data-act="vu-mic" aria-label="Pause"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button>
      <button type="button" class="vu-b end" data-act="v-stop" aria-label="Beenden"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>`}
  const lab={listen:"Ich höre zu",think:"Ich denke nach",speak:"Ich spreche"}[vState]||"";
  el.className="st-"+vState;const s=document.getElementById("vu-state");if(s)s.textContent=T(lab);
  const last=[...chat].reverse().find(m=>m.role==="assistant");const cap=document.getElementById("vu-cap");
  if(cap){const t=vState==="speak"&&last?String(last.content).replace(/[*#_`]/g,""):vText||"";cap.textContent=t.length>240?"…"+t.slice(-240):t;cap.classList.toggle("dim",vState!=="listen"&&vState!=="speak")}
  const hint=document.getElementById("vu-hint");if(hint)hint.textContent=vErr?T(vErr):vState==="listen"&&!vText?T("Sprich einfach los – sag „Stopp“, um aufzuhören."):"";
  const orb=document.getElementById("vu-orb");if(orb&&vState==="listen"&&vText){orb.classList.remove("kick");void orb.offsetWidth;orb.classList.add("kick")}}
vRefresh=function(){voiceOverlay()};
{const _r=rerenderCoach;rerenderCoach=function(){_r.apply(this,arguments);voiceOverlay()}}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-act]");if(!b)return;const a=b.dataset.act;
  if(a==="vu-type"){voiceStop();setTimeout(()=>{const i=document.getElementById("chat-q");if(i)i.focus()},100)}
  if(a==="vu-mic"){if(vState==="listen"){stopListen()}}});
/* Diktieren im Eingabefeld: Wellen-Animation statt Textfeld */
{const _d=dictate;dictate=async function(){const f=document.querySelector('#sheet form[data-form="chat"]');if(f){f.classList.add("dictating");if(!f.querySelector(".wave"))f.insertAdjacentHTML("beforeend",`<div class="wave" aria-hidden="true">${"<i></i>".repeat(18)}</div>`)}
  try{return await _d()}finally{if(f)f.classList.remove("dictating")}}}
/* ---------- 4) Versionsnummer sichtbar (zum Prüfen, ob der Link aktuell ist) ---------- */
{const _t=trustLinks;trustLinks=function(){return _t()+`<p class="small muted" style="text-align:center;margin-top:14px">Change · Version <span class="num">${APP_VERSION}</span></p>`}}
window.ChangeVersion=APP_VERSION;window.ChangeMedia={grabFrames,mdLite};
/* ---------- Stil ---------- */
try{const st=document.createElement("style");st.textContent=`
.sheet.coach{height:calc(100% - 10px - env(safe-area-inset-top,0px));max-height:none}
.sheet.coach .sheet-b{gap:10px;padding-top:6px;flex:1;min-height:0}
.chat{gap:14px}
.msg{font-size:15.5px;line-height:1.5;max-width:92%}
.msg.u{border-radius:22px 22px 6px 22px;padding:10px 15px;box-shadow:0 6px 16px -10px color-mix(in srgb,var(--accent) 70%,transparent)}
#chat .msg.a{background:none!important;border:0!important;box-shadow:none!important;padding:2px 0 0 38px!important;position:relative;white-space:normal;max-width:100%;border-radius:0}
.msg.a .cav{position:absolute;left:0;top:0}
.cav{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--grad);box-shadow:0 4px 10px -4px color-mix(in srgb,var(--g2,#FF4D9D) 60%,transparent)}
.cav svg{width:18px;height:18px}
.mdb p{margin:0 0 8px}.mdb p:last-child{margin-bottom:0}.mdb .mh{font-weight:700;margin-top:4px}.mdb ul,.mdb ol{margin:0 0 8px;padding-left:20px}.mdb li{margin:3px 0}
#chat .msg.typing{padding-left:38px;min-height:28px;display:flex;align-items:center}
.dots{display:inline-flex;gap:5px}.dots i{width:7px;height:7px;border-radius:50%;background:var(--muted);animation:dot 1.2s infinite ease-in-out}.dots i:nth-child(2){animation-delay:.15s}.dots i:nth-child(3){animation-delay:.3s}
@keyframes dot{0%,80%,100%{opacity:.25;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}
.fb-row{margin:-6px 0 0 38px}
.chat-hello{display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;padding:18px 8px 6px}
.chat-hello h3{font-family:var(--f-display);font-size:24px}.chat-hello p{max-width:420px}
.hello-orb{width:64px;height:64px;border-radius:50%;background:radial-gradient(circle at 30% 30%,var(--g1,#FF8A3D),transparent 60%),radial-gradient(circle at 70% 65%,var(--g3,#7357FF),transparent 62%),var(--g2,#FF4D9D);animation:orbm 7s ease-in-out infinite;box-shadow:0 14px 34px -12px color-mix(in srgb,var(--g2,#FF4D9D) 70%,transparent)}
.suggest{gap:8px}
.suggest .btn{background:var(--surface);box-shadow:var(--shadow);border-radius:16px;white-space:normal;text-align:left}
form.chat-in.pill{gap:6px;align-items:center;padding:10px 12px calc(10px + env(safe-area-inset-bottom,0px));background:var(--bg);border-top:0;position:relative}
form.chat-in.pill input#chat-q{flex:1;border-radius:24px;background:var(--surface);box-shadow:inset 0 0 0 1px var(--line);min-height:46px;padding:10px 16px}
form.chat-in.pill .iconbtn{width:42px;height:42px;flex:none;background:var(--surface);box-shadow:inset 0 0 0 1px var(--line)}
form.chat-in.pill .send{width:42px;height:42px;flex:none;border-radius:50%;border:0;background:var(--grad-btn,var(--accent));color:#fff;display:grid;place-items:center;cursor:pointer}
form.chat-in.pill .send svg{width:20px;height:20px}
form.chat-in.pill .send:disabled{opacity:.4}
.att-pend{margin:0 12px;padding:10px 12px;border-radius:18px;background:var(--surface);box-shadow:var(--shadow)}
.att-row{display:flex;align-items:center;gap:6px}.att-row img{width:44px;height:44px;object-fit:cover;border-radius:10px}.att-row .x{margin-left:auto}
.att{display:flex;gap:4px;flex-wrap:wrap;margin:-2px -6px 6px}.att img{width:62px;height:62px;object-fit:cover;border-radius:12px}.att-v{font-size:12px;font-weight:700;align-self:center;margin-left:4px}
form.dictating input#chat-q{color:transparent;caret-color:transparent}
form.dictating .wave{position:absolute;left:66px;right:112px;top:50%;transform:translateY(-50%);height:28px;display:flex;align-items:center;justify-content:center;gap:3px;pointer-events:none}
.wave i{width:3px;border-radius:2px;background:var(--accent);height:30%;animation:wv 1s ease-in-out infinite}
${[...Array(18)].map((_,i)=>`.wave i:nth-child(${i+1}){animation-delay:${(i*.07).toFixed(2)}s}`).join("")}
@keyframes wv{0%,100%{height:20%}50%{height:95%}}
form.dictating [data-act="v-mic"]{background:var(--accent);color:var(--accent-ink)}
#voice-ui{position:fixed;inset:0;z-index:95;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:calc(18px + env(safe-area-inset-top,0px)) 20px calc(28px + env(safe-area-inset-bottom,0px));
 background:color-mix(in srgb,var(--bg) 82%,transparent);backdrop-filter:blur(26px) saturate(1.4);-webkit-backdrop-filter:blur(26px) saturate(1.4);animation:vfade .35s ease-out}
@keyframes vfade{from{opacity:0}to{opacity:1}}
.vu-pill{display:inline-block;padding:6px 14px;border-radius:999px;background:var(--surface);box-shadow:var(--shadow);font-weight:700;font-size:13px}
.vu-mid{flex:1;display:grid;place-items:center;width:100%}
.vu-orb{position:relative;width:min(56vw,230px);aspect-ratio:1;border-radius:50%;filter:saturate(1.15)}
.vu-orb i{position:absolute;inset:0;border-radius:44% 56% 52% 48%/50% 44% 56% 50%;mix-blend-mode:normal;opacity:.9}
.vu-orb i:nth-child(1){background:radial-gradient(circle at 35% 35%,var(--g1,#FF8A3D),transparent 65%);animation:orbm 8s linear infinite}
.vu-orb i:nth-child(2){background:radial-gradient(circle at 65% 40%,var(--g2,#FF4D9D),transparent 62%);animation:orbm 6.5s linear infinite reverse}
.vu-orb i:nth-child(3){background:radial-gradient(circle at 50% 70%,var(--g3,#7357FF),transparent 64%);animation:orbm 9s linear infinite}
.vu-orb::after{content:"";position:absolute;inset:-14%;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--g2,#FF4D9D) 28%,transparent),transparent 65%);z-index:-1;animation:breath 3.4s ease-in-out infinite}
@keyframes orbm{0%{transform:rotate(0) scale(1)}50%{transform:rotate(180deg) scale(1.05)}100%{transform:rotate(360deg) scale(1)}}
@keyframes breath{50%{transform:scale(1.12);opacity:.7}}
.st-listen .vu-orb{animation:breath 2.6s ease-in-out infinite}
.st-think .vu-orb i{animation-duration:2.2s!important}.st-think .vu-orb{transform:scale(.88);transition:transform .5s}
.st-speak .vu-orb{animation:talk .55s ease-in-out infinite alternate}
@keyframes talk{from{transform:scale(.96)}to{transform:scale(1.06)}}
.vu-orb.kick{animation:kick .35s ease-out}@keyframes kick{40%{transform:scale(1.1)}}
.vu-cap{min-height:3.2em;max-width:560px;text-align:center;font-family:var(--f-display);font-size:clamp(19px,5.2vw,24px);line-height:1.35;font-weight:600;letter-spacing:-.01em}
.vu-cap.dim{opacity:.55}
.vu-hint{color:var(--muted);text-align:center;min-height:1.4em;margin:6px 0 14px}
.vu-ctl{display:flex;gap:22px;align-items:center}
.vu-b{width:58px;height:58px;border-radius:50%;border:0;background:var(--surface);box-shadow:var(--shadow);display:grid;place-items:center;color:var(--ink);cursor:pointer}
.vu-b svg{width:24px;height:24px}.vu-b.big{width:76px;height:76px;background:var(--grad-btn,var(--accent));color:#fff}.vu-b.big svg{width:30px;height:30px}
.vu-b.end{background:color-mix(in srgb,var(--bad,#d33) 14%,var(--surface));color:var(--bad,#d33)}
.st-think .vu-b.big,.st-speak .vu-b.big{opacity:.55}
html.voice-on body{overflow:hidden}
.vbar .btn.primary{background:var(--surface);color:var(--ink);box-shadow:var(--shadow)}
@media (prefers-reduced-motion:reduce){.vu-orb,.vu-orb i,.vu-orb::after,.hello-orb,.dots i,.wave i{animation:none!important}}`;document.head.appendChild(st)}catch(e){}
{const _p=vPrivacy;vPrivacy=function(){return _p().replace('<h3>Wofür?</h3>','<h3>Fotos & Videos im Coach</h3><p class="small">Von einem Video nimmt die App nur einige Standbilder (höchstens 6); das Video selbst verlässt dein Gerät nicht. Die Bilder gehen zur Analyse an die KI und werden nicht gespeichert. Bitte keine Videos von anderen ohne deren Einverständnis schicken.</p><h3>Wofür?</h3>')}}
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&vState!=="off")voiceStop()},true);
