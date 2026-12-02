/* ============ Design & Ton ============ */
const SCHEMES=[["sonne", "Sonnenaufgang", ["#FF8A3D", "#FF4D9D", "#7357FF"]], ["ozean", "Ozean", ["#2EC4D6", "#2E86FF", "#4B3DF5"]], ["wald", "Wald", ["#A3D94A", "#22B573", "#0E8C8C"]], ["kirsch", "Kirschblüte", ["#FFB3C7", "#FF5C8A", "#C2185B"]], ["energie", "Energie", ["#FFD23F", "#FF7A00", "#E8173B"]], ["gold", "Schwarz-Gold", ["#F5D27A", "#D99A3D", "#3A2F24"]]];
const SPLAY='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>';
const SOFF='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M11 5 6 9H3v6h3l5 4V5zM22 9l-6 6M16 9l6 6"/></svg>';
function UI(){return window.CHANGE_UI||{}}
function setUI(k,v){const U=UI();U[k]=v;try{localStorage.setItem("change-ui",JSON.stringify(U))}catch(e){}if(window.applyUI)applyUI();
  if(S&&S.profile){S.profile.ui=Object.assign({},U);save()}const b=$("#sheet-body");if(sheetOpen==="design"&&b)b.innerHTML=vDesign();if(sheetOpen==="welcome"&&b)b.innerHTML=vWelcome()}
function uiFromState(){if(!S||!S.profile||!S.profile.ui)return;const U=UI();Object.assign(U,S.profile.ui);try{localStorage.setItem("change-ui",JSON.stringify(U))}catch(e){}if(window.applyUI)applyUI()}
function uiPrev(){const U=UI();const cur=SCHEMES.find(x=>x[0]===(U.scheme||"sonne"))||SCHEMES[0];return`<div class="dz-prev"><span class="lg"><svg viewBox="0 0 100 100" width="40" height="40"><circle cx="70" cy="30" r="10" fill="#FFD36B"/><path d="M27 54l15 15 32-32" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg></span><div><b>Change</b><small>You can do it · ${esc(cur[1])}</small></div></div>`}
function uiSchemes(){const U=UI();return`<div class="schemes">${SCHEMES.map(([k,n,c])=>`<button type="button" class="sch" data-act="ui-scheme" data-v="${k}" aria-pressed="${(U.scheme||"sonne")===k}"><i style="background:linear-gradient(150deg,${c[0]},${c[1]} 55%,${c[2]})"></i>${n}</button>`).join("")}</div>`}
function uiModes(){const U=UI();return`<div class="modes">${[["auto","Automatisch"],["light","Hell"],["dark","Dunkel"]].map(([k,n])=>`<button type="button" data-act="ui-mode" data-v="${k}" aria-pressed="${(U.mode||"auto")===k}">${n}</button>`).join("")}</div>`}
function uiSounds(full){const U=UI();const snd=window.ChangeSound?ChangeSound.list:{};const off=(U.sound||"aus")==="aus";
  return`<button type="button" class="snd" data-act="ui-sound" data-v="aus" aria-pressed="${off}"><span class="ic" style="background:var(--surface);color:var(--muted)">${SOFF}</span><span><b>Kein Ton</b><small>Leise starten</small></span><span></span></button>
   ${Object.entries(snd).map(([k,v])=>`<button type="button" class="snd" data-act="ui-sound" data-v="${k}" aria-pressed="${U.sound===k}"><span class="ic">${SPLAY}</span><span><b>${v.name}</b><small>${v.desc}</small></span><span class="small" style="font-weight:700;color:var(--accent)">${U.sound===k?"Gewählt":""}</span></button>`).join("")}
   ${full?`<div class="f" ${off?"hidden":""}><label for="ui-vol">Lautstärke</label><input id="ui-vol" type="range" min="10" max="100" step="5" value="${+U.vol||70}" style="width:100%;accent-color:var(--accent)"></div>
   <label class="li" style="grid-template-columns:1fr auto;cursor:pointer" ${off?"hidden":""}><div class="main"><b>Kleiner Ton bei Erfolgen</b><span class="small muted">Wenn du etwas abhakst oder ein Ziel erreichst</span></div><input type="checkbox" id="ui-win" ${U.win?"checked":""}></label>`:""}`}
function vDesign(){
  return`<div class="stack" style="gap:20px">${uiPrev()}
  <div class="stack" style="gap:10px"><h3>Stil</h3><div class="looks">${[["studio","Studio","Neu: klar, sportlich, grosse Zahlen"],["joy","Joy","Bunt, verspielt, mit Farbverläufen"]].map(([k,n,dsc])=>`<button type="button" class="look-b" data-act="ui-look" data-v="${k}" aria-pressed="${(UI().look||"studio")===k}"><span class="pv ${k}"></span><b>${n}</b><small class="muted">${dsc}</small></button>`).join("")}</div></div>
  <div class="stack" style="gap:10px"><h3>Farbschema</h3>${uiSchemes()}</div>
  <div class="stack" style="gap:10px"><h3>Hell oder dunkel</h3>${uiModes()}</div>
  <div class="stack" style="gap:10px"><h3>Start-Ton</h3><p class="small muted">Dein Klang-Logo beim Öffnen – wie bei einer Serie. Alle Töne sind eigene Kompositionen von Change. Antippen = anhören.</p>
   ${uiSounds(true)}
   <p class="small muted">Im Browser und auf claude.ai erlaubt das Handy Ton erst nach einer Berührung: Tippe dann einfach auf den Startbildschirm. In der installierten App spielt er direkt (ausser im Lautlos-Modus).</p></div>
 </div>`}
/* Willkommen: Einrichtung beim ersten Start */
let welStep=0;
function vWelcome(){const n=6;const dots=`<div class="wel-dots">${Array.from({length:n},(_,i)=>`<i class="${i===welStep?"on":i<welStep?"done":""}"></i>`).join("")}</div>`;
  const nav=(next="Weiter")=>`<div class="row" style="justify-content:space-between;margin-top:6px"><button type="button" class="btn ghost" data-act="wel-back">Zurück</button><button type="button" class="btn primary" data-act="wel-next">${next}</button></div>`;
  let b="";
  if(welStep===0)b=`<div class="wel-hero"><div class="wel-logo"><svg viewBox="0 0 100 100"><circle cx="70" cy="30" r="10" fill="#FFD36B"/><path d="M27 54l15 15 32-32" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
    <h2>Willkommen bei Change</h2><p class="muted">Dein Coach für einen gesunden, klaren Tag – Training, Essen, Schlaf, Schule oder Arbeit und deine Ziele in einem Plan. Ohne viel Planen.</p>
    <p class="small muted">Richte die App in 30 Sekunden ein: Farbe, Ton, hell oder dunkel.</p></div>
    <button type="button" class="btn primary" data-act="wel-next" style="width:100%;justify-content:center">Los geht’s</button><button type="button" class="btn ghost" data-act="wel-skip" style="width:100%;justify-content:center">Überspringen</button>`;
  else if(welStep===1)b=welConsent(nav);
  else if(welStep===2)b=welAreas(nav);
  else if(welStep===3)b=`<h3 class="wel-h">Wähle deine Farbe</h3><p class="small muted">Die App färbt sich sofort um. Du kannst das später jederzeit ändern.</p>${uiPrev()}${uiSchemes()}<h3 class="wel-h" style="font-size:16px;margin-top:4px">Hell oder dunkel?</h3>${uiModes()}${nav()}`;
  else if(welStep===4)b=`<h3 class="wel-h">Dein Start-Ton</h3><p class="small muted">Ein kurzes Klang-Logo, wenn du die App öffnest. Antippen = anhören.</p><div class="stack" style="gap:8px">${uiSounds(false)}</div>${nav()}`;
  else b=`<div class="wel-hero"><div class="wel-logo"><svg viewBox="0 0 100 100"><circle cx="70" cy="30" r="10" fill="#FFD36B"/><path d="M27 54l15 15 32-32" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
    <h2>Fertig – You can do it!</h2><p class="muted">Jetzt noch dein Profil: Name, Schule oder Arbeit, Aufstehzeit und Ziele. Daraus plant die App deinen Tag.</p></div>
    <button type="button" class="btn primary" data-act="wel-profile" style="width:100%;justify-content:center">Profil anlegen</button><button type="button" class="btn ghost" data-act="wel-skip" style="width:100%;justify-content:center">Erst mal umschauen</button>`;
  return`<div class="stack wel" style="gap:16px">${dots}${b}</div>`}
function welDone(){const U=UI();if(!U.onboarded)setUI("onboarded",true)}
function maybeWelcome(){if(isWidget())return;if(document.getElementById("splash"))return setTimeout(maybeWelcome,300);
  if(!UI().onboarded&&S&&S.demo&&!sheetOpen){welStep=0;openSheet("welcome")}}
document.addEventListener("change",e=>{const t=e.target;if(!t)return;if(t.id==="ui-vol"){setUI("vol",+t.value);const U=UI();if(U.sound&&U.sound!=="aus"&&window.ChangeSound)ChangeSound.play(U.sound,true)}if(t.id==="ui-win"){setUI("win",t.checked);if(t.checked&&window.ChangeSound)ChangeSound.win()}});
function openSheet(kind){
  sheetOpen=kind;
  const title=kind==="terms"?"Nutzungsbedingungen":kind==="sync"?"Auf allen Geräten":kind==="privacy"?"Datenschutz":kind==="science"?"Wissenschaft hinter Change":kind==="shop"?"Shop":kind==="welcome"?"Einrichten":kind==="design"?"Design & Ton":kind==="profile"?"Profil & Einstellungen":kind==="recipe"?"Rezept":kind==="quiz"?"Kurztest":kind==="pres"?"Vortrag üben":"Coach";
  $("#sheet").innerHTML=`<div class="sheet-bg" data-act="close-bg"><div class="sheet" role="dialog" aria-modal="true" aria-label="${title}"><div class="sheet-h"><h2>${title}</h2><button class="iconbtn" data-act="close" aria-label="Schliessen">${ICON.x}</button></div>${kind==="coach"?`<p class="ai-note">Du schreibst mit einer KI (Claude), nicht mit einem Menschen. Keine ärztliche Beratung.</p>`:""}
  <div class="sheet-b" id="sheet-body">${kind==="terms"?vTerms():kind==="sync"?vSync():kind==="privacy"?vPrivacy():kind==="science"?vScience():kind==="shop"?vShop():kind==="welcome"?vWelcome():kind==="design"?vDesign():kind==="profile"?vProfile():kind==="recipe"?vRecipe():kind==="quiz"?vQuiz():kind==="pres"?vPres():vCoach()}</div>
  ${kind==="coach"?`<form class="chat-in" data-form="chat"><input id="chat-q" name="q" autocomplete="off" placeholder="${sampleFn?"Frag deinen Coach…":"Coach ist hier nicht verfügbar"}" ${sampleFn?"":"disabled"}><button class="btn primary" type="submit" ${sampleFn?"":"disabled"}>Senden</button></form>`:""}</div></div>`;
  document.body.style.overflow="hidden";if(kind==="profile")modeVis();
}
function modeVis(){const m=$("#p-mode");if(!m)return;document.querySelectorAll("[data-show]").forEach(el=>{el.hidden=!el.dataset.show.split(" ").includes(m.value)})}
document.addEventListener("change",e=>{if(e.target&&e.target.id==="p-mode")modeVis()});
document.addEventListener("input",e=>{const id=e.target&&e.target.id;if(id==="rep-t")repDraft=e.target.value;if(id==="pres-text"&&presSt)presSt.text=e.target.value;if(id==="qz-a"&&quizSt)quizSt.draft=e.target.value});
function closeSheet(){if(sheetOpen==="welcome")welDone();if(presTimer){clearInterval(presTimer);presTimer=null}if(presSt)presSt.running=false;sheetOpen=null;$("#sheet").innerHTML="";document.body.style.overflow="";if(ctrl){ctrl.abort();ctrl=null}}

