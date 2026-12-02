/* ============ Design-Feinschliff: weniger auf einmal zeigen ============ */
/* Progressive Disclosure (Nielsen Norman Group): Selten genutzte Eingabeformulare sind zu, bis man sie braucht.
   Auf „Heute“ höchstens zwei Hinweise offen, der Rest mit einem Tipp aufklappbar. */
const DISCLOSE={goal:"Neues Lebensziel",tracker:"Neues Tagesziel",task:"Neue Aufgabe oder Deadline",metric:"Neuen Messwert verfolgen",numbers:"Deine Zahlen anpassen",freetime:"Freizeit pro Tag einstellen"};
const discOpen=new Set();let alertsOpen=false;
let polishKey="";
function polish(){const v=$("#view");if(!v||isWidget())return;const key=tab+"/"+(sub[tab]||"");if(key!==polishKey){polishKey=key;discOpen.clear();alertsOpen=false}
  Object.entries(DISCLOSE).forEach(([k,label])=>{const f=v.querySelector(`form[data-form="${k}"]`);if(!f||discOpen.has(k))return;
    if((k==="goal"&&editGoal)||(k==="tracker"&&editTracker))return;
    f.hidden=true;const prev=f.previousElementSibling;if(prev&&/^H[23]$/.test(prev.tagName)&&/^(Neu|Freizeit|Deine Zahlen)/.test(prev.textContent.trim()))prev.hidden=true;
    const btn=document.createElement("button");btn.type="button";btn.className="btn add-btn";btn.dataset.act="disclose";btn.dataset.v=k;
    btn.innerHTML=`<span aria-hidden="true">＋</span> ${esc(label)}`;f.parentNode.insertBefore(btn,f)});
  if(tab==="heute"&&!alertsOpen){const groups=new Map();v.querySelectorAll(".alert").forEach(a=>{const p=a.parentElement;if(!groups.has(p))groups.set(p,[]);groups.get(p).push(a)});
    groups.forEach(list=>{if(list.length<=2)return;list.slice(2).forEach(a=>a.hidden=true);const b=document.createElement("button");b.type="button";b.className="btn sm ghost more-alerts";b.dataset.act="alerts-more";
      b.textContent=`${list.length-2} weitere Hinweis${list.length-2>1?"e":""} anzeigen`;list[1].after(b)})}}
{const _r=render;render=function(){_r();try{polish()}catch(e){}}}
document.addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(!b)return;
  if(b.dataset.act==="disclose"){const k=b.dataset.v;discOpen.add(k);render();const f=$(`#view form[data-form="${k}"]`);if(f){f.scrollIntoView({block:"center",behavior:"smooth"});const i=f.querySelector("input:not([type=hidden]),select,textarea");if(i)setTimeout(()=>{try{i.focus({preventScroll:true})}catch(_){}},250)}}
  else if(b.dataset.act==="alerts-more"){alertsOpen=true;render()}});
/* Vorlagen füllen das Formular → Formular sofort zeigen */
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest('[data-act="goal-preset"]');if(!b)return;discOpen.add("goal");
  const f=$('#view form[data-form="goal"]');if(f){f.hidden=false;const ab=f.parentNode.querySelector('[data-act="disclose"][data-v="goal"]');if(ab)ab.remove();setTimeout(()=>f.scrollIntoView({block:"center",behavior:"smooth"}),50)}},true);
