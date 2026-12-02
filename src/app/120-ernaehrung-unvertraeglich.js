/* ============ Ernährungsweise & Unverträglichkeiten ============ */
const DIETS={laktose:"Laktoseintoleranz",gluten:"Glutenfrei / Zöliakie",nuss:"Nussallergie",vegetarisch:"Vegetarisch",vegan:"Vegan",fruktose:"Fruktoseintoleranz"};
const SUBS={
 laktose:{"Naturjoghurt":"Laktosefreier Joghurt","Milch":"Laktosefreie Milch","Butter":"Laktosefreie Butter","Skyr oder Magerquark":"Laktosefreier Quark","Feta":"Laktosefreier Feta"},
 gluten:{"Haferflocken":"Glutenfreie Haferflocken","Vollkornbrot":"Glutenfreies Brot","Vollkornpasta":"Glutenfreie Pasta (Reis/Mais)","Sojasauce":"Tamari (glutenfreie Sojasauce)"},
 nuss:{"Haselnüsse":"Kürbiskerne"},
 fruktose:{"Honig":"Reissirup","Apfel":"Banane","Zwiebel":"Schnittlauch (statt Zwiebel)","Knoblauch":"Knoblauch-Öl"},
 vegetarisch:{"Pouletbrust":"Tofu natur","Thon in Wasser":"Kichererbsen (Dose)","Lachsfilet":"Räuchertofu"},
 vegan:{"Pouletbrust":"Tofu natur","Thon in Wasser":"Kichererbsen (Dose)","Lachsfilet":"Räuchertofu","Naturjoghurt":"Sojajoghurt","Milch":"Haferdrink","Eier":"Tofu (als Rührtofu)","Butter":"Pflanzenmargarine","Parmesan":"Hefeflocken","Feta":"Veganer Feta","Skyr oder Magerquark":"Soja-Skyr","Honig":"Ahornsirup"}};
function diets(){return P().diet||[]}
function adaptName(n){let out=n;let changed=false;diets().forEach(dk=>{const m=SUBS[dk];if(m&&m[out]){out=m[out];changed=true}});return{n:out,changed}}
function adaptIng(i){const a=adaptName(i[0]);if(!a.changed)return i;const c=i.slice();c[0]=a.n;return c}
function dietNote(){const d=diets();return d.length?d.map(k=>DIETS[k]).join(", ")+(P().conditions?"; "+P().conditions:""):(P().conditions||"")}
function dietPrompt(){const n=dietNote();return n?` Wichtig – Ernährungsweise/Unverträglichkeiten/Erkrankungen: ${n}. Nur passende Zutaten verwenden.`:""}

