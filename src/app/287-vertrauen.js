/* ============ Vertrauen: Einwilligung, Datenschutz, eigene Daten, Wissenschaft ============ */
/* Grundsätze (Privacy by Design, Art. 25 DSGVO / Art. 7 revDSG):
   • Daten bleiben auf dem Gerät bzw. im eigenen Claude-Konto. Kein Konto bei uns, keine Werbung, kein Tracking, kein Verkauf.
   • Gesundheitsdaten sind besonders schützenswert → ausdrückliche Einwilligung vor der ersten Nutzung.
   • Volle Kontrolle: exportieren, importieren, alles löschen – jederzeit, ohne Nachfrage bei uns. */
const PRIV_CONTACT=(window.KOMPASS_CONFIG||{}).privacyContact||"";
function welConsent(nav){const U=UI();const c=U.consent||{};
  return`<h3 class="wel-h">Deine Daten gehören dir</h3>
  <div class="trust"><div class="trust-i"><b>Auf deinem Gerät</b><span class="small muted">Kein Konto bei uns, keine Werbung, kein Tracking, kein Verkauf.</span></div>
   <div class="trust-i"><b>Nur für deinen Plan</b><span class="small muted">Schlaf, Gewicht oder Zyklus nutzt die App nur, um deinen Tag zu berechnen.</span></div>
   <div class="trust-i"><b>Du entscheidest</b><span class="small muted">Exportieren oder alles löschen geht jederzeit unter Ich → Datenschutz.</span></div></div>
  <label class="li cons"><input type="checkbox" id="wel-c1" ${c.health?"checked":""}><span class="small">Ich bin einverstanden, dass Change meine Gesundheitsangaben (z. B. Schlaf, Gewicht, Beschwerden, Zyklus) speichert, um meinen Plan zu erstellen. Fragen an den Coach gehen zur Beantwortung an die KI (Claude von Anthropic).</span></label>
  <label class="li cons"><input type="checkbox" id="wel-c2" ${c.age?"checked":""}><span class="small">Ich bin mindestens 16 Jahre alt – oder meine Eltern sind einverstanden.</span></label>
  <button type="button" class="btn sm ghost" data-act="open-privacy" style="width:fit-content">Datenschutz in einfachen Worten lesen</button>${nav()}`}
function welAreas(nav){const m=S.modules||{};const row=(k,t,d,x)=>`<label class="li cons"><input type="checkbox" data-area="${k}" ${m[k]?"checked":""}><span><b>${t}</b>${x?` <span class="chip">${x}</span>`:""}<br><span class="small muted">${d}</span></span></label>`;
  return`<h3 class="wel-h">Was möchtest du nutzen?</h3><p class="small muted">Tagesplan, Training, Essen und Kalender sind immer dabei. Wähle nur, was du wirklich brauchst – weniger ist mehr. Alles lässt sich später ändern.</p>
  ${row("school",situ()==="arbeit"?"Arbeit & Aufgaben":"Schule, Studium & Arbeit","Prüfungen, Präsentationen, Deadlines, Fokus-Timer")}
  ${row("goals","Lebensziele","Sprache, Instrument, Familie – die App plant Zeit dafür ein")}
  ${row("freetime","Freizeit schützen","Jeden Tag echte Pause, in der du nichts musst")}
  ${row("screen","Bildschirmzeit","Handy-Limits und Verlauf")}
  ${row("cycle","Periodentracker","Zyklus, Vorhersage, Tipps",has("cycle")?"":"Extra")}
  ${row("look","The Look","Stil-Beratung per Selfie",has("look")?"":"Extra")}
  <label class="li cons"><input type="checkbox" data-watch="1" ${P().noWatch?"":"checked"}><span><b>Ich habe eine Smartwatch oder Fitness-Uhr</b><br><span class="small muted">Ohne Uhr? Kein Problem: Schlaf rechnet die App aus Bett- und Aufstehzeit, Schritte zählt dein Handy oder du schätzt.</span></span></label>${nav()}`}
document.addEventListener("change",e=>{const t=e.target;if(!t)return;
  if(t.id==="wel-c1"||t.id==="wel-c2"){const a=$("#wel-c1"),b=$("#wel-c2");const ok=a&&b&&a.checked&&b.checked;const U=UI();
    const c={health:!!(a&&a.checked),age:!!(b&&b.checked)};if(ok){c.v=1;c.at=new Date().toISOString()}U.consent=ok?c:null;try{localStorage.setItem("change-ui",JSON.stringify(U))}catch(_){}if(S&&S.profile){S.profile.ui=Object.assign({},U);save()}}
  if(t.dataset&&t.dataset.watch){S.profile.noWatch=!t.checked;save()}
  if(t.dataset&&t.dataset.area){S.modules=Object.assign({},S.modules,{[t.dataset.area]:t.checked});save()}});
/* Bestehende Nutzer: einmalig nachfragen */
function consentBanner(){const U=UI();if(U.consent||!U.onboarded)return"";
  return`<div class="card cons-card"><b>Kurz bestätigen: Deine Daten</b><p class="small muted">Change speichert Gesundheitsangaben nur für deinen Plan – auf deinem Gerät, ohne Werbung und Tracking.</p>
  <label class="li cons"><input type="checkbox" id="wel-c1"><span class="small">Ich bin einverstanden, dass Change meine Gesundheitsangaben speichert und Coach-Fragen an die KI (Claude) gehen.</span></label>
  <label class="li cons"><input type="checkbox" id="wel-c2"><span class="small">Ich bin mindestens 16 – oder meine Eltern sind einverstanden.</span></label>
  <div class="row" style="gap:8px"><button class="btn sm primary" data-act="cons-ok">Bestätigen</button><button class="btn sm ghost" data-act="open-privacy">Mehr lesen</button></div></div>`}
/* Datenschutz in einfachen Worten */
function vPrivacy(){const app=!!window.KOMPASS_CONFIG;
  return`<div class="stack priv" style="gap:14px">${privFromWel?`<button class="btn primary" data-act="priv-back" style="width:fit-content">← Zurück zur Einrichtung</button>`:""}
  <p class="muted">Stand: ${MON[9]} 2026. Kurz gesagt: <b>Deine Daten gehören dir.</b> Change hat kein Benutzerkonto, zeigt keine Werbung, nutzt keine Tracking- oder Analyse-Dienste und verkauft nichts weiter.</p>
  <h3>Welche Daten?</h3><p class="small">Was du einträgst: Profil (Name, Alter, Grösse, Gewicht, Ziele), Tagesplan, Training, Mahlzeiten, Schlaf und weitere Werte, Termine, Aufgaben, Lebensziele, optional Zyklus, Bildschirmzeit und Fotos für Essens-Analyse, Prüfungs-Scan oder The Look.</p>
  <h3>Wo werden sie gespeichert?</h3><p class="small">${app?"In der App auf deinem Handy. Es gibt keinen Server, der deine Einträge sammelt.":"In deinem privaten Bereich dieses Claude-Artefakts (nur du siehst ihn) und als Kopie im Browser."} Fotos werden nicht gespeichert – nur das Ergebnis der Analyse.</p>
  <h3>Was geht an die KI?</h3><p class="small">Nur wenn du den Coach oder eine KI-Funktion nutzt: deine Frage, nötige Ausschnitte aus deinem Plan und ggf. das Foto gehen zur Beantwortung an Claude (Anthropic, USA)${app?" über den Server des App-Betreibers. Der Server speichert keine Inhalte, nur einen Zähler pro Tag gegen Missbrauch":""}. Anthropic verwendet API-Daten laut eigenen Bedingungen nicht zum Training. Ohne Coach funktioniert die App trotzdem.</p>
  <h3>Wofür?</h3><p class="small">Ausschliesslich, um deinen Tagesplan, Training, Essen und Lernen zu berechnen. Gesundheitsangaben nutzt die App nur mit deiner ausdrücklichen Einwilligung, die du jederzeit widerrufen kannst (Daten löschen).</p>
  <h3>Kinder und Jugendliche</h3><p class="small">Unter 16 Jahren bitte nur mit Einverständnis der Eltern. Die App gibt Jugendlichen keine Diätziele unter dem Energiebedarf.</p>
  <h3>Gesundheit</h3><p class="small">Change ist kein Medizinprodukt und ersetzt keine ärztliche Beratung. Bei Warnzeichen zeigt die App Notrufnummern (144 · 112, Dargebotene Hand 143).</p>
  <h3>Käufe</h3><p class="small">Käufe laufen über App Store, Google Play oder Stripe. Change erhält dabei keine Zahlungsdaten, nur die Bestätigung, welches Extra freigeschaltet ist.</p>
  <h3>Deine Rechte</h3><p class="small">Auskunft, Kopie (Export), Berichtigung und Löschung kannst du direkt in der App selbst ausüben – siehe unten. ${PRIV_CONTACT?"Kontakt: "+esc(PRIV_CONTACT)+".":""} Du kannst dich bei einer Aufsichtsbehörde beschweren (Schweiz: EDÖB, edoeb.admin.ch).</p>
  ${vDataControls()}</div>`}
function vDataControls(){const last=S&&S.profile&&S.profile.lastExport;
  return`<div class="card stack" style="gap:10px"><h3>Deine Daten</h3>
   <p class="small muted">${last?"Letzte Sicherung: "+esc(dshort(parseISO(last))):"Noch keine Sicherung. Tipp: einmal im Monat exportieren – dann ist beim Handywechsel nichts verloren."}</p>
   <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn primary" data-act="data-export">Exportieren</button><label class="btn" for="imp-in">Importieren</label><input id="imp-in" type="file" accept="application/json,.json" hidden></div>
   <div id="exp-out"></div>
   ${dataDelAsk?`<div class="alert warn"><div><h3>Wirklich alles löschen?</h3><p class="small">Profil, Einträge, Einstellungen und Freischaltungen auf diesem Gerät werden gelöscht. Das kann man nicht rückgängig machen.</p><div class="row" style="gap:8px;margin-top:8px"><button class="btn sm" style="background:var(--bad,#d33);color:#fff" data-act="data-delete-yes">Ja, alles löschen</button><button class="btn sm ghost" data-act="data-delete-no">Abbrechen</button></div></div></div>`:`<button class="btn sm ghost" data-act="data-delete" style="width:fit-content;color:var(--bad,#d33)">Alle Daten löschen</button>`}</div>`}
let dataDelAsk=false,privFromWel=false;
function dshort(d){return d.getDate()+". "+MON[d.getMonth()]+" "+d.getFullYear()}
async function dataExport(){if(!S)return;const data={app:"Change",format:1,exported:new Date().toISOString(),state:S,ui:UI(),ent:ENT};
  const txt=JSON.stringify(data);const name="change-sicherung-"+iso(today())+".json";
  S.profile.lastExport=iso(today());save();
  /* claude.ai: Datei über die downloads-Fähigkeit anbieten (der Viewer bestätigt) */
  if(!window.KOMPASS_CONFIG&&window.claude&&window.claude.use){try{const dl=await claude.use("downloads");if(dl){await dl.save({filename:name,data:new Blob([txt],{type:"application/json"})});toast("Sicherung gespeichert");rerenderPriv();return}}catch(e){if(e&&e.code==="declined")return}}
  try{const file=new File([txt],name,{type:"application/json"});if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:"Change – Sicherung"});toast("Sicherung erstellt");rerenderPriv();return}}catch(e){if(e&&e.name==="AbortError")return}
  try{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([txt],{type:"application/json"}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000)}catch(e){}
  const o=$("#exp-out");if(o)o.innerHTML=`<p class="small muted">Falls kein Download startet: Text kopieren und in einer Notiz sichern.</p><textarea readonly rows="4" style="width:100%;font-size:11px" onfocus="this.select()">${esc(txt)}</textarea>`;
  toast("Sicherung erstellt")}
function dataImport(file){const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(String(r.result));
    if(!d||d.app!=="Change"||!d.state||!d.state.profile){toast("Das ist keine Change-Sicherung.");return}
    const clean=o=>{if(Array.isArray(o))return o.map(clean);if(o&&typeof o==="object"){const r={};for(const k of Object.keys(o)){const v=o[k];r[k]=(/^(id|linkedEvent|tid|hid|recipe|exam)$/.test(k)&&typeof v==="string")?v.replace(/[^\w-]/g,""):clean(v)}return r}return o};
    S=normalize(clean(d.state));S.demo=false;S.savedAt=Date.now();
    if(d.ui){Object.assign(UI(),d.ui);try{localStorage.setItem("change-ui",JSON.stringify(UI()))}catch(e){}if(window.applyUI)applyUI()}
    if(d.ent&&d.ent.items){ENT={items:{},token:typeof d.ent.token==="string"?d.ent.token:""};Object.keys(d.ent.items).forEach(k=>{if(PRODUCTS[k])ENT.items[k]={src:"code"}});try{localStorage.setItem("change-ent",JSON.stringify(ENT))}catch(e){}}
    flush();closeSheet();render();toast("Sicherung geladen");try{celebrate()}catch(e){}}catch(e){toast("Datei konnte nicht gelesen werden.")}};r.readAsText(file)}
async function dataDeleteAll(){window.__changeWipe=true;clearTimeout(saveTimer);saveTimer=null;try{["kompass-state","change-ui","change-ent","change-qi","change-device"].forEach(k=>localStorage.removeItem(k))}catch(e){}
  try{if(store.mode==="db"&&store.ref){if(store.ref.delete)await store.ref.delete();else await store.ref.set({deleted:true,savedAt:Date.now()})}}catch(e){}
  location.reload()}
function rerenderPriv(){if(sheetOpen==="privacy"){const b=$("#sheet-body");if(b){const st=b.scrollTop;b.innerHTML=vPrivacy();b.scrollTop=st;bindImp()}}}
function bindImp(){const i=$("#imp-in");if(i&&!i._b){i._b=1;i.addEventListener("change",()=>{if(i.files&&i.files[0])dataImport(i.files[0])})}}
/* Wissenschaft hinter Change – transparent, mit Quellen */
const SCI=[
 ["Energiebedarf","Grundumsatz nach Mifflin-St Jeor, mal Aktivität. Untergrenze: genügend Energie für Training und Wachstum (Energieverfügbarkeit, REDs).","Mifflin MD et al. (1990) Am J Clin Nutr 51:241 · Mountjoy M et al. (2023) IOC-Konsens REDs, Br J Sports Med 57:1073"],
 ["Protein","1,2–2,0 g pro kg Körpergewicht je nach Training, verteilt auf den Tag.","Jäger R et al. (2017) ISSN Position Stand, J Int Soc Sports Nutr 14:20"],
 ["Trainingsintensität","Etwa 80 % locker, 20 % intensiv – bewährt im Ausdauersport. Puls-Zonen aus der maximalen Herzfrequenz (Tanaka).","Seiler S (2010) Int J Sports Physiol Perform 5:276 · Tanaka H et al. (2001) J Am Coll Cardiol 37:153"],
 ["Belastung steuern","Gefühlte Anstrengung × Dauer (sRPE). Plötzliche Sprünge in der Belastung werden gebremst – als grober Hinweis, nicht als exakte Verletzungsvorhersage.","Foster C et al. (2001) J Strength Cond Res 15:109 · Gabbett TJ (2016) Br J Sports Med 50:273 · Impellizzeri FM et al. (2020) Int J Sports Physiol Perform 15:907"],
 ["Schlaf","Schlafbedarf nach Alter: Jugendliche 8–10 h, Erwachsene 7–9 h. Bettzeit wird rückwärts von der Aufstehzeit geplant.","Hirshkowitz M et al. (2015) Sleep Health 1:40"],
 ["Bewegung im Alltag","Kinder/Jugendliche täglich 60 Min. aktiv, Erwachsene 150–300 Min. pro Woche plus Kraft 2×.","Bull FC et al. (2020) WHO-Richtlinien, Br J Sports Med 54:1451"],
 ["Lernen","Verteilt wiederholen (7, 4, 2, 1 Tag vor der Prüfung) und sich selbst abfragen statt nur lesen.","Cepeda NJ et al. (2006) Psychol Bull 132:354 · Roediger HL & Karpicke JD (2006) Psychol Sci 17:249"],
 ["Gewohnheiten & Ziele","Feste Wenn-dann-Pläne und kleine tägliche Schritte. Gewohnheiten brauchen im Schnitt rund 2 Monate.","Gollwitzer PM & Sheeran P (2006) Adv Exp Soc Psychol 38:69 · Lally P et al. (2010) Eur J Soc Psychol 40:998"],
 ["Zyklus","Vorhersage aus deinen eigenen letzten Zyklen; normale Länge schwankt stark (etwa 21–35 Tage).","Bull JR et al. (2019) npj Digit Med 2:83"],
 ["Essen per Foto","Schätzung durch KI – kann deutlich daneben liegen, daher mit Spanne angezeigt und jederzeit korrigierbar.",""]];
function vScience(){return`<div class="stack" style="gap:12px"><p class="muted">So rechnet Change – und worauf das beruht. Die App ersetzt keine ärztliche oder trainerische Betreuung, macht aber gute Gewohnheiten einfach.</p>
  ${SCI.map(([t,d,q])=>`<div class="card sci"><h3>${t}</h3><p class="small">${d}</p>${q?`<p class="small muted sci-q">${esc(q)}</p>`:""}</div>`).join("")}</div>`}
document.addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(!b)return;const a=b.dataset.act;
  if(a==="open-privacy"){privFromWel=sheetOpen==="welcome";openSheet("privacy");bindImp()}else if(a==="priv-back"){privFromWel=false;openSheet("welcome")}
  else if(a==="open-science")openSheet("science");
  else if(a==="data-export")dataExport();
  else if(a==="data-delete"){dataDelAsk=true;rerenderPriv()}else if(a==="data-delete-no"){dataDelAsk=false;rerenderPriv()}else if(a==="data-delete-yes")dataDeleteAll();
  else if(a==="cons-ok"){if(!UI().consent){toast("Bitte beide Punkte bestätigen.");return}render();toast("Danke!")}});
function trustLinks(){return`<div class="section"><div class="stack" style="gap:8px">
  <button type="button" class="snd" data-act="open-privacy"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/></svg></span><span><b>Datenschutz & deine Daten</b><small>Exportieren, importieren, löschen</small></span><span class="small" style="font-weight:700;color:var(--accent)">Öffnen</span></button>
  <button type="button" class="snd" data-act="open-science"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v6L4.5 19A1.5 1.5 0 0 0 6 21h12a1.5 1.5 0 0 0 1.5-2L14 9V3"/></svg></span><span><b>Wissenschaft hinter Change</b><small>Wie die App rechnet – mit Quellen</small></span><span class="small" style="font-weight:700;color:var(--accent)">Öffnen</span></button></div></div>`}
