/* ============ Challenges: Punkte, Level und Freundinnen/Freunde herausfordern ============ */
/* Fortschritt kommt aus den echten Daten (Schritte, Training, Schlaf, Protein) oder wird abgehakt.
   Herausfordern per Code/Link; mit eigenem Server zusätzlich eine Live-Rangliste (nur Spitzname + Punkte). */
const CH_CAT=[
 {k:"steps",e:"👟",t:"7 Tage · 8'000 Schritte",kind:"daily",d:7,g:7,test:di=>((S.health[di]||{}).steps||0)>=8000,how:"Zählt automatisch aus deinen Schritten (Uhr, Handy oder Check-in)."},
 {k:"move",e:"🔥",t:"150 Minuten Bewegung in 7 Tagen",kind:"sum",d:7,g:150,val:di=>chMove(di),how:"Erledigte Trainings und eingetragene Aktivitäten zählen. Die WHO empfiehlt Erwachsenen mindestens 150 Minuten pro Woche, Kindern und Jugendlichen im Schnitt 60 Minuten pro Tag."},
 {k:"train",e:"💪",t:"4 Trainings in 7 Tagen",kind:"count",d:7,g:4,test:di=>chMove(di)>0,how:"Jeder Tag mit erledigtem Training oder Aktivität zählt."},
 {k:"sleep",e:"😴",t:"7 Nächte genug Schlaf",kind:"daily",d:7,g:7,test:di=>((S.health[di]||{}).sleep||0)>=sleepNeedH()-.5,how:"Zählt, wenn dein Schlaf höchstens 30 min unter deinem Bedarf liegt."},
 {k:"protein",e:"🥚",t:"Protein-Ziel an 5 von 7 Tagen",kind:"count",d:7,g:5,test:di=>{const d=parseISO(di);return eaten(d).p>=targets(d).protein*.9},how:"Zählt aus deinen eingetragenen Mahlzeiten."},
 {k:"veggie",e:"🥦",t:"7 Tage jeden Tag Gemüse",kind:"daily",d:7,g:7,manual:true,how:"Hak jeden Tag ab, an dem du Gemüse gegessen hast."},
 {k:"nophone",e:"📵",t:"7 Abende handyfrei vor dem Schlafen",kind:"daily",d:7,g:7,manual:true,how:"30 min vor dem Schlafen kein Handy. Abends abhaken."},
 {k:"water",e:"💧",t:"14 Tage genug trinken",kind:"daily",d:14,g:14,manual:true,how:"Etwa 1,5–2 Liter über den Tag verteilt, bei Sport und Hitze mehr. Hak ab, wenn du es geschafft hast."}];
const moveGoal=()=>age()<18?420:150;
function chTitle(c,D){return D.k==="move"?(c&&c.g||moveGoal())+" Minuten Bewegung in 7 Tagen":D.t}
const CH_LV=[[0,"Starter","🌱"],[100,"Bronze","🥉"],[300,"Silber","🥈"],[700,"Gold","🥇"],[1500,"Platin","💎"],[3000,"Legende","🏆"]];
let chMsg="",chBoard={},chShare=null,chNew=false;
function chs(){S.challenges=S.challenges||[];return S.challenges}
function chDef(c){return CH_CAT.find(x=>x.k===c.k)||{k:"custom",e:c.e||"⭐",t:c.t||"Eigene Challenge",kind:"daily",d:c.d,g:c.g,manual:true,how:"Hak jeden Tag ab, an dem du es geschafft hast."}}
function chMove(di){let m=0;Object.keys(S.training||{}).forEach(k=>{if(k.startsWith(di+":")&&S.training[k].done)m+=+S.training[k].min||0});(S.acts&&S.acts[di]||[]).forEach(a=>m+=+a.min||0);return m}
function chEnd(c){return iso(addDays(parseISO(c.s),c.d-1))}
function chStat(c){const D=chDef(c);const end=chEnd(c);const td=iso(today());let hits=0,sum=0,dayN=0;const L=[];
  for(let i=0;i<c.d;i++){const di=iso(addDays(parseISO(c.s),i));if(di>td)break;dayN++;
    const ok=D.manual?!!(c.m&&c.m[di]):D.kind==="sum"?false:!!D.test(di);if(D.kind==="sum")sum+=D.val(di);if(ok)hits++;L.push([di,ok])}
  const goal=c.g||D.g;const val=D.kind==="sum"?sum:hits;const won=val>=goal;const over=td>end;
  const pts=(D.kind==="sum"?Math.min(70,Math.floor(sum/goal*70)):Math.min(hits,goal)*10)+(won?50:0);
  return{D,goal,val,won,over,lost:over&&!won,pts,dayN,end,L,todayOk:L.length&&L[L.length-1][0]===td?L[L.length-1][1]:false}}
function chPoints(){return chs().reduce((a,c)=>a+chStat(c).pts,0)}
function chLevel(p){let i=0;CH_LV.forEach((l,j)=>{if(p>=l[0])i=j});return{i,cur:CH_LV[i],next:CH_LV[i+1]}}
function chNick(){const p=P();return String(p.nick||p.name||"Ich").slice(0,20)}
/* Code = Challenge zum Mitmachen + aktueller Stand */
const b64u=s=>btoa(unescape(encodeURIComponent(s))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const b64ud=s=>decodeURIComponent(escape(atob(s.replace(/-/g,"+").replace(/_/g,"/"))));
function chCode(c){const st=chStat(c);return"CH-"+b64u(JSON.stringify({v:1,i:c.id,k:c.k,t:c.k==="custom"?c.t:undefined,e:c.k==="custom"?c.e:undefined,d:c.d,g:c.g,s:c.s,n:chNick(),p:st.pts}))}
function chParse(code){const m=String(code||"").match(/CH-([A-Za-z0-9_-]{20,1200})/);if(!m)return null;try{const o=JSON.parse(b64ud(m[1]));if(o.v!==1||!/^[a-z0-9]{8,16}$/.test(o.i)||!/^\d{4}-\d{2}-\d{2}$/.test(o.s))return null;
  if(o.k!=="custom"&&!CH_CAT.some(x=>x.k===o.k))return null;o.d=Math.max(3,Math.min(60,+o.d||7));o.g=Math.max(1,Math.min(10000,+o.g||o.d));o.n=String(o.n||"Jemand").replace(/[<>]/g,"").slice(0,20);o.p=Math.max(0,Math.min(100000,+o.p||0));
  if(o.t)o.t=String(o.t).slice(0,50);if(o.e)o.e=[...String(o.e)].slice(0,2).join("");return o}catch(e){return null}}
function chNewId(){return Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>(b%36).toString(36)).join("")+Date.now().toString(36).slice(-4)}
function chStart(k,custom){ensureOwn();const D=CH_CAT.find(x=>x.k===k);const c=D?{id:chNewId(),k,d:D.d,g:k==="move"?moveGoal():D.g,s:iso(today()),m:{},r:[]}:{id:chNewId(),k:"custom",t:custom.t,e:custom.e||"⭐",d:custom.d,g:custom.d,s:iso(today()),m:{},r:[]};
  chs().push(c);if(chs().length>40)S.challenges=chs().slice(-40);commit();toast("Challenge gestartet – los geht's!");return c}
function chJoin(code){const o=chParse(code);if(!o){toast("Dieser Code passt nicht");return}ensureOwn();let c=chs().find(x=>x.id===o.i);if(c&&o.n===chNick()&&!(c.r||[]).some(x=>x.n===o.n)){toast("Das ist dein eigener Code – schick ihn jemand anderem");return}
  if(c){c.r=c.r||[];const r=c.r.find(x=>x.n===o.n);if(r){r.p=o.p;r.at=Date.now()}else c.r.push({n:o.n,p:o.p,at:Date.now()});commit();toast(T("Stand aktualisiert:")+" "+o.n+" · "+o.p+" P.");return}
  c={id:o.i,k:o.k,t:o.t,e:o.e,d:o.d,g:o.g,s:o.s,m:{},r:[{n:o.n,p:o.p,at:Date.now()}],from:o.n};
  if(chEnd(c)<iso(today())){toast("Diese Challenge ist schon vorbei");return}
  chs().push(c);commit();toast(T("Challenge angenommen! Gegen")+" "+o.n);chPush(c)}
/* Live-Rangliste über den eigenen Server (falls eingerichtet) */
const CH_LIVE=!!(window.KOMPASS_CONFIG&&window.KOMPASS_CONFIG.aiUrl);
let chPushT={},chFt={};
async function chCall(path,body){const C=window.KOMPASS_CONFIG||{};const r=await fetch(String(C.aiUrl).replace(/\/$/,"")+"/ch/"+path,{method:"POST",headers:{"content-type":"application/json","x-kompass-token":C.aiToken||"","x-change-device":(typeof deviceId==="function"?deviceId():"anon")},body:JSON.stringify(body)});if(!r.ok)throw r.status;return r.json()}
function chPush(c){if(!CH_LIVE||!c.r||!c.r.length&&!c.shared)return;clearTimeout(chPushT[c.id]);chPushT[c.id]=setTimeout(async()=>{try{const j=await chCall("score",{id:c.id,name:chNick(),points:chStat(c).pts});chBoard[c.id]=j.board;chRefresh()}catch(e){}},800)}
function chRefresh(){if(tab==="ziele"&&sub.ziele==="challenges"){const el=document.getElementById("ch-view");if(el)el.outerHTML=vChallenges()}}
function chRanking(c,st){const me={n:chNick()+" ("+T("du")+")",p:st.pts,me:true};let L=[me];
  if(chBoard[c.id])L=chBoard[c.id].map(x=>x.me?me:{n:x.n,p:x.p});else(c.r||[]).forEach(r=>L.push({n:r.n,p:r.p,old:r.at}));
  if(!L.some(x=>x.me))L.push(me);return L.sort((a,b)=>b.p-a.p)}
function chCard(c){const st=chStat(c);const D=st.D;const pct=Math.min(100,Math.round(st.val/st.goal*100));const td=iso(today());const R=chRanking(c,st);
  const canTick=D.manual&&!st.over;const yd=iso(addDays(today(),-1));
  return`<div class="card stack" style="gap:10px${st.won?";border-color:var(--ok,#22a06b)":""}">
   <div class="row" style="justify-content:space-between;gap:8px;align-items:flex-start"><div style="min-width:0"><b style="font-size:17px"><span aria-hidden="true">${D.e||c.e} </span><span${c.k==="custom"?" data-noi18n":""}>${esc(c.k==="custom"?c.t:chTitle(c,D))}</span></b><p class="small muted">${st.over?(st.won?"Geschafft 🎉":"Vorbei"):`<span>Tag</span> <span class="num">${st.dayN}/${c.d}</span> · <span>bis</span> <span class="num">${st.end.split("-").reverse().slice(0,2).join(".")}</span>`}</p></div>
    <span class="chip ${st.won?"ok":""}"><span class="num">${st.pts}</span> P.</span></div>
   <div class="meter"><i style="width:${pct}%"></i></div>
   <p class="small"><span class="num">${st.val}${D.kind==="sum"?" min":""} / ${st.goal}${D.kind==="sum"?" min":""}</span> ${st.won?"· Ziel erreicht!":""}</p>
   ${!st.over?`<div class="row" style="gap:4px">${[...Array(c.d)].map((_,i)=>{const di=iso(addDays(parseISO(c.s),i));const hit=st.L[i]&&st.L[i][1];return`<span title="${di}" style="width:${c.d>14?10:18}px;height:${c.d>14?10:18}px;border-radius:6px;background:${hit?"var(--accent)":di===td?"var(--accent-soft)":"var(--line)"};display:inline-block"></span>`}).join("")}</div>`:""}
   ${canTick?`<div class="row" style="gap:8px"><button type="button" class="btn sm ${c.m&&c.m[td]?"":"primary"}" data-act="ch-tick" data-v="${c.id}" data-d="${td}">${c.m&&c.m[td]?"✓ Heute geschafft":"Heute geschafft"}</button>${c.s<=yd&&!(c.m&&c.m[yd])?`<button type="button" class="btn sm ghost" data-act="ch-tick" data-v="${c.id}" data-d="${yd}">Gestern auch</button>`:""}</div>`:""}
   <p class="small muted">${esc(D.how)}</p>
   ${R.length>1?`<div class="list">${R.map((x,i)=>`<div class="li" style="grid-template-columns:auto 1fr auto;padding:6px 0"><span class="num small">${i===0?"🥇":i===1?"🥈":i===2?"🥉":i+1+"."}</span><span class="small" data-noi18n style="${x.me?"font-weight:700":""}">${esc(x.n)}</span><span class="small num">${x.p} P.</span></div>`).join("")}</div>${!CH_LIVE?`<p class="small muted">Stand der anderen: so wie zuletzt per Code geschickt.</p>`:""}`:""}
   ${!st.over?`<div class="row" style="gap:8px"><button type="button" class="btn sm" data-act="ch-share" data-v="${c.id}">${R.length>1?"Meinen Stand schicken":"Jemanden herausfordern"}</button><button type="button" class="btn sm ghost" data-act="ch-quit" data-v="${c.id}">Aufgeben</button></div>`:""}
   ${chShare&&chShare.id===c.id?chShareBox(c):""}</div>`}
function chShareBox(c){const code=chCode(c);const C=window.KOMPASS_CONFIG||{};const link=C.appUrl?String(C.appUrl).replace(/\/?$/,"/")+"?ch="+encodeURIComponent(code):"";
  const txt=T("Ich fordere dich in der App Change heraus:")+" „"+(c.k==="custom"?c.t:T(chTitle(c,chDef(c))))+"“ – "+chStat(c).pts+" "+T("Punkte bis jetzt. Schaffst du mehr?")+" "+(link||T("In Change unter Ziele → Challenges diesen Code eingeben:")+" "+code);
  return`<div class="stack" style="gap:8px;border-top:1px solid var(--line);padding-top:10px"><textarea readonly rows="4" style="font-size:12px" aria-label="Nachricht">${esc(txt)}</textarea>
   <div class="row" style="gap:8px"><button type="button" class="btn sm primary" data-act="ch-send">Teilen</button><button type="button" class="btn sm" data-act="ch-copy">Kopieren</button><button type="button" class="btn sm ghost" data-act="ch-close">Schliessen</button></div>
   <p class="small muted"><span>Schick das per WhatsApp, SMS oder Mail. Wer mitmacht, gibt den Code ein. Schickt euch ab und zu euren Stand, dann seht ihr, wer vorne ist.</span>${CH_LIVE?" <span>Mit Internet siehst du die Rangliste auch live.</span>":""} <span>Es werden nur Spitzname und Punkte geteilt – keine Gesundheitsdaten.</span></p></div>`}
function vChallenges(){const pts=chPoints();const lv=chLevel(pts);const act=chs().filter(c=>!chStat(c).over);const old=chs().filter(c=>chStat(c).over).slice(-5).reverse();
  const nextP=lv.next?Math.round((pts-lv.cur[0])/(lv.next[0]-lv.cur[0])*100):100;
  return`<div id="ch-view">
  <div class="hero" style="margin-top:14px"><span class="label">Challenges</span><h1><span aria-hidden="true">${lv.cur[2]}</span> <span class="num">${pts}</span> Punkte</h1>
   <p class="muted"><span>Level</span> <b>${lv.cur[1]}</b>${lv.next?` · <span>noch</span> <span class="num">${lv.next[0]-pts}</span> <span>bis</span> ${lv.next[1]} ${lv.next[2]}`:""}</p><div class="meter" style="margin-top:8px"><i style="width:${nextP}%"></i></div></div>
  ${chMsg?`<div class="section"><div class="alert ok"><div><p class="small">${esc(chMsg)}</p></div></div></div>`:""}
  <div class="section"><div class="section-h"><h2>Läuft gerade</h2><button type="button" class="btn sm ghost" data-act="ch-new">${chNew?"Schliessen":"+ Neue Challenge"}</button></div>
   ${chNew||!act.length?chCatalog():""}
   <div class="stack" style="gap:12px">${act.map(chCard).join("")||(!chNew?`<p class="small muted">Noch keine Challenge. Such dir oben eine aus!</p>`:"")}</div></div>
  <div class="section"><div class="card stack" style="gap:10px"><h3>Herausgefordert worden?</h3><p class="small muted">Gib den Code ein, den du bekommen hast – oder den neuen Stand deiner Freundin/deines Freundes.</p>
   <form data-form="ch-join" class="row" style="gap:8px"><input name="code" aria-label="Code" placeholder="CH-…" style="flex:1;min-width:0" autocomplete="off"><button class="btn sm primary" type="submit">Mitmachen</button></form>
   <form data-form="ch-nick" class="row" style="gap:8px;align-items:flex-end"><div class="f" style="flex:1;min-width:0"><label for="ch-n">Dein Spitzname für Challenges</label><input id="ch-n" name="nick" maxlength="20" value="${esc(P().nick||P().name||"")}" placeholder="z. B. Angi"></div><button class="btn sm" type="submit">Speichern</button></form></div></div>
  ${old.length?`<div class="section"><div class="section-h"><h2>Abgeschlossen</h2></div><div class="card"><div class="list">${old.map(c=>{const st=chStat(c);return`<div class="li" style="grid-template-columns:auto 1fr auto"><span aria-hidden="true">${st.won?"🏅":"⏹️"}</span><span class="small"${c.k==="custom"?" data-noi18n":""}>${esc(c.k==="custom"?c.t:chTitle(c,st.D))}</span><span class="small num">${st.pts} P.</span></div>`}).join("")}</div></div></div>`:""}
  <div class="section"><details class="guide"><summary>So gibt es Punkte</summary><dl><dt>10 Punkte</dt><dd>für jeden geschafften Tag</dd><dt>+50 Punkte</dt><dd>wenn du die Challenge schaffst</dd><dt>Level</dt><dd>${CH_LV.map(l=>l[2]+" "+l[1]+" ab "+l[0]).join(" · ")}</dd></dl></details></div></div>`}
function chCatalog(){return`<div class="card stack" style="gap:10px;margin-bottom:12px"><div class="grid2">${CH_CAT.map(x=>`<button type="button" class="snd" data-act="ch-start" data-v="${x.k}" style="text-align:left"><span class="ic" aria-hidden="true" style="font-size:20px">${x.e}</span><span><b>${esc(chTitle(null,x))}</b><small>${x.d} Tage</small></span></button>`).join("")}</div>
  <form data-form="ch-custom" class="stack" style="gap:8px;border-top:1px solid var(--line);padding-top:10px"><b>Eigene Challenge</b><div class="row" style="gap:8px"><input name="t" aria-label="Titel" maxlength="50" placeholder="z. B. Jeden Tag 10 min lesen" style="flex:1;min-width:0" required><select name="d" aria-label="Dauer">${[7,14,21,30].map(n=>`<option value="${n}">${n} Tage</option>`).join("")}</select></div><button class="btn sm primary" type="submit" style="width:fit-content">Starten</button></form></div>`}
/* Ziele-Tab: Reiter „Challenges“ */
{const _s=segs;segs=function(k,list){if(k==="ziele"&&!list.some(x=>x[0]==="challenges"))list=list.slice(0,1).concat([["challenges","Challenges"]],list.slice(1));return _s(k,list)}}
{const _v=vZiele;vZiele=function(){if(sub.ziele!=="challenges")return _v();const keep=sub.ziele;sub.ziele="meine";const h=_v();sub.ziele=keep;
  const m=h.match(/^<div style="margin-top:14px"><div class="segtabs"[\s\S]*?<\/div><\/div>/);const tabs=m?m[0].replace(/aria-selected="true"/g,'aria-selected="false"').replace(/aria-selected="false"( data-act="sub" data-t="ziele" data-v="challenges")/,'aria-selected="true"$1'):"";
  chCheck();return tabs+vChallenges()}}
/* Heute: aktive Challenges kurz zeigen */
{const _h=vHeute;vHeute=function(){const h=_h();const act=chs().filter(c=>!chStat(c).over);if(!act.length)return h;
  const card=`<div class="section"><div class="section-h"><h2>Challenges</h2><button type="button" class="btn sm ghost" data-act="ch-open">${chLevel(chPoints()).cur[2]} ${chPoints()} P.</button></div><div class="card"><div class="list">${act.slice(0,3).map(c=>{const st=chStat(c);return`<div class="li" style="grid-template-columns:auto 1fr auto"><span aria-hidden="true">${st.D.e||c.e}</span><div class="main"><b style="font-weight:600"${c.k==="custom"?" data-noi18n":""}>${esc(c.k==="custom"?c.t:chTitle(c,st.D))}</b><span class="small muted num">${st.val}/${st.goal}${st.D.kind==="sum"?" min":""}</span></div>${st.D.manual?`<button type="button" class="btn sm ${st.todayOk?"":"primary"}" data-act="ch-tick" data-v="${c.id}" data-d="${iso(today())}">${st.todayOk?"✓":"Geschafft"}</button>`:st.todayOk?'<span aria-label="geschafft">✅</span>':"<span></span>"}</div>`}).join("")}</div></div></div>`;
  const i=h.indexOf('<div class="section"',h.indexOf('<div class="section"')+10);return i>0?h.slice(0,i)+card+h.slice(i):h+card}}
function chCheck(){let n=0;chs().forEach(c=>{const st=chStat(c);if(st.won&&!c.won){c.won=iso(today());n++;chMsg=T("Challenge geschafft:")+" "+(c.k==="custom"?c.t:T(chTitle(c,st.D)))+" · +50 P."}});if(n){save();setTimeout(()=>{try{celebrate()}catch(_){}},300)}}
document.addEventListener("submit",e=>{const f=e.target;if(!f||!f.dataset)return;const k=f.dataset.form;
  if(k==="ch-join"){e.preventDefault();chJoin(new FormData(f).get("code"))}
  if(k==="ch-custom"){e.preventDefault();const fd=new FormData(f);const t=String(fd.get("t")||"").trim().slice(0,50);if(!t){toast("Gib der Challenge einen Namen");return}chNew=false;chStart("custom",{t,d:+fd.get("d")||7})}
  if(k==="ch-nick"){e.preventDefault();ensureOwn();S.profile.nick=String(new FormData(f).get("nick")||"").replace(/[<>]/g,"").trim().slice(0,20);commit();toast("Gespeichert");chs().forEach(chPush)}});
document.addEventListener("click",async e=>{const b=e.target.closest&&e.target.closest("[data-act]");if(!b)return;const a=b.dataset.act;const c=chs().find(x=>x.id===b.dataset.v);
  if(a==="ch-open"){tab="ziele";sub.ziele="challenges";render();window.scrollTo(0,0)}
  if(a==="ch-new"){chNew=!chNew;chRefresh()}
  if(a==="ch-start"){chNew=false;chStart(b.dataset.v)}
  if(a==="ch-tick"&&c){c.m=c.m||{};const d=b.dataset.d;if(c.m[d])delete c.m[d];else{c.m[d]=true;toast("+10 Punkte");}chCheck();commit();chPush(c)}
  if(a==="ch-quit"&&c){if(b.dataset.sure!=="1"){b.dataset.sure="1";b.textContent=T("Wirklich aufgeben?");return}S.challenges=chs().filter(x=>x.id!==c.id);commit()}
  if(a==="ch-share"&&c){chShare=chShare&&chShare.id===c.id?null:{id:c.id};c.shared=true;save();chPush(c);chRefresh()}
  if(a==="ch-close"){chShare=null;chRefresh()}
  if(a==="ch-copy"||a==="ch-send"){const ta=document.querySelector("#ch-view textarea");if(!ta)return;const txt=ta.value;
    if(a==="ch-send"&&navigator.share){try{await navigator.share({title:"Change Challenge",text:txt});return}catch(err){if(err&&err.name==="AbortError")return}}
    try{await navigator.clipboard.writeText(txt);toast("Kopiert – jetzt einfügen und senden")}catch(_){ta.focus();ta.select();try{document.execCommand("copy");toast("Kopiert – jetzt einfügen und senden")}catch(__){toast("Text markieren und kopieren")}}}});
/* Live-Rangliste beim Öffnen laden */
{const _r=render;render=function(){_r.apply(this,arguments);if(CH_LIVE&&tab==="ziele"&&sub.ziele==="challenges"){const now=Date.now();chs().filter(c=>!chStat(c).over&&(c.shared||(c.r&&c.r.length))).forEach(c=>{if(!chFt[c.id]||now-chFt[c.id]>60000){chFt[c.id]=now;chPush(c)}})}}}
/* Link mit ?ch=… öffnet direkt die Einladung */
try{const q=new URLSearchParams(location.search).get("ch");if(q)setTimeout(()=>{chJoin(q);tab="ziele";sub.ziele="challenges";render();try{history.replaceState(null,"",location.pathname)}catch(_){}},4300)}catch(e){}
window.ChangeChallenge={parse:chParse,code:c=>chCode(c),stat:c=>chStat(c)};
/* Meine Ziele: Abkürzung zur Wettkampf-Vorbereitung */
{const _m=vMeine;vMeine=function(){const ev=P().event;return`<div class="section"><button type="button" class="snd" data-act="ev-go"><span class="ic" aria-hidden="true" style="font-size:20px">🎯</span><span><b>${ev?esc(ev.name):"Auf einen Wettkampf vorbereiten"}</b><small>${ev?esc(ev.date.split("-").reverse().join(".")):"z. B. Halbmarathon – die App baut den Plan bis zum Tag X"}</small></span><span class="small" style="font-weight:700;color:var(--accent)">${ev?"Plan":"Los"}</span></button></div>`+_m()}}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest('[data-act="ev-go"]');if(!b)return;tab="training";render();setTimeout(()=>{const el=document.getElementById("ev-card");if(el)el.scrollIntoView({behavior:"smooth",block:"center"})},60)});
{const _p=vPrivacy;vPrivacy=function(){return _p().replace('<h3>Wofür?</h3>','<h3>Challenges</h3><p class="small">Challenge-Fortschritt bleibt auf deinem Gerät. Wenn du jemanden herausforderst, enthält der Code nur deinen Spitznamen, die Challenge und deine Punkte – keine Gesundheitswerte. Mit eigenem Server werden für die Live-Rangliste ebenfalls nur Spitzname und Punkte gespeichert.</p><h3>Wofür?</h3>')}}
