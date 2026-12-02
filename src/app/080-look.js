/* ============ Look ============ */
const LOOKF={haare:"Haare & Frisuren",makeup:"Make-up",schmuck:"Schmuck & Accessoires",farben:"Farben",outfit:"Outfit",brille:"Brillen"};
const LOOKO={alltag:"Alltag",schule:"Schule / Arbeit",vortrag:"Vortrag / Prüfung",party:"Party / Ausgang",sport:"Sport"};
let lookSt={status:"idle"};
function lk(){S.look=S.look||{focus:["haare","makeup","schmuck","farben"],occasion:"alltag",result:null,date:""};return S.look}
async function onLookPhoto(ev){
  const file=ev.target.files&&ev.target.files[0];if(!file||!sampleFn)return;const L=lk();
  let blob;try{blob=await shrink(file)}catch(e){blob=file}
  if(lookSt.url)URL.revokeObjectURL(lookSt.url);lookSt={status:"busy",url:URL.createObjectURL(blob)};render();
  const nextEv=upcomingEvents(7).find(e=>["vortrag","bewerbung","fest"].includes(e.type));
  const prompt=`Du bist eine einfühlsame, professionelle Stilberaterin (Haare, Make-up, Schmuck, Farben). Schau dir das Foto der Person an und gib persönliche Empfehlungen, die ihre Merkmale betonen.
Regeln: Immer freundlich und stärkenorientiert. Bewerte nie Attraktivität, Gewicht, Körperform oder Hautprobleme negativ und schlage keine Veränderungen am Körper vor. Keine Vermutungen zu Herkunft oder Ethnie. Alter: ${age()} Jahre${age()<18?" (altersgerecht, natürlich, wenig Make-up)":""}. Wenn das Gesicht nicht gut erkennbar ist, sag das in "hinweis".
Bereiche: ${L.focus.map(f=>LOOKF[f]).join(", ")}. Anlass: ${LOOKO[L.occasion]}.${nextEv?` Demnächst: ${(EVT[nextEv.type]||EVT.termin)[0]} "${nextEv.title}" am ${nextEv.date}.`:""}
Antworte NUR als JSON:
{"hinweis": "" oder kurzer Hinweis zur Fotoqualität,
 "merkmale": {"gesichtsform": z. B. "oval", "farbtyp": z. B. "Sommer (kühl, gedämpft)", "kurz": 1 Satz, was besonders schön betont werden kann},
 "farben": {"passen": [{"name": "Salbeigrün", "hex": "#9CAF88"}] (6 Stück), "eher_nicht": [{"name": "...", "hex": "#..."}] (3 Stück)},
 "haare": [{"titel": "...", "warum": "..."}] (3, nur falls gewählt sonst []),
 "makeup": [{"titel": "...", "warum": "..."}] (3, nur falls gewählt),
 "schmuck": [{"titel": "...", "warum": "..."}] (3, nur falls gewählt),
 "outfit": [{"titel": "...", "warum": "..."}] (3, nur falls gewählt),
 "brille": [{"titel": "...", "warum": "..."}] (2, nur falls gewählt),
 "anlass": 2 Sätze für den Anlass}`;
  try{const r=await sampleFn.json(prompt,{images:[blob],cache:false});
    ensureOwn();const L2=lk();L2.result=r;L2.date=iso(today());lookSt={status:"done",url:lookSt.url};commit();}
  catch(err){const c=err&&err.code;lookSt={status:"error",url:lookSt.url,err:c==="not_granted"?"Für die Analyse braucht die App deine Erlaubnis, Bilder an Claude zu senden.":c==="rate_limited"?"Kurz Pause, zu viele Anfragen.":"Die Analyse hat nicht geklappt. Versuch ein helles Foto von vorne, ohne Filter."};render()}
}
function swatches(arr){return`<div class="sw">${(arr||[]).map(c=>{const hx=/^#[0-9a-f]{3,8}$/i.test(c.hex||"")?c.hex:"#999";return`<div class="swi"><i style="background:${hx}"></i><span class="small">${esc(c.name||"")}</span></div>`}).join("")}</div>`}
function recList(title,arr){if(!arr||!arr.length)return"";return`<div class="card stack" style="gap:6px"><h3>${title}</h3><div class="list">${arr.map(x=>`<div class="li" style="grid-template-columns:1fr;padding:8px 0"><div class="main"><b>${esc(x.titel)}</b><span class="small muted">${esc(x.warum||"")}</span></div></div>`).join("")}</div></div>`}
function vLook(){
  const L=lk();const r=L.result;const m=r&&r.merkmale||{};
  return`<div class="hero" style="margin-top:14px"><span class="label">The Look</span><h1>Was zu dir passt</h1>
  <p class="muted">Ein Foto von dir, und die App schlägt Frisuren, Make-up, Schmuck und Farben vor, die deine Merkmale betonen.</p></div>
  <div class="section"><div class="card stack" style="gap:12px">
   ${photoCap?"":`<p class="small muted">Die Foto-Analyse funktioniert in der Change-App auf claude.ai, sobald du erlaubst, dass Bilder an Claude gesendet werden.</p>`}
   <div class="f"><span class="flabel">Was interessiert dich?</span><div class="days wide">${Object.entries(LOOKF).map(([k,v])=>`<label><input type="checkbox" data-act="look-focus" value="${k}" ${L.focus.includes(k)?"checked":""}><span>${v}</span></label>`).join("")}</div></div>
   <div class="f"><label for="look-occ">Anlass</label><select id="look-occ">${Object.entries(LOOKO).map(([k,v])=>`<option value="${k}" ${L.occasion===k?"selected":""}>${v}</option>`).join("")}</select></div>
   ${lookSt.status==="busy"?`<img class="photo-prev" src="${lookSt.url}" alt="Dein Foto"><p class="small muted pulse">Die App schaut sich deinen Typ an… (10–40 s)</p>`:
   `<div><label class="btn primary" for="look-in">${CAM} Foto von dir</label><input id="look-in" type="file" accept="image/*" hidden ${photoCap?"":"disabled"}></div>
   <p class="small muted">Tipp: Tageslicht, von vorne, Haare offen, ohne Filter. Das Foto wird nicht gespeichert, nur die Empfehlungen.</p>`}
   ${lookSt.status==="error"?`<div class="alert warn"><div><p class="small">${esc(lookSt.err)}</p></div></div>`:""}
  </div></div>
  ${r?`<div class="section"><div class="section-h"><h2>Deine Empfehlungen</h2><span class="small muted">${esc(LOOKO[L.occasion]||"")} · ${esc((L.date||"").split("-").reverse().join("."))}</span></div>
   <div class="stack">
   ${r.hinweis?`<div class="alert warn"><div><p class="small">${esc(r.hinweis)}</p></div></div>`:""}
   <div class="card stack" style="gap:8px"><div class="row" style="gap:6px">${m.gesichtsform?`<span class="chip">Gesichtsform: ${esc(m.gesichtsform)}</span>`:""}${m.farbtyp?`<span class="chip">Farbtyp: ${esc(m.farbtyp)}</span>`:""}</div>${m.kurz?`<p>${esc(m.kurz)}</p>`:""}</div>
   ${r.farben?`<div class="card stack" style="gap:10px"><h3>Deine Farben</h3>${swatches(r.farben.passen)}${r.farben.eher_nicht&&r.farben.eher_nicht.length?`<span class="label">Eher sparsam einsetzen</span>${swatches(r.farben.eher_nicht)}`:""}</div>`:""}
   ${recList("Haare & Frisuren",r.haare)}${recList("Make-up",r.makeup)}${recList("Schmuck & Accessoires",r.schmuck)}${recList("Outfit",r.outfit)}${recList("Brillen",r.brille)}
   ${r.anlass?`<div class="alert info"><div><h3>Für: ${esc(LOOKO[L.occasion]||"")}</h3><p class="small">${esc(r.anlass)}</p></div></div>`:""}
   </div></div>`:""}
  <p class="foot">Stilberatung ist Geschmackssache. Die Vorschläge sollen Ideen geben, nicht vorschreiben. Du bist gut, wie du bist.</p>`;
}

