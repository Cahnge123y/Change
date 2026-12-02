/* ============ Science core ============ */
const P=()=>S.profile;
const age=()=>Math.max(10,new Date().getFullYear()-(+P().birthYear||2000));
function sleepNeedH(){const v=parseFloat(P().sleepNeed);if(v>0)return v;const a=age();return a<18?9:(a<26?8:7.75)}
function wakeFor(d){const x=P().days[d.getDay()];if(x&&x.wake)return x.wake;const sw=typeof smartWake==="function"&&S?smartWake(d):null;return sw!=null?fmt(sw):(P().wake||"06:30")}
function bedtimeMin(d){d=d||today();return toMin(wakeFor(addDays(d,1)))-sleepNeedH()*60-15}
function bmr(){const p=P();const base=10*p.weightKg+6.25*p.heightCm-5*age();return base+(p.sex==="m"?5:p.sex==="w"?-161:-78)}
function hrMax(){return +P().hrMax||Math.round(208-0.7*age())}
function dayInfo(d){const x=P().days[d.getDay()]||{type:"frei"};return x}
const MET={swim:7,bike:7.5,run:9.8,race:10.5,rest:0,strength:5,mobility:2.5,balance:2.5,endurance:6,team:8};

function raceWeekInfo(d,p){
  p=p||P();if(!p.raceDate)return{phase:"Grundlage",factor:1,w:null,kind:"base",note:"Kein Wettkampf eingetragen – Grundlagentraining."};
  const rd=parseISO(p.raceDate);
  const mon=x=>{const y=new Date(x);const k=(y.getDay()+6)%7;y.setDate(y.getDate()-k);y.setHours(0,0,0,0);return y};
  const w=Math.round((mon(rd)-mon(d))/(7*864e5))+1;
  if(w<=0)return w===0?{phase:"Regeneration",factor:.45,w,kind:"recover",note:"Woche nach dem Wettkampf: locker bewegen, Körper erholen lassen."}:{phase:"Grundlage",factor:1,w,kind:"base",note:"Wettkampf vorbei. Trag ein neues Ziel im Profil ein."};
  if(w===1)return{phase:"Rennwoche",factor:.45,w,kind:"race",note:"Wenig Umfang, kurze Reize im Renntempo, viel Schlaf."};
  if(w===2)return{phase:"Tapering",factor:.7,w,kind:"taper",note:"Umfang runter (−30 %), Intensität bleibt. Frische aufbauen."};
  if((w-2)%4===0)return{phase:"Erholungswoche",factor:.65,w,kind:"recover",note:"Alle 4 Wochen weniger Umfang – hier passiert die Anpassung."};
  if(w<=6)return{phase:"Aufbau",factor:1.1,w,kind:"build",note:"Wettkampfspezifisch: Intervalle, Koppeltraining, Renntempo."};
  return{phase:"Grundlage",factor:1,w,kind:"base",note:"80 % locker (Zone 1–2), 20 % intensiv. Technik im Wasser."};
}
const TPL={
 base:{2:[["swim","Technik-Schwimmen","300 m ein, 8×50 m Technikübungen (Abschlag, Faust), 4×100 m locker, 200 m aus. Zone 2.",.13]],
   3:[["run","Lockerer Lauf","Zone 2, am Schluss 4×20 s Steigerungen.",.14]],
   4:[["bike","Grundlage Rad","Gleichmässig Zone 2, Trittfrequenz 85–95/min.",.17]],
   5:[["swim","Ausdauer-Schwimmen","3×300 m Zone 2, 30 s Pause. Atmen alle 3 Züge.",.12]],
   6:[["bike","Lange Ausfahrt","Zone 2. Alle 20 min trinken, ab 75 min 30–60 g Kohlenhydrate pro Stunde.",.26]],
   0:[["run","Langer Lauf","Zone 2 – du solltest dich unterhalten können.",.18]]},
 build:{2:[["swim","Intervalle Wasser","400 m ein, 8×100 m zügig (Zone 4), 20 s Pause, 200 m aus.",.13]],
   3:[["run","Laufintervalle","15 min ein, 5×3 min Zone 4, 2 min Trabpause, 10 min aus.",.14]],
   4:[["bike","Schwellentraining Rad","15 min ein, 3×8 min Zone 4, 4 min locker dazwischen, Rest Zone 2.",.17]],
   5:[["swim","Wettkampfsimulation","750 m am Stück im Renntempo, dann 4×50 m locker. Wenn möglich Freiwasser mit Neopren.",.12]],
   6:[["bike","Koppeltraining: Rad","Zone 2–3, letzte 10 min im Renntempo.",.19],["run","Koppellauf","Direkt nach dem Rad 10–15 min im Renntempo. Wechsel üben.",.07]],
   0:[["run","Dauerlauf","Locker in Zone 2.",.18]]},
 taper:{2:[["swim","Kurz & schnell","300 m ein, 6×50 m Renntempo, 200 m aus.",.13]],
   3:[["run","Lauf mit Reizen","20 min locker, 4×1 min Renntempo.",.14]],
   4:[["bike","Rad mit Reizen","Zone 2, 4×2 min Renntempo.",.17]],
   5:[["swim","Lockeres Schwimmen","Zone 2, ein paar Starts üben.",.12]],
   6:[["bike","Koppel kurz: Rad","Locker, 2×3 min Renntempo.",.19],["run","Koppellauf kurz","8 min Renntempo.",.07]],
   0:[["run","Lockerer Lauf","Zone 2, entspannt.",.18]]},
 race:{2:[["swim","Aktivierung Wasser","20 min locker, 4×50 m Renntempo.",.15]],
   3:[["run","Aktivierung Lauf","20 min locker, 3×1 min Renntempo.",.15]],
   4:[["bike","Aktivierung Rad","30 min locker, 3×1 min Renntempo.",.2]],
   5:[["rest","Ruhetag","Material checken, Wechselbeutel packen, früh schlafen.",0]],
   6:[["bike","Vorbelastung","15 min Rad + 10 min Lauf, kurz anziehen.",.15]],
   0:[["run","Lockerer Lauf","Nur falls der Wettkampf nicht heute ist: 20 min locker.",.12]]},
 recover:{2:[["swim","Lockeres Schwimmen","Zone 1–2, Technik.",.13]],
   3:[["run","Lockerer Lauf","Zone 1–2, kurz.",.14]],
   4:[["bike","Lockeres Rad","Zone 1–2.",.17]],
   5:[["swim","Lockeres Schwimmen","Zone 2.",.12]],
   6:[["bike","Ausfahrt locker","Zone 2, ohne Koppellauf.",.26]],
   0:[["run","Lockerer Lauf","Zone 2.",.18]]}
};
function triSessions(d,p){
  const di=iso(d);
  if(p.raceDate&&di===p.raceDate)return[{sport:"race",title:p.raceName||"Wettkampf",detail:"750 m Schwimmen · 20 km Rad · 5 km Lauf. Frühstück 3 h vorher (kohlenhydratreich, wenig Fett und Fasern, nichts Neues). 20–30 min aufwärmen. Ruhig losschwimmen, Rad gleichmässig, auf dem Lauf ab km 3 alles geben.",min:90,zone:"Rennen"}];
  const info=raceWeekInfo(d,p);
  const wd=d.getDay();const tpl=(TPL[info.kind]||TPL.base)[wd];
  if(!tpl)return[{sport:"rest",title:"Ruhetag",detail:"Erholung ist Training. Spaziergang, Mobility oder ganz frei.",min:0}];
  const total=(+p.weeklyHours||5)*60*info.factor;
  return tpl.map(([sport,title,detail,share])=>({sport,title,detail,min:sport==="rest"?0:Math.max(20,r5(total*share)),zone:info.phase}));
}
/* ---- Übungsbibliothek ---- */
const EX={
 squat:["Kniebeuge","Füsse schulterbreit, Gewicht auf der ganzen Fusssohle. Hüfte nach hinten-unten, Knie zeigen Richtung Zehen, Rücken gerade.","10–12"],
 pushup:["Liegestütz","Körper bildet eine Linie, Hände unter den Schultern. Leichter: Hände erhöht auf Tisch oder Bank.","6–12"],
 bridge:["Hüftbrücke","Rückenlage, Füsse aufgestellt. Hüfte hochschieben, bis Knie, Hüfte und Schultern eine Linie bilden. 2 s halten.","12–15"],
 row:["Rudern mit Band oder Rucksack","Oberkörper leicht vorgebeugt, Rücken gerade. Ellbogen eng am Körper nach hinten ziehen, Schulterblätter zusammen.","10–12"],
 plank:["Unterarmstütz","Ellbogen unter den Schultern, Bauch und Po anspannen, nicht durchhängen.","20–45 s"],
 lunge:["Ausfallschritt rückwärts","Grosser Schritt zurück, hinteres Knie Richtung Boden, vorderes Knie bleibt über dem Fuss.","8–10 pro Seite"],
 pike:["Schulterdrücken","Mit Band oder zwei Wasserflaschen. Bauch fest, Gewichte von Schulterhöhe gerade nach oben drücken.","8–12"],
 rdl:["Einbeiniges Kreuzheben","Auf einem Bein stehen, Oberkörper mit geradem Rücken nach vorne kippen, das freie Bein streckt nach hinten. Trainiert auch das Gleichgewicht.","8 pro Seite"],
 superman:["Superman","Bauchlage, Arme und Beine leicht abheben, Blick zum Boden. 3 s halten.","10"],
 sideplank:["Seitstütz","Ellbogen unter der Schulter, Körper in einer Linie. Leichter: Knie am Boden.","20–30 s pro Seite"],
 catcow:["Katze-Kuh","Vierfüsslerstand. Ausatmen: Rücken rund. Einatmen: Rücken lang, Brust nach vorne. Langsam bewegen.","8–10"],
 wgs:["World's Greatest Stretch","Ausfallschritt, gleiche Hand neben den vorderen Fuss, den anderen Arm zur Decke drehen. Öffnet Hüfte, Leiste und Brustwirbelsäule.","5 pro Seite"],
 hip90:["90/90-Hüftwechsel","Im Sitzen beide Knie 90° gebeugt zur selben Seite. Knie langsam zur anderen Seite kippen, aufrecht bleiben.","8–10"],
 tspine:["Brustwirbel-Rotation","Seitenlage, Knie angewinkelt. Oberen Arm wie ein Buch öffnen, Blick folgt der Hand.","8 pro Seite"],
 calf:["Wadendehnung","An die Wand lehnen, hinteres Bein gestreckt, Ferse am Boden. Danach Knie leicht beugen.","2×30 s"],
 hipflex:["Hüftbeuger-Dehnung","Halbkniestand, Po anspannen, Becken leicht nach vorne schieben. Hilft bei viel Sitzen.","30–45 s pro Seite"],
 shoulder:["Wand-Engel","Rücken an der Wand, Arme in U-Form an der Wand hoch- und runtergleiten lassen.","10"],
 single:["Einbeinstand","Auf einem Bein stehen. Steigern: Augen zu, auf einem Kissen, Kopf drehen. Neben einer Wand üben.","30–60 s pro Seite"],
 tandem:["Seiltänzergang","Ferse direkt vor die Zehen setzen. 10 Schritte vorwärts, 10 rückwärts.","3 Bahnen"],
 reach:["Stern-Reichen","Auf einem Bein stehen, mit dem anderen Fuss nach vorne, seitlich und hinten tippen, so weit es kontrolliert geht.","5 Runden pro Bein"],
 heel:["Zehen- und Fersenstand","Langsam auf die Zehen, kurz halten, dann auf die Fersen. Stärkt Füsse und Sprunggelenke.","15"],
 stepdown:["Einbeinig zum Stuhl","Auf einem Bein langsam auf einen Stuhl absitzen, mit beiden Beinen wieder aufstehen.","6–8 pro Seite"],
 floor:["Vom Boden aufstehen","Auf den Boden setzen und möglichst ohne Hände wieder aufstehen. Eine Fähigkeit, die bis ins Alter zählt.","5–8"],
 carry:["Farmer's Walk","Zwei schwere Taschen oder Kanister tragen. Aufrecht, Schultern tief, 30–40 m.","4 Strecken"],
 chair:["Aufstehen vom Stuhl","Ohne Hände aufstehen und langsam wieder absitzen.","10–15"],
 step:["Step-ups","Auf eine Treppenstufe oder Bank steigen, ganzer Fuss auf der Stufe, oben ganz aufrichten.","10 pro Seite"],
 hinge:["Heben vom Boden","Gegenstand nah am Körper, Hüfte nach hinten, Rücken gerade, aus den Beinen heben.","10"],
 birddog:["Bird-Dog","Vierfüsslerstand, gegenüberliegenden Arm und Bein strecken, Rücken bleibt ruhig. 5 s halten.","6 pro Seite"],
 deadbug:["Dead Bug","Rückenlage, Arme und Beine in der Luft, unterer Rücken am Boden. Gegenüberliegenden Arm und Bein langsam senken.","8 pro Seite"],
 pullapart:["Band auseinanderziehen","Band auf Schulterhöhe, Arme gestreckt, Schulterblätter zusammenziehen. Gut gegen Rundrücken.","15"],
 nordic:["Nordic Hamstring","Kniend, Füsse fixiert. Langsam nach vorne sinken lassen, mit den Händen abfangen. Senkt das Risiko für Zerrungen im Oberschenkel.","4–6"],
 copen:["Copenhagen-Seitstütz","Seitstütz, oberes Bein auf einer Bank oder einem Stuhl. Stärkt die Leiste.","15–20 s pro Seite"],
 jump:["Sprungkniebeuge","Aus der Kniebeuge explosiv hochspringen, weich landen, Knie über den Füssen.","6–8"]
};
const KA=["squat","pushup","row","bridge","plank"],KB=["lunge","pike","rdl","superman","sideplank"];
const GOALS={ausdauer:"Ausdauer",kraft:"Kraft",mobilitaet:"Beweglichkeit",gleichgewicht:"Gleichgewicht",alltag:"Alltagsfitness",ruecken:"Rücken & Haltung"};
const FIT={
 ausdauer:[{sport:"endurance",title:"Ausdauer locker",detail:"Zügig gehen, joggen, Rad oder Schwimmen in Zone 2: Du kannst noch ganze Sätze sprechen."},
           {sport:"endurance",title:"Intervalle 4×4",detail:"10 min einlaufen, 4×4 min zügig (Zone 4, kaum sprechen), 3 min locker dazwischen. Besonders wirksam für die Ausdauer.",adv:true}],
 kraft:[{sport:"strength",title:"Kraft Ganzkörper A",ex:KA},{sport:"strength",title:"Kraft Ganzkörper B",ex:KB}],
 mobilitaet:[{sport:"mobility",title:"Mobility-Flow",ex:["catcow","wgs","hip90","tspine","hipflex","calf"],f:.6}],
 gleichgewicht:[{sport:"balance",title:"Gleichgewicht & Füsse",ex:["single","tandem","reach","heel","stepdown"],f:.6}],
 alltag:[{sport:"strength",title:"Alltagsfit",ex:["floor","chair","carry","step","hinge"]}],
 ruecken:[{sport:"mobility",title:"Rücken & Haltung",ex:["birddog","deadbug","sideplank","pullapart","hipflex","tspine"],f:.7}]
};
const SPORTS={
 laufen:{n:"Laufen",l:[{sport:"run",title:"Lockerer Lauf",detail:"Zone 2, Gesprächstempo. Am Schluss 4×20 s Steigerungen."},{sport:"run",title:"Intervalle",detail:"15 min ein, 5×3 min zügig (Zone 4), 2 min Trabpause, 10 min aus."},{sport:"strength",title:"Kraft für Läufer",ex:["lunge","rdl","heel","bridge","sideplank"],f:.75},{sport:"run",title:"Langer Lauf",detail:"Zone 2, ruhig. Die wichtigste Einheit für die Grundlage.",f:1.5},{sport:"run",title:"Lockerer Lauf",detail:"Zone 2, Beine lockern.",f:.8}]},
 rad:{n:"Radfahren",l:[{sport:"bike",title:"Grundlage Rad",detail:"Zone 2, Trittfrequenz 85–95/min."},{sport:"bike",title:"Sweetspot",detail:"15 min ein, 3×10 min Zone 3–4, 5 min locker dazwischen."},{sport:"strength",title:"Kraft für Radfahrer",ex:["squat","lunge","bridge","plank","birddog"],f:.75},{sport:"bike",title:"Lange Ausfahrt",detail:"Zone 2. Ab 75 min 30–60 g Kohlenhydrate pro Stunde.",f:1.8},{sport:"bike",title:"Lockere Runde",detail:"Zone 1–2.",f:.8}]},
 schwimmen:{n:"Schwimmen",l:[{sport:"swim",title:"Technik",detail:"300 m ein, 8×50 m Technikübungen, 4×100 m locker."},{sport:"swim",title:"Intervalle",detail:"400 m ein, 8×100 m zügig, 20 s Pause, 200 m aus."},{sport:"strength",title:"Kraft & Schulter",ex:["pullapart","row","pushup","shoulder","plank"],f:.75},{sport:"swim",title:"Ausdauer",detail:"3×400 m Zone 2, 30 s Pause.",f:1.2}]},
 kraft:{n:"Krafttraining",l:[{sport:"strength",title:"Ganzkörper A",ex:KA},{sport:"strength",title:"Ganzkörper B",ex:KB},{sport:"endurance",title:"Ausdauer locker",detail:"30 min Zone 2. Unterstützt Erholung und Herzgesundheit.",f:.8},{sport:"strength",title:"Ganzkörper A",ex:KA},{sport:"mobility",title:"Mobility",ex:["catcow","wgs","hip90","tspine"],f:.6}]},
 teamsport:{n:"Teamsport",l:[{sport:"strength",title:"Verletzungsprävention",detail:"Angelehnt an FIFA 11+, senkt Verletzungen nachweislich um rund ein Drittel.",ex:["nordic","copen","single","jump","lunge","plank"]},{sport:"team",title:"Intervall-Ausdauer",detail:"10 min ein, 2×(10× 15 s schnell / 15 s Trab), 3 min Pause dazwischen."},{sport:"team",title:"Schnelligkeit & Richtungswechsel",detail:"Lauf-ABC, 6×20 m Sprint, 6× Zickzack-Lauf, 60–90 s Pause zwischen den Läufen."},{sport:"strength",title:"Kraft Ganzkörper",ex:KA}]},
 andere:{n:"Andere Sportart",l:[{sport:"endurance",title:"Ausdauer locker",detail:"Zone 2, 30–45 min."},{sport:"strength",title:"Kraft Ganzkörper A",ex:KA},{sport:"mobility",title:"Mobility",ex:["catcow","wgs","hip90","tspine"],f:.6},{sport:"strength",title:"Kraft Ganzkörper B",ex:KB}]}
};
function mondayOf(x){const y=new Date(x);y.setHours(0,0,0,0);y.setDate(y.getDate()-((y.getDay()+6)%7));return y}
function weekNo(d,p){const st=p.planStart?parseISO(p.planStart):today();return Math.max(0,Math.round((mondayOf(d)-mondayOf(st))/(7*864e5)))}
function fitWeekInfo(d,p){const w=weekNo(d,p);
  if((w+1)%4===0)return{phase:"Leichte Woche",factor:.7,w,kind:"recover",note:"Jede 4. Woche etwas weniger. In der Erholung wird dein Körper stärker."};
  return{phase:"Woche "+(w+1),factor:1+Math.min(.2,w*.03),w,kind:"base",note:p.mode==="fitness"?"Langsam steigern: jede Woche ein bisschen mehr Wiederholungen, Zeit oder Gewicht.":"Grundlage aufbauen. Trag ein Wettkampfdatum ein, dann plant die App auf diesen Tag hin."};
}
function fitnessQueue(p){
  const goals=(p.goals&&p.goals.length?p.goals:["ausdauer","kraft","mobilitaet"]).filter(g=>FIT[g]);
  const adv=p.level==="fortgeschritten";const out=[];
  for(let i=0;i<2;i++)goals.forEach(g=>{let t=FIT[g][i];if(!t)return;if(t.adv&&!adv)t={sport:"endurance",title:"Ausdauer etwas länger",detail:"Zone 2, gleichmässig. 10 % länger als letzte Woche.",f:1.25};out.push(t)});
  return out;
}
function sessionsFor(d,prof){
  let base=baseSessions(d,prof);if(prof||!S)return base;
  base=applyMods(d,base);
  const a=adaptFor(d);if(a.f!==1)base=base.map(s=>s.sport==="rest"||s.sport==="race"?s:Object.assign({},s,{min:Math.max(10,r5(s.min*a.f))}));
  const t=testFor(d);if(t){const i=base.findIndex(s=>s.sport!=="rest"&&s.sport!=="race");if(i>=0){base=base.slice();base[i]=t}}
  if(!S.reports)return base;const r=S.reports[iso(d)];if(!r||!r.res)return base;
  if(r.res.training==="pause")return[{sport:"rest",title:"Pause – Erholung",detail:"Laut deinem Lagebericht heute kein Training. Erholung hat Vorrang, dein Plan läuft danach normal weiter.",min:0}];
  if(r.res.training==="locker")return base.map(s=>s.sport==="rest"?s:Object.assign({},s,{min:Math.max(10,r5(s.min/2)),title:s.title+" (locker)",detail:"Wegen deines Lageberichts: nur halbe Dauer, Zone 1–2. Bei Schmerz sofort abbrechen."}));
  return base}
function baseSessions(d,prof){
  const p=prof||P();const mode=p.mode||"triathlon";
  if(mode==="triathlon")return triSessions(d,p);
  if(mode==="sport"&&p.raceDate&&iso(d)===p.raceDate)return[{sport:"race",title:p.raceName||"Wettkampf",detail:"15–20 min aufwärmen mit ein paar kurzen Steigerungen. 2–3 h vorher kohlenhydratreich essen, nichts Neues ausprobieren. Viel Erfolg!",min:60}];
  const days=(p.trainDays||[]).map(Number);const wd=d.getDay();
  if(!days.includes(wd))return[{sport:"rest",title:"Ruhetag",detail:mode==="fitness"?"Aktiv erholen: spazieren, Treppe statt Lift. Die 5-Minuten-Routine reicht heute.":"Erholung ist Training. Spaziergang oder Mobility.",min:0}];
  const order=[1,2,3,4,5,6,0].filter(x=>days.includes(x));const idx=order.indexOf(wd);
  const info=mode==="sport"&&p.raceDate&&parseISO(p.raceDate)>=mondayOf(d)?raceWeekInfo(d,p):fitWeekInfo(d,p);
  const list=mode==="sport"?(SPORTS[p.sport]||SPORTS.andere).l:fitnessQueue(p);
  if(!list.length)return[{sport:"rest",title:"Ruhetag",detail:"",min:0}];
  const wk=weekNo(d,p);let t=list[idx%list.length];
  if(t.ex===KA&&wk%2===1)t=Object.assign({},t,{title:t.title.replace(/ A$/," B"),ex:KB});
  const sets=Math.max(1,(p.level==="fortgeschritten"?3:2)+(wk>=3&&p.level!=="fortgeschritten"?1:0)-(info.kind==="recover"?1:0));
  const min=Math.max(10,r5((t.f||1)*(+p.sessionMin||40)*info.factor));
  const detail=t.ex?(t.detail?t.detail+" ":"")+`${sets} Runden, 60–90 s Pause. Die letzten Wiederholungen sollen anstrengend, aber sauber sein (2 im Tank).`:t.detail;
  return[{sport:t.sport,title:t.title,detail,min,ex:t.ex,sets,zone:info.phase}];
}
function weekInfo(d){const p=P();if((p.mode||"triathlon")==="triathlon")return raceWeekInfo(d,p);if(p.mode==="sport"&&p.raceDate&&parseISO(p.raceDate)>=mondayOf(d))return raceWeekInfo(d,p);return fitWeekInfo(d,p)}
function dailyRoutine(d){
  const p=P();const pools={mobilitaet:["catcow","wgs","hip90","tspine","hipflex","calf","shoulder"],gleichgewicht:["single","tandem","reach","heel"],ruecken:["birddog","deadbug","pullapart","hipflex"],alltag:["chair","floor","step"]};
  let pool=[];(p.mode==="fitness"?(p.goals||[]):["mobilitaet","gleichgewicht"]).forEach(g=>{if(pools[g])pool=pool.concat(pools[g])});
  if(!pool.length)pool=pools.mobilitaet.concat(pools.gleichgewicht);pool=[...new Set(pool)];
  const doy=Math.floor((d-new Date(d.getFullYear(),0,0))/864e5);const out=[];for(let i=0;i<3;i++)out.push(pool[(doy*3+i)%pool.length]);
  return[...new Set(out.concat(S&&S.planMods?routineExtra():[]))];
}
/* ---- Gewichtsziel ---- */
function weightPlan(){
  const p=P();const w=+p.weightKg;const tw=parseFloat(p.targetWeight);const hM=(+p.heightCm||170)/100;
  const def={halten:0,abnehmen:-300,aufbauen:250}[p.goal]||0;
  if(!(tw>0))return{adj:age()<18&&def<0?0:def,has:false,note:age()<18&&def<0?"Unter 18 plant die App kein Kaloriendefizit.":""};
  const diff=tw-w;
  if(Math.abs(diff)<.3)return{adj:0,has:true,diff,reached:true,note:"Zielgewicht erreicht. Jetzt halten."};
  if(diff<0&&tw/(hM*hM)<18.5)return{adj:0,has:true,diff,bad:true,note:"Dieses Zielgewicht liegt unter einem gesunden BMI (18,5). Die App plant dafür kein Defizit. Sprich mit einer Ärztin oder Ernährungsberatung."};
  if(diff<0&&age()<18)return{adj:0,has:true,diff,bad:true,note:"Unter 18 plant die App kein Kaloriendefizit, weil dein Körper noch wächst. Fokus auf Bewegung, Schlaf und gute Lebensmittel. Für Abnehmen bitte mit Hausarzt oder Ernährungsberatung sprechen."};
  const maxRate=diff<0?.0075*w:.25;
  const td=p.targetDate?parseISO(p.targetDate):null;const days=td?daysBetween(today(),td):null;
  const need=days&&days>0?Math.abs(diff)/(days/7):null;
  let rate=need?Math.min(need,maxRate):(diff<0?.005*w:.2);
  let adj=Math.sign(diff)*rate*7700/7;adj=diff<0?Math.max(adj,-750):Math.min(adj,350);rate=Math.abs(adj)*7/7700;
  const weeks=Math.abs(diff)/rate;const realistic=addDays(today(),Math.ceil(weeks*7));
  return{adj:Math.round(adj),has:true,diff,rate,need,feasible:need==null||need<=maxRate+1e-9,realistic,days,maxRate,
    note:days!=null&&days<=0?"Das Zieldatum ist vorbei. Setz ein neues Datum im Profil.":need&&need>maxRate?`Bis ${p.targetDate.split("-").reverse().join(".")} wären ${need.toFixed(2)} kg pro Woche nötig. Gesund sind höchstens ~${maxRate.toFixed(2)} kg. Realistisch: ${realistic.getDate()}. ${MON[realistic.getMonth()]} ${realistic.getFullYear()}.`:""};
}
function weightTrend(){const d=today();const a=[],b=[];for(let i=0;i<7;i++){a.push(hval(iso(addDays(d,-i)),"weight"));b.push(hval(iso(addDays(d,-i-7)),"weight"))}
  const avg=x=>{const y=x.filter(v=>v!=null);return y.length>=2?y.reduce((s,v)=>s+v,0)/y.length:null};const A=avg(a),B=avg(b);return A!=null&&B!=null?A-B:null}
function trainingStart(d){
  const di=dayInfo(d);const w=toMin(wakeFor(d));
  if(di.type!=="frei"&&di.end)return toMin(di.end)+(di.type==="homeoffice"?0:(+P().commuteMin||0))+40;
  return w+180;
}
/* Nur der Mehrverbrauch zählt (MET − 1): Die Ruhe-Energie steckt schon im Grundumsatz × Alltag. */
function trainKcal(d){return sessionsFor(d).reduce((a,s)=>a+Math.max(0,(MET[s.sport]||0)-1)*P().weightKg*s.min/60,0)}
function targets(d){
  const p=P();const b=bmr();const tk=trainKcal(d);
  const wp=weightPlan();let k=(+p.kcalOverride>0?+p.kcalOverride:b*1.45+wp.adj)+tk;
  const floor=30*p.weightKg*(p.sex==="m"?.82:.75)+tk; // Energieverfügbarkeit >= 30 kcal/kg fettfreie Masse
  const floored=k<floor;k=Math.max(k,floor);
  const tmin=sessionsFor(d).reduce((a,s)=>a+s.min,0);
  const protein=+p.proteinOverride>0?Math.round(+p.proteinOverride):Math.round(p.weightKg*(age()<18?1.4:wp.adj<0?1.8:1.6));
  const carbG=Math.round(p.weightKg*(tmin>=75?6:tmin>0?5:3.5));
  let fat=Math.round((k-protein*4-carbG*4)/9);let carbs=carbG;
  const minFat=Math.round(k*.22/9);if(fat<minFat){fat=minFat;carbs=Math.round((k-protein*4-fat*9)/4)}
  return{kcal:Math.round(k/10)*10,protein,carbs,fat,train:Math.round(tk),bmr:Math.round(b),tmin,adj:wp.adj,floored};
}
function mealsOf(d){return S.meals[iso(d)]||[]}
function eaten(d){return mealsOf(d).reduce((a,m)=>({kcal:a.kcal+(+m.kcal||0),p:a.p+(+m.p||0)}),{kcal:0,p:0})}

/* health */
function hval(di,k){const e=S.health[di];return e&&e[k]!=null&&e[k]!==""?+e[k]:null}
function baseline(k,d,n=7){const v=[];for(let i=1;i<=n;i++)v.push(hval(iso(addDays(d,-i)),k));return median(v)}
function dayLoad(di){let s=0;Object.keys(S.training).forEach(k=>{if(k.startsWith(di+":")){const t=S.training[k];if(t.done)s+=(+t.rpe||5)*(+t.min||0)}});return s}
function acwr(d){let a=0,c=0,days=0,old=0;for(let i=0;i<28;i++){const l=dayLoad(iso(addDays(d,-i)));if(i<7)a+=l;c+=l;if(l>0){days++;old=i}}
  if(days<6||old<21||c===0)return null;return{ratio:a/(c/4),acute:a,chronic:c/4}}
function readiness(d){
  const di=iso(d);let score=0,w=0;const parts=[];
  const sl=hval(di,"sleep")??hval(iso(addDays(d,-1)),"sleep");const need=sleepNeedH();
  if(sl!=null){const s=Math.max(0,Math.min(1,(sl-(need-2.5))/2.5));score+=s*35;w+=35;parts.push(["Schlaf",sl.toFixed(1)+" h"])}
  const r=hval(di,"rhr"),rb=baseline("rhr",d);
  if(r!=null&&rb!=null){const s=Math.max(0,Math.min(1,1-(r-rb)/10));score+=s*25;w+=25;parts.push(["Ruhepuls",r+" ("+(r-rb>=0?"+":"")+Math.round(r-rb)+")"])}
  const h=hval(di,"hrv"),hb=baseline("hrv",d);
  if(h!=null&&hb!=null){const s=Math.max(0,Math.min(1,.5+(h-hb)/hb*2.5));score+=s*25;w+=25;parts.push(["HRV",h+" ms"])}
  const e=hval(di,"energy");if(e!=null){score+=(e-1)/4*15;w+=15;parts.push(["Energie",e+"/5"])}
  if(!w)return null;return{score:Math.round(score/w*100),parts};
}
function warnings(d){
  const out=[];const di=iso(d);const need=sleepNeedH();
  const r=hval(di,"rhr"),rb=baseline("rhr",d);
  if(r!=null&&rb!=null&&r-rb>=7)out.push({lvl:"bad",t:"Ruhepuls deutlich erhöht",b:`Heute ${r} statt ~${Math.round(rb)} Schläge/min. Häufige Gründe: beginnender Infekt, Übertraining, Stress, Alkohol, wenig Schlaf. Heute nur locker oder Pause; bei Fieber oder Halsweh kein Training.`});
  else if(r!=null&&rb!=null&&r-rb>=4)out.push({lvl:"warn",t:"Ruhepuls leicht erhöht",b:`+${Math.round(r-rb)} über deinem Wochenschnitt. Intensives Training heute besser durch lockeres ersetzen.`});
  const h=hval(di,"hrv"),hb=baseline("hrv",d);
  if(h!=null&&hb!=null&&h<hb*.85)out.push({lvl:"warn",t:"HRV unter deinem Normalbereich",b:`${h} ms statt ~${Math.round(hb)} ms. Dein Nervensystem ist noch im Stressmodus – Erholung priorisieren.`});
  const s3=[0,1,2].map(i=>hval(iso(addDays(d,-i)),"sleep")).filter(x=>x!=null);
  if(s3.length>=2){const avg=s3.reduce((a,b)=>a+b,0)/s3.length;if(avg<need-1)out.push({lvl:avg<need-1.75?"bad":"warn",t:"Schlafdefizit",b:`Ø ${avg.toFixed(1)} h in den letzten Nächten, Ziel ${need} h. Heute ${fmt(bedtimeMin()-30)} ins Bett, kein Koffein nach ${fmt(bedtimeMin()-480)}.`})}
  const ac=acwr(d);if(ac&&ac.ratio>1.5)out.push({lvl:"warn",t:"Trainingslast steigt zu schnell",b:`Diese Woche ${ac.ratio.toFixed(2)}× deines 4-Wochen-Schnitts. Über ~1,5 steigt das Verletzungsrisiko – nächste Einheiten kürzer.`});
  const y=iso(addDays(d,-1));const ye=(S.meals[y]||[]);if(ye.length>=2){const k=ye.reduce((a,m)=>a+(+m.kcal||0),0);if(k<bmr())out.push({lvl:"warn",t:"Gestern zu wenig gegessen",b:`${k} kcal liegen unter deinem Grundumsatz (${Math.round(bmr())} kcal). Bei viel Training kann das Hormone, Knochen und Leistung schwächen (RED-S).`})}
  const en=[0,1,2].map(i=>hval(iso(addDays(d,-i)),"energy")).filter(x=>x!=null);
  if(en.length===3&&en.every(x=>x<=2))out.push({lvl:"warn",t:"Seit Tagen wenig Energie",b:"Drei Tage in Folge tiefe Energie. Gönn dir Ruhe und sprich mit jemandem, dem du vertraust. Hält es an, lass es ärztlich abklären."});
  const w0=hval(di,"weight")??hval(y,"weight"),w7=hval(iso(addDays(d,-7)),"weight")??hval(iso(addDays(d,-8)),"weight");
  if(w0!=null&&w7!=null&&w7-w0>1)out.push({lvl:"warn",t:"Schneller Gewichtsverlust",b:`−${(w7-w0).toFixed(1)} kg in einer Woche. Mehr als ~0,5–0,7 % pro Woche kostet Muskeln und Leistung.`});
  return out.concat(cycleWarnings(),screenWarnings());
}

/* study */
function studyPlan(d){
  const di=iso(d);const out=[];
  S.tasks.filter(t=>!t.done).forEach(t=>{
    const due=parseISO(t.due);const dl=daysBetween(d,due);
    if(t.kind==="pruefung"||t.kind==="praesentation"){const wk=t.kind==="pruefung"?weakest(t):null;
      const reps=[7,4,2,1].filter(x=>x<=Math.max(dl,1));const per=Math.max(25,r5((+t.mins||120)/Math.max(reps.length,1)));
      if(reps.includes(dl))out.push({task:t,min:per,how:t.kind==="praesentation"?"Laut vorsprechen mit Timer, dann Feedback holen.":(wk&&(topicMastery(wk)??0)<80?"Fokus: "+wk.name+" – 10-Minuten-Test machen. ":"")+(dl===1?"Probeprüfung: ohne Hilfsmittel, dann Lücken schliessen.":"Abrufen statt Lesen: aus dem Kopf, Fehler markieren.")});
      else if(dl>7&&dl<=10&&d.getDay()===6)out.push({task:t,min:30,how:"Stoff sammeln und in Karteikarten/Fragen umwandeln."});
    }else{
      const start=Math.max(0,dl-2);
      if(dl<0)out.push({task:t,min:+t.mins||45,how:"Überfällig – heute erledigen.",late:true});
      else if(dl<=2)out.push({task:t,min:Math.max(20,r5((+t.mins||45)/Math.max(1,Math.min(dl,2)))),how:workLike(t)?"Im Fokusblock am Vormittag: Mails und Chat zu, eine Sache am Stück.":"Am Stück erledigen, Handy in einen anderen Raum."});
    }
  });
  return out;
}

/* timeline */
function timeline(d,skipPlan){
  const p=P();const di=dayInfo(d);const w=toMin(wakeFor(d));const items=[];const sess=sessionsFor(d).filter(s=>s.sport!=="rest");
  const add=(t,title,sub,k,extra,dur=0)=>items.push({t,title,sub,k,extra,dur});
  {const al=alarmInfo(d);add(w,al?"Wecker – Aufstehen":"Aufstehen",al?al.parts+(al.live?" · live geprüft":""):"Gleiche Zeit jeden Tag – auch am Wochenende (±1 h).","sleep")}
  add(w+10,"Wasser trinken & Tageslicht","5–10 min Licht am Morgen stellt die innere Uhr.","base");
  const isRace=sess.some(s=>s.sport==="race");
  if(isRace)add(w+15,"Wettkampf-Frühstück","~3 h vor dem Start: Weissbrot/Haferflocken, Banane, Honig. Nichts Neues.","food");
  else add(w+30,"Frühstück",mealHint("Frühstück",d),"food",null,20);
  if(di.type!=="frei"&&di.start){
    const ho=di.type==="homeoffice";const cc=ho?{min:0,note:""}:commuteFor(d,toMin(di.start));const cm=cc.min;
    const st=toMin(di.start);const leave=st-cm-5;
    const dest=di.type==="schule"?(p.schoolPlace||"Schule"):(p.workPlace||"Arbeit");
    if(ho)add(st-25,"Kurzer Spaziergang","10 min raus statt Arbeitsweg: Tageslicht und Bewegung machen wach.","base",null,15);
    else{const mo=p.commuteMode||"oev";const wxl=wxAt(d,leave);add(leave,"Losgehen – "+(mo==="oev"?(p.commuteLine||"ÖV"):MODES[mo]),cm+" min bis "+dest+(cc.note?" · "+cc.note:"")+(wxl&&wxl.rain>=50?" · Regen "+wxl.rain+" %, Schirm!":"")+(mo==="oev"&&!cc.live?". Vorher kurz Störungen prüfen.":""),"commute",{transit:true,dest},cm+5)}
    add(st,di.type==="schule"?(situ()==="studium"?"Uni":"Schule"):ho?"Homeoffice":"Arbeit",(ho?"zu Hause":dest)+" bis "+di.end,"base",null,Math.max(0,toMin(di.end)-st)+cm);
    const lt=Math.max(st+240,toMin("12:00"));
    add(lt,"Mittagessen",mealHint("Mittagessen",d),"food",{rest:true,dest},0);
    if(di.type!=="schule"&&isWorker()){const en=toMin(di.end);
      const spw=studyPlan(d).filter(x=>workLike(x.task));if(spw.length){const tw=spw.reduce((a,x)=>a+x.min,0);add(st+30,"Fokusblock ("+Math.min(tw,120)+" min)",spw.map(x=>x.task.title).join(", ")+" · Benachrichtigungen aus, eine Sache nach der anderen.","study",{tab:"lernen"})}
      if(deskJob()){add(st+110,"Bewegungspause","2–3 min aufstehen, Treppe, Wasser holen. Augen: 20 s in die Ferne schauen.","base");add(lt+35,"10 min Spaziergang","Nach dem Essen kurz gehen: weniger Nachmittagstief, besserer Blutzucker.","base");if(en-150>lt+90)add(en-150,"Bewegungspause","Kurz dehnen: Schultern, Hüftbeuger, Nacken.","base")}
      else if(situ()==="koerperlich")add(lt+30,"Dehnen & trinken","Rücken und Schultern lockern, genug Wasser.","base");
      add(en-10,"Feierabend-Ritual","3 Punkte für morgen notieren, dann bewusst abschalten. Das schützt vor Erschöpfung.","base")}
  }else if(!isRace){add(w+330>toMin("12:30")?w+330:toMin("12:30"),"Mittagessen",mealHint("Mittagessen",d),"food",{rest:true},40)}
  let tStart=trainingStart(d);let tEnd=tStart;
  if(sess.length&&!isRace){
    if(sess.reduce((a,s)=>a+s.min,0)>=45&&!sess.every(s=>s.sport==="mobility"||s.sport==="balance"))add(tStart-75,"Snack vor dem Training","Leicht verdaulich: Banane, Reiswaffeln mit Honig, Joghurt. Wenig Fett und Fasern.","food",null,10);
    const tot=sess.reduce((a,s)=>a+s.min,0);tEnd=tStart+tot;
    add(tStart,sess.map(s=>s.title).join(" + "),tot+" min · "+sess.map(s=>SPORT[s.sport]).join(" + "),"train",{tab:"training"},tot+15);
    add(tEnd+15,"Erholung nach dem Training","Innerhalb 1–2 h: 20–30 g Protein + Kohlenhydrate. Trinken.","food");
  }else if(isRace){add(w+180,"Start: "+sess[0].title,"Viel Erfolg! Plan im Training-Tab.","train",{tab:"training"},150);tEnd=w+330}
  else if(di.type!=="frei"&&di.end){add(toMin(di.end)+60,"Snack","Obst und eine Handvoll Nüsse oder Joghurt.","food")}
  const dinner=Math.max(toMin("18:30"),tEnd+40);
  add(dinner,"Abendessen",mealHint("Abendessen",d),"food",null,40);
  const spAll=studyPlan(d);const workday=di.type==="arbeit"||di.type==="homeoffice";const sp=spAll.filter(x=>!(workday&&isWorker()&&workLike(x.task)));
  if(sp.length){const st=Math.max(dinner+50,di.type==="frei"?toMin("14:30"):0);const tot=sp.reduce((a,x)=>a+x.min,0);
    add(di.type==="frei"&&dinner-tot-30>toMin("14:00")?toMin("14:30"):st,(sp.every(x=>workLike(x.task))?"Fokusarbeit (":"Lernen (")+tot+" min)",sp.map(x=>x.task.subject||x.task.title).join(", ")+" · in Blöcken à "+(+p.focusLen||45)+" min","study",{tab:"lernen"},tot+10)}
  (S.habits||[]).forEach(h=>{if((h.days||[]).includes(d.getDay())&&h.time)add(toMin(h.time),h.title,h.note||"Eigene Routine","habit",null,15)});
  eventsOn(d).forEach(e=>add(e.time?toMin(e.time):w+120,e.title,(EVT[e.type]||EVT.termin)[0]+(e.notes?" · "+e.notes:""),"event",null,e.time?60:0));
  const bed=bedtimeMin(d);
  add(bed-100,"5-Minuten-Routine",dailyRoutine(d).map(k=>EX[k][0]).join(", "),"habit",{tab:"training"},5);
  if(mod("screen"))add(w+1,"Erste 30 min ohne Handy","Erst Licht, Wasser, Frühstück. Dann Nachrichten.","base");
  add(bed-480,"Letzter Kaffee / Energy-Drink","Koffein wirkt 6–8 h nach und verschlechtert die Tiefschlafphase.","base");
  add(bed-60,"Runterfahren","Bildschirm dimmen, Licht warm, Handy weglegen, Sachen für morgen bereitlegen.","sleep");
  add(bed,"Schlafen gehen",sleepNeedH()+" h Schlaf bis "+wakeFor(addDays(d,1))+" (+15 min Einschlafen).","sleep");
  if(!skipPlan){addPlannedToTimeline(items,d,add);weekShopItem(d,add)}
  const fl=placeFlexible(items,d);fl.out.forEach(i=>items.push(i));
  const norm=x=>x<w-60?x+1440:x;
  items.forEach(i=>i.sort=norm(i.t));items.sort((a,b)=>a.sort-b.sort);
  items.unplaced=fl.unplaced;
  return items;
}
const SLOT_SHARE={"Frühstück":.25,"Mittagessen":.32,"Snack":.1,"Abendessen":.33};
function mealHint(slot,d){const t=targets(d);const k=Math.round(t.kcal*SLOT_SHARE[slot]/10)*10;const pr=Math.round(t.protein*(slot==="Snack"?.1:.28));return`ca. ${k} kcal, ${pr} g Protein`}

