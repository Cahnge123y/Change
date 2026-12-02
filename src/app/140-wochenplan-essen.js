/* ============ Wochenplan Essen ============ */
function wk(){S.week=S.week||{liked:[],lunch:true,dinner:true,shopDay:"",shopTime:"17:30"};return S.week}
function recFactorFor(r){if(!r.slot)return 1;const tk=Math.round(targets(today()).kcal*SLOT_SHARE[r.slot]);return Math.max(.6,Math.min(1.6,tk/r.kcal))}
function planWeek(){
  const W=wk();ensureOwn();const liked=W.liked.map(recipeById).filter(Boolean);if(!liked.length){toast("Markier zuerst ein paar Gerichte mit ♡.");return}
  S.mealPlan=S.mealPlan||{};const d0=today();
  for(let i=0;i<7;i++){const k=iso(addDays(d0,i));S.mealPlan[k]=(S.mealPlan[k]||[]).filter(x=>!x.week)}
  const pool=s=>{const a=liked.filter(r=>r.slot===s);return a.length?a:liked.filter(r=>r.slot==="Mittagessen"||r.slot==="Abendessen")};
  const L=pool("Mittagessen"),D=pool("Abendessen");let li=0,dj=0;
  for(let i=0;i<7;i++){const d=addDays(d0,i);const k=iso(d);
    if(W.lunch&&L.length){S.mealPlan[k].push({id:uid(),recipe:L[li%L.length].id,slot:"Mittagessen",shop:false,week:true});li++}
    if(W.dinner&&D.length){let r=D[dj%D.length];if(W.lunch&&L.length&&r.id===L[(li-1)%L.length].id&&D.length>1){dj++;r=D[dj%D.length]}S.mealPlan[k].push({id:uid(),recipe:r.id,slot:"Abendessen",shop:false,week:true});dj++}}
  S.shopping=(S.shopping||[]).filter(x=>x.from!=="Wochenplan"||x.done);
  for(let i=0;i<7;i++)(S.mealPlan[iso(addDays(d0,i))]||[]).filter(x=>x.week).forEach(pl=>{const r=recipeById(pl.recipe);if(!r)return;const f=recFactorFor(r);
    r.ing.forEach(i0=>{const ig=adaptIng(i0);const ex=S.shopping.find(x=>x.n===ig[0]&&!x.done&&x.from==="Wochenplan");if(ex)ex.g+=ig[1]*f;else S.shopping.push({id:uid(),n:ig[0],g:ig[1]*f,ing:ig,cat:ig[3],done:false,from:"Wochenplan"})})});
  if(!W.shopDay||W.shopDay<iso(d0))W.shopDay=iso(d0);W.planned=iso(d0);commit();toast("Woche geplant – Einkaufsliste ist bereit");
}
function weekShopItem(d,add){const W=S.week;if(!W||!W.planned||W.shopDay!==iso(d))return;const n=(S.shopping||[]).filter(x=>!x.done&&x.from==="Wochenplan").length;if(!n)return;
  add(toMin(W.shopTime||"17:30"),"Wocheneinkauf ("+n+" Sachen)","Liste im Essen-Tab → Einkauf"+(diets().length?" · auf „"+diets().map(k=>DIETS[k].split(" ")[0]).join("/")+"“ achten":""),"food",{tab:"essen"},45)}
function vWoche(){
  const W=wk();const d0=today();const rs=allRecipes().filter(r=>r.slot==="Mittagessen"||r.slot==="Abendessen");
  const days=[0,1,2,3,4,5,6].map(i=>addDays(d0,i));
  return`<div class="hero" style="margin-top:14px"><span class="label">Wochenplan · ${d0.getDate()}.–${addDays(d0,6).getDate()}. ${MON[addDays(d0,6).getMonth()]}</span><h1>Was isst du diese Woche?</h1>
  <p class="muted">Tipp die Gerichte an, die du magst. Die App verteilt sie auf die Woche, erstellt eine Einkaufsliste und plant den Einkauf ein.</p>
  <div class="row" style="gap:6px;margin-top:6px">${diets().length?diets().map(k=>`<span class="chip ok">${DIETS[k]}</span>`).join(""):""}<button class="btn sm ghost" data-act="open-profile">${diets().length?"Ändern":"Unverträglichkeiten angeben"}</button></div></div>
  <div class="section"><div class="section-h"><h2>Das mag ich</h2><span class="small muted">${W.liked.length} gewählt</span></div>
   <div class="likegrid">${rs.map(r=>{const on=W.liked.includes(r.id);const ch=r.ing.some(i=>adaptName(i[0]).changed);return`<button class="card like ${on?"on":""}" data-act="like" data-v="${r.id}" aria-pressed="${on}"><span class="heart">${on?"♥":"♡"}</span><b>${esc(r.name)}</b><span class="small muted">${esc(r.slot)} · ${r.time} min${ch?" · angepasst":""}</span></button>`}).join("")}</div>
   ${sampleFn?`<div style="margin-top:10px"><button class="btn sm" data-act="more-ideas" ${planning?"disabled":""}>${planning==="ideas"?"Coach sucht Ideen…":"Mehr Ideen vom Coach"}</button></div>`:""}</div>
  <div class="section"><div class="card stack" style="gap:10px"><h3>Einstellungen</h3>
   <label class="row small" style="gap:8px;cursor:pointer"><input type="checkbox" data-act="wk-opt" value="lunch" ${W.lunch?"checked":""} style="width:auto"> Mittagessen planen (an Arbeits-/Schultagen zum Mitnehmen)</label>
   <label class="row small" style="gap:8px;cursor:pointer"><input type="checkbox" data-act="wk-opt" value="dinner" ${W.dinner?"checked":""} style="width:auto"> Abendessen planen</label>
   <div class="grid2"><div class="f"><label for="wk-day">Einkaufstag</label><select id="wk-day">${days.map(x=>`<option value="${iso(x)}" ${W.shopDay===iso(x)?"selected":""}>${daysBetween(d0,x)===0?"Heute":daysBetween(d0,x)===1?"Morgen":WDL[x.getDay()]}</option>`).join("")}</select></div>
   <div class="f"><label for="wk-time">Uhrzeit</label><input id="wk-time" type="time" value="${esc(W.shopTime||"17:30")}"></div></div>
   <button class="btn primary" data-act="plan-week">Woche planen & Einkaufsliste erstellen</button></div></div>
  ${W.planned?`<div class="section"><h2>Deine Woche</h2><div class="card"><div class="list">${days.map(x=>{const pls=(S.mealPlan[iso(x)]||[]).filter(y=>y.week);return`<div class="li" style="grid-template-columns:44px 1fr"><b class="small">${WD[x.getDay()]} ${x.getDate()}.</b><div class="main stack" style="gap:4px">${pls.map(pl=>{const r=recipeById(pl.recipe);return r?`<div class="row" style="justify-content:space-between;flex-wrap:nowrap;gap:6px"><button class="linkish" data-act="recipe" data-v="${r.id}"><span class="small muted">${pl.slot==="Mittagessen"?"Mittag":"Abend"}</span><b style="font-weight:500">${esc(r.name)}</b></button><button class="btn sm ghost" data-act="swap" data-d="${iso(x)}" data-v="${pl.id}" aria-label="Tauschen">⇄</button></div>`:""}).join("")||'<span class="small muted">–</span>'}${W.shopDay===iso(x)?`<span class="chip warn">Wocheneinkauf ${esc(W.shopTime)}</span>`:""}</div></div>`}).join("")}</div></div></div>`:""}`;
}
async function moreIdeas(){if(!sampleFn||planning)return;planning="ideas";render();const t=targets(today());
  try{const r=await sampleFn.json(`Schlage 3 abwechslungsreiche, einfache, gesunde Rezepte (Mittag- oder Abendessen, 1 Portion, je ca. ${Math.round(t.kcal*.32)} kcal, mind. 30 g Protein) vor, mit Zutaten aus dem Supermarkt (Schweizer Schreibweise).${dietPrompt()} Nicht: ${allRecipes().map(x=>x.name).join(", ")}.
Antworte NUR als JSON: {"rezepte":[{"name":"...","mahlzeit":"Mittagessen"|"Abendessen","zeit_min":Zahl,"kcal":Zahl,"protein":Zahl,"carbs":Zahl,"fat":Zahl,"zutaten":[{"name":"...","menge":Zahl,"einheit":"g"|"ml","kategorie":"gem"|"milch"|"fleisch"|"getr"|"vorrat","g_pro_stueck":Zahl,"stueck_name":"","g_pro_el":Zahl,"g_pro_tasse":Zahl}],"schritte":["..."]}]}`,{cache:false});
    const list=(r&&r.rezepte||[]).slice(0,3).map(x=>({id:"ai-"+uid(),ai:true,name:String(x.name),slot:x.mahlzeit==="Mittagessen"?"Mittagessen":"Abendessen",time:Math.round(+x.zeit_min||25),kcal:Math.round(+x.kcal||600),p:Math.round(+x.protein||30),c:Math.round(+x.carbs||0),f:Math.round(+x.fat||0),
      ing:(x.zutaten||[]).slice(0,20).map(z=>[String(z.name),+z.menge||0,z.einheit==="ml"?"ml":"g",CAT[z.kategorie]?z.kategorie:"vorrat",+z.g_pro_stueck||0,String(z.stueck_name||""),+z.g_pro_el||0,+z.g_pro_tasse||0]),steps:(x.schritte||[]).map(String)}));
    ensureOwn();S.recipes=(S.recipes||[]).concat(list).slice(-30);toast(list.length+" neue Ideen")}catch(e){toast("Keine Ideen bekommen. Versuch es nochmal.")}
  planning=null;commit()}

