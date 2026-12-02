/* ============ Fortschritt ↔ Trainingsplan ============ */
let adaptMemo={};
function adaptFor(d){
  const p=P();if(p.autoAdapt===false)return{f:1,why:""};const mon=mondayOf(d);const k=iso(mon);if(adaptMemo[k])return adaptMemo[k];
  const from=iso(addDays(mon,-14)),to=iso(addDays(mon,-1));let rpe=[],planned=0,done=0;
  for(let i=1;i<=14;i++){const x=addDays(mon,-i);if(x>today())continue;baseSessions(x).forEach((s,j)=>{if(s.sport==="rest"||s.sport==="race")return;planned++;const r=S.training[iso(x)+":"+j];if(r&&r.done){done++;if(r.rpe)rpe.push(+r.rpe)}})}
  let f=1,why="";
  if(planned>=4&&done>=2){const comp=done/planned;const avg=rpe.length?rpe.reduce((a,b)=>a+b,0)/rpe.length:null;
    const prs=mets().filter(m=>{const s=mSeries(m).filter(x=>!x.auto);if(s.length<2)return false;const last=s[s.length-1];return last.d>=from&&last.v===mBest(m,s)});
    if(comp<.5){f=.85;why=`Du hast in den letzten 2 Wochen ${done} von ${planned} Einheiten geschafft. Die App macht den Plan 15 % kürzer, damit er besser in deinen Alltag passt.`}
    else if(avg!=null&&avg>=7.5){f=.9;why=`Deine Einheiten fühlten sich zuletzt sehr streng an (Ø ${avg.toFixed(1)}/10). Die App nimmt 10 % raus, damit du dich erholst.`}
    else if(comp>=.8&&avg!=null&&avg<=5){f=prs.length?1.1:1.07;why=`Stark: ${done}/${planned} Einheiten, Ø Anstrengung ${avg.toFixed(1)}/10${prs.length?", neue Bestwerte bei "+prs.map(m=>m.name).join(", "):""}. Die App steigert um ${prs.length?10:7} %.`}
    else if(prs.length){f=1.05;why=`Neuer Bestwert bei ${prs.map(m=>m.name).join(", ")}. Die App steigert leicht (+5 %).`}}
  return adaptMemo[k]={f,why};
}
function testMetricsFor(p){const m=p.mode||"triathlon";
  if(m==="triathlon")return["5 km Laufzeit"];
  if(m==="sport")return({laufen:["5 km Laufzeit"],schwimmen:["400 m Schwimmen"],rad:["20 km Rad"],kraft:["Liegestütze am Stück","Kniebeugen in 1 min","Unterarmstütz halten"],teamsport:["Einbeinstand, Augen zu","Liegestütze am Stück"]})[p.sport]||["Liegestütze am Stück","Unterarmstütz halten"];
  const g=p.goals||[];const out=[];if(g.includes("ausdauer"))out.push("5 km Laufzeit");if(g.includes("kraft")||g.includes("alltag"))out.push("Liegestütze am Stück","Kniebeugen in 1 min");if(g.includes("ruecken"))out.push("Unterarmstütz halten");if(g.includes("gleichgewicht"))out.push("Einbeinstand, Augen zu");return out.length?out:["Liegestütze am Stück"]}
const TESTHOW={"5 km Laufzeit":"15 min einlaufen, dann 5 km so schnell, wie du gleichmässig durchhalten kannst. Zeit stoppen.","400 m Schwimmen":"300 m einschwimmen, dann 400 m am Stück zügig. Zeit stoppen.","20 km Rad":"15 min locker, dann 20 km auf flacher Strecke gleichmässig hart.","Liegestütze am Stück":"Saubere Liegestütze bis keine mehr gehen (Brust fast am Boden).","Kniebeugen in 1 min":"So viele saubere Kniebeugen wie möglich in 60 s.","Unterarmstütz halten":"So lange halten, bis die Hüfte absinkt.","Einbeinstand, Augen zu":"Pro Bein messen, den schlechteren Wert eintragen."};
function testFor(d){const p=P();if(p.autoTests===false)return null;const wn=weekNo(d,p);if(wn<=0||wn%4!==0)return null;
  const base=baseSessions(d).filter(s=>s.sport!=="rest"&&s.sport!=="race");if(!base.length)return null;
  const mon=mondayOf(d);for(let i=0;i<7;i++){const x=addDays(mon,i);if(baseSessions(x).some(s=>s.sport!=="rest"&&s.sport!=="race")){if(iso(x)!==iso(d))return null;break}}
  const names=testMetricsFor(p);return{sport:base[0].sport,title:"Fortschritts-Test",detail:"Alle 4 Wochen misst die App, wie weit du bist. Gut aufwärmen, dann voll, aber sauber. Trag die Ergebnisse direkt hier ein.",min:Math.max(30,base[0].min),test:names}}
function testInputs(s){if(!s.test)return"";return`<div class="stack" style="gap:8px;margin-top:10px">${s.test.map(n=>{const pre=MPRE.find(x=>x.name===n)||{unit:""};const m=mets().find(x=>x.name===n);const sr=m?mSeries(m):[];const last=sr[sr.length-1];
  return`<form data-form="testlog" data-n="${esc(n)}" class="stack" style="gap:4px"><span class="small"><b>${esc(n)}</b>${last?` · zuletzt ${esc(mFmt(m,last.v))}`:""}</span><span class="small muted">${esc(TESTHOW[n]||"")}</span><div class="row" style="flex-wrap:nowrap;gap:6px"><input name="v" required inputmode="decimal" placeholder="${pre.unit==="min:s"?"z. B. 27:45":"Ergebnis"+(pre.unit&&pre.unit!=="×"?" ("+pre.unit+")":"")}" aria-label="${esc(n)}"><button class="btn primary" type="submit">Eintragen</button></div></form>`}).join("")}</div>`}
function trainingMetrics(){const names=new Set(testMetricsFor(P()));return mets().filter(m=>names.has(m.name)||(!m.src&&/lauf|schwimm|rad|liegest|kniebeug|stütz|einbein|klimm|sprint|km/i.test(m.name)))}

