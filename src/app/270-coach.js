/* ============ Coach ============ */
function context(){
  const d=today();const p=P();const t=targets(d);const e=eaten(d);const rd=readiness(d);
  const h7=[...Array(7)].map((_,i)=>{const di=iso(addDays(d,-6+i));const x=S.health[di];return x?`${di}: Schlaf ${x.sleep??"-"}h, Ruhepuls ${x.rhr??"-"}, HRV ${x.hrv??"-"}, Schritte ${x.steps??"-"}, Energie ${x.energy??"-"}/5`:null}).filter(Boolean).join("\n");
  const tl=timeline(d).map(i=>fmt(i.t)+" "+i.title).join("; ");
  const di=dayInfo(d);
  return `Du bist der Coach in der App "Change" (Slogan: "You can do it"), ein persönlicher Lebens-Coach (Gesundheit, Triathlon, Ernährung, Schlaf, Schule). Antworte auf Deutsch (Schweizer Schreibweise ohne ß), freundlich, konkret, kurz (max. ~150 Wörter), mit klaren nächsten Schritten. Stütze dich auf aktuelle Sport-, Ernährungs- und Schlafwissenschaft. Keine Diagnosen; bei Warnzeichen (Brustschmerz, Fieber, anhaltende Erschöpfung, Essstörungs-Anzeichen) zu ärztlicher Abklärung raten. Fördere nie extreme Diäten.
Jetzt: ${dlong(d)}, ${fmt(nowMin())} Uhr.
Person: ${p.name||"(ohne Name)"}, Lebenssituation: ${SITU[situ()]}, ${age()} J., ${p.sex}, ${p.heightCm} cm, ${p.weightKg} kg, Ziel Gewicht: ${p.goal}. Ort: ${p.city||"-"}; Arbeit: ${p.workPlace||"-"}; Schule: ${p.schoolPlace||"-"}.
Heute: ${di.type}${di.start?" "+di.start+"–"+di.end:""}. Aufstehen ${wakeFor(today())}${p.smartAlarm?' (smarter Wecker)':''}, unterwegs mit ${MODES[p.commuteMode||'oev']}, Wetter: ${WX&&WX.current?WXC(WX.current.weather_code)[0]+' '+Math.round(WX.current.temperature_2m)+'°':'unbekannt'}, Bettzeit ${fmt(bedtimeMin())}, Schlafbedarf ${sleepNeedH()} h.
Tagesplan: ${tl}
Training heute: ${sessionsFor(d).map(s=>s.title+" "+s.min+"min ("+s.detail+")").join(" | ")}. Phase: ${weekInfo(d).phase}. Trainingsmodus: ${p.mode==='triathlon'?'Sprint-Triathlon '+p.raceName+' am '+p.raceDate+', '+p.weeklyHours+' h/Woche':p.mode==='sport'?'Sportart '+(SPORTS[p.sport]||SPORTS.andere).n+(p.raceDate?', Wettkampf '+p.raceDate:''):'Allgemein fitter werden, Ziele: '+(p.goals||[]).map(g=>GOALS[g]).join(', ')}; Niveau ${p.level}; Trainingstage ${(p.trainDays||[]).map(x=>WD[x]).join(' ')}.\nGewichtsziel: ${p.targetWeight?p.targetWeight+' kg bis '+(p.targetDate||'offen')+' (Tagesanpassung '+weightPlan().adj+' kcal)':'kein Zielgewicht'}.
Ernährung heute: Ziel ${t.kcal} kcal, Protein ${t.protein} g, KH ${t.carbs} g, Fett ${t.fat} g. Gegessen: ${e.kcal} kcal, ${e.p} g Protein (${mealsOf(d).map(m=>m.name).join(", ")||"nichts"}).
Tagesform: ${rd?rd.score+"/100":"unbekannt"}. Warnungen: ${warnings(d).map(w=>w.t).join("; ")||"keine"}.
Gesundheitswerte letzte 7 Tage:\n${h7||"keine"}
Offene Aufgaben: ${S.tasks.filter(x=>!x.done).map(x=>`${x.title} (${x.kind}, fällig ${x.due}, ${x.mins} min)`).join("; ")||"keine"}.
Lebensziele: ${(S.goals||[]).filter(g=>!g.done).map(g=>`${g.title} (${g.current||'?'} → ${g.target||'?'}, bis ${g.due||'offen'}, ${g.minPerWeek} min/Woche, diese Woche ${goalWeekMin(g)} min)`).join('; ')||'keine'}.\n${mod('cycle')&&!cycleStats().none?'Zyklus: Tag '+cycleStats().day+', '+cycleStats().phase+'.\n':''}${mod('screen')?'Bildschirmzeit gestern: '+((scr().log[iso(addDays(today(),-1))]||{}).total??'?')+' min, Limit '+scr().limits.total+' min.\n':''}Ernährung/Gesundheit: ${dietNote()||'keine Angaben'}. Lagebericht heute: ${reportOf(today())?reportOf(today()).text+' → '+reportOf(today()).res.ampel+', Training '+reportOf(today()).res.training:'noch keiner'}.\nMesswerte: ${mets().map(m=>{const s=mSeries(m);return s.length?m.name+' '+s.slice(-3).map(x=>mFmt(m,x.v)).join('→'):''}).filter(Boolean).join('; ')||'keine'}.\nSchwerpunkte: ${(P().focus||[]).map(k=>(FOCI[k]||[k])[0]).join(', ')||'keine'}. Eigene Tagesziele heute: ${trk().map(x=>x.name+' '+tVal(x,today())+'/'+(x.dir==='max'?'max ':'')+x.target+' '+x.unit+(x.period==='woche'?' pro Woche':'')).join('; ')||'keine'}.\nWichtige Termine (7 Tage): ${upcomingEvents(7).map(e=>e.date+' '+(e.time||'')+' '+e.title+' ('+(EVT[e.type]||EVT.termin)[0]+')').join('; ')||'keine'}.\nEigene Routinen: ${(S.habits||[]).map(h=>h.time+" "+h.title).join("; ")||"keine"}.
Wenn die Person Änderungen am Trainingsplan bespricht, mach konkrete Vorschläge (Tag, Dauer, Übungen) und sag am Ende, dass sie mit dem Knopf „In den Trainingsplan übernehmen“ alles einfügen kann. Du kannst keine Live-Daten (Restaurants, ÖV, Wetter) abrufen; wenn danach gefragt wird, gib allgemeine Empfehlungen und verweise auf die Links in der App.`;
}
async function ask(q){
  if(!sampleFn||coachBusy||!q.trim())return;
  if(sheetOpen!=="coach")openSheet("coach");
  chat.push({role:"user",content:q.trim()});chat.push({role:"assistant",content:"…"});coachBusy=true;qiFromText(q,"coach");
  $("#sheet-body").innerHTML=vCoach();scrollChat();
  const msgs=[{role:"user",content:context()+"\n\n(Kontext Ende. Bestätige nicht, antworte direkt auf die folgenden Nachrichten.)"},{role:"assistant",content:"Verstanden."},...chat.slice(0,-1).slice(-12)];
  ctrl=new AbortController();
  try{
    const res=await sampleFn(msgs,{signal:ctrl.signal,cache:false,onText:({text})=>{chat[chat.length-1].content=text;/* Live-Anzeige übernimmt 307 */}});
    chat[chat.length-1].content=res.text;
  }catch(e){
    chat[chat.length-1].content=e&&e.code==="not_granted"?"Der Coach braucht deine Erlaubnis. Öffne die Berechtigungen des Artefakts und erlaube „Claude fragen“.":e&&e.code==="rate_limited"?(e.text||"Kurz Pause – zu viele Anfragen. Versuch es in einer Minute nochmal."):(e&&e.text)||"Das hat nicht geklappt. Versuch es nochmal.";
  }
  coachBusy=false;ctrl=null;if(sheetOpen==="coach"){$("#sheet-body").innerHTML=vCoach();scrollChat()}
}
function scrollChat(){const b=$("#sheet-body");if(b)b.scrollTop=b.scrollHeight}
async function estimateMeal(name){
  if(!sampleFn)return null;
  try{const r=await sampleFn.json(`Schätze Energie und Protein dieser Mahlzeit für eine typische Portion in der Schweiz/Deutschland: "${name}". Antworte nur als JSON {"kcal": Zahl, "protein": Zahl in Gramm}.`,{modelTier:"quick"});
    if(r&&r.kcal>0)return{kcal:Math.round(r.kcal),p:Math.round(r.protein||0)}}catch(e){}
  return null;
}

