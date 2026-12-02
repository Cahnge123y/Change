/* ============ Rezepte, Einheiten, Einkauf ============ */
const CAT={gem:"Gemüse & Früchte",milch:"Milchprodukte & Eier",fleisch:"Fleisch, Fisch & Tofu",getr:"Getreide, Brot & Hülsenfrüchte",vorrat:"Vorrat & Gewürze"};
// Zutat: [Name, Menge pro Portion, "g"|"ml", Kategorie, g pro Stück, Stück-Name, g pro EL, g pro Tasse]
const RECIPES=[
 {id:"bircher",name:"Birchermüesli mit Beeren",slot:"Frühstück",time:10,kcal:480,p:22,c:62,f:14,note:"Am Vorabend einweichen, dann morgens nur noch 2 Minuten.",
  ing:[["Haferflocken",50,"g","getr",0,"",6,90],["Naturjoghurt",150,"g","milch",0,"",15,245],["Milch",100,"ml","milch",0,"",15,240],["Apfel",75,"g","gem",150,"Apfel",0,0],["Beeren (frisch oder TK)",80,"g","gem",0,"",0,145],["Haselnüsse",10,"g","vorrat",0,"",8,0],["Honig",5,"g","vorrat",0,"",21,0]],
  steps:["Haferflocken mit Milch und Joghurt mischen, über Nacht in den Kühlschrank.","Morgens Apfel mit Schale grob dazureiben.","Beeren, gehackte Nüsse und Honig darüber."]},
 {id:"ruehrei",name:"Rührei auf Vollkornbrot",slot:"Frühstück",time:10,kcal:450,p:24,c:38,f:20,
  ing:[["Vollkornbrot",80,"g","getr",40,"Scheibe",0,0],["Eier",120,"g","milch",60,"Ei",0,0],["Tomate",120,"g","gem",120,"Tomate",0,0],["Butter",5,"g","milch",0,"",14,0],["Schnittlauch",3,"g","gem",0,"",3,0]],
  steps:["Eier verquirlen, salzen und pfeffern.","Butter in der Pfanne schmelzen, Eier bei mittlerer Hitze langsam rühren, bis sie gerade fest sind.","Auf getoastetem Brot mit Tomatenscheiben und Schnittlauch servieren."]},
 {id:"chickenbowl",name:"Chicken Bowl mit Reis und Gemüse",slot:"Mittagessen",time:25,kcal:650,p:42,c:72,f:18,note:"Lässt sich gut am Vorabend vorkochen und kalt mitnehmen.",
  ing:[["Reis (roh)",70,"g","getr",0,"",12,185],["Pouletbrust",130,"g","fleisch",150,"Pouletbrust",0,0],["Broccoli",120,"g","gem",0,"",0,90],["Rüebli",80,"g","gem",80,"Rüebli",0,0],["Rapsöl",10,"ml","vorrat",0,"",14,0],["Sojasauce",15,"ml","vorrat",0,"",15,0],["Sesam",5,"g","vorrat",0,"",9,0],["Frühlingszwiebel",15,"g","gem",15,"Stange",0,0]],
  steps:["Reis nach Packung kochen (ca. 15 min).","Poulet in Streifen schneiden, im Öl 6–8 min rundum braten, mit Sojasauce ablöschen.","Broccoli und Rüebli in kleinen Stücken 4 min dämpfen oder mitbraten.","Alles in einer Schüssel anrichten, Sesam und Frühlingszwiebel darüber."]},
 {id:"thonpasta",name:"Vollkornpasta mit Thon und Tomaten",slot:"Mittagessen",time:20,kcal:620,p:38,c:78,f:15,
  ing:[["Vollkornpasta",90,"g","getr",0,"",0,100],["Thon in Wasser",130,"g","fleisch",130,"Dose",0,0],["Passierte Tomaten",200,"g","vorrat",0,"",15,245],["Zwiebel",50,"g","gem",100,"Zwiebel",0,0],["Olivenöl",10,"ml","vorrat",0,"",14,0],["Parmesan",10,"g","milch",0,"",5,0]],
  steps:["Pasta in Salzwasser al dente kochen.","Zwiebel fein hacken und im Öl glasig dünsten.","Tomaten dazu, 5 min köcheln, abgetropften Thon unterheben, würzen.","Mit der Pasta mischen, Parmesan darüber."]},
 {id:"bananasnack",name:"Banane mit Reiswaffeln und Honig",slot:"Snack",time:2,kcal:220,p:4,c:50,f:1,
  ing:[["Banane",120,"g","gem",120,"Banane",0,0],["Reiswaffeln",24,"g","getr",8,"Waffel",0,0],["Honig",10,"g","vorrat",0,"",21,0]],
  steps:["Reiswaffeln mit Honig bestreichen, Banane dazu. Ideal 60–90 min vor dem Training."]},
 {id:"skyr",name:"Skyr mit Beeren",slot:"Snack",time:3,kcal:200,p:22,c:24,f:1,
  ing:[["Skyr oder Magerquark",200,"g","milch",0,"",15,240],["Beeren",100,"g","gem",0,"",0,145],["Haferflocken",15,"g","getr",0,"",6,90]],
  steps:["Alles in einer Schale mischen. Gut nach dem Training."]},
 {id:"lachs",name:"Lachs mit Ofenkartoffeln und Broccoli",slot:"Abendessen",time:35,kcal:650,p:38,c:52,f:30,
  ing:[["Lachsfilet",130,"g","fleisch",130,"Filet",0,0],["Kartoffeln",250,"g","gem",125,"Kartoffel",0,0],["Broccoli",150,"g","gem",0,"",0,90],["Olivenöl",10,"ml","vorrat",0,"",14,0],["Zitrone",30,"g","gem",60,"Zitrone",0,0]],
  steps:["Ofen auf 200 °C vorheizen. Kartoffeln in Spalten schneiden, mit der Hälfte des Öls und Salz mischen, 25 min backen.","Lachs würzen, die letzten 12 min mit aufs Blech legen.","Broccoli 5 min dämpfen, mit Zitrone und restlichem Öl servieren."]},
 {id:"linsencurry",name:"Linsen-Curry mit Reis",slot:"Abendessen",time:30,kcal:600,p:26,c:88,f:14,note:"Vegetarisch, hält 3 Tage im Kühlschrank. Gut für Meal-Prep.",
  ing:[["Rote Linsen",70,"g","getr",0,"",12,190],["Kokosmilch light",100,"ml","vorrat",0,"",15,240],["Gehackte Tomaten",150,"g","vorrat",0,"",15,245],["Zwiebel",50,"g","gem",100,"Zwiebel",0,0],["Knoblauch",5,"g","gem",5,"Zehe",0,0],["Currypulver",5,"g","vorrat",0,"",6,0],["Reis (roh)",50,"g","getr",0,"",12,185],["Blattspinat",60,"g","gem",0,"",0,30]],
  steps:["Reis kochen.","Zwiebel und Knoblauch hacken, kurz andünsten, Curry 1 min mitrösten.","Linsen, Tomaten, Kokosmilch und 150 ml Wasser dazu, 15 min köcheln.","Spinat unterrühren, bis er zusammenfällt. Mit Reis servieren."]},
 {id:"omelette",name:"Gemüse-Omelette mit Brot",slot:"Abendessen",time:15,kcal:500,p:30,c:24,f:30,
  ing:[["Eier",180,"g","milch",60,"Ei",0,0],["Peperoni",80,"g","gem",160,"Peperoni",0,0],["Champignons",80,"g","gem",20,"Pilz",0,0],["Feta",30,"g","milch",0,"",0,0],["Vollkornbrot",40,"g","getr",40,"Scheibe",0,0],["Olivenöl",5,"ml","vorrat",0,"",14,0]],
  steps:["Gemüse klein schneiden und im Öl 4 min anbraten.","Verquirlte Eier darübergiessen, bei kleiner Hitze stocken lassen.","Feta darüberbröseln, zusammenklappen, mit Brot servieren."]}
];
const UNITS={metrisch:"Gramm & ml",haushalt:"Stück, EL, Tassen",us:"oz & cups"};
function allRecipes(){return RECIPES.concat(S.recipes||[])}
function recipeById(id){return allRecipes().find(r=>r.id===id)}
function nice(x){const w=Math.floor(x),fr=x-w;const q=Math.round(fr*4)/4;const sym={0:"",0.25:"¼",0.5:"½",0.75:"¾",1:""}[q];const W=q===1?w+1:w;return(W?W:"")+(sym||"")||"¼"}
function qty(ing,f,units){
  const [n,g0,u,,piece,pname,tbsp,cup]=ing;const g=g0*f;const ml=u==="ml";
  const metric=()=>g>=50?Math.round(g/5)*5+" "+(ml?"ml":"g"):Math.round(g)+" "+(ml?"ml":"g");
  if(units==="haushalt"){
    if(piece){const k=g/piece;if(k>=.2)return nice(k)+" "+(pname||"Stück")}
    if(tbsp&&g<=tbsp*4){const e=g/tbsp;return e<.75?nice(g/(tbsp/3))+" TL":nice(e)+" EL"}
    if(cup)return nice(g/cup)+" Tasse"+(g/cup>1.1?"n":"");
    return metric();
  }
  if(units==="us"){
    if(cup&&g>=cup/4)return nice(g/cup)+" cup"+(g/cup>1.1?"s":"");
    if(tbsp&&g<=tbsp*4){const e=g/tbsp;return e<.75?nice(g/(tbsp/3))+" tsp":nice(e)+" tbsp"}
    if(piece){const k=g/piece;if(k>=.2)return nice(k)+" "+(pname||"Stück")}
    return ml?(g/29.57).toFixed(1).replace(".0","")+" fl oz":(g/28.35).toFixed(1).replace(".0","")+" oz";
  }
  return metric();
}
let rv={id:null,portions:1,fit:true};
function recFactor(r){let f=rv.portions;if(rv.fit&&r.slot){const tk=Math.round(targets(today()).kcal*SLOT_SHARE[r.slot]);f*=Math.max(.6,Math.min(1.6,tk/r.kcal))}return f}
/* Zeitplanung: wann einkaufen, wann kochen */
function slotTime(d,slot){const items=timeline(d,true);const it=items.find(i=>i.title===slot||(slot==="Snack"&&/^Snack/.test(i.title)));return it?it.t:toMin({"Frühstück":"07:00","Mittagessen":"12:00","Snack":"16:00","Abendessen":"19:00"}[slot])}
function freeGapsOf(d){const p=P();const items=timeline(d,true);const w=toMin(wakeFor(d));const bm=bedtimeMin(d);const bed=bm<w?bm+1440:bm;const norm=x=>x<w-60?x+1440:x;
  const busy=items.filter(i=>i.dur>0&&i.k!=="free").map(i=>[norm(i.t),norm(i.t)+i.dur]).sort((a,b)=>a[0]-b[0]);const g=[];let cur=w+45;
  busy.forEach(([a,b])=>{if(a>cur)g.push([cur,a]);cur=Math.max(cur,b)});if(bed-60>cur)g.push([cur,bed-60]);return g.filter(x=>x[1]-x[0]>=25)}
function recipeTiming(r,d,slot){
  slot=slot||r.slot;const di=dayInfo(d);const mt=slotTime(d,slot);const away=di.type!=="frei"&&di.start&&mt>toMin(di.start)&&mt<toMin(di.end);
  const cook=away?null:mt-r.time;
  const gaps=freeGapsOf(d).filter(g=>g[0]>=toMin("10:00")&&(cook==null||g[1]<=cook+5||g[0]<cook-25));
  let shop=gaps.length?r5(gaps[0][0]+5):null;
  if(di.type!=="frei"&&di.end&&(!shop||shop>toMin(di.end)+90))shop=toMin(di.end)+5;
  return{mt,cook,away,shop,where:di.type==="frei"?(P().home||P().city):(di.type==="schule"?P().schoolPlace:P().workPlace)}
}
function plannedFor(d){return((S.mealPlan||{})[iso(d)]||[])}
function addPlannedToTimeline(items,d,add){
  plannedFor(d).forEach(pl=>{const r=recipeById(pl.recipe);if(!r)return;const tm=recipeTiming(r,d,pl.slot);
    if(pl.shop&&tm.shop!=null&&!tm.away)add(tm.shop,"Einkaufen: "+r.name,"ca. 20 min · Einkaufsliste im Essen-Tab","food",{tab:"essen"},20);
    if(tm.cook!=null&&r.time>=5)add(tm.cook,"Kochen: "+r.name,r.time+" min · Rezept im Essen-Tab","food",{tab:"essen"},r.time)});
  const nx=addDays(d,1);const ndi=dayInfo(nx);
  plannedFor(nx).filter(pl=>pl.slot==="Mittagessen"&&ndi.type!=="frei").forEach(pl=>{const r=recipeById(pl.recipe);if(!r)return;if(pl.shop){const t2=recipeTiming(r,d,"Abendessen");if(t2.shop!=null)add(t2.shop,"Einkaufen für morgen: "+r.name,"ca. 20 min · Einkaufsliste im Essen-Tab","food",{tab:"essen"},20)}add(Math.max(toMin("18:00"),slotTime(d,"Abendessen")-r.time),"Vorkochen für morgen: "+r.name,r.time+" min · in eine Box zum Mitnehmen","food",{tab:"essen"},r.time)});
}
function shopAdd(r,f){S.shopping=S.shopping||[];r.ing.map(adaptIng).forEach(i=>{const ex=S.shopping.find(x=>x.n===i[0]&&!x.done);if(ex)ex.g+=i[1]*f;else S.shopping.push({id:uid(),n:i[0],g:i[1]*f,ing:i,cat:i[3],done:false,from:r.name})})}
function vRecipe(){
  const r=recipeById(rv.id);if(!r)return`<p class="muted">Rezept nicht gefunden.</p>`;const f=recFactor(r);const u=P().units||"metrisch";const d=today();
  const tm=recipeTiming(r,d);const shopLinks=[["Supermarkt in der Nähe","Supermarkt"],["Bio / Markt","Bioladen Markt"]];const where=tm.where;
  return`<div class="stack" style="gap:14px">
  <div><span class="label">${esc(r.slot||"Rezept")}${r.ai?" · vom Coach":""}</span><h2 style="font-size:24px;margin-top:2px">${esc(r.name)}</h2>
   <div class="row" style="gap:6px;margin-top:8px"><span class="chip">${r.time} min</span><span class="chip num">${Math.round(r.kcal*f)} kcal</span><span class="chip num">${Math.round(r.p*f)} g Protein</span>${r.c!=null?`<span class="chip num">${Math.round(r.c*f)} g KH</span>`:""}</div>
   ${r.note?`<p class="small muted" style="margin-top:8px">${esc(r.note)}</p>`:""}</div>
  <div class="card stack" style="gap:10px">
   <div class="row" style="justify-content:space-between"><span class="flabel">Portionen</span><div class="row" style="gap:6px"><button class="btn sm" data-act="rv-port" data-v="-1" aria-label="Weniger">−</button><b class="num">${rv.portions}</b><button class="btn sm" data-act="rv-port" data-v="1" aria-label="Mehr">+</button></div></div>
   <label class="row small" style="gap:8px;cursor:pointer"><input type="checkbox" data-act="rv-fit" ${rv.fit?"checked":""} style="width:auto"> An mein Kalorienziel anpassen (${r.slot?mealHint(r.slot,d):""})</label>
   <div class="segtabs" role="tablist" aria-label="Masseinheit">${Object.entries(UNITS).map(([k,v])=>`<button role="tab" aria-selected="${u===k}" data-act="units" data-v="${k}">${v}</button>`).join("")}</div>
  </div>
  <div class="card"><h3>Zutaten</h3><div class="list">${r.ing.map(i0=>{const i=adaptIng(i0);return`<div class="li" style="grid-template-columns:1fr auto;padding:8px 0"><span>${esc(i[0])}${i!==i0?` <span class="chip ok">statt ${esc(i0[0])}</span>`:""}</span><b class="num">${esc(qty(i,f,u))}</b></div>`}).join("")}</div>
   <div class="row" style="margin-top:10px"><button class="btn primary" data-act="rv-shop">Auf die Einkaufsliste</button></div></div>
  <div class="card"><h3>Zubereitung</h3><ol class="steps">${r.steps.map(s=>`<li>${esc(s)}</li>`).join("")}</ol></div>
  <div class="card stack" style="gap:8px"><h3>Wann passt es heute?</h3>
   <div class="list">
    ${tm.shop!=null?`<div class="li" style="grid-template-columns:52px 1fr"><b class="num">${fmt(tm.shop)}</b><div class="main"><b>Einkaufen</b><span class="small muted">${where?"In der Nähe von "+esc(where):"Freie Lücke in deinem Tag"}, ca. 20 min</span></div></div>`:""}
    ${tm.cook!=null?`<div class="li" style="grid-template-columns:52px 1fr"><b class="num">${fmt(tm.cook)}</b><div class="main"><b>Kochen</b><span class="small muted">${r.time} min, damit es um ${fmt(tm.mt)} fertig ist</span></div></div>`:`<div class="li" style="grid-template-columns:52px 1fr"><b class="num">Vorabend</b><div class="main"><b>Vorkochen und mitnehmen</b><span class="small muted">Du bist um ${fmt(tm.mt)} unterwegs. Die App plant das Kochen am Vorabend ein.</span></div></div>`}
    <div class="li" style="grid-template-columns:52px 1fr"><b class="num">${fmt(tm.mt)}</b><div class="main"><b>Essen</b><span class="small muted">${esc(r.slot||"")}</span></div></div></div>
   <div class="grid2"><div class="f"><label for="rv-day">Tag</label><select id="rv-day">${[0,1,2,3,4,5,6].map(i=>{const x=addDays(d,i);return`<option value="${iso(x)}">${i===0?"Heute":i===1?"Morgen":WDL[x.getDay()]}</option>`}).join("")}</select></div>
   <div class="f"><label for="rv-slot">Mahlzeit</label><select id="rv-slot">${Object.keys(SLOT_SHARE).map(s=>`<option ${s===r.slot?"selected":""}>${s}</option>`).join("")}</select></div></div>
   <label class="row small" style="gap:8px;cursor:pointer"><input type="checkbox" id="rv-shopping" checked style="width:auto"> Einkaufen auch einplanen</label>
   <div class="row"><button class="btn primary" data-act="rv-plan">In meinen Tagesplan</button><button class="btn" data-act="rv-eat">Heute gegessen</button></div></div>
  <div class="card stack" style="gap:8px"><h3>Wo einkaufen?</h3><p class="small muted">Alle Zutaten gibt es im normalen Supermarkt. ${where?"Am einfachsten in der Nähe von "+esc(where)+".":""}</p>
   <div class="row" style="gap:8px">${shopLinks.map(x=>`<a class="btn sm" href="${esc(mapsSearch(x[1],where?"in der Nähe von "+where:"in der Nähe"))}" target="_blank" rel="noopener">${x[0]} ↗</a>`).join("")}${P().home&&where&&where!==P().home?`<a class="btn sm" href="${esc(mapsSearch("Supermarkt","in der Nähe von "+P().home))}" target="_blank" rel="noopener">Nahe Zuhause ↗</a>`:""}</div></div>
  </div>`;
}
function openRecipe(id){rv={id,portions:1,fit:true};openSheet("recipe")}
async function aiRecipe(name,slot){
  if(!sampleFn)return;toast("Rezept wird erstellt…");
  const t=targets(today());const k=Math.round(t.kcal*(SLOT_SHARE[slot]||.3));
  try{const r=await sampleFn.json(`Erstelle ein einfaches, gesundes Rezept (1 Portion) für: "${name}". Ziel ca. ${k} kcal und mind. ${Math.round(t.protein*.28)} g Protein. Zutaten aus dem normalen Supermarkt (Schweiz/Deutschland), deutsche Namen (Schweizer Schreibweise, z. B. Poulet, Rüebli).${dietPrompt()}
Antworte NUR als JSON: {"name": "...", "zeit_min": Zahl, "kcal": Zahl, "protein": Zahl, "carbs": Zahl, "fat": Zahl, "zutaten": [{"name": "...", "menge": Zahl, "einheit": "g" oder "ml", "kategorie": "gem"|"milch"|"fleisch"|"getr"|"vorrat", "g_pro_stueck": Zahl oder 0, "stueck_name": "z. B. Ei" oder "", "g_pro_el": Zahl oder 0, "g_pro_tasse": Zahl oder 0}], "schritte": ["..."], "tipp": "..."}`,{cache:false});
    if(!r||!r.zutaten)throw 0;
    const rec={id:"ai-"+uid(),ai:true,name:String(r.name||name),slot,time:Math.round(+r.zeit_min||20),kcal:Math.round(+r.kcal||k),p:Math.round(+r.protein||0),c:Math.round(+r.carbs||0),f:Math.round(+r.fat||0),note:String(r.tipp||""),
      ing:r.zutaten.slice(0,20).map(z=>[String(z.name),+z.menge||0,z.einheit==="ml"?"ml":"g",CAT[z.kategorie]?z.kategorie:"vorrat",+z.g_pro_stueck||0,String(z.stueck_name||""),+z.g_pro_el||0,+z.g_pro_tasse||0]),steps:(r.schritte||[]).slice(0,12).map(String)};
    ensureOwn();S.recipes=(S.recipes||[]).concat(rec).slice(-30);save();openRecipe(rec.id);
  }catch(e){toast(e&&e.code==="not_granted"?"Der Coach braucht deine Erlaubnis.":"Rezept konnte nicht erstellt werden.")}
}
function vRezepte(){
  const nm=nowMin();const slot=curSlot();const u=P().units||"metrisch";
  const groups=Object.keys(SLOT_SHARE).map(s=>[s,allRecipes().filter(r=>r.slot===s)]);
  return`<div class="hero" style="margin-top:14px"><span class="label">Rezepte</span><h1>Was kochst du?</h1><p class="muted">Jedes Rezept wird auf dein Kalorienziel angepasst. Die App zeigt dir, was du einkaufen musst und wann es in deinen Tag passt.</p></div>
  <div class="section"><form data-form="ai-recipe" class="card stack" style="gap:10px"><div class="f"><label for="ar-n">Rezept für …</label><input id="ar-n" name="name" required placeholder="z. B. Chicken Bowl, Shakshuka, Poke Bowl"></div>
   <div class="row"><select name="slot" aria-label="Mahlzeit" style="width:auto">${Object.keys(SLOT_SHARE).map(s=>`<option ${s===slot?"selected":""}>${s}</option>`).join("")}</select><button class="btn primary" type="submit" ${sampleFn?"":"disabled"}>Rezept erstellen</button></div></form></div>
  <div class="section"><span class="flabel">Masseinheit</span><div class="segtabs" style="margin-top:6px">${Object.entries(UNITS).map(([k,v])=>`<button role="tab" aria-selected="${u===k}" data-act="units" data-v="${k}">${v}</button>`).join("")}</div></div>
  ${groups.map(([s,rs])=>rs.length?`<div class="section"><h2>${s}</h2><div class="stack">${rs.map(recRow).join("")}</div></div>`:"").join("")}`;
}
function recRow(r){return`<button class="card rec" data-act="recipe" data-v="${r.id}"><div class="main"><b>${esc(r.name)}</b><span class="small muted num">${r.time} min · ${r.kcal} kcal · ${r.p} g Protein${r.ai?" · vom Coach":""}</span></div><span class="muted">›</span></button>`}
function vEinkauf(){
  const L=S.shopping||[];const u=P().units||"metrisch";const open=L.filter(x=>!x.done),done=L.filter(x=>x.done);
  const by={};open.forEach(x=>{(by[x.cat]=by[x.cat]||[]).push(x)});
  const p=P();const di=dayInfo(today());const where=di.type==="frei"?(p.home||p.city):(di.type==="schule"?p.schoolPlace:p.workPlace);
  const plans=[0,1,2,3,4,5,6].flatMap(i=>plannedFor(addDays(today(),i)).map(pl=>({pl,d:addDays(today(),i)})));
  return`<div class="hero" style="margin-top:14px"><span class="label">Einkaufsliste</span><h1>${open.length?`<span class="num">${open.length}</span> Sachen`:"Alles da"}</h1><p class="muted">Sortiert nach Bereichen im Laden.</p></div>
  ${plans.length?`<div class="section"><h2>Geplante Mahlzeiten</h2><div class="card"><div class="list">${plans.map(({pl,d})=>{const r=recipeById(pl.recipe);return r?`<div class="li"><span class="chip">${daysBetween(today(),d)===0?"Heute":daysBetween(today(),d)===1?"Morgen":WD[d.getDay()]}</span><button class="main linkish" data-act="recipe" data-v="${r.id}"><b>${esc(r.name)}</b><span class="small muted">${esc(pl.slot)}</span></button><button class="x" data-act="plan-del" data-v="${iso(d)}" data-i="${pl.id}" aria-label="Entfernen">${ICON.x}</button></div>`:""}).join("")}</div></div></div>`:""}
  <div class="section"><div class="card">${open.length?Object.keys(CAT).filter(c=>by[c]).map(c=>`<span class="label" style="display:block;margin-top:8px">${CAT[c]}</span><div class="list">${by[c].map(x=>`<div class="li"><button class="check" data-act="shop-done" data-v="${x.id}" aria-label="Gekauft"></button><div class="main"><b>${esc(x.n)}</b><span class="small muted">${esc(x.from||"")}</span></div><b class="num small">${esc(qty(x.ing||[x.n,x.g,"g"],x.g/((x.ing&&x.ing[1])||x.g||1),u))}</b></div>`).join("")}</div>`).join(""):`<p class="small muted">Leer. Öffne ein Rezept und tippe „Auf die Einkaufsliste“.</p>`}
   <form data-form="shop-add" class="row" style="margin-top:12px;flex-wrap:nowrap"><input name="n" required placeholder="Eigener Eintrag, z. B. Bananen" aria-label="Eigener Eintrag"><button class="btn" type="submit">+</button></form></div></div>
  ${done.length?`<div class="section"><div class="card"><div class="row" style="justify-content:space-between"><span class="small muted">${done.length} gekauft</span><button class="btn sm ghost" data-act="shop-clear">Gekaufte entfernen</button></div></div></div>`:""}
  <div class="section"><div class="card stack" style="gap:8px"><h3>Wo einkaufen?</h3><div class="row" style="gap:8px"><a class="btn sm" href="${esc(mapsSearch("Supermarkt",where?"in der Nähe von "+where:"in der Nähe"))}" target="_blank" rel="noopener">Supermarkt ${where?"bei "+esc(where):"in der Nähe"} ↗</a>${p.home&&where!==p.home?`<a class="btn sm" href="${esc(mapsSearch("Supermarkt","in der Nähe von "+p.home))}" target="_blank" rel="noopener">Nahe Zuhause ↗</a>`:""}</div></div></div>`;
}

