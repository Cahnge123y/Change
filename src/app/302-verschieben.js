/* ============ Training fällt aus → sichtbar markieren und klug nachholen ============ */
/* „Heute kann ich nicht trainieren“ (Coach) oder „Geht heute nicht“ (Training-Tab):
   1) Der Tag zeigt „Ausgefallen“ (zählt nicht als verpasst).
   2) Die Einheit wird in den nächsten Tagen nachgeholt – auf einen freien Tag, nie zwei harte Tage hintereinander,
      nie kurz vor dem Wettkampf. Ist kein Tag frei: Schlüsseleinheiten (langer Lauf, Intervalle) ersetzen eine lockere,
      lockere Einheiten fallen weg bzw. werden auf die nächsten Einheiten verteilt.
   3) Bei Krankheit wird nichts nachgeholt; die nächsten 2 Tage laufen ruhiger. */
const HARD_RX=/(intervall|tempo|renntempo|langer|lange |fahrtspiel|sweetspot|schwelle|koppel|test|wettkampf|race|ausdauer \(lang|lange ausfahrt)/i;
const isHard=s=>s&&s.sport!=="rest"&&(HARD_RX.test(s.title||"")||s.min>=75);
const isKey=s=>s&&(/(langer|lange |intervall|renntempo|tempo)/i.test(s.title||"")||s.min>=75);
function dayList(x){return sessionsFor(x).filter(s=>s.sport!=="rest")}
function raceIso(){const p=P();return p.raceDate||""}
function moveTarget(s,from,sick){const p=P();const race=raceIso();const res=[];
  for(let k=1;k<=6;k++){const x=addDays(from,k);const di=iso(x);if(race&&di>=iso(addDays(parseISO(race),-1))&&di<=race)break;
    const cur=dayList(x);const xp=addDays(x,-1),xn=addDays(x,1);const prev=iso(xp)===iso(from)?[]:dayList(xp),next=dayList(xn);
    let sc=k*.35;let stack=false;
    if(cur.some(c=>c.sport==="race"))continue;
    if(cur.length===0)sc+=0;else if(cur.length===1&&!isHard(cur[0])&&!isHard(s))({sc,stack}={sc:sc+2,stack:true});else continue;
    if(isHard(s)&&(prev.some(isHard)||next.some(isHard)))sc+=3;
    if(isHard(s)&&k===1)sc+=1;
    res.push({x,sc,stack})}
  res.sort((a,b)=>a.sc-b.sc);return res.length&&res[0].sc<=4.5?res[0]:null}
function swapTarget(s,from){const race=raceIso();for(let k=1;k<=6;k++){const x=addDays(from,k);const di=iso(x);if(race&&di>=iso(addDays(parseISO(race),-2)))break;
  const cur=dayList(x);const e=cur.find(c=>!isHard(c)&&c.sport!=="strength");const pv=iso(addDays(x,-1))===iso(from)?[]:dayList(addDays(x,-1));if(e&&!pv.some(isHard)&&!dayList(addDays(x,1)).some(isHard))return{x,out:e}}return null}
const dd2=x=>WD[x.getDay()]+" "+iso(x).split("-").reverse().slice(0,2).join(".")+".";
function skipDay(d,opt){opt=opt||{};ensureOwn();const di=iso(d);const L=dayList(d);const kb=kcalOf(d);
  if(L.some(s=>s.sport==="race"))return{msg:"An diesem Tag ist dein Wettkampf – den lasse ich so."};
  if(!L.length)return{msg:"An diesem Tag ist sowieso Ruhetag ✓"};
  const g="g"+uid();const items=[];const created=iso(today());
  const ordered=L.slice().sort((a,b)=>(isKey(b)?1:0)-(isKey(a)?1:0));
  ordered.forEach(s=>{const it={title:s.title,sport:s.sport,min:s.min};
    if(opt.sick){it.how="sick";items.push(it);return}
    const t=moveTarget(s,d);
    if(t){const min=t.stack?Math.max(20,r5(s.min*.6)):s.min;const ns=Object.assign({},s,{title:s.title.replace(/ \(nachgeholt\)$/,"")+" (nachgeholt)",min,detail:(s.detail||"")+(t.stack?" Heute als zweite, kürzere Einheit – locker bleiben.":""),coach:true,moved:di});delete ns.zone;
      mods().push({id:uid(),group:g,kind:"add",date:iso(t.x),s:ns,desc:"Nachgeholt vom "+dd2(d),auto:true,created});it.to=iso(t.x);it.how=t.stack?"stack":"move";it.min2=min}
    else if(isKey(s)){const w=swapTarget(s,d);if(w){const ns=Object.assign({},s,{title:s.title.replace(/ \(nachgeholt\)$/,"")+" (nachgeholt)",coach:true,moved:di});mods().push({id:uid(),group:g,kind:"replace",date:iso(w.x),out:w.out.sport,keepOthers:true,s:ns,desc:"Wichtiger als „"+w.out.title+"“ – nachgeholt vom "+dd2(d),auto:true,created});it.to=iso(w.x);it.how="swap";it.dropped=w.out.title}else it.how="drop"}
    else{/* lockere Einheit: auf die nächsten 2 lockeren Einheiten verteilen (+max 15 min) */
      let spread=0;for(let k=1;k<=6&&spread<2;k++){const x=addDays(d,k);const c=dayList(x).find(z=>z.sport===s.sport&&!isHard(z));if(c){const add=Math.min(15,r5(s.min/2));mods().push({id:uid(),group:g,kind:"replace",date:iso(x),out:c.sport,keepOthers:true,s:Object.assign({},c,{min:c.min+add,coach:true,detail:(c.detail||"")+" (+"+add+" min, weil am "+dd2(d)+" ausgefallen)"}),desc:"Etwas länger wegen Ausfall",auto:true,created});spread++}}
      it.how=spread?"spread":"drop"}
    items.push(it)});
  mods().push({id:g,group:g,kind:"skip",date:di,items,sick:!!opt.sick,desc:"Ausgefallen",auto:true,created});
  if(opt.sick){const a=iso(addDays(d,1)),b=iso(addDays(d,2));mods().push({id:uid(),group:g,kind:"volume",f:.7,from:a,to:b,desc:"Nach Krankheit ruhiger einsteigen",auto:true,created})}
  return{id:g,items,kb,ka:kcalOf(d)}}
function skipText(m){return(m.items||[]).map(it=>{const w=it.to?dd2(parseISO(it.to)):"";
  return it.how==="sick"?it.title+": fällt aus – erst gesund werden, nichts nachholen. Bei Fieber kein Sport, bis du mindestens 24 h fieberfrei bist":it.how==="move"?it.title+" → nachgeholt am "+w:it.how==="stack"?it.title+" → "+w+" als kurze zweite Einheit ("+it.min2+" min)":it.how==="swap"?it.title+" → am "+w+" statt „"+it.dropped+"“":it.how==="spread"?it.title+" → auf die nächsten lockeren Einheiten verteilt":it.title+" → fällt weg – die Woche ist schon voll, Erholung ist auch Training"}).join(" · ")}
/* Anzeige am Tag selbst */
{const _am=applyMods;applyMods=function(d,base){let out=_am(d,base);if(!S||!S.planMods)return out;const di=iso(d);const m=S.planMods.find(x=>x.kind==="skip"&&x.date===di);if(!m)return out;
  const gone=new Set((m.items||[]).map(it=>it.title));const keep=out.filter(s=>(s.moved&&s.moved!==di||s.coach)&&!gone.has(s.title));
  return[{sport:"rest",title:(m.sick?"Krank – Training fällt aus":"Ausgefallen: "+(m.items||[]).map(i=>i.title).join(" + ")),detail:skipText(m),min:0,skipped:true}].concat(keep.filter(s=>s.sport!=="rest"))}}
/* Coach: „heute kann ich nicht trainieren“ nutzt das */
{const _pi=planIntent;planIntent=function(raw){const r=_pi(raw);if(r)r.sick=/(krank|verletzt|fieber|erkält|grippe|schmerzen)/i.test(String(raw||""));return r}}
{const _ai=applyIntent;applyIntent=function(it){if(!(it.rest&&!it.rec))return _ai(it);const r=skipDay(it.date,{sick:it.sick});if(r.msg)return r;
  coachAuto.push({ci:chat.length,id:r.id,group:r.id,rec:false,wd:it.wd,kb:r.kb,ka:r.ka,di:iso(it.date),label:skipText(mods().find(x=>x.id===r.id)),skip:true});save();return{id:r.id}}}
/* Karte im Coach: Text für Ausfall + Rückgängig für die ganze Gruppe */
{const _u=undoMod;undoMod=function(id){const m=mods().find(x=>x.id===id);if(m&&m.group){S.planMods=mods().filter(x=>x.group!==m.group);commit();toast("Rückgängig gemacht");return}return _u(id)}}
{const _al=autoLabel;autoLabel=function(a){if(a.skip){const m=mods().find(x=>x.id===a.id);return m?(m.sick?"Krank: ":"")+skipText(m):a.label}return _al(a)}}
{const _cc=coachAutoCard;coachAutoCard=function(){return _cc().replace(/<b>Im Trainingsplan eingetragen<\/b>(<p class="small">[^<]*(nachgeholt|fällt|verteilt|statt „)[^<]*<\/p>)/g,'<b>Training verschoben</b>$1')}}
/* Training-Tab: „Geht heute nicht“ direkt am Tag + Hinweis mit Rückgängig */
let lastSkip=null;
{const _vt=vTraining;vTraining=function(){let h=_vt();const sel=selDay?parseISO(selDay):today();const di=iso(sel);const L=dayList(sel);
  if(di>=iso(today())&&L.length&&!L.some(s=>s.sport==="race")&&!L.every((s,j)=>(S.training[di+":"+j]||{}).done)){
    const lab=di===iso(today())?"Heute":esc(dlong(sel));const k=`<div class="section-h"><h2>${lab}</h2>`;const i=h.indexOf(k);
    if(i>=0)h=h.slice(0,i+k.length)+`<button type="button" class="btn sm ghost" data-act="skip-day" data-v="${di}">${di===iso(today())?"Geht heute nicht":"Geht nicht"}</button>`+h.slice(i+k.length)}
  const m=lastSkip&&mods().find(x=>x.id===lastSkip);
  if(m){const card=`<div class="section"><div class="alert info"><div><h3>Plan angepasst ✓</h3><p class="small">${esc(skipText(m))}</p><button type="button" class="btn sm ghost" data-act="skip-undo" data-v="${m.id}" style="margin-top:6px">Rückgängig</button></div></div></div>`;
    const j=h.indexOf('<div class="section"><div class="section-h"><h2>');h=j>=0?h.slice(0,j)+card+h.slice(j):h+card}
  return h}}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-act]");if(!b)return;const a=b.dataset.act;
  if(a==="skip-day"){if(b.dataset.sure!=="1"){b.dataset.sure="1";b.textContent=T("Krank oder keine Zeit?");b.classList.remove("ghost");
      b.insertAdjacentHTML("afterend",`<button type="button" class="btn sm" data-act="skip-go" data-v="${b.dataset.v}" data-s="0">${T("Keine Zeit")}</button><button type="button" class="btn sm" data-act="skip-go" data-v="${b.dataset.v}" data-s="1">${T("Krank")}</button>`);return}}
  if(a==="skip-go"){const r=skipDay(parseISO(b.dataset.v),{sick:b.dataset.s==="1"});if(r.msg){toast(T(r.msg));return}lastSkip=r.id;commit();toast(T("Plan angepasst ✓"));window.scrollTo(0,0)}
  if(a==="skip-undo"){undoMod(b.dataset.v);lastSkip=null;render()}});
window.ChangeSkip=(di,sick)=>{const r=skipDay(parseISO(di),{sick});commit();return r};
