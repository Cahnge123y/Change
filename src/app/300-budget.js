/* ============ Budget fürs Essen (optional) ============ */
/* Wer will, gibt ein Budget pro Woche oder Monat an. Die App schätzt Einkaufskosten (Durchschnittspreise),
   zählt Gekauftes und eigene Ausgaben (z. B. Mensa) und gibt der KI den Hinweis „günstig kochen“. */
const PRICE=[["lachs|salmon|saumon",38],["crevett|garnel|shrimp|prawn",35],["rind|beef|steak|boeuf",40],["poulet|hahnchen|chicken|huhn|trute|truthahn",24],["hack",18],["schinken|=ham|jambon",28],
 ["thon|thunfisch|tuna",16],["tofu",11],["tempeh",18],["parmesan|sbrinz",30],["mozzarella|feta",15],["kase|cheese|gruyere|fromage",18],["quark",4.5],["skyr|joghurt|jogurt|yogurt|yaourt",4.5],
 ["milch|milk|=lait",1.7],["hafermilch|sojamilch",2.8],["butter|beurre",14],["=eier|=ei|=egg|=eggs|=oeuf",9],["nuss|nusse|mandel|cashew|almond|noix",20],["chia|leinsamen",15],["erdnussbutter|peanut",12],
 ["beere|himbeer|heidelbeer|erdbeer|berry|berries",14],["avocado",9],["banane|banana",2.6],["apfel|birne|apple|pomme",3.8],["zitrone|limette|orange",4],["tomate|tomato",5],["salat|rucola|spinat|lettuce",9],
 ["broccoli|brokkoli|zucchetti|zucchini|paprika|peperoni|aubergine",5.5],["gurke|cucumber",4],["pilz|champignon",12],["karott|rueebli|ruebli|zwiebel|onion|kartoffel|potato",2.2],["knoblauch|ingwer|garlic|ginger",12],
 ["=reis|=rice|=riz",3],["pasta|nudel|spaghetti|penne|fusilli|teigwaren|pates",2.6],["haferflocken|oats|muesli|musli",3],["couscous|bulgur|quinoa",6],["brot|toast|wrap|tortilla|brotchen|baguette",5.5],
 ["linsen|kichererbsen|bohnen|lentil|chickpea|beans",4.5],["mehl|zucker|flour|sugar",1.6],["olivenol|rapsol|=ol|=oil|huile",11],["honig|honey|miel",15],["sauce|pesto|kokosmilch|coconut",8],
 ["salz|pfeffer|gewurz|curry|zimt|paprikapulver|oregano|basilikum|petersilie|koriander",25]];
const PRICE_CAT={gem:5,milch:5,fleisch:24,getr:3.5,vorrat:8};
const CUR={CHF:[1,"CHF"],EUR:[.62,"€"],USD:[.78,"$"]};
const PRICE_IX=PRICE.map(([k,v])=>({v,keys:k.split("|").map(x=>x.startsWith("=")?{w:true,k:FN(x.slice(1))}:{w:false,k:FN(x)})}));
function bud(){const b=P().budget;return b&&+b.amt>0?b:null}
function curF(){const b=P().budget||{};return CUR[b.cur]||CUR.CHF}
function money(x){const [f,sym]=curF();const v=x*f;return sym+" "+(v>=100?String(Math.round(v)):v.toFixed(2))}
function priceKg(name,cat){const s=" "+FN(name)+" ";let best=null,bl=0;for(const x of PRICE_IX)for(const {w,k} of x.keys){if(k.length<=bl)continue;const i=s.indexOf(k);if(i<0)continue;
  if(w&&!new RegExp("(^|[^a-z])"+k+"(?![a-z])").test(s))continue;best=x.v;bl=k.length}return best!=null?best:(PRICE_CAT[cat]||6)}
/* Kosten in CHF (Basis); Anzeige rechnet in die gewählte Währung um */
function itemCost(x){const g=+x.g||((x.ing&&+x.ing[1])||0);if(!g)return 3;const n=x.n||(x.ing&&x.ing[0])||"";return Math.max(.3,g/1000*priceKg(n,x.cat||(x.ing&&x.ing[3])))}
function recipeCost(r,f){return(r.ing||[]).reduce((a,z)=>a+(+z[1]||0)*(f||1)/1000*priceKg(z[0],z[3]),0)}
function spendLog(){S.spend=S.spend||{};return S.spend}
function periodRange(){const b=bud();const d=today();if(b&&b.per==="monat"){const a=new Date(d.getFullYear(),d.getMonth(),1);const e=new Date(d.getFullYear(),d.getMonth()+1,0);return[a,e]}const a=mondayOf(d);return[a,addDays(a,6)]}
function spentInPeriod(){const [a,e]=periodRange();const A=iso(a),E=iso(e);let s=0;const L=[];Object.keys(spendLog()).forEach(di=>{if(/^\d{4}-\d{2}-\d{2}$/.test(di)&&di>=A&&di<=E)(S.spend[di]||[]).forEach(x=>{s+=+x.amt||0;L.push(Object.assign({di},x))})});return{sum:s,list:L.sort((x,y)=>y.di.localeCompare(x.di))}}
function openListCost(){return(S.shopping||[]).filter(x=>!x.done).reduce((a,x)=>a+itemCost(x),0)}
function budgetCard(){const b=bud();
  if(!b)return`<div class="section"><form data-form="budget" class="card stack" style="gap:10px"><div><h3>💰 Budget fürs Essen <span class="small muted">(optional)</span></h3><p class="small muted">Gib an, wie viel du ausgeben willst. Die App schätzt deine Einkäufe, zeigt, was noch drin liegt, und schlägt günstigere Rezepte vor.</p></div>
   <div class="row" style="gap:8px"><input name="amt" type="number" inputmode="decimal" min="1" step="1" aria-label="Betrag" placeholder="z. B. 60" style="width:110px"><select name="cur" aria-label="Währung" style="width:auto">${Object.keys(CUR).map(k=>`<option value="${k}">${k}</option>`).join("")}</select><select name="per" aria-label="Zeitraum" style="width:auto"><option value="woche">pro Woche</option><option value="monat">pro Monat</option></select><button class="btn sm primary" type="submit">Speichern</button></div></form></div>`;
  const [f]=curF();const sp=spentInPeriod();const open=openListCost();const lim=+b.amt/f;const left=lim-sp.sum;const pct=Math.min(100,Math.round(sp.sum/lim*100));const after=left-open;
  const [a,e]=periodRange();const daysLeft=Math.max(1,daysBetween(today(),e)+1);
  return`<div class="section" id="budget"><div class="card stack" style="gap:10px">
   <div class="row" style="justify-content:space-between;gap:8px"><h3>💰 Budget ${b.per==="monat"?"diesen Monat":"diese Woche"}</h3><button type="button" class="btn sm ghost" data-act="bud-edit">Ändern</button></div>
   <div class="row" style="justify-content:space-between;align-items:flex-end"><div><div class="num" style="font-size:28px;font-weight:800;line-height:1">${money(Math.max(0,left))}</div><span class="small muted">noch übrig von ${money(lim)}</span></div><span class="chip ${after<0?"bad":left<lim*.25?"warn":"ok"}">${after<0?"Liste zu teuer":left<lim*.25?"Knapp":"Im Rahmen"}</span></div>
   <div class="meter"><i style="width:${pct}%;${pct>=100?"background:var(--bad,#d33)":""}"></i></div>
   <p class="small"><span>Ausgegeben:</span> <b class="num">${money(sp.sum)}</b>${open?` · <span>Einkaufsliste ca.</span> <b class="num">${money(open)}</b>`:""} · <span>pro Tag noch ca.</span> <b class="num">${money(Math.max(0,left)/daysLeft)}</b></p>
   ${after<0?`<div class="alert warn"><div><p class="small">Die Liste kostet wohl mehr, als noch drin liegt. Spartipps: Hülsenfrüchte statt Fleisch, saisonales Gemüse, Haferflocken, Eier, Eigenmarken, Reste einplanen.</p></div></div>`:""}
   <form data-form="spend" class="row" style="gap:8px"><input name="amt" type="number" inputmode="decimal" min="0" step="0.05" aria-label="Betrag" placeholder="${esc(curF()[1])}" style="width:90px"><input name="what" aria-label="Wofür" placeholder="Wofür? z. B. Mensa" style="flex:1;min-width:0" maxlength="40"><button class="btn sm" type="submit">+ Ausgabe</button></form>
   ${sp.list.length?`<details class="guide"><summary>Ausgaben (${sp.list.length})</summary><div class="list">${sp.list.slice(0,30).map(x=>`<div class="li" style="grid-template-columns:auto 1fr auto auto;padding:6px 0"><span class="small muted num">${x.di.slice(8)}.${x.di.slice(5,7)}.</span><span class="small" data-noi18n>${esc(x.what||"")}</span><span class="small num">${money(x.amt)}</span><button class="x" data-act="spend-del" data-d="${esc(x.di)}" data-v="${esc(x.id)}" aria-label="Löschen">${ICON.x}</button></div>`).join("")}</div></details>`:""}
   <p class="small muted">Gekaufte Sachen von der Liste zählen automatisch mit (geschätzt nach Durchschnittspreisen${b.cur==="CHF"?" in der Schweiz":""}).</p></div></div>`}
let budEdit=false;
{const _e=vEinkauf;vEinkauf=function(){const h=_e();const card=budEdit?budgetEditCard():budgetCard();const i=h.indexOf('<div class="section">');return i>=0?h.slice(0,i)+card+h.slice(i):h+card}}
function budgetEditCard(){const b=P().budget||{};return`<div class="section"><form data-form="budget" class="card stack" style="gap:10px"><h3>💰 Budget ändern</h3>
  <div class="row" style="gap:8px"><input name="amt" type="number" inputmode="decimal" min="0" step="1" aria-label="Betrag" value="${esc(b.amt||"")}" style="width:110px"><select name="cur" aria-label="Währung" style="width:auto">${Object.keys(CUR).map(k=>`<option value="${k}" ${b.cur===k?"selected":""}>${k}</option>`).join("")}</select><select name="per" aria-label="Zeitraum" style="width:auto"><option value="woche" ${b.per!=="monat"?"selected":""}>pro Woche</option><option value="monat" ${b.per==="monat"?"selected":""}>pro Monat</option></select></div>
  <div class="row" style="gap:8px"><button class="btn sm primary" type="submit">Speichern</button><button type="button" class="btn sm ghost" data-act="bud-off">Budget entfernen</button><button type="button" class="btn sm ghost" data-act="bud-cancel">Abbrechen</button></div></form></div>`}
/* Einkaufsliste: geschätzter Preis pro Eintrag */
{const _e=vEinkauf;vEinkauf=function(){let h=_e();if(!bud())return h;(S.shopping||[]).filter(x=>!x.done).forEach(x=>{const k=`data-act="shop-done" data-v="${x.id}"`;const i=h.indexOf(k);if(i<0)return;const j=h.indexOf('<span class="small muted">',i);if(j<0)return;h=h.slice(0,j)+`<span class="small muted num">~${money(itemCost(x))}</span> `+h.slice(j)});return h}}
/* Rezept: Kosten pro Portion */
{const _r=vRecipe;vRecipe=function(){const h=_r();const r=recipeById(rv.id);if(!r||!(r.ing||[]).length)return h;const c=recipeCost(r,recFactor(r));const i=h.indexOf("</h2>");if(i<0)return h;
  return h.slice(0,i+5)+`<p class="small muted"><span>Kosten ca.</span> <b class="num">${money(c)}</b> <span>pro Portion</span>${bud()&&c>(+bud().amt/curF()[0])/(bud().per==="monat"?60:14)?` · <span>eher teuer für dein Budget</span>`:""}</p>`+h.slice(i+5)}}
/* KI: günstige Rezepte, wenn ein Budget gesetzt ist */
function budgetPrompt(){const b=bud();if(!b)return"";const [f,s]=curF();const sp=spentInPeriod();const left=Math.max(0,+b.amt/f-sp.sum);
  return` Budget fürs Essen: ${b.amt} ${b.cur} ${b.per==="monat"?"pro Monat":"pro Woche"}, davon noch ca. ${money(left)} übrig. Bevorzuge günstige Zutaten (saisonal, Hülsenfrüchte, Eier, Haferflocken, Eigenmarken, Tiefkühlgemüse) und nenne bei Rezept- oder Essensvorschlägen grob die Kosten.`}
{const _d=dietPrompt;dietPrompt=function(){return _d()+budgetPrompt()}}
{const _c=context;context=function(){return _c()+(bud()?"\n"+budgetPrompt().trim():"")}}
document.addEventListener("submit",e=>{const f=e.target;if(!f||!f.dataset)return;
  if(f.dataset.form==="budget"){e.preventDefault();const fd=new FormData(f);const amt=Math.round(parseFloat(String(fd.get("amt")||"").replace(",","."))*100)/100;ensureOwn();
    if(!(amt>0)){toast("Gib einen Betrag ein");return}S.profile.budget={amt,cur:CUR[fd.get("cur")]?fd.get("cur"):"CHF",per:fd.get("per")==="monat"?"monat":"woche"};budEdit=false;commit();toast("Budget gespeichert")}
  if(f.dataset.form==="spend"){e.preventDefault();const fd=new FormData(f);const v=parseFloat(String(fd.get("amt")||"").replace(",","."));if(!(v>0)){toast("Gib einen Betrag ein");return}ensureOwn();
    const di=iso(today());(spendLog()[di]=spendLog()[di]||[]).push({id:uid(),amt:Math.round(v/curF()[0]*100)/100,what:String(fd.get("what")||"").trim().slice(0,40)||T("Ausgabe"),src:"manuell"});commit();toast("Ausgabe eingetragen")}});
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-act]");if(!b)return;const a=b.dataset.act;
  if(a==="bud-edit"){budEdit=true;render()}if(a==="bud-cancel"){budEdit=false;render()}
  if(a==="bud-off"){delete S.profile.budget;budEdit=false;commit();toast("Budget entfernt")}
  if(a==="spend-del"){const L=spendLog()[b.dataset.d]||[];S.spend[b.dataset.d]=L.filter(x=>x.id!==b.dataset.v);commit()}
  if(a==="shop-done"){const x=(S.shopping||[]).find(y=>y.id===b.dataset.v);if(x&&x.done&&!x.spent){const di=iso(today());x.spent=di;(spendLog()[di]=spendLog()[di]||[]).push({id:uid(),amt:Math.round(itemCost(x)*100)/100,what:x.n,src:"einkauf",sid:x.id});save()}}});
/* alte Ausgaben nach 13 Monaten aufräumen */
try{setTimeout(()=>{if(S&&S.spend){const cut=iso(addDays(today(),-400));Object.keys(S.spend).forEach(k=>{if(k<cut)delete S.spend[k]})}},5000)}catch(e){}
window.ChangeBudget={priceKg,itemCost,recipeCost,spentInPeriod};
