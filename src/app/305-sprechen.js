/* ============ Mit dem Coach sprechen – wie mit Siri ============ */
/* 1) Mikrofon im Coach: sprechen statt tippen.
   2) Gesprächsmodus: zuhören → Coach antwortet → Antwort wird vorgelesen → wieder zuhören. „Stopp“ beendet.
   3) Start von aussen: ?voice=1 (Web-App, Home-Bildschirm-Kurzbefehl, Siri-Kurzbefehl), change://voice (Handy-App).
   Spracherkennung: Browser (Web Speech API) oder in der Handy-App das Capacitor-Plugin. Change speichert keine Audioaufnahmen. */
const VOICE_LANG=()=>({de:"de-CH",en:"en-US",fr:"fr-CH",it:"it-CH"})[LANG]||"de-CH";
const capSR=()=>{try{return window.Capacitor&&window.Capacitor.Plugins&&(window.Capacitor.Plugins.SpeechRecognition||window.Capacitor.Plugins.CapgoSpeechRecognition)}catch(e){return null}};
const webSR=()=>window.SpeechRecognition||window.webkitSpeechRecognition;
function canListen(){return!!(webSR()||capSR())}
function canSpeak(){return!!window.speechSynthesis}
let vRec=null,vState="off",vText="",vErr="";/* off | listen | think | speak */
function listenOnce(onPartial){return new Promise(async(res,rej)=>{
  const C=capSR();
  if(C&&!webSR()){try{const a=await C.available();if(!a||!a.available)return rej("unavailable");try{await C.requestPermissions()}catch(_){}
      let last="";let h=null;try{h=await C.addListener("partialResults",d=>{last=(d.matches||[])[0]||last;onPartial&&onPartial(last)})}catch(_){}
      const r=await C.start({language:VOICE_LANG(),maxResults:1,partialResults:true,popup:false});try{h&&h.remove()}catch(_){}
      return res(((r&&r.matches)||[])[0]||last||"")}catch(e){return rej(String(e&&e.message||e))}}
  const SR=webSR();if(!SR)return rej("unavailable");
  const r=new SR();vRec=r;r.lang=VOICE_LANG();r.interimResults=true;r.maxAlternatives=1;r.continuous=false;let fin="",part="";
  r.onresult=e=>{part="";for(const x of e.results){if(x.isFinal)fin+=x[0].transcript;else part+=x[0].transcript}onPartial&&onPartial((fin+" "+part).trim())};
  r.onerror=e=>{vRec=null;rej(e&&e.error||"error")};r.onend=()=>{vRec=null;res((fin||part).trim())};
  try{r.start()}catch(e){vRec=null;rej("busy")}})}
function stopListen(){try{vRec&&vRec.stop()}catch(e){}try{const C=capSR();C&&C.stop&&C.stop()}catch(e){}}
function speakText(t){return new Promise(res=>{if(!canSpeak()||!t)return res();
  const clean=String(t).replace(/[*_#>`~]/g,"").replace(/\p{Extended_Pictographic}/gu,"").replace(/\s+/g," ").trim().slice(0,1200);
  try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(clean);u.lang=VOICE_LANG();const vs=speechSynthesis.getVoices().filter(v=>v.lang&&v.lang.slice(0,2)===LANG);
    if(vs.length)u.voice=vs.find(v=>/premium|enhanced|natural|neural/i.test(v.name))||vs.find(v=>v.lang===VOICE_LANG())||vs[0];u.rate=1.02;u.onend=()=>res();u.onerror=()=>res();speechSynthesis.speak(u);
    setTimeout(res,Math.min(60000,1500+clean.length*90))}catch(e){res()}})}
const STOP_RX=/^(stopp?|stop|ende|beenden|tschüss|tschau|ciao|danke,? das wars|das wars|fertig|exit|bye)[.!]*$/i;
function vErrText(e){return e==="not-allowed"||e==="service-not-allowed"?"Mikrofon ist hier gesperrt. Erlaube es in den Einstellungen – in der Claude-Ansicht geht es oft nicht, in der Web-App oder Handy-App schon.":
  e==="no-speech"?"Ich habe nichts gehört. Tippe nochmal und sprich direkt los.":e==="unavailable"?"Spracherkennung gibt es auf diesem Gerät bzw. in dieser Ansicht nicht. Tippen geht immer.":"Das hat nicht geklappt. Versuch es nochmal."}
function voiceBox(){if(vState==="off")return"";const lab={listen:"Ich höre zu…",think:"Ich denke nach…",speak:"Ich spreche…"}[vState]||"";
  return`<div class="vbox" role="status" aria-live="polite"><div class="vorb ${vState}" aria-hidden="true"><span></span></div><div style="min-width:0;flex:1"><b>${lab}</b><p class="small muted" data-noi18n>${esc(vText||"")}</p>${vErr?`<p class="small" style="color:var(--bad,#c33)">${esc(T(vErr))}</p>`:""}<p class="small muted">Sag „Stopp“, um aufzuhören.</p></div><button type="button" class="btn sm" data-act="v-stop">Beenden</button></div>`}
function vRefresh(){const el=document.getElementById("vbox-wrap");if(el)el.innerHTML=voiceBox()}
async function voiceLoop(){if(!canListen()){vErr=vErrText("unavailable");vState="off";rerenderCoach();toast(T(vErr));return}
  if(sheetOpen!=="coach")openSheet("coach");
  while(vState!=="off"){vState="listen";vText="";vErr="";vRefresh();let said="";
    try{said=await listenOnce(t=>{vText=t;vRefresh()})}catch(e){vErr=vErrText(e);if(e==="no-speech"&&vState!=="off"){vRefresh();continue}vState="off";rerenderCoach();toast(T(vErr));return}
    if(vState==="off")return;if(!said){continue}
    if(STOP_RX.test(said.trim())){vState="off";rerenderCoach();toast("Gespräch beendet");return}
    vState="think";vText=said;vRefresh();
    await ask(said);if(vState==="off")return;
    const last=[...chat].reverse().find(m=>m.role==="assistant");vState="speak";vRefresh();await speakText(last&&last.content);}}
function voiceStart(){if(vState!=="off")return;try{speechSynthesis&&speechSynthesis.getVoices()}catch(e){}vState="listen";rerenderCoach();voiceLoop()}
function voiceStop(){vState="off";stopListen();try{speechSynthesis.cancel()}catch(e){}rerenderCoach()}
/* Diktieren ins Eingabefeld (ein Satz) */
async function dictate(){const inp=document.getElementById("chat-q");if(!inp)return;const btn=document.querySelector('[data-act="v-mic"]');if(btn)btn.classList.add("rec");
  try{const t=await listenOnce(p=>{inp.value=p});inp.value=t;if(t){const f=inp.closest("form");if(f)f.requestSubmit()}}catch(e){toast(T(vErrText(e)))}if(btn)btn.classList.remove("rec")}
/* Vorlesen auch ohne Gesprächsmodus (Schalter) */
{const _a=ask;ask=async function(q){const r=await _a(q);if(vState==="off"&&UI().speak){const last=[...chat].reverse().find(m=>m.role==="assistant");speakText(last&&last.content)}return r}}
/* UI im Coach */
{const _o=openSheet;openSheet=function(k){_o(k);if(k!=="coach")return;const f=document.querySelector('#sheet form[data-form="chat"]');
  if(f&&!f.querySelector('[data-act="v-mic"]')&&canListen())f.insertAdjacentHTML("afterbegin",`<button type="button" class="iconbtn v-mic" data-act="v-mic" aria-label="Sprechen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button>`)}}
{const _v=vCoach;vCoach=function(){const h=_v();const sp=!!UI().speak;
  const bar=`<div class="vbar row" style="gap:6px;justify-content:space-between;margin-bottom:8px">${canListen()?`<button type="button" class="btn sm ${vState!=="off"?"":"primary"}" data-act="${vState!=="off"?"v-stop":"v-start"}">🎙️ ${vState!=="off"?"Gespräch beenden":"Gespräch starten"}</button>`:"<span></span>"}${canSpeak()?`<button type="button" class="btn sm ghost" data-act="v-speak" aria-pressed="${sp}">🔊 ${sp?"Vorlesen an":"Vorlesen aus"}</button>`:""}</div>`;
  const help=`<details class="guide" style="margin-top:6px"><summary>Mit Siri, Google oder per Knopf starten</summary><div class="small stack" style="gap:6px;margin-top:6px">
   <p><b>iPhone (Siri):</b> App „Kurzbefehle“ → + → „URL öffnen“ → <span data-noi18n>${esc(voiceUrl())}</span> → Name „Change Coach“. Dann: „Hey Siri, Change Coach“. Tipp: Den Kurzbefehl kannst du auch auf die Aktionstaste oder als Symbol auf den Home-Bildschirm legen.</p>
   <p><b>Android:</b> Web-App bzw. App-Symbol lange drücken → „Mit Coach sprechen“ (auf den Home-Bildschirm ziehen). Oder: „Hey Google, öffne Change“.</p>
   <p class="muted">Ein „Hey Change“, das immer mithört, erlauben iPhone und Android fremden Apps nicht – darum der Weg über Siri, Google oder den Kurzbefehl.</p></div></details>`;
  return`<div id="vbox-wrap">${voiceBox()}</div>`+bar+h.replace(/(<div class="chat" id="chat">)/,"$1")+(chat.length?"":help)}}
function voiceUrl(){const C=window.KOMPASS_CONFIG||{};if(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform())return"change://voice";return(C.appUrl?String(C.appUrl).replace(/\/?$/,"/"):location.origin+location.pathname)+"?voice=1"}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-act]");if(!b)return;const a=b.dataset.act;
  if(a==="v-start")voiceStart();if(a==="v-stop")voiceStop();if(a==="v-mic")dictate();
  if(a==="v-speak"){setUI("speak",!UI().speak);if(!UI().speak)try{speechSynthesis.cancel()}catch(_){}rerenderCoach();toast(UI().speak?"Antworten werden vorgelesen":"Vorlesen aus")}});
{const _c=closeSheet;closeSheet=function(){if(vState!=="off"){vState="off";stopListen();try{speechSynthesis.cancel()}catch(_){}}return _c.apply(this,arguments)}}
/* Start von aussen: ?voice=1 oder change://voice */
function voiceFromOutside(){if(sheetOpen!=="coach")openSheet("coach");setTimeout(()=>{voiceStart()},250)}
try{const q=new URLSearchParams(location.search);if(q.get("voice")==="1"){setTimeout(()=>{voiceFromOutside();try{history.replaceState(null,"",location.pathname)}catch(_){}},4300)}}catch(e){}
window.ChangeVoice={start:voiceFromOutside,stop:voiceStop,canListen,canSpeak};
try{const st=document.createElement("style");st.textContent=`.vbox{display:flex;gap:12px;align-items:center;padding:12px;border-radius:18px;background:var(--surface-2);margin-bottom:10px}
.vorb{width:46px;height:46px;border-radius:50%;flex:none;display:grid;place-items:center;background:var(--accent)}.vorb span{width:16px;height:16px;border-radius:50%;background:#fff}
.vorb.listen{animation:vpulse 1.2s ease-in-out infinite}.vorb.think span{animation:vspin 1s linear infinite;border-radius:3px}.vorb.speak{animation:vpulse .7s ease-in-out infinite}
@keyframes vpulse{50%{box-shadow:0 0 0 12px color-mix(in srgb,var(--accent) 22%,transparent)}}@keyframes vspin{to{transform:rotate(360deg)}}
.v-mic{flex:none}.v-mic.rec{background:var(--accent);color:var(--accent-ink)}
@media (prefers-reduced-motion:reduce){.vorb{animation:none!important}.vorb span{animation:none!important}}`;document.head.appendChild(st)}catch(e){}
{const _p=vPrivacy;vPrivacy=function(){return _p().replace('<h3>Wofür?</h3>','<h3>Sprechen</h3><p class="small">Nur wenn du das Mikrofon antippst: Die Spracherkennung deines Geräts bzw. Browsers (z. B. Apple oder Google) macht aus deiner Sprache Text. Change bekommt nur den Text, speichert keine Aufnahmen und hört nie im Hintergrund mit.</p><h3>Wofür?</h3>')}}
