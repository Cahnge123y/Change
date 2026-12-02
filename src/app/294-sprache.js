/* ============ Sprachen: Deutsch · English · Français · Italiano ============ */
/* Die App ist auf Deutsch geschrieben. Für andere Sprachen übersetzt diese Ebene alles, was angezeigt wird:
   1) exakte Texte, 2) Texte mit Zahlen („Bett um 22:15“ → Vorlage „Bett um {n}“), 3) bekannter Anfang + Rest
   („Guten Abend, Angelina“), 4) Wochentage und Monate. Eigene Einträge bleiben, wie man sie geschrieben hat.
   Die KI antwortet in der gewählten Sprache. */
const LANGS=[["de","Deutsch"],["en","English"],["fr","Français"],["it","Italiano"]];
const LIX={en:0,fr:1,it:2};
function curLang(){const U=UI();if(U.lang&&LANGS.some(l=>l[0]===U.lang))return U.lang;const n=String(navigator.language||"de").slice(0,2).toLowerCase();return LIX[n]!=null||n==="de"?n:"de"}
const LANG=curLang();
try{document.documentElement.lang=LANG}catch(e){}
const NUM_RX=/\d+(?:[.,:'’]\d+)*/g;
const I18N_PRE=new Map();
if(LANG!=="de"){Object.keys(I18N).forEach(k=>{if(k.length<6||k.includes("{n}"))return;const b=k.slice(0,3);if(!I18N_PRE.has(b))I18N_PRE.set(b,[]);I18N_PRE.get(b).push(k)});I18N_PRE.forEach(a=>a.sort((x,y)=>y.length-x.length))}
const DAYS={de:["Sonntag","Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag"],en:["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],fr:["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"],it:["domenica","lunedì","martedì","mercoledì","giovedì","venerdì","sabato"]};
const MONTHS={de:["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"],en:["January","February","March","April","May","June","July","August","September","October","November","December"],fr:["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"],it:["gennaio","febbraio","marzo","aprile","maggio","giugno","luglio","agosto","settembre","ottobre","novembre","dicembre"]};
const WORD_RX=LANG==="de"?[]:DAYS.de.map((w,i)=>[new RegExp("(^|[^A-Za-zÄÖÜäöüß])"+w+"(?![a-zäöüß])","g"),"$1"+DAYS[LANG][i]]).concat(MONTHS.de.filter(w=>w.length>3).map(w=>[new RegExp("(^|[^A-Za-zÄÖÜäöüß])"+w+"(?![a-zäöüß])","g"),"$1"+MONTHS[LANG][MONTHS.de.indexOf(w)]]));
const WORD_ANY=new RegExp(DAYS.de.concat(MONTHS.de.filter(w=>w.length>3)).join("|"));
function trWords(t){if(!WORD_ANY.test(t))return null;let o=t;for(const [r,v] of WORD_RX)o=o.replace(r,v);return o===t?null:o}
const TR_MEMO=new Map();
function tr(t,depth){if(LANG==="de"||!t)return null;if(!depth&&TR_MEMO.has(t))return TR_MEMO.get(t);const r=tr0(t,depth);if(!depth){if(TR_MEMO.size>8000)TR_MEMO.clear();TR_MEMO.set(t,r)}return r}
function tr0(t,depth){const i=LIX[LANG];let v=I18N[t];if(v)return v[i];
  if(/\d/.test(t)){const nums=t.match(NUM_RX)||[];const k=t.replace(NUM_RX,"{n}");v=I18N[k];if(v){let j=0;return v[i].replace(/\{n\}/g,()=>nums[j++]??"")}}
  if(!depth){const b=I18N_PRE.get(t.slice(0,3));if(b)for(const k of b){if(t.length>k.length&&t.startsWith(k)&&/[\s,:;·–(—]/.test(t[k.length])){const rest=t.slice(k.length);const rt=tr(rest.trim(),1);return I18N[k][i]+(rt!=null?rest.replace(rest.trim(),rt):rest)}}}
  return trWords(t)}
function T(s){return tr(s)??s}
/* DOM übersetzen */
const I18N_SET=new WeakMap();
const SKIP_SEL="script,style,textarea,.msg,[data-noi18n],.sync-code";
/* Eigene Einträge (Titel, Namen) nie übersetzen */
let USER_TXT=new Set(),userKey="";
function userStrings(){if(!S)return USER_TXT;const k=(S.savedAt||0)+":"+(S.events||[]).length+":"+(S.tasks||[]).length;if(k===userKey)return USER_TXT;userKey=k;const set=new Set();const add=x=>{if(typeof x==="string"&&x.trim())set.add(x.trim())};
  if(!S.demo){(S.events||[]).forEach(e=>add(e.title));(S.tasks||[]).forEach(t=>{add(t.title);add(t.subject);(t.topics||[]).forEach(p=>add(p.name))});(S.goals||[]).forEach(g=>{add(g.title);add(g.current);add(g.target);(g.milestones||[]).forEach(m=>add(m.title))});
   (S.habits||[]).forEach(h=>{add(h.title);add(h.note)});(S.trackers||[]).forEach(t=>{add(t.name);add(t.unit)});(S.metrics||[]).forEach(m=>add(m.name));(S.shopping||[]).forEach(x=>add(x.n));
   Object.values(S.meals||{}).forEach(L=>(L||[]).forEach(m=>add(m.name)));Object.values(S.acts||{}).forEach(L=>(L||[]).forEach(a=>add(a.name)));add((S.profile||{}).name)}
  USER_TXT=set;return set}
function trText(n){const raw=n.nodeValue;if(!raw||I18N_SET.get(n)===raw)return;const t=raw.trim();if(!t||!/[A-Za-zÄÖÜäöüß]/.test(t))return;
  const pe=n.parentElement;if(!pe||pe.closest(SKIP_SEL))return;if(userStrings().has(t)){I18N_SET.set(n,raw);return}const x=tr(t);if(x!=null&&x!==t){if(pe.tagName==="OPTION"&&!pe.hasAttribute("value"))pe.setAttribute("value",t);const out=raw.replace(t,x);n.nodeValue=out;I18N_SET.set(n,out)}else I18N_SET.set(n,raw)}
function trAttrs(el){for(const a of["placeholder","aria-label","title"]){const v=el.getAttribute&&el.getAttribute(a);if(!v||el.dataset["i18n_"+a.replace("-","")]===v)continue;const x=tr(v.trim());if(x!=null){el.setAttribute(a,x);el.dataset["i18n_"+a.replace("-","")]=x}}}
function trTree(root){if(LANG==="de"||!root)return;if(root.nodeType===3){trText(root);return}if(root.nodeType!==1)return;if(root.closest&&root.closest(SKIP_SEL))return;
  trAttrs(root);root.querySelectorAll&&root.querySelectorAll("[placeholder],[aria-label],[title]").forEach(trAttrs);
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode())trText(n)}
const TAB_SHORT={fr:{training:"Sport",kalender:"Agenda"},it:{training:"Sport",kalender:"Agenda"}};
function tabLabels(){const m=TAB_SHORT[LANG];if(!m)return;document.querySelectorAll(".tab[data-tab]").forEach(b=>{const v=m[b.dataset.tab];if(!v)return;const n=[...b.childNodes].reverse().find(x=>x.nodeType===3&&x.nodeValue.trim());if(n){n.nodeValue=v;I18N_SET.set(n,v)}})}
if(LANG!=="de"){trTree(document.body);tabLabels();
  new MutationObserver(recs=>{for(const r of recs){if(r.type==="characterData")trText(r.target);else r.addedNodes.forEach(trTree);if(r.type==="attributes")trAttrs(r.target)}})
   .observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:["placeholder","aria-label","title"]})}
/* KI antwortet in der gewählten Sprache */
function langSample(s){if(!s||LANG==="de")return s;
  const note={en:"Write every human-readable text in English.",fr:"Rédige tout le texte lisible en français.",it:"Scrivi tutto il testo leggibile in italiano."}[LANG];
  const extra="\n\n("+note+" Keep JSON keys and fixed values such as \"gruen\", \"gelb\", \"rot\", \"locker\", \"normal\", \"pause\" unchanged.)";
  const LN={en:"English",fr:"French (français)",it:"Italian (italiano)"}[LANG];
  const fixDe=x=>String(x).replace(/Antworte auf Deutsch( \(Schweizer Schreibweise ohne ß\))?/g,"Antworte auf "+LN).replace(/Deutsch, Schweizer Schreibweise/g,LN).replace(/deutsche Namen \(Schweizer Schreibweise[^)]*\)/g,"Namen auf "+LN);
  const add=inp=>{if(typeof inp==="string")return fixDe(inp)+extra;if(Array.isArray(inp)){let last=-1;inp.forEach((m,j)=>{if(m&&m.role==="user")last=j});
    return inp.map((m,j)=>m&&m.role==="user"&&m.content!=null?Object.assign({},m,{content:fixDe(m.content)+(j===last?extra:"")}):m)}return inp};
  const f=(inp,o)=>s(add(inp),o);f.json=(inp,o)=>s.json(add(inp),o);if(s.limits)f.limits=(...a)=>s.limits(...a);return f}
/* Sprachwahl */
function langPicker(){return`<div class="stack" style="gap:8px"><h3 class="wel-h" style="font-size:16px">Sprache · Language · Langue · Lingua</h3><div class="langs" role="group" aria-label="Sprache">${LANGS.map(([k,n])=>`<button type="button" class="lang-b" data-act="ui-lang" data-v="${k}" aria-pressed="${LANG===k}" data-noi18n>${n}</button>`).join("")}</div></div>`}
{const _d=vDesign;vDesign=function(){return _d().replace('<div class="stack" style="gap:20px">','<div class="stack" style="gap:20px">'+langPicker())}}
{const _w=vWelcome;vWelcome=function(){const h=_w();return welStep===0?h.replace('<button type="button" class="btn primary" data-act="wel-next"',langPicker()+'<button type="button" class="btn primary" data-act="wel-next"'):h}}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest('[data-act="ui-lang"]');if(!b)return;const v=b.dataset.v;if(v===LANG)return;
  const U=UI();U.lang=v;try{localStorage.setItem("change-ui",JSON.stringify(U))}catch(_){}if(S&&S.profile){S.profile.ui=Object.assign({},U);flush()}
  if(sheetOpen==="welcome")try{sessionStorage.setItem("change-wel-step",String(welStep))}catch(_){}
  setTimeout(()=>location.reload(),350)});
/* nach Sprachwechsel in der Einrichtung an derselben Stelle weitermachen */
try{const s=sessionStorage.getItem("change-wel-step");if(s!=null){sessionStorage.removeItem("change-wel-step");setTimeout(()=>{if(!UI().onboarded){welStep=+s||0;openSheet("welcome")}},4200)}}catch(e){}
