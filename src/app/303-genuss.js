/* ============ Mehr Optionen: auch Pizza, Döner & Co. – ehrlich gekennzeichnet ============ */
/* Alles ist erlaubt, nichts wird verboten. Bei jeder Genuss-Option steht neutral und sachlich:
   wie viel vom Tagesbudget sie braucht, was danach übrig bleibt, wie sie sich vor dem Training anfühlt,
   was bei häufigem Essen passiert – und eine leichtere Variante mit weniger kcal.
   Werte: typische Portionen (Schweizer/Deutsche Nährwerttabellen, Herstellerangaben), gerundet. */
const TREATS=[
 {slots:["Mittagessen","Abendessen"],e:"🍕",n:"Pizza Margherita (ganz)",kcal:850,p:34,fat:30,salt:5,light:{n:"Halbe Pizza + grosser Salat",kcal:520,p:20}},
 {slots:["Mittagessen","Abendessen"],e:"🥙",n:"Döner Kebab im Brot",kcal:700,p:35,fat:32,salt:4.5,light:{n:"Döner-Teller mit viel Salat, Joghurtsauce, ohne Pommes",kcal:500,p:38}},
 {slots:["Mittagessen","Abendessen"],e:"🍔",n:"Burger, mittlere Pommes & Cola",kcal:1050,p:30,fat:45,salt:4,light:{n:"Burger + Beilagensalat + Wasser",kcal:560,p:28}},
 {slots:["Mittagessen","Abendessen","Snack"],e:"🍟",n:"Grosse Portion Pommes mit Mayo",kcal:650,p:7,fat:38,salt:2.5,light:{n:"Kleine Pommes ohne Mayo",kcal:250,p:3}},
 {slots:["Mittagessen","Abendessen"],e:"🍝",n:"Spaghetti Carbonara (Restaurant)",kcal:850,p:30,fat:40,salt:3.5,light:{n:"Kleine Portion + Gemüse/Salat",kcal:500,p:20}},
 {slots:["Mittagessen","Abendessen"],e:"🌭",n:"Bratwurst mit Brot",kcal:600,p:22,fat:40,salt:4,light:{n:"Poulet-Wurst mit Brot und Senf",kcal:400,p:24}},
 {slots:["Snack","Abendessen"],e:"🍫",n:"Tafel Schokolade (100 g)",kcal:540,p:7,fat:31,salt:.2,light:{n:"2–3 Reihen (25 g)",kcal:135,p:2}},
 {slots:["Snack"],e:"🥔",n:"Chips (Beutel 175 g)",kcal:930,p:11,fat:58,salt:2.6,light:{n:"Eine Handvoll (30 g)",kcal:160,p:2}},
 {slots:["Snack","Abendessen"],e:"🍦",n:"Glace, 3 Kugeln mit Rahm",kcal:450,p:6,fat:25,salt:.3,light:{n:"1 Kugel Sorbet",kcal:90,p:0}},
 {slots:["Frühstück","Snack"],e:"🥐",n:"2 Gipfeli + Schokodrink",kcal:700,p:16,fat:32,salt:1.5,light:{n:"1 Gipfeli + Naturjoghurt + Frucht",kcal:400,p:13}},
 {slots:["Frühstück"],e:"🥞",n:"Pancakes mit Sirup",kcal:650,p:12,fat:20,salt:1.5,light:{n:"2 Pancakes mit Beeren und Quark",kcal:420,p:22}}];
let treatsOpen=false;
function treatInfo(x,left,t){const after=left-x.kcal;const pct=Math.round(x.kcal/Math.max(1,t.kcal)*100);
  const trainLeft=sessionsFor(today()).some((s,j)=>s.sport!=="rest"&&s.sport!=="race"&&!(S.training[iso(today())+":"+j]||{}).done);
  const L=[];
  L.push(after>=0?`Braucht <b class="num">${pct} %</b> deines Tagesziels. Danach bleiben noch <b class="num">${after} kcal</b> für den Rest des Tages.`:`Braucht <b class="num">${pct} %</b> deines Tagesziels – damit liegst du heute <b class="num">${-after} kcal</b> darüber.`);
  if(after>=0&&after<300)L.push("Für den Rest des Tages bleibt dann fast nichts mehr – das wird eher hungrig.");
  if(x.p<20)L.push("Wenig Protein: hält nicht lange satt.");
  if(trainLeft)L.push("Heute steht noch Training an: Fettiges, schweres Essen 2–3 Stunden vorher liegt im Magen und kann Konzentration und Leistung bremsen. Besser danach essen oder die leichtere Variante.");
  if(x.fat>=30)L.push("Viel Fett und Salz: Wenn das mehrmals pro Woche vorkommt, steigt auf Dauer das Risiko für Übergewicht und Adipositas, Bluthochdruck, Herz-Kreislauf-Erkrankungen und Typ-2-Diabetes.");
  else if(x.kcal>=400)L.push("Viel Zucker bzw. Energie auf einmal: Regelmässig gegessen fördert das Übergewicht bis hin zu Adipositas und Karies; der Blutzucker steigt schnell und fällt dann wieder (Müdigkeit, Heisshunger).");
  return L}
function treatCard(x,left,t,slot){const lt=x.light;const lAfter=left-lt.kcal;
  return`<details class="treat"><summary><span class="row" style="gap:10px;align-items:center;flex-wrap:nowrap"><span aria-hidden="true" style="font-size:22px">${x.e}</span><span style="min-width:0;flex:1"><b>${esc(x.n)}</b><span class="small muted num" style="display:block">ca. ${x.kcal} kcal · ${x.p} g Protein</span></span><span class="chip warn">Genuss</span></span></summary>
   <div class="stack" style="gap:8px;margin-top:10px">
    <ul class="treat-l">${treatInfo(x,left,t).map(l=>`<li class="small">${l}</li>`).join("")}</ul>
    <div class="treat-light"><span class="chip ok">Leichter</span> <b>${esc(lt.n)}</b> <span class="small muted num">ca. ${lt.kcal} kcal · ${lt.p} g Protein${lAfter>=0?` · danach noch ${lAfter} kcal übrig`:""}</span></div>
    <p class="small muted">Ab und zu gehört Genuss dazu – entscheidend ist, was du meistens isst.</p>
    <div class="row" style="gap:8px"><button class="btn sm" data-act="add-idea" data-v="${esc(JSON.stringify({slot,name:lt.n,kcal:lt.kcal,p:lt.p}))}">+ Leichtere Variante</button><button class="btn sm ghost" data-act="add-idea" data-v="${esc(JSON.stringify({slot,name:x.n,kcal:x.kcal,p:x.p}))}">+ So eintragen</button></div></div></details>`}
/* Ausgewogene Optionen – typische Portionen, Werte gerundet */
const HEALTHY=[
 {slots:["Frühstück"],e:"🥣",n:"Birchermüesli mit Joghurt und Beeren",kcal:480,p:22,fib:1},
 {slots:["Frühstück"],e:"🍳",n:"Rührei (2 Eier), Vollkornbrot, Tomate",kcal:450,p:24,fib:1},
 {slots:["Frühstück","Snack"],e:"🥛",n:"Skyr mit Haferflocken und Banane",kcal:420,p:32,fib:1,light:1},
 {slots:["Frühstück"],e:"🌰",n:"Overnight Oats mit Nüssen und Apfel",kcal:450,p:18,fib:1},
 {slots:["Frühstück","Snack"],e:"🥪",n:"Vollkornbrot mit Hüttenkäse und Gurke",kcal:350,p:22,fib:1,light:1},
 {slots:["Mittagessen","Abendessen"],e:"🍚",n:"Poulet-Reis-Bowl mit viel Gemüse",kcal:650,p:40,fib:1,carbs:1},
 {slots:["Mittagessen","Abendessen"],e:"🐟",n:"Lachs mit Ofenkartoffeln und Brokkoli",kcal:650,p:38,fib:1,omega:1},
 {slots:["Mittagessen","Abendessen"],e:"🍛",n:"Linsen-Curry mit Reis",kcal:600,p:26,fib:1,iron:1,carbs:1},
 {slots:["Mittagessen","Abendessen"],e:"🍝",n:"Vollkornpasta mit Thon und Tomatensauce",kcal:620,p:35,fib:1,carbs:1},
 {slots:["Mittagessen","Abendessen"],e:"🥗",n:"Poke Bowl mit Lachs und Edamame",kcal:600,p:32,fib:1,omega:1},
 {slots:["Mittagessen","Abendessen"],e:"🥬",n:"Grosser Salat mit Kichererbsen, Feta und Brot",kcal:550,p:24,fib:1,iron:1},
 {slots:["Mittagessen","Abendessen"],e:"🌯",n:"Vollkorn-Wrap mit Poulet und Salat",kcal:500,p:34,fib:1,light:1},
 {slots:["Abendessen","Mittagessen"],e:"🍳",n:"Gemüse-Omelette mit Brot",kcal:500,p:30,fib:1,light:1},
 {slots:["Abendessen","Mittagessen"],e:"🥢",n:"Tofu-Gemüse-Pfanne mit Quinoa",kcal:550,p:28,fib:1,iron:1},
 {slots:["Snack"],e:"🍌",n:"Banane und eine Handvoll Nüsse",kcal:280,p:7,fib:1,carbs:1,light:1},
 {slots:["Snack"],e:"🫐",n:"Skyr mit Beeren",kcal:200,p:20,light:1},
 {slots:["Snack"],e:"🥕",n:"Gemüsesticks mit Hummus",kcal:200,p:7,fib:1,light:1},
 {slots:["Snack"],e:"🍘",n:"Reiswaffeln mit Erdnussbutter",kcal:220,p:7,carbs:1,light:1}];
let optFilter="alle";
function healthyInfo(x,left,t){const after=left-x.kcal;const pct=Math.round(x.kcal/Math.max(1,t.kcal)*100);
  const trainLeft=sessionsFor(today()).some((s,j)=>s.sport!=="rest"&&s.sport!=="race"&&!(S.training[iso(today())+":"+j]||{}).done);const L=[];
  L.push(after>=0?`Braucht <b class="num">${pct} %</b> deines Tagesziels. Danach bleiben noch <b class="num">${after} kcal</b> für den Rest des Tages.`:`Braucht <b class="num">${pct} %</b> deines Tagesziels – damit liegst du heute <b class="num">${-after} kcal</b> darüber.`);
  if(x.p>=25)L.push("Viel Protein: hält lange satt und hilft den Muskeln, sich nach dem Training zu erholen.");
  if(x.fib)L.push("Ballaststoffe aus Vollkorn, Gemüse oder Hülsenfrüchten: gut für die Verdauung und einen stabilen Blutzucker.");
  if(x.omega)L.push("Fisch liefert Omega-3-Fettsäuren – gut für Herz und Gehirn.");
  if(x.iron)L.push("Hülsenfrüchte liefern Eisen; mit etwas Vitamin C (z. B. Paprika, Zitrone) nimmt der Körper es besser auf.");
  if(trainLeft&&(x.light||x.carbs))L.push("Passt gut vor dem Training: leicht verdaulich, liefert Energie (am besten 2–3 Stunden vorher).");
  if(after<0)L.push("Etwas viel für heute – eine kleinere Portion passt besser.");
  return L}
function healthyCard(x,left,t,slot){return`<details class="treat ok-o"><summary><span class="row" style="gap:10px;align-items:center;flex-wrap:nowrap"><span aria-hidden="true" style="font-size:22px">${x.e}</span><span style="min-width:0;flex:1"><b>${esc(x.n)}</b><span class="small muted num" style="display:block">ca. ${x.kcal} kcal · ${x.p} g Protein</span></span><span class="chip ok">Ausgewogen</span></span></summary>
   <div class="stack" style="gap:8px;margin-top:10px"><ul class="treat-l">${healthyInfo(x,left,t).map(l=>`<li class="small">${l}</li>`).join("")}</ul>
   <div class="row" style="gap:8px"><button class="btn sm primary" data-act="add-idea" data-v="${esc(JSON.stringify({slot,name:x.n,kcal:x.kcal,p:x.p}))}">+ Eintragen</button></div></div></details>`}
function treatsSection(){const d=today();const t=targets(d);const e=eaten(d);const left=Math.max(0,t.kcal-e.kcal);const slot=curSlot();
  const H=HEALTHY.filter(x=>x.slots.includes(slot)).sort((a,b)=>Math.abs(a.kcal-Math.min(left,t.kcal*.35))-Math.abs(b.kcal-Math.min(left,t.kcal*.35)));
  const G=TREATS.filter(x=>x.slots.includes(slot));if(!H.length&&!G.length)return"";
  const chips=[["alle","Alle"],["gesund","🥗 Ausgewogen"],["genuss","🍕 Genuss"]].map(([k,l])=>`<button type="button" class="chip${optFilter===k?" on":""}" aria-pressed="${optFilter===k}" data-act="opt-f" data-v="${k}">${l}</button>`).join("");
  return`<div class="section" id="treats"><div class="section-h"><h2>Optionen für ${esc(slot)}</h2><span class="small muted">ausgewogen & Genuss</span></div>
   <div class="card stack" style="gap:10px"><p class="small muted">Alle Optionen sind möglich. Bei jeder siehst du, was sie für deinen Tag bedeutet. Ausgewogene Optionen stehen oben – sortiert danach, wie gut sie zu deinem Restbudget passen.</p>
   <div class="row" style="gap:6px">${chips}</div>
   ${optFilter!=="genuss"&&H.length?`<span class="label">🥗 Ausgewogen</span>${H.map(x=>healthyCard(x,left,t,slot)).join("")}`:""}
   ${optFilter!=="gesund"&&G.length?`<span class="label" style="margin-top:6px">🍕 Genuss – ab und zu</span>${G.map(x=>treatCard(x,left,t,slot)).join("")}`:""}
   <p class="small muted">Werte sind Durchschnitte für typische Portionen und können je nach Restaurant stark abweichen.</p></div></div>`}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest('[data-act="opt-f"]');if(!b)return;optFilter=b.dataset.v;const el=document.getElementById("treats");if(el)el.outerHTML=treatsSection()});
{const _v=vEssenHeute;vEssenHeute=function(){const h=_v();const k='<div class="section"><div class="section-h"><h2>Essen in der Nähe</h2>';let i=h.indexOf(k);if(i<0)i=h.indexOf('<div class="section" id="near">');return i>=0?h.slice(0,i)+treatsSection()+h.slice(i):h+treatsSection()}}
try{const st=document.createElement("style");st.textContent=`.treat{border:1.5px solid var(--line);border-radius:16px;padding:10px 12px;background:var(--surface)}.treat summary{cursor:pointer;list-style:none}.treat summary::-webkit-details-marker{display:none}
.treat[open]{border-color:color-mix(in srgb,var(--accent) 45%,var(--line))}.treat-l{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:4px}.treat .chip.warn{background:color-mix(in srgb,#ff8a3d 22%,var(--surface));color:color-mix(in srgb,#b44a00 85%,var(--ink))}.treat .chip.ok{background:color-mix(in srgb,#22a06b 18%,var(--surface));color:color-mix(in srgb,#0f6b45 85%,var(--ink))}.treat.ok-o[open]{border-color:color-mix(in srgb,var(--ok,#22a06b) 55%,var(--line))}.treat-light{padding:8px 10px;border-radius:12px;background:color-mix(in srgb,var(--ok,#22a06b) 10%,var(--surface))}`;document.head.appendChild(st)}catch(e){}
/* Der Coach kennt die Kennzeichnung auch */
{const _c=context;context=function(){return _c()+"\nWenn die Person Fast Food oder Süsses möchte: nicht verbieten oder moralisieren, sondern sachlich sagen, wie viel vom Tagesziel es braucht, was danach übrig bleibt, wie es sich vor dem Training auswirkt, was bei häufigem Essen passiert (Übergewicht/Adipositas, Herz-Kreislauf, Typ-2-Diabetes) und eine leichtere Variante vorschlagen. Keine Scham, keine Angstmacherei."}}
window.ChangeTreats=()=>TREATS.length;
