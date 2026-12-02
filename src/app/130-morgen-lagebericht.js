/* ============ Morgen-Lagebericht ============ */
const MOODS=["Mir geht's gut","Müde","Halsweh","Kopfweh","Erkältet","Schmerzen im Bein","Rücken tut weh","Gestresst","Bauchweh","Schlecht geschlafen"];
let repBusy=false;let repDraft="";
function reportOf(d){return(S.reports||{})[iso(d)]}
function fallbackTriage(t){const x=t.toLowerCase();
  if(/brust.*schmerz|atemnot|kaum luft|ohnmacht|lähmung|sprachstörung|starke blutung|suizid|umbringen|nicht mehr leben/.test(x))return{ampel:"rot",zusammenfassung:"Das klingt nach etwas, das sofort ärztlich angeschaut werden muss.",was_tun:["Notruf 144 (Schweiz) oder 112 (EU) wählen","Nicht allein bleiben, jemandem Bescheid sagen"],training:"pause",notfall:true,apotheke:false,arzt:"sofort"};
  if(/fieber|grippe|gliederschmerz|husten|schüttelfrost/.test(x))return{ampel:"gelb",zusammenfassung:"Symptome unterhalb des Halses oder Fieber: heute kein Training.",was_tun:["Viel trinken, ausruhen, früh schlafen","Fieber messen","Wenn Fieber über 39 °C oder länger als 3 Tage: ärztlich abklären"],training:"pause",apotheke:true,arzt:"wenn es schlimmer wird"};
  if(/hals|schnupfen|nase|erkält/.test(x))return{ampel:"gelb",zusammenfassung:"Leichte Erkältung über dem Hals: höchstens locker bewegen.",was_tun:["Warmer Tee, viel trinken","Lutschtabletten aus der Apotheke können helfen","Training nur locker, kein Intervall"],training:"locker",apotheke:true};
  if(/schmerz|tut weh|verletz|zerr|knie|bein|fuss|rücken/.test(x))return{ampel:"gelb",zusammenfassung:"Schmerzen: betroffene Stelle heute schonen.",was_tun:["Nicht in den Schmerz hinein trainieren","Bei Schwellung kühlen und hochlagern","Hält es mehr als ein paar Tage an oder wird stärker: ärztlich oder physiotherapeutisch abklären"],training:"locker",apotheke:false};
  if(/stress|angst|überfordert|traurig/.test(x))return{ampel:"gelb",zusammenfassung:"Stress ist ein echtes Signal deines Körpers.",was_tun:["10 Minuten draussen gehen","4 s einatmen, 6 s ausatmen, 5 Minuten lang","Mit jemandem reden, dem du vertraust"],training:"locker",apotheke:false};
  return{ampel:"gruen",zusammenfassung:"Schön! Der Tag läuft wie geplant.",was_tun:["Trinken nicht vergessen","Tageslicht am Morgen"],training:"normal",apotheke:false}}
async function submitReport(text){
  text=String(text||"").trim();if(!text)return;ensureOwn();repBusy=true;render();
  const d=today();const p=P();let res=null;
  if(sampleFn){
    const prompt=`Du bist ein vorsichtiger Gesundheits-Coach (keine Ärztin). Eine Person gibt ihren Morgen-Lagebericht. Schätze die Lage nach aktuellem medizinischem und sportwissenschaftlichem Wissen ein (z. B. "Neck-Check": Symptome nur über dem Hals → locker möglich; Fieber/Symptome unter dem Hals → kein Training; Schmerz-Regeln; Stress). Keine Diagnosen, keine verschreibungspflichtigen Medikamente, keine Dosierungen. Rezeptfreie Hilfen höchstens allgemein nennen ("in der Apotheke beraten lassen").
Wichtig: Du stellst KEINE Diagnose, nennst keine Krankheit als Vermutung, empfiehlst keine verschreibungspflichtigen Medikamente und keine Dosierungen. Es geht nur darum, wie die Person ihren Tag, ihr Training und ihr Essen sinnvoll anpasst (allgemeines Wohlbefinden). Bei Unsicherheit: ärztlich abklären lassen.
Bei Warnzeichen (Brustschmerz, Atemnot, Lähmung, Sprachstörung, starke Blutung, Bewusstlosigkeit, sehr hohes Fieber, Suizidgedanken) → ampel "rot", notfall true, Notruf 144 (Schweiz) / 112 (EU); bei Suizidgedanken zusätzlich "Die Dargebotene Hand 143 (Schweiz)" nennen und warm reagieren.
Person: ${age()} Jahre, ${p.sex}. ${dietNote()?"Bekannt: "+dietNote()+".":""} Heute geplant: ${baseSessions(d).map(s=>s.title+" "+s.min+" min").join(", ")}; ${eventsOn(d).map(e=>e.title).join(", ")||"keine besonderen Termine"}. Letzte Nacht Schlaf: ${hval(iso(d),"sleep")??hval(iso(addDays(d,-1)),"sleep")??"?"} h.
Lagebericht: "${text.replace(/"/g,"'")}"
Antworte NUR als JSON: {"ampel":"gruen"|"gelb"|"rot","zusammenfassung": 1–2 warme Sätze,"was_tun":[3–5 konkrete Punkte],"training":"normal"|"locker"|"pause","essen_tipp": 1 Satz,"arzt": "" oder wann ärztlich abklären,"notfall": true|false,"apotheke": true|false,"wissen": 1 Satz, worauf die Empfehlung beruht}`;
    try{res=await sampleFn.json(prompt,{cache:false})}catch(e){res=null}
  }
  if(!res||!res.ampel)res=Object.assign(fallbackTriage(text),{offline:!sampleFn});
  S.reports=S.reports||{};S.reports[iso(d)]={text,res,at:fmt(nowMin())};repBusy=false;repDraft="";commit();
}
function reportCard(){
  const d=today();const r=reportOf(d);const p=P();const place=p.home||p.city;
  if(repBusy)return`<div class="section"><div class="card"><p class="small muted pulse">Die App schaut sich deinen Lagebericht an…</p></div></div>`;
  if(!r)return`<div class="section"><form data-form="report" class="card stack" style="gap:10px"><h2>Wie geht es dir heute?</h2>
   <div class="row" style="gap:6px">${MOODS.map(m=>`<button type="button" class="btn sm" data-act="mood" data-v="${esc(m)}">${esc(m)}</button>`).join("")}</div>
   <div class="f"><label for="rep-t" class="sr">Dein Lagebericht</label><textarea id="rep-t" name="text" rows="2" placeholder="z. B. Gut geschlafen, aber leichtes Halsweh und das linke Knie zieht beim Treppensteigen.">${esc(repDraft)}</textarea></div>
   <div class="row"><button class="btn primary" type="submit">Lagebericht abgeben</button><span class="small muted">Die App passt Training und Tag an.</span></div></form></div>`;
  const x=r.res;const col={gruen:"ok",gelb:"warn",rot:"bad"}[x.ampel]||"info";
  return`<div class="section"><div class="alert ${col}"><div class="stack" style="gap:8px">
   <div class="row" style="justify-content:space-between"><h3>Lagebericht ${esc(r.at||"")}</h3><span class="chip ${col}">${x.ampel==="gruen"?"Alles gut":x.ampel==="gelb"?"Achtsam sein":"Bitte handeln"}</span></div>
   <p class="small muted">„${esc(r.text)}“</p>
   ${x.notfall?`<div class="card" style="background:var(--bad-soft);border-color:transparent"><b>Notruf: 144 (Schweiz) · 112 (EU)</b><p class="small">Bei Suizidgedanken: Die Dargebotene Hand, Telefon 143 (Schweiz), rund um die Uhr.</p></div>`:""}
   <p>${esc(x.zusammenfassung||"")}</p>
   ${(x.was_tun||[]).length?`<ul class="small" style="margin:0;padding-left:18px">${x.was_tun.map(w=>`<li>${esc(w)}</li>`).join("")}</ul>`:""}
   <p class="small"><b>Training heute:</b> ${x.training==="pause"?"Pause – die App hat die Einheit gestrichen.":x.training==="locker"?"Nur locker – die App hat die Einheit halbiert und auf Zone 1–2 gesetzt.":"wie geplant."}</p>
   ${x.essen_tipp?`<p class="small"><b>Essen:</b> ${esc(x.essen_tipp)}</p>`:""}
   ${x.arzt?`<p class="small"><b>Ärztlich abklären:</b> ${esc(x.arzt)}</p>`:""}
   ${x.wissen?`<p class="small muted">${esc(x.wissen)}</p>`:""}
   ${x.ampel!=="gruen"||x.apotheke?`<div class="row" style="gap:8px">${x.apotheke||x.ampel!=="gruen"?`<a class="btn sm" href="${esc(mapsSearch("Apotheke",place?"in der Nähe von "+place:"in der Nähe"))}" target="_blank" rel="noopener">Apotheke in der Nähe ↗</a>`:""}${x.ampel!=="gruen"?`<a class="btn sm" href="${esc(mapsSearch("Hausarzt Notfallpraxis",place?"in der Nähe von "+place:"in der Nähe"))}" target="_blank" rel="noopener">Arztpraxis ↗</a>`:""}</div>`:""}
   <p class="small muted">Die App ersetzt keine ärztliche Beratung. Die Einschätzung beruht auf allgemeinem medizinischem Wissen, nicht auf einer Untersuchung.${x.offline?" (Einfache Einschätzung ohne Coach.)":""}</p>
   <div><button class="btn sm ghost" data-act="report-redo">Neuen Lagebericht abgeben</button></div>
  </div></div></div>`;
}

