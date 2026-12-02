/* ============ Kalorien schätzen: per Text, per Foto mit Beschreibung, auch ohne KI ============ */
/* „100 g Magerquark mit Himbeeren“ → Mengen und Zutaten erkennen. Mit KI: genaue Schätzung, die sich an die
   genannten Mengen hält. Ohne KI (oder wenn sie gerade nicht geht): eigene Nährwert-Tabelle pro 100 g. */

/* [Suchwörter, kcal, Protein, Kohlenhydrate, Fett je 100 g/ml, typische Portion g, ein Stück g, als Beilage/Topping g]
   „=wort“ heisst: nur als ganzes Wort (damit „Reis“ nicht in „Preiselbeeren“ und „Ei“ nicht in „Eis“ steckt). */
const FOOD=[
 ["magerquark|quark mager|lowfat quark|low-fat quark|quark maigre|fromage blanc maigre|quark magro",67,12,4,.3,250,0,100],
 ["halbfettquark|rahmquark|=quark|fromage blanc",110,11,3.5,5,250,0,100],
 ["=skyr",63,11,4,.2,150,0,100],
 ["griechischer joghurt|greek yog|yaourt grec|yogurt greco",120,6,4,10,150,0,80],
 ["proteinpudding|protein pudding|high protein pudding",75,10,6,1.5,200,200,0],
 ["joghurt|jogurt|yogurt|yoghurt|yaourt",63,4,5,3.5,180,180,80],
 ["huttenkase|cottage|cottage cheese",98,12,3,4.3,200,200,80],
 ["hafermilch|oat milk|lait d'avoine|latte d'avena",45,.5,7,1.5,250,0,0],
 ["sojamilch|soy milk|lait de soja",40,3.3,2,2,250,0,0],
 ["proteinshake|protein shake",70,10,5,1,330,330,0],
 ["cappuccino|latte macchiato|milchkaffee|cafe au lait|caffe latte",40,2,3.5,2,250,250,0],
 ["kakao|ovomaltine|schokomilch|hot chocolate|chocolat chaud",80,3.5,11,2.5,250,250,0],
 ["=milch|=milk|=lait|=latte",64,3.4,4.8,3.5,250,0,100],
 ["=rahm|sahne|=cream|=creme|=panna",300,2,3,31,50,0,30],
 ["frischkase|philadelphia|cream cheese|fromage frais",250,6,3,24,30,0,30],
 ["mozzarella",250,18,1,19,125,125,60],
 ["=feta|schafskase",265,17,0,21,50,0,40],
 ["parmesan|parmigiano|sbrinz",400,35,0,28,15,0,10],
 ["=kase|gruyere|emmentaler|appenzeller|=cheese|=fromage|formaggio|raclette",390,26,0,31,50,0,30],
 ["butter|=beurre|=burro",740,.7,.6,82,10,0,10],
 ["=ei|=eier|=eiern|spiegelei|ruhrei|omelett|=egg|=eggs|=oeuf|=oeufs|=uovo|=uova",145,12.5,.7,10,120,60,60],
 ["himbeer|raspberr|framboise|lampon",43,1.3,4.8,.3,125,0,80],
 ["erdbeer|strawberr|=fraise|fragol",32,.8,5.5,.4,150,15,80],
 ["heidelbeer|blaubeer|blueberr|myrtille|mirtill",42,.6,7.4,.6,125,0,80],
 ["=beeren|=berries|fruits rouges|frutti di bosco",40,1,6,.4,125,0,80],
 ["banane|banana",93,1.1,20,.2,120,120,60],
 ["=apfel|=aepfel|=apfeln|=apple|=apples|=pomme|=pommes de|=mela|=mele",54,.3,12,.2,170,170,80],
 ["=birne|=pear|=poire|=pera",55,.4,12,.1,170,170,80],
 ["orange|=arancia",47,1,9,.2,180,180,80],
 ["mandarin|clementin",50,.7,10,.3,140,70,70],
 ["=kiwi",61,1.1,12,.5,150,75,75],
 ["trauben|=grapes|=raisin frais|=uva",70,.7,16,.2,150,0,80],
 ["mango",62,.6,13,.4,200,300,80],
 ["ananas|pineapple",55,.5,12,.1,150,0,80],
 ["pfirsich|nektarin|=peach|=peche|=pesca",41,.9,9,.2,150,150,80],
 ["melone|melon|anguria|wassermelone",30,.6,7,.2,250,0,100],
 ["=obst|fruchte|=fruit|=fruits|=frutta",55,.6,12,.2,150,150,80],
 ["haferflocken|porridge|oats|flocons d'avoine|fiocchi d'avena|haferbrei",370,13,59,7,50,0,30],
 ["granola|crunchy",450,9,60,18,50,0,30],
 ["muesli|musli|birchermues|muesli",370,9,62,7,60,0,30],
 ["cornflakes|corn flakes|cereal|cerealien|frosties",380,7,84,1,40,0,30],
 ["reiswaffel|rice cake|galette de riz|gallette di riso",390,8,80,3,18,9,9],
 ["knackebrot|crispbread|wasa",350,10,65,2,20,10,10],
 ["gipfeli|croissant|cornetto",410,8,45,22,55,55,0],
 ["brotchen|=semmel|=weggli|=bretzel|=brezel|=bun|=petit pain|=panino|=roll",270,9,52,2,60,60,0],
 ["toast",260,8,48,3,60,30,0],
 ["vollkornbrot|ruchbrot|=brot|=bread|=pain|=pane|baguette|zopf",240,8,45,2,100,50,50],
 ["wrap|tortilla|=fladen",300,8,50,7,60,60,0],
 ["=reis|=rice|=riz|=riso|risotto",130,2.7,28,.3,180,0,120],
 ["nudeln|pasta|spaghetti|penne|fusilli|teigwaren|tagliatelle|=pates",150,5.5,30,1,220,0,150],
 ["gnocchi",150,3.5,32,.5,250,0,0],
 ["spatzli|spatzle",170,6,30,3,250,0,150],
 ["couscous|bulgur",112,3.8,23,.2,180,0,120],
 ["quinoa",120,4.4,21,1.9,180,0,120],
 ["kartoffelstock|kartoffelpuree|mashed potato|puree",100,2,14,4,250,0,150],
 ["=rosti",150,2,17,8,250,0,150],
 ["pommes|fries|=frites|patatine",290,3.4,36,14,150,0,120],
 ["kartoffel|erdapfel|potato|pomme de terre|patat",77,2,17,.1,250,80,150],
 ["susskartoffel|sweet potato|patate douce",86,1.6,20,.1,250,200,150],
 ["pouletbrust|hahnchenbrust|chicken breast|blanc de poulet|petto di pollo",150,30,0,3,150,150,100],
 ["poulet|hahnchen|huhn|chicken|=pollo|=poulet",165,25,0,7,150,150,100],
 ["truthahn|trute|turkey|dinde|tacchino",135,29,0,2,150,150,100],
 ["schnitzel|cordon bleu|escalope|cotoletta",230,18,12,12,180,180,0],
 ["hackfleisch|gehacktes|minced|ground beef|viande hachee|macinato",250,18,0,20,125,0,100],
 ["steak|rindfleisch|=rind|=beef|=boeuf|=manzo",190,27,0,9,180,180,120],
 ["schweinefleisch|=schwein|=pork|=porc|=maiale|kotelett",200,25,0,11,150,150,100],
 ["wienerli|bratwurst|cervelat|=wurst|wurstchen|saucisse|sausage|salsiccia|hot dog",280,12,1,25,100,100,0],
 ["salami|chorizo",400,22,1,35,40,10,20],
 ["schinken|=ham|=jambon|prosciutto",110,19,1,3.5,50,20,30],
 ["lachs|salmon|saumon|salmone",200,20,0,13,130,130,100],
 ["thunfisch|=thon|=tuna|=tonno",115,26,0,1,80,130,60],
 ["crevetten|garnelen|shrimp|prawn|crevette|gamber",99,21,0,1.4,100,0,60],
 ["=fisch|=fish|=poisson|=pesce|fischstabchen|kabeljau|=dorsch|=forelle",110,20,0,3,150,150,100],
 ["tofu",125,13,2,7,150,0,80],
 ["tempeh",190,19,9,11,100,0,60],
 ["linsen|lentil|lentille|lenticch",116,9,20,.4,200,0,100],
 ["kichererbsen|chickpea|pois chiche|ceci|hummus",160,7,18,7,150,0,60],
 ["bohnen|=beans|haricot|fagioli|kidney",110,7,19,.5,150,0,80],
 ["edamame",120,12,9,5,100,0,60],
 ["avocado|guacamole",160,2,2,15,75,150,50],
 ["broccoli|brokkoli|brocoli",34,3,4,.4,200,0,100],
 ["spinat|spinach|epinard|spinaci",23,3,1,.4,150,0,80],
 ["tomate|tomato|pomodor",18,.9,3,.2,150,100,60],
 ["gurke|cucumber|concombre|cetriol",12,.6,2,.1,100,300,60],
 ["karotte|rueebli|ruebli|mohre|carrot|carotte|carota",36,.9,7,.2,100,80,60],
 ["paprika|peperoni|=pepper|poivron",30,1,5,.3,150,150,60],
 ["zucchetti|zucchini|courgette",17,1.2,2,.3,200,200,80],
 ["pilze|champignon|mushroom|funghi",22,3,.5,.3,150,0,60],
 ["=mais|=corn|=maïs",90,3,16,1.2,80,0,50],
 ["=salat|=salad|=salade|=insalata|blattsalat|rucola",15,1.3,1.5,.2,80,0,60],
 ["gemuse|=veggie|vegetable|legumes|verdur",30,1.5,5,.3,200,0,100],
 ["mandeln|almond|amande|mandorl",600,21,7,52,30,0,20],
 ["=nusse|=nussen|baumnuss|walnuss|haselnuss|cashew|=nuts|=noix|=noci|erdnusse|peanuts|nussmischung",610,18,12,54,30,0,20],
 ["erdnussbutter|peanut butter|beurre de cacahuete|burro di arachidi|mandelmus",600,25,15,50,20,0,15],
 ["chia",490,17,8,31,15,0,10],
 ["leinsamen|flaxseed|graine de lin|semi di lino",530,18,2,42,10,0,10],
 ["=honig|=honey|=miel|=miele",305,.4,80,0,15,0,10],
 ["konfi|marmelade|=jam|confiture|marmellata",250,.4,60,.1,20,0,15],
 ["nutella|nuss-nougat|schokoaufstrich",540,6,57,31,20,0,15],
 ["ahornsirup|maple syrup|=sirup|agave",260,0,67,0,15,0,10],
 ["=zucker|=sugar|=sucre|=zucchero",400,0,100,0,10,0,5],
 ["schokolade|schoggi|chocolate|chocolat|cioccolat",540,7,55,32,25,0,20],
 ["olivenol|rapsol|=ol|=oil|=huile|=olio",880,0,0,100,10,0,10],
 ["mayo|mayonnaise",680,1,2,75,15,0,15],
 ["ketchup",110,1.3,25,.2,20,0,15],
 ["pesto",450,5,6,45,30,0,20],
 ["proteinpulver|whey|protein powder|=scoop",380,75,8,6,30,30,30],
 ["proteinriegel|protein bar|barre proteinee",350,30,30,10,60,60,0],
 ["mueslirieg|musliriegel|granola bar|barre de cereales|barretta",420,6,62,15,25,25,0],
 ["pizza",260,11,30,10,350,350,0],
 ["burger|hamburger|cheeseburger",250,13,24,11,230,230,0],
 ["kebab|doner|=durum|=gyros",215,12,20,10,350,350,0],
 ["sandwich|=sandwiches|=panini",250,11,30,9,180,180,0],
 ["sushi|maki|nigiri",150,6,28,1.5,240,30,0],
 ["poke|=bowl|buddha bowl",140,8,16,5,450,450,0],
 ["lasagne|lasagna",160,9,13,8,350,0,0],
 ["bolognese|spaghetti bolognese|spaghetti bolo",140,7,18,4.5,400,0,0],
 ["carbonara|spaghetti carbonara",190,8,22,8,400,0,0],
 ["=curry",120,6,12,5,350,0,0],
 ["milchreis|griessbrei|rice pudding|riz au lait",120,3.5,20,3,200,0,0],
 ["=suppe|=soup|=soupe|=zuppa|minestrone|bouillon",45,2,6,1.5,300,0,0],
 ["chips|crisps",530,6,53,33,40,0,0],
 ["popcorn",480,9,60,22,30,0,0],
 ["=glace|=eis|glace|ice cream|gelato|=kugel eis",200,3.5,24,10,100,50,0],
 ["kuchen|torte|=cake|=gateau|=torta|muffin|brownie",380,5,48,18,100,100,0],
 ["guetzli|keks|cookie|biscuit|biscott",480,6,65,22,30,10,0],
 ["cola|=fanta|=sprite|eistee|=soda|limonade|softdrink|ice tea|=ice-tea|rivella",40,0,10,0,330,330,0],
 ["orangensaft|=saft|=juice|=jus|=succo",45,.6,10,.1,200,0,0],
 ["smoothie",55,.7,12,.3,250,250,0],
 ["=bier|=beer|=biere|=birra",43,.5,3.5,0,330,330,0],
 ["=wein|=wine|=vin|=vino|prosecco|champagner",83,.1,2.6,0,150,150,0],
 ["=kaffee|=coffee|espresso|=cafe|=caffe|=tee|=tea|=wasser|=water|=eau|=acqua",2,.2,0,0,200,200,0]];
const KE_DISH=/^(pizza|burger|kebab|sandwich|sushi|poke|lasagne|bolognese|carbonara|=curry|=suppe|=salat|gnocchi|risotto)/;
const FN=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/ß/g,"ss").replace(/[’`]/g,"'");
const FOOD_IX=FOOD.map(f=>({f,keys:f[0].split("|").map(k=>k.startsWith("=")?{w:true,k:FN(k.slice(1))}:{w:false,k:FN(k)})}));
function foodFind(t){const s=" "+FN(t)+" ";let best=null,bl=0;for(const x of FOOD_IX)for(const {w,k} of x.keys){if(k.length<=bl)continue;
  const i=s.indexOf(k);if(i<0)continue;if(w){const re=new RegExp("(^|[^a-z])"+k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?![a-z])");if(!re.test(s))continue}best=x.f;bl=k.length}return best}
const KE_NUMW={"ein":1,"eine":1,"einen":1,"einem":1,"einer":1,"a":1,"an":1,"one":1,"un":1,"une":1,"uno":1,"una":1,"zwei":2,"two":2,"deux":2,"due":2,"drei":3,"three":3,"trois":3,"tre":3,"vier":4,"four":4,"quatre":4,"quattro":4,"funf":5,"five":5,"cinq":5,"cinque":5,"sechs":6,"six":6,"halb":.5,"halbe":.5,"halben":.5,"halber":.5,"half":.5,"demi":.5,"demie":.5,"mezzo":.5,"mezza":.5,"anderthalb":1.5,"eineinhalb":1.5,"paar":2,"couple":2};
/* Einheiten → Gramm (oder Faktor fürs Stück / die Portion) */
const KE_UNITS=[[/^(kg|kilo)$/,1000],[/^(g|gr|gramm|gramm?e?s?|grams?|grammes?|grammi)$/,1],[/^(mg)$/,.001],[/^(l|liter|litre|litri|litro)$/,1000],[/^(dl|deziliter)$/,100],[/^(cl)$/,10],[/^(ml|milliliter)$/,1],
 [/^(el|essloffel|tbsp|tablespoons?|cuillere a soupe|cs|cucchiai?o?)$/,"el"],[/^(tl|teeloffel|tsp|teaspoons?|cuillere a cafe|cc|cucchiaini?o?)$/,"tl"],
 [/^(stuck|stk|stucke|x|pieces?|piece|pezz[io]|scheiben?|slices?|tranches?|fett[ae]|kugeln?|scoops?|riegel|bars?|dosen?|cans?|boite|scatolett[ae])$/,"pc"],
 [/^(portion(en)?|portions?|porzion[ei]|teller|plates?|assiette|piatto|schussel|schale|bowl|becher|pots?|vasetto)$/,"por"],[/^(tassen?|cups?|tasse|tazz[ae]|glas|glaser|glass(es)?|verres?|bicchier[ei])$/,"cup"],[/^(handvoll|handful|poignee|manciata)$/,"hand"]];
function unitOf(w){w=FN(w).replace(/[.,]$/,"");for(const [r,v] of KE_UNITS)if(r.test(w))return v;return null}
const KE_SIZE={"klein":.7,"kleine":.7,"kleiner":.7,"kleines":.7,"small":.7,"petit":.7,"petite":.7,"piccolo":.7,"piccola":.7,"gross":1.4,"grosse":1.4,"grosser":1.4,"grosses":1.4,"large":1.4,"big":1.4,"grand":1.4,"grande":1.4,"viel":1.3,"viele":1.3,"wenig":.6,"bisschen":.5,"etwas":.7,"doppelt":2,"double":2,"doppio":2};
/* einen Teil („100 g Magerquark“) lesen → {g, food, menge} */
function parsePart(txt,topping){const raw=txt.trim();if(!raw)return null;const s=FN(raw).replace(/(\d),(\d)/g,"$1.$2").replace(/½/g," .5 ").replace(/(\d)([a-z])/g,"$1 $2");
  const words=s.split(/\s+/).filter(Boolean);let num=null,unit=null,size=1;
  for(let i=0;i<words.length;i++){const w=words[i].replace(/[.,;:!?]+$/,"");
    if(/^\d+(\.\d+)?$/.test(w)||/^\d+\/\d+$/.test(w)){const n=w.includes("/")?w.split("/").reduce((a,b)=>+a/+b):+w;num=(num!=null&&num<1?num:0)+n;const u=words[i+1]&&unitOf(words[i+1]);if(u!=null){unit=u;i++}continue}
    if(num==null&&KE_NUMW[w]!=null){num=KE_NUMW[w];const u=words[i+1]&&unitOf(words[i+1]);if(u!=null){unit=u;i++}continue}
    if(KE_SIZE[w]!=null)size*=KE_SIZE[w];
    const u=unitOf(w);if(u!=null&&unit==null&&typeof u==="string"){unit=u;if(num==null)num=1}}
  const f=foodFind(raw);if(!f)return{name:raw,unknown:true};
  const [_,kc,pr,cb,ft,por,pc,top]=f;let g;
  if(typeof unit==="number")g=num*unit;
  else if(unit==="el")g=(num||1)*(kc>700?10:15);else if(unit==="tl")g=(num||1)*5;
  else if(unit==="pc")g=(num||1)*(pc||por);else if(unit==="por")g=(num||1)*por;else if(unit==="cup")g=(num||1)*(kc<120?250:80);else if(unit==="hand")g=(num||1)*30;
  else if(num!=null){g=num>=20?num:num*(pc||por)}
  else g=topping&&top?top:por;
  g=Math.max(1,Math.round(g*size));
  const liq=typeof unit==="number"&&unit>=10||/milch|milk|lait|saft|juice|cola|bier|wein|wasser|kaffee|coffee|cafe|tee|tea|shake|smoothie|cappuccino|kakao/.test(FN(raw))&&!/reis|rice|riz/.test(FN(raw));const menge=(typeof unit==="number"||(num!=null&&num>=20&&unit==null)?"":"ca. ")+g+(liq?" ml":" g");
  return{name:raw.replace(/^\s*(mit|with|avec|con|und|and|et|e)\s+/i,""),g,menge,kcal:kc*g/100,p:pr*g/100,c:cb*g/100,fat:ft*g/100,exact:num!=null||unit!=null,dish:KE_DISH.test(f[0])}}
/* ganze Beschreibung → Schätzung im gleichen Format wie die KI-Antwort */
function localEstimate(text){const t=String(text||"").replace(/^\s*(zmittag|zmorge|znacht|zvieri|z'vieri|fr(u|ü)hst(u|ü)ck|mittagessen|mittag|abendessen|snack|breakfast|lunch|dinner)\s*:\s*/i,"").replace(/\b(heute|gestern|zum|zu[mr]|als)\s+(fruhstuck|frühstück|mittag(essen)?|abendessen|znacht|zmittag|zmorge|snack|z'vieri|zvieri)\b/gi," ").replace(/\b(gegessen|getrunken|hatte|ich habe|ich hatte|i had|i ate|j'ai mange|ho mangiato)\b/gi," ").trim();if(!t)return null;
  const parts=[];const segs=t.split(/\s*(?:,|;|\+|&|\/)\s*|\s+(?:plus|dazu|sowie|und|and|et|e|y)\s+/i).filter(Boolean);
  segs.forEach((seg,si)=>{const sub=seg.split(/\s+(?=(?:mit|with|avec|con)\s)/i);let main=null;sub.forEach((x,j)=>{const top=j>0||(si>0&&!/\d/.test(x));const r=parsePart(x.replace(/^(mit|with|avec|con)\s+/i,""),top);if(!r)return;if(j===0)main=r;else if(main&&main.dish&&!r.unknown&&!/\d/.test(x)){["g","kcal","p","c","fat"].forEach(k=>r[k]*=.4);r.menge="ca. "+Math.round(r.g)+" g"}parts.push(r)})});
  const known=parts.filter(x=>!x.unknown);if(!known.length)return null;
  const sum=k=>Math.round(known.reduce((a,x)=>a+x[k],0));const unk=parts.filter(x=>x.unknown);
  return{name:t.charAt(0).toUpperCase()+t.slice(1),items:parts.map(x=>({name:x.name,menge:x.unknown?"?":x.menge,kcal:x.unknown?0:Math.round(x.kcal)})),
    kcal:sum("kcal"),protein:sum("p"),carbs:sum("c"),fat:sum("fat"),sicherheit:unk.length?"tief":known.every(x=>x.exact)?"hoch":"mittel",local:true,unknown:unk.map(x=>x.name)}}
window.ChangeEstimate=localEstimate;

/* KI-Kontext wie bei der Foto-Analyse */
function mealCtx(){const d=today();const t=targets(d);const e=eaten(d);const p=P();const wp=weightPlan();const slots=Object.keys(SLOT_SHARE);const later=slots.slice(slots.indexOf(curSlot())+1);
  return`Kontext: Tagesziel ${t.kcal} kcal, ${t.protein} g Protein, ${t.carbs} g Kohlenhydrate. Vor dieser Mahlzeit heute gegessen: ${e.kcal} kcal, ${e.p} g Protein. Uhrzeit ${fmt(nowMin())}. Noch geplante Mahlzeiten heute: ${later.join(", ")||"keine"}. Training heute: ${sessionsFor(d).map(s=>s.title+" "+s.min+" min").join(", ")}. Gewichtsziel: ${wp.has?p.targetWeight+" kg bis "+(p.targetDate||"offen"):"halten"}.${dietPrompt()} Weise im tipp darauf hin, falls die Mahlzeit nicht dazu passt.`}
const MEAL_JSON=`Antworte NUR als JSON:
{"name": kurzer deutscher Name, "items": [{"name": Zutat, "menge": "z. B. 150 g", "kcal": Zahl}], "kcal": Zahl, "protein": Zahl, "carbs": Zahl, "fat": Zahl, "sicherheit": "tief"|"mittel"|"hoch", "tipp": ein kurzer freundlicher Satz zu dieser Mahlzeit, "rest_des_tages": 1–2 Sätze: was die Person heute noch essen soll (konkrete Mahlzeit(en) mit ungefähren kcal und Protein), damit sie nach dieser Mahlzeit ihr Tagesziel erreicht. Nie unter das Ziel hungern lassen, keine extremen Ratschläge.}`;
const qTxt=s=>String(s||"").replace(/["“”„]/g,"'").replace(/\s+/g," ").trim().slice(0,400);
const okRes=r=>r&&!r.kein_essen&&+r.kcal>0;
async function aiText(txt){if(!sampleFn)return null;
  const r=await sampleFn.json(`Du bist Ernährungs-Coach. Hier ist die Beschreibung einer Mahlzeit: "${qTxt(txt)}".
Schätze realistisch Nährwerte. Halte dich genau an genannte Mengen (g, ml, Stück, EL, Becher …). Fehlt eine Menge, nimm eine typische Portion (Schweiz/Deutschland); was nach „mit“ steht, ist meist Beilage oder Topping in kleinerer Menge. Denk an Öl, Saucen und Getränke, wenn sie genannt sind.
${mealCtx()}
${MEAL_JSON}
Wenn das kein Essen oder Getränk ist: {"kein_essen": true}`,{modelTier:"quick"});
  return r}
/* einheitlicher Ablauf für Text, Foto oder beides */
async function runEstimate(){const note=ph.note||"";const blob=ph.blob;ph.status="busy";render();
  let r=null,err=null;
  try{
    if(blob){if(!sampleFn)throw{code:"no_ai"};
      r=await sampleFn.json(`Du bist Ernährungs-Coach. Analysiere das Foto einer Mahlzeit und schätze realistisch Portion und Nährwerte (typische Portionen Schweiz/Deutschland; achte auf Öl, Saucen, Getränke).${note?`
Die Person beschreibt das Essen so: "${qTxt(note)}". Nutze das (Zutaten, Mengen, Zubereitung). Bei Mengen gilt die Beschreibung vor dem, was du auf dem Foto schätzt.`:""}
${mealCtx()}
${MEAL_JSON}
Wenn kein Essen zu sehen ist: {"kein_essen": true}`,{images:[blob],cache:false});
      if(r&&r.kein_essen&&!note){ph=Object.assign(ph,{status:"error",err:"Auf dem Foto ist kein Essen zu erkennen. Versuch es nochmal von oben, mit dem ganzen Teller im Bild – oder schreib einfach, was es ist."});render();return}}
    else if(sampleFn)r=await aiText(note);
  }catch(e){err=e}
  if(!okRes(r)&&note){const l=localEstimate(note);if(l)r=l}
  if(okRes(r)){if(!r.name&&note)r.name=note.charAt(0).toUpperCase()+note.slice(1);ph=Object.assign(ph,{status:"done",res:r})}
  else{const c=err&&err.code;
    ph=Object.assign(ph,{status:"error",err:c==="not_granted"?"Für die Schätzung braucht die App deine Erlaubnis, Text oder Bilder an Claude zu senden. Oder schreib Zutaten mit Menge, z. B. „200 g Reis mit Poulet“ – das rechnet die App auch selbst.":
      c==="image_rejected"?"Dieses Bildformat geht nicht. Versuch ein JPG oder PNG.":c==="rate_limited"?"Kurz Pause, zu viele Anfragen. In einer Minute nochmal.":
      note?"Das kenne ich noch nicht. Schreib es mit Zutaten und Menge, z. B. „200 g Reis mit Poulet und Gemüse“ – oder trag kcal unten von Hand ein.":"Die Analyse hat nicht geklappt. Schreib dazu, was es ist, oder trag die Mahlzeit unten von Hand ein."})}
  render()}
/* Foto gewählt: Beschreibung aus dem Feld mitnehmen */
onPhoto=async function(ev){const file=ev.target.files&&ev.target.files[0];if(!file)return;
  const ti=document.getElementById("ke-t");const note=ti?ti.value.trim():(ph.note||"");
  let blob;try{blob=await shrink(file)}catch(e){blob=file}
  if(ph.url)URL.revokeObjectURL(ph.url);ph={status:"busy",url:URL.createObjectURL(blob),blob,note};await runEstimate()};
const KE_EX=["100 g Magerquark mit Himbeeren","2 Scheiben Vollkornbrot mit Käse","Poke Bowl mit Lachs","Banane und 30 g Mandeln"];
photoCard=function(){
  const img=ph.url?`<img class="photo-prev" src="${ph.url}" alt="Dein Essen">`:"";
  if(ph.status==="busy")return`<div class="section"><div class="card stack" style="gap:10px">${img}${ph.note?`<p class="small"><b>${esc(ph.note)}</b></p>`:""}<p class="small muted pulse">${ph.blob?"Die App schaut sich dein Essen an… (10–30 s)":"Die App rechnet…"}</p></div></div>`;
  if(ph.status==="done"){const r=ph.res;const k=Math.round(+r.kcal||0);const fct=r.sicherheit==="hoch"?.15:r.sicherheit==="tief"?.4:.25;
    return`<div class="section"><form data-form="photo" class="card stack" style="gap:10px" id="ke-res">${img}
    <div class="row" style="justify-content:space-between"><h3 data-noi18n>${esc(r.name||T("Mahlzeit"))}</h3><span class="chip ${r.sicherheit==="hoch"?"ok":r.sicherheit==="tief"?"bad":"warn"}">Schätzung ${esc(r.sicherheit||"mittel")}</span></div>
    ${k?`<p class="small muted">Wahrscheinlich zwischen <b class="num">${Math.round(k*(1-fct)/10)*10}</b> und <b class="num">${Math.round(k*(1+fct)/10)*10} kcal</b>. ${ph.blob?"Fotos zeigen weder Öl noch Portionsgrösse genau – eine Beschreibung mit Menge macht es genauer.":"Je genauer die Menge (g, Stück, EL), desto genauer die Zahl."}</p>`:""}
    ${r.local?`<p class="small muted"><span>Ohne KI aus der Nährwert-Tabelle der App gerechnet.</span>${(r.unknown||[]).length?` <span>Nicht erkannt:</span> <b data-noi18n>${esc(r.unknown.join(", "))}</b> <span>– bitte kcal dafür ergänzen.</span>`:""}</p>`:""}
    ${(r.items||[]).length?`<div class="list">${r.items.map(i=>`<div class="li" style="grid-template-columns:1fr auto;padding:6px 0"><span class="small" data-noi18n>${esc(i.name)} <span class="muted">${esc(i.menge||"")}</span></span><span class="small num muted">${Math.round(+i.kcal||0)} kcal</span></div>`).join("")}</div>`:""}
    <div class="grid3"><div class="f"><label for="ph-k">kcal</label><input id="ph-k" name="kcal" type="number" inputmode="numeric" value="${k}"></div><div class="f"><label for="ph-p">Protein g</label><input id="ph-p" name="p" type="number" inputmode="numeric" value="${Math.round(+r.protein||0)}"></div><div class="f"><label for="ph-s">Mahlzeit</label><select id="ph-s" name="slot">${Object.keys(SLOT_SHARE).map(s=>`<option ${s===curSlot()?"selected":""}>${s}</option>`).join("")}</select></div></div>
    <input type="hidden" name="name" value="${esc(r.name||ph.note||"Mahlzeit")}">
    ${r.tipp?`<p class="small muted">${esc(r.tipp)}</p>`:""}
    <div class="row"><button class="btn primary" type="submit">Eintragen</button><button class="btn ghost" type="button" data-act="photo-cancel">Verwerfen</button></div>
    <details class="guide"${ph.more?" open":""}><summary>Stimmt nicht ganz? Genauer beschreiben</summary><div class="row" style="gap:8px;margin-top:8px"><input id="ke-more" aria-label="Genauer beschreiben" placeholder="z. B. eher 200 g, dazu 1 EL Honig" style="flex:1;min-width:0"><button class="btn sm" type="button" data-act="ke-redo">Neu rechnen</button></div></details></form></div>`}
  return`<div class="section"><form data-form="kest" class="card stack" style="gap:10px">
   ${ph.after?`<div class="alert info"><div><h3>Für den Rest des Tages</h3><p class="small">${esc(ph.after)}</p></div></div>`:""}
   ${ph.status==="error"?`${img}<div class="alert warn"><div><p class="small">${esc(ph.err)}</p></div></div>`:""}
   <div><h3>Kalorien schätzen</h3><p class="small muted">Schreib einfach, was du isst – am besten mit Menge. ${photoCap?"Ein Foto dazu macht es noch genauer.":""}</p></div>
   <div class="f"><label for="ke-t">Was isst du?</label><input id="ke-t" name="t" autocomplete="off" value="${esc(ph.status==="error"?ph.note||"":ph.draft||"")}" placeholder="z. B. 100 g Magerquark mit Himbeeren"></div>
   <div class="row" style="gap:6px">${KE_EX.map(x=>`<button type="button" class="chip" data-act="ke-ex" data-v="${esc(x)}">${esc(x)}</button>`).join("")}</div>
   <div class="row" style="gap:8px"><button class="btn primary" type="submit">Kalorien schätzen</button>${photoCap?`<label class="btn" for="photo-in">${CAM} ${"Foto dazu"}</label><input id="photo-in" type="file" accept="image/*" hidden>`:""}</div>
   ${photoCap?`<p class="small muted">Tipp: Erst kurz beschreiben („Pasta mit Pesto, grosse Portion“), dann Foto – so rechnet die App mit beidem.</p>`:""}
  </form></div>`};
document.addEventListener("submit",e=>{const f=e.target;if(!f||f.dataset.form!=="kest")return;e.preventDefault();const v=String(new FormData(f).get("t")||"").trim();
  if(!v){toast("Schreib kurz, was du isst");const i=f.querySelector("#ke-t");if(i)i.focus();return}if(ph.url)URL.revokeObjectURL(ph.url);ph={status:"busy",note:v};runEstimate()});
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-act]");if(!b)return;const a=b.dataset.act;
  if(a==="ke-ex"){const i=document.getElementById("ke-t");if(i){i.value=b.textContent.trim();i.focus()}}
  if(a==="ke-redo"){const m=document.getElementById("ke-more");const v=m?m.value.trim():"";if(!v){toast("Schreib kurz, was anders ist");return}
    ph.note=(ph.note?ph.note+". ":"")+v;ph.more=false;runEstimate()}});
/* Formular „Was hast du gegessen?“ und Schnell-Eingabe: KI mit Mengen, sonst Nährwert-Tabelle */
estimateMeal=async function(name){
  if(sampleFn){try{const r=await sampleFn.json(`Schätze Energie und Protein dieser Mahlzeit: "${qTxt(name)}". Halte dich genau an genannte Mengen (g, ml, Stück, EL); fehlt eine Menge, nimm eine typische Portion in der Schweiz/Deutschland. Antworte nur als JSON {"kcal": Zahl, "protein": Zahl in Gramm}.`,{modelTier:"quick"});
    if(r&&r.kcal>0)return{kcal:Math.round(r.kcal),p:Math.round(r.protein||0)}}catch(e){}}
  const l=localEstimate(name);return l&&l.kcal>0?{kcal:l.kcal,p:l.protein}:null};

/* ============ Essen in der Nähe: Standort, eigener Ort, Links, die überall funktionieren ============ */
let geo=null;/* nur im Speicher, wird nie gespeichert oder verschickt */
const NEAR_Q={de:"in der Nähe",en:"near me",fr:"à proximité",it:"vicino a me"};
const NEAR_PLACES=[["Gesund essen",{de:"gesundes Restaurant",en:"healthy restaurant",fr:"restaurant healthy",it:"ristorante salutare"}],["Bowl & Salat",{de:"Salat Bowl",en:"salad bowl",fr:"salad bar",it:"insalateria"}],["Poke & Sushi",{de:"Poke Bowl",en:"poke bowl",fr:"poke bowl",it:"poke"}],
 ["Asiatisch",{de:"asiatisches Restaurant",en:"asian restaurant",fr:"restaurant asiatique",it:"ristorante asiatico"}],["Supermarkt-Take-away",{de:"Supermarkt",en:"supermarket",fr:"supermarché",it:"supermercato"}],["Bäckerei",{de:"Bäckerei",en:"bakery",fr:"boulangerie",it:"panetteria"}],["Kantine/Mensa",{de:"Mensa",en:"cafeteria",fr:"cafétéria",it:"mensa"}]];
function foodPlace(){const p=P();const di=dayInfo(today());return p.foodPlace||(di.type==="schule"?p.schoolPlace:di.type==="arbeit"?p.workPlace:"")||p.home||p.city||""}
function nearUrl(q,place){if(geo&&!place)return"https://www.google.com/maps/search/"+encodeURIComponent(q)+"/@"+geo.lat.toFixed(5)+","+geo.lng.toFixed(5)+",15z";
  return"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(q+" "+(place||NEAR_Q[LANG]||NEAR_Q.de))}
/* alte Aufrufe („… in der Nähe von Zürich“) → saubere Suche ohne deutschen Füllsatz */
mapsSearch=function(q,near){const m=String(near||"").match(/^in der Nähe von (.+)$/);const pl=m?m[1]:(near&&near!=="in der Nähe"?near:"");return nearUrl(q,geo&&!m?"":pl)};
/* Standort-Schalter: einmal einschalten, dann sucht die App bei jedem Öffnen selbst.
   Die Koordinaten bleiben nur im Speicher; gemerkt wird nur „Schalter an“. */
let geoSt="off",geoAcc=0,geoAt=0,geoErr=0,nearRes=null,nearKey="",nearBusy=false,nearFilter="alle";
const geoOn=()=>!!UI().nearGeo;
function nearRefresh(){const el=document.getElementById("near");if(el)el.outerHTML=nearSection()}
try{const st=document.createElement("style");st.textContent=`.gsw{display:flex;align-items:center;gap:12px;width:100%;text-align:left;background:none;border:0;padding:0;font:inherit;color:inherit;cursor:pointer}
.gsw .tr{flex:none;width:52px;height:32px;border-radius:99px;background:var(--line);position:relative;transition:background .2s}
.gsw .tr::after{content:"";position:absolute;top:3px;left:3px;width:26px;height:26px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform .2s}
.gsw[aria-checked="true"] .tr{background:var(--accent)}.gsw[aria-checked="true"] .tr::after{transform:translateX(20px)}
.gsw .tx{flex:1;min-width:0}.gsw .tx b{display:block}.near-li{display:grid;grid-template-columns:1fr auto;gap:10px;align-items:center;padding:10px 0;border-top:1px solid var(--line)}
.near-li:first-child{border-top:0}.near-li .n{font-weight:600}.near-dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:#22a06b;margin-right:6px}`;document.head.appendChild(st)}catch(e){}
function geoLocate(force){if(!navigator.geolocation){geoSt="unsupported";nearRefresh();return}
  if(geoSt==="busy")return;if(!force&&geo&&Date.now()-geoAt<600000)return;geoSt="busy";nearRefresh();
  navigator.geolocation.getCurrentPosition(pos=>{geo={lat:pos.coords.latitude,lng:pos.coords.longitude};geoAcc=Math.round(pos.coords.accuracy||0);geoAt=Date.now();geoSt="on";nearRefresh();nearFetch()},
   err=>{geo=null;geoErr=err&&err.code||0;geoSt=geoErr===1?"denied":"error";nearRefresh()},{enableHighAccuracy:true,timeout:15000,maximumAge:300000})}
/* Orte rund um den Standort aus OpenStreetMap (gerundet auf ca. 100 m). Geht das nicht (z. B. in der Claude-Ansicht), bleiben die Maps-Knöpfe. */
const OSM_EP=["https://overpass-api.de/api/interpreter","https://overpass.private.coffee/api/interpreter"];
const GOOD_RX=/salad|poke|vegetarian|vegan|sushi|japanese|vietnamese|thai|korean|asian|mediterranean|greek|lebanese|middle_eastern|indian|juice|healthy|bowl|soup|falafel|buddha/;
const MEH_RX=/burger|pizza|kebab|doner|chicken|fried|donut|ice_cream|hot_dog|friture|fish_and_chips/;
function distM(a,b){const R=6371000,r=x=>x*Math.PI/180;const dLa=r(b.lat-a.lat),dLo=r(b.lng-a.lng);const h=Math.sin(dLa/2)**2+Math.cos(r(a.lat))*Math.cos(r(b.lat))*Math.sin(dLo/2)**2;return 2*R*Math.asin(Math.sqrt(h))}
async function nearFetch(){if(!geo||nearBusy)return;const la=+geo.lat.toFixed(3),lo=+geo.lng.toFixed(3);const key=la+","+lo;if(key===nearKey&&nearRes)return;nearBusy=true;
  const q=`[out:json][timeout:10];(nwr(around:900,${la},${lo})["amenity"~"^(restaurant|fast_food|cafe|food_court)$"]["name"];nwr(around:900,${la},${lo})["shop"~"^(supermarket|bakery|convenience|deli)$"]["name"];);out center 60;`;
  let data=null;for(const ep of OSM_EP){try{const ac=new AbortController();const tm=setTimeout(()=>ac.abort(),12000);
    const r=await fetch(ep,{method:"POST",body:"data="+encodeURIComponent(q),headers:{"Content-Type":"application/x-www-form-urlencoded"},signal:ac.signal});clearTimeout(tm);if(r.ok){data=await r.json();break}}catch(e){}}
  nearBusy=false;
  if(!data||!Array.isArray(data.elements)){nearRes="na";nearKey=key;nearRefresh();return}
  const me={lat:geo.lat,lng:geo.lng};
  nearRes=data.elements.map(e=>{const t=e.tags||{};const lat=e.lat??(e.center&&e.center.lat),lng=e.lon??(e.center&&e.center.lon);if(lat==null)return null;
    const cu=String(t.cuisine||"").toLowerCase();const kind=t.shop?(t.shop==="bakery"?"baeckerei":"laden"):t.amenity==="cafe"?"cafe":t.amenity==="fast_food"?"takeaway":"restaurant";
    const veg=/yes|only/.test(t["diet:vegetarian"]||"")||/yes|only/.test(t["diet:vegan"]||"");
    const good=GOOD_RX.test(cu)||veg||kind==="laden";const meh=!good&&MEH_RX.test(cu);
    return{name:String(t.name).slice(0,60),kind,cu:cu.split(/[;,]/)[0].replace(/_/g," "),lat,lng,d:distM(me,{lat,lng}),good,meh,open:t.opening_hours||""}}).filter(Boolean).sort((a,b)=>a.d-b.d);
  nearKey=key;nearRefresh()}
const KIND_L={restaurant:"Restaurant",takeaway:"Take-away",cafe:"Café",baeckerei:"Bäckerei",laden:"Laden"};
function dirUrl(x){return"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(x.name+" "+x.lat.toFixed(5)+","+x.lng.toFixed(5))}
function nearList(){if(!geoOn()||geoSt!=="on")return"";
  if(nearBusy||(!nearRes&&geo))return`<p class="small muted pulse">Suche Orte in deiner Nähe…</p>`;
  if(nearRes==="na"||!nearRes)return"";
  const F={alle:()=>true,gesund:x=>x.good,takeaway:x=>x.kind==="takeaway"||x.kind==="cafe",laden:x=>x.kind==="laden"||x.kind==="baeckerei"};
  const L=nearRes.filter(F[nearFilter]||F.alle).slice(0,8);
  const chips=[["alle","Alle"],["gesund","Gesunde Wahl"],["takeaway","Take-away & Café"],["laden","Läden"]].map(([k,n])=>`<button type="button" class="chip${nearFilter===k?" on":""}" aria-pressed="${nearFilter===k}" data-act="near-f" data-v="${k}">${n}</button>`).join("");
  return`<div class="row" style="gap:6px">${chips}</div>
   ${L.length?`<div>${L.map(x=>`<div class="near-li"><div style="min-width:0"><div class="n" data-noi18n>${x.good?'<span class="near-dot" aria-hidden="true"></span>':""}${esc(x.name)}</div><div class="small muted"><span>${KIND_L[x.kind]}</span>${x.cu?` · <span data-noi18n>${esc(x.cu)}</span>`:""} · <span class="num">${x.d<1000?Math.round(x.d/10)*10+" m":(x.d/1000).toFixed(1).replace(".",",")+" km"}</span> · <span class="num">${Math.max(1,Math.round(x.d/80))} Min. zu Fuss</span></div></div><a class="btn sm" href="${esc(dirUrl(x))}" target="_blank" rel="noopener" aria-label="In Maps öffnen">Hin ↗</a></div>`).join("")}</div>`:`<p class="small muted">Hier in der Nähe nichts Passendes gefunden. Probier die Knöpfe unten.</p>`}
   <p class="small muted"><span class="near-dot" aria-hidden="true"></span>Gesunde Wahl: Salat, Bowl, Asiatisch, Vegetarisch oder ein Laden zum Selberzusammenstellen. Daten: © OpenStreetMap-Mitwirkende.</p>`}
function geoHelp(){const ios=/iP(hone|ad|od)/.test(navigator.userAgent);const app=!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());const emb=window.self!==window.top;
  if(geoSt==="unsupported")return"Dieses Gerät kann den Standort hier nicht teilen. Gib einfach einen Ort ein.";
  if(geoSt==="denied")return app?(ios?"Standort ist für Change gesperrt. Erlauben: Einstellungen → Change → Standort → „Beim Verwenden der App“.":"Standort ist für Change gesperrt. Erlauben: Einstellungen → Apps → Change → Berechtigungen → Standort."):
    emb?"In dieser eingebetteten Ansicht darf die App den Standort nicht abfragen. Gib einen Ort ein – oder nutz die Handy-App bzw. die Web-App im Browser.":
    ios?"Standort ist gesperrt. Erlauben: Einstellungen → Datenschutz & Sicherheit → Ortungsdienste → einschalten, dann beim Browser „Beim Verwenden“. Danach Schalter aus und wieder an.":"Standort ist gesperrt. Erlauben: im Browser auf das Symbol links neben der Adresse tippen → Standort → Zulassen. Danach Schalter aus und wieder an.";
  return"Standort gerade nicht gefunden (kein GPS-Empfang?). Versuch es draussen nochmal oder gib einen Ort ein."}
function nearSection(){const on=geoOn();const usingGeo=on&&geoSt==="on"&&!!geo;const place=foodPlace();
  const L=NEAR_PLACES.map(([n,q])=>`<a class="btn sm" href="${esc(nearUrl(q[LANG]||q.de,usingGeo?"":place))}" target="_blank" rel="noopener" data-near>${n} ↗</a>`).join("");
  const sub=!on?(place?`<span>Aus · gesucht wird bei</span> <b data-noi18n>${esc(place)}</b>`:`<span>Aus · einschalten, dann findet die App, was um dich herum ist</span>`):
    geoSt==="busy"?`<span class="pulse">Suche deinen Standort…</span>`:usingGeo?`<span>An · genau auf ca.</span> <span class="num">${Math.max(10,Math.round(geoAcc/10)*10)} m</span>`:geoSt==="denied"?`<span>Nicht erlaubt</span>`:`<span>Standort nicht gefunden</span>`;
  return`<div class="section" id="near"><div class="section-h"><h2>Essen in der Nähe</h2>${usingGeo?`<button type="button" class="btn sm ghost" data-act="near-geo">Aktualisieren</button>`:""}</div>
   <div class="card stack" style="gap:12px">
    <button type="button" class="gsw" role="switch" aria-checked="${on}" data-act="near-toggle"><span class="tx"><b>📍 Standort verwenden</b><span class="small muted">${sub}</span></span><span class="tr" aria-hidden="true"></span></button>
    ${on&&(geoSt==="denied"||geoSt==="error"||geoSt==="unsupported")?`<div class="alert warn"><div><p class="small">${esc(geoHelp())}</p>${geoSt==="error"?`<button type="button" class="btn sm" data-act="near-geo" style="margin-top:8px">Nochmal versuchen</button>`:""}</div></div>`:""}
    ${nearList()}
    <div class="row" style="gap:8px">${L}</div>
    ${usingGeo?"":`<form data-form="near-place" class="row" style="gap:8px"><input name="pl" aria-label="Ort" value="${esc(P().foodPlace||"")}" placeholder="${place?"Anderer Ort, z. B. Zürich HB":"Wo bist du? z. B. Bern Bahnhof"}" style="flex:1;min-width:0"><button class="btn sm" type="submit">Ort nehmen</button></form>`}
    <p class="small muted">${usingGeo?"Dein Standort bleibt auf diesem Gerät. Für die Liste fragt die App OpenStreetMap nach Orten in der Umgebung (auf ca. 100 m gerundet), gespeichert wird nichts.":"Öffnet Google Maps mit Restaurants und Läden in der Nähe."}</p>
    <details class="guide"><summary>Was bestelle ich wo?</summary><dl>${Object.entries(ORDER).map(([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl></details></div></div>`}
{const _v=vEssenHeute;vEssenHeute=function(){const h=_v();const a=h.indexOf('<div class="section"><div class="section-h"><h2>Essen in der Nähe</h2>');if(a<0)return h;const end='</dl></details></div></div>';const b=h.indexOf(end,a);if(b<0)return h;
  if(geoOn()&&geoSt!=="busy"&&geoSt!=="denied"&&geoSt!=="unsupported"&&(!geo||Date.now()-geoAt>600000)&&geoSt!=="error")setTimeout(()=>geoLocate(false),0);
  return h.slice(0,a)+nearSection()+h.slice(b+end.length)}}
document.addEventListener("submit",e=>{const f=e.target;if(!f||f.dataset.form!=="near-place")return;e.preventDefault();const v=String(new FormData(f).get("pl")||"").trim().slice(0,80);
  S.profile.foodPlace=v;if(v&&geoOn()){setUI("nearGeo",false);geo=null;geoSt="off"}commit();toast(v?T("Ort gespeichert:")+" "+v:"Ort zurückgesetzt")});
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-act]");if(!b)return;const a=b.dataset.act;
  if(a==="near-toggle"){const on=!geoOn();setUI("nearGeo",on);if(on){geoSt="off";geoLocate(true)}else{geo=null;geoSt="off";nearRes=null;nearKey="";nearRefresh()}return}
  if(a==="near-geo"){geoSt="off";geoLocate(true);return}
  if(a==="near-f"){nearFilter=b.dataset.v;nearRefresh()}});
/* Externe Links: Falls sich nichts öffnet (z. B. in einer eingebetteten Ansicht), Link zum Kopieren anbieten */
document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest('a[target="_blank"]');if(!a||e.defaultPrevented)return;
  try{if(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform())return}catch(_){}
  const href=a.href;let left=false;const onBlur=()=>{left=true};window.addEventListener("blur",onBlur,{once:true});document.addEventListener("visibilitychange",onBlur,{once:true});
  setTimeout(()=>{window.removeEventListener("blur",onBlur);document.removeEventListener("visibilitychange",onBlur);if(left||document.hidden)return;linkBox(href)},1500)});
function linkBox(href){let el=document.getElementById("linkbox");if(!el){el=document.createElement("div");el.id="linkbox";el.setAttribute("role","dialog");document.body.appendChild(el)}
  el.innerHTML=`<div class="card stack" style="gap:8px;position:fixed;left:12px;right:12px;bottom:calc(84px + env(safe-area-inset-bottom));z-index:60;box-shadow:0 10px 30px rgba(0,0,0,.25);max-width:520px;margin:0 auto">
   <b>Hat sich nichts geöffnet?</b><p class="small muted">Manche Ansichten lassen keine neuen Fenster zu. Kopier den Link und öffne ihn im Browser oder in Maps.</p>
   <input readonly value="${esc(href)}" aria-label="Link" data-noi18n style="font-size:12px">
   <div class="row" style="gap:8px"><button type="button" class="btn sm primary" data-lb="copy">Link kopieren</button><a class="btn sm ghost" href="${esc(href)}" target="_top" rel="noopener" data-lb="top">Hier öffnen</a><button type="button" class="btn sm ghost" data-lb="close">Schliessen</button></div></div>`;
  el.hidden=false;
  el.onclick=ev=>{const k=ev.target.closest("[data-lb]");if(!k)return;const v=k.dataset.lb;
    if(v==="close"){el.hidden=true}
    if(v==="copy"){const inp=el.querySelector("input");const done=()=>{toast("Link kopiert");el.hidden=true};
      try{navigator.clipboard.writeText(href).then(done,()=>{inp.select();try{document.execCommand("copy");done()}catch(_){toast("Bitte Link markieren und kopieren")}})}catch(_){inp.select();try{document.execCommand("copy");done()}catch(__){}}}}}
window.ChangeNearUrl=nearUrl;
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target&&e.target.id==="ke-more"){e.preventDefault();const b=document.querySelector('[data-act="ke-redo"]');if(b)b.click()}});
document.addEventListener("input",e=>{if(e.target&&e.target.id==="ke-t")ph.draft=e.target.value});
{const _p=vPrivacy;vPrivacy=function(){return _p().replace('<h3>Wofür?</h3>','<h3>Standort</h3><p class="small">Nur wenn du bei „Essen in der Nähe“ den Schalter „Standort verwenden“ einschaltest. Die genaue Position bleibt auf deinem Gerät und wird nicht gespeichert. Für die Liste in der Nähe schickt die App die auf ca. 100 m gerundete Position an OpenStreetMap (Overpass-Server); wenn du auf einen Ort tippst, öffnet sich Google Maps. Ausschalten jederzeit mit demselben Schalter.</p><h3>Wofür?</h3>')}}
