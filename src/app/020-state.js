/* ============ State ============ */
function demoState(){
  const t=today();const health={};const meals={};const training={};
  const sl=[7.4,7.9,6.8,8.1,7.2,7.6,6.4,7.8,8.0,7.1,6.9,7.5,6.2,6.0];
  const rh=[52,51,53,50,52,51,54,52,51,53,52,53,57,59];
  const hv=[68,71,66,73,69,70,62,69,72,67,66,68,58,55];
  const st=[9200,11400,7800,12600,8800,10300,6200,9900,13100,8400,7600,10800,5400,6900];
  for(let i=13;i>=0;i--){const d=iso(addDays(t,-i));const k=13-i;
    health[d]={sleep:sl[k],rhr:rh[k],hrv:hv[k],steps:st[k],weight:+(62.4-k*0.03).toFixed(1),energy:k>11?2:(k%3?4:3)};
  }
  const p=defaultProfile();p.name="Angelina";
  // mark past sessions done with RPE
  for(let i=1;i<=27;i++){const d=addDays(t,-i);sessionsFor(d,p).forEach((s,j)=>{if(s.sport!=="rest"&&(i%5))training[iso(d)+":"+j]={done:true,rpe:s.sport==="run"?6:5,min:s.min}})}
  meals[iso(t)]=[{id:uid(),slot:"Frühstück",name:"Birchermüesli mit Naturjoghurt und Beeren",kcal:480,p:22}];
  return {v:1,demo:true,profile:p,
    tasks:[
      {id:uid(),title:"Prüfung Mathematik – Gleichungen",subject:"Mathe",due:iso(addDays(t,8)),kind:"pruefung",mins:240,done:false,topics:[{id:"tp1",name:"Lineare Gleichungen",details:"umformen, Probe",scores:[{d:iso(addDays(t,-2)),pct:90}],ok:true},{id:"tp2",name:"Gleichungssysteme",details:"Einsetz- und Additionsverfahren",scores:[{d:iso(addDays(t,-1)),pct:60}],ok:false},{id:"tp3",name:"Quadratische Gleichungen",details:"Mitternachtsformel",scores:[{d:iso(addDays(t,-1)),pct:40}],ok:false},{id:"tp4",name:"Textaufgaben",details:"Ansatz aufstellen",scores:[],ok:false}]},
      {id:uid(),title:"Vortrag Klimawandel",subject:"ABU",due:iso(addDays(t,3)),kind:"praesentation",mins:120,done:false,target:10,feedback:[{d:iso(addDays(t,-1)),sec:560,overall:"Klarer Aufbau, der Schluss ist noch zu abrupt.",avg:3.5,scores:[{k:"Struktur",p:4,c:"Rote Linie gut erkennbar."},{k:"Verständlichkeit",p:4,c:"Fachbegriffe werden erklärt."},{k:"Einstieg & Schluss",p:2,c:"Schluss fehlt eine Zusammenfassung."},{k:"Zeit",p:4,c:"9:20 von 10 min."}],good:["Starke Einstiegsfrage"],better:["Am Ende die 3 Kernaussagen wiederholen"],next:"Schluss mit einer Botschaft ans Publikum üben."}]},
      {id:uid(),title:"Französisch Vokabeln Unité 4",subject:"Französisch",due:iso(addDays(t,5)),kind:"pruefung",mins:90,done:false},
      {id:uid(),title:"Arbeitsblatt Physik abgeben",subject:"Physik",due:iso(addDays(t,1)),kind:"aufgabe",mins:45,done:false}],
    health,meals,training,
    habits:[{id:uid(),title:"10 min Tageslicht draussen",time:"07:00",days:[1,2,3,4,5],note:"Stabilisiert die innere Uhr"},
            {id:uid(),title:"Mobility & Dehnen",time:"21:15",days:[1,3,5],note:"10 Minuten, Hüfte und Waden"}],
    modules:{goals:true,freetime:true,school:true,screen:false,cycle:false,look:false},
    metrics:[{id:"m5k",name:"5 km Laufzeit",unit:"min:s",better:"tief"},{id:"mpu",name:"Liegestütze am Stück",unit:"×",better:"hoch"},{id:"mw",name:"Gewicht",unit:"kg",better:"ziel",src:"weight"}],
    mlog:{m5k:[{d:iso(addDays(t,-56)),v:1830},{d:iso(addDays(t,-35)),v:1772},{d:iso(addDays(t,-14)),v:1745},{d:iso(addDays(t,-3)),v:1712}],mpu:[{d:iso(addDays(t,-42)),v:12},{d:iso(addDays(t,-21)),v:15},{d:iso(addDays(t,-4)),v:18}]},
    trackers:[{id:"tw",name:"Wasser trinken",target:2,unit:"l",step:.25,dir:"min",period:"tag"},{id:"ts",name:"Süsses",target:1,unit:"Portion",step:1,dir:"max",period:"tag"}],trackLog:{[iso(t)]:{tw:.75}},
    mealPlan:{[iso(t)]:[{id:uid(),recipe:"lachs",slot:"Abendessen",shop:true}]},shopping:[],
    events:[{id:uid(),title:"Vortrag Allgemeinbildung",type:"vortrag",date:iso(addDays(t,1)),time:"10:15",notes:"Thema Klimawandel, 10 min",checklist:[]}],
    goals:[{id:uid(),title:"Französisch auf B2-Niveau",cat:"sprache",current:"B1",target:"B2, fliessend im Gespräch",due:iso(addDays(t,180)),minPerWeek:150,sessionMin:25,pref:"auto",days:[],log:{[iso(addDays(t,-1))]:25,[iso(addDays(t,-3))]:25},
      milestones:[{id:uid(),t:"Täglich 10 neue Wörter (Spaced Repetition)",due:iso(addDays(t,30)),done:true},{id:uid(),t:"Eine Serie auf Französisch mit Untertiteln schauen",due:iso(addDays(t,75)),done:false},{id:uid(),t:"Probeprüfung DELF B2 mündlich",due:iso(addDays(t,160)),done:false}]},
     {id:uid(),title:"Mehr Zeit mit der Familie",cat:"familie",current:"",target:"bewusst, ohne Handy",due:"",minPerWeek:180,sessionMin:60,pref:"abend",days:[0,3,5],log:{}}],
    cycle:{periods:[],symptoms:{}},screen:{limits:{total:180,social:60,games:30,video:60},log:{}}};
}
function defaultProfile(){
  const race=addDays(today(),70);
  return {name:"",birthYear:2008,sex:"w",heightCm:168,weightKg:62,goal:"halten",wake:"06:30",sleepNeed:"",
    home:"",city:"",workPlace:"",schoolPlace:"",commuteMin:25,commuteLine:"Bus",transitUrl:"",
    days:{1:{type:"arbeit",start:"07:30",end:"17:00"},2:{type:"arbeit",start:"07:30",end:"17:00"},3:{type:"arbeit",start:"07:30",end:"17:00"},
          4:{type:"schule",start:"08:00",end:"16:15"},5:{type:"schule",start:"08:00",end:"15:30"},6:{type:"frei",start:"",end:""},0:{type:"frei",start:"",end:""}},
    raceDate:iso(race),raceName:"Sprint-Triathlon",weeklyHours:5,hrMax:"",focusLen:45,
    mode:"triathlon",sport:"laufen",goals:["ausdauer","kraft","mobilitaet"],trainDays:[1,3,5],sessionMin:40,level:"einsteiger",planStart:iso(today()),targetWeight:"",targetDate:"",freeMin:60,freeMinWeekend:150,situation:"lehre",commuteMode:"oev",getReady:45,buffer:10,smartAlarm:false,units:"metrisch",focus:["wettkampf","essen","schule"],kcalOverride:"",proteinOverride:""};
}
let S=null;
let tab="heute";
let store={mode:"local",db:null,ref:null,ready:false};
let saveTimer=null,saving=false,saveAgain=false;
let sampleFn=null;
let chat=[];let coachBusy=false;let ctrl=null;
let timer={running:false,end:0,phase:"Fokus",iv:null,len:45};
let selDay=null;let showEvForm=false;let showExamForm=false;
let sub={ziele:"meine",ich:"gesundheit",essen:"heute"}; // training tab selected date iso

