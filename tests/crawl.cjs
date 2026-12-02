const {chromium}=require('playwright');
const VIEWS=[["heute"],["training"],["essen","heute"],["essen","woche"],["essen","rezepte"],["essen","einkauf"],["ziele","meine"],["ziele","fortschritt"],["ziele","challenges"],["ziele","ziele"],["ziele","schule"],["kalender"],["ich","gesundheit"],["ich","statistik"],["ich","zyklus"],["ich","screen"],["ich","look"]];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});await p.route('**fonts.g*/**',r=>r.abort());
let cur="";const errs=[];p.on('pageerror',e=>errs.push(cur+" :: "+e.message));
p.on('dialog',d=>d.dismiss());
/* CRAWL_NATIVE=1: dieselbe Prüfung als iPhone-App (www/index.html, Capacitor-Plugins simuliert, KI-Server simuliert) */
const NATIVE=!!process.env.CRAWL_NATIVE;const hosts=new Set();
if(NATIVE){p.on('request',r=>{try{const u=new URL(r.url());if(/^https?:$/.test(u.protocol))hosts.add(u.host)}catch(e){}});
  await p.route('**/config.js',r=>r.fulfill({contentType:'text/javascript',body:'window.KOMPASS_CONFIG={aiUrl:"https://ai.test/api",aiToken:"t",shop:{enabled:false}};'}));
  await p.route('https://ai.test/**',async r=>{let j={};try{j=JSON.parse(r.request().postData()||"{}")}catch(e){}r.fulfill({contentType:'application/json',body:JSON.stringify({text:j.json?'{"ok":true}':'Alles klar – ich habe es mir gemerkt.'})})});
  await p.route(/open-meteo|opendata|overpass|nominatim/,r=>r.abort());
  await p.addInitScript(OS=>{const L=[];window.__notif=L;window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>OS,Plugins:{
    Preferences:{get:async o=>({value:localStorage.getItem(o.key)}),set:async o=>{localStorage.setItem(o.key,o.value)}},
    LocalNotifications:{checkPermissions:async()=>({display:"granted"}),requestPermissions:async()=>({}),getPending:async()=>({notifications:[]}),cancel:async()=>{},schedule:async o=>{L.push(o.notifications.length)},addListener:()=>{}},
    App:{addListener:()=>{}},ChangeWidget:{update:async()=>{},pending:async()=>({}),addListener:()=>{}}}}},process.env.CRAWL_OS||"ios")}
await p.goto(process.env.APP_TEST);await p.waitForTimeout(900);
if(process.env.CRAWL_OWN){await p.evaluate(()=>{const wd=new Date().getDay();const iso=o=>{const d=new Date();d.setDate(d.getDate()+o);return d.toISOString().slice(0,10)};
  localStorage.setItem(window.Capacitor?"kompass:data/users/local/kompass":"MOCKDB",JSON.stringify({savedAt:Date.now(),demo:false,profile:{name:"Tess",weightKg:58,heightCm:166,sex:"w",birth:"2009-05-01",birthYear:2009,mode:"sport",sport:"laufen",trainDays:[1,3,5,0],sessionMin:40,raceDate:iso(70),raceName:"Grand Prix von Bern",event:{name:"Grand Prix von Bern",date:iso(70),sport:"laufen",dist:16.1,sure:false},budget:{amt:60,cur:"CHF",per:"woche"},nick:"Tess"},
   challenges:[{id:"abcd12345x",k:"water",d:14,g:14,s:iso(-2),m:{},r:[{n:"Lea",p:20,at:Date.now()}]},{id:"abcd12345y",k:"steps",d:7,g:7,s:iso(-1),m:{},r:[]}],shopping:[{id:"s1",n:"Reis",g:500,ing:["Reis",500,"g","getr"],cat:"getr",done:false}],
   meals:{[iso(0)]:[{id:"m1",slot:"Frühstück",name:"Porridge",kcal:400,p:15}]},health:{[iso(-1)]:{sleep:7.5,steps:9000}}}))});await p.reload();await p.waitForTimeout(900)}
// enable all modules via profile toggles
await p.click('[data-act=open-profile]');await p.waitForTimeout(200);
for(const m of ['screen','cycle']){const el=await p.$(`.sheet [data-act=mod-toggle][data-v=${m}]`);if(el&&!(await el.evaluate(e=>e.classList.contains('on')))){await el.click();await p.waitForTimeout(150);await p.click('[data-act=open-profile]').catch(()=>{});await p.waitForTimeout(150)}}
await p.keyboard.press('Escape');
async function go(v){await p.keyboard.press('Escape');await p.evaluate(()=>{const s=document.querySelector('#sheet');if(s)s.innerHTML=''});
  await p.click(`.tab[data-tab=${v[0]}]`);await p.waitForTimeout(120);if(v[1]){const s=await p.$(`[data-act=sub][data-t=${v[0]}][data-v=${v[1]}]`);if(s){await s.click();await p.waitForTimeout(120)}}
  for(let i=0;i<8;i++){const d=await p.$('#view [data-act=disclose]');if(!d)break;await d.click();await p.waitForTimeout(60)}}
const SKIP=new Set(["reset","reset-ask","widget-open","tab","sub","goto","close","close-bg"]);
let clicks=0,forms=0;const noEffect=[];
for(const v of VIEWS){cur=v.join("/");await go(v);
  const n=await p.evaluate(()=>[...document.querySelectorAll('#view [data-act]')].filter(e=>e.offsetParent!==null).length);
  for(let i=0;i<n;i++){await go(v);
    const info=await p.evaluate(i=>{const els=[...document.querySelectorAll('#view [data-act]')].filter(e=>e.offsetParent!==null);const e=els[i];if(!e)return null;return{act:e.dataset.act,tag:e.tagName,type:e.type||""}},i);
    if(!info||SKIP.has(info.act))continue;cur=v.join("/")+" btn:"+info.act;
    try{await p.evaluate(i=>{const els=[...document.querySelectorAll('#view [data-act]')].filter(e=>e.offsetParent!==null);els[i].click()},i);clicks++;await p.waitForTimeout(info.act.match(/ai|quiz|pres|scan|prop|more|ev-ai|goal-ai|review/)?500:120)}catch(e){errs.push(cur+" click-fail "+e.message)}
    // also exercise sheet buttons once if a sheet opened
    const sh=await p.$$('#sheet [data-act]');if(sh.length&&info.act.match(/recipe|quiz|pres-open|open-coach|open-profile|open-feedback|open-design|open-privacy|shop-open|open-sync|open-siri|open-notif|open-hsafe|open-ease/)){
      const m=await p.evaluate(()=>[...document.querySelectorAll('#sheet [data-act]')].filter(e=>e.offsetParent!==null).length);
      for(let j=0;j<Math.min(m,25);j++){const a=await p.evaluate(j=>{const els=[...document.querySelectorAll('#sheet [data-act]')].filter(e=>e.offsetParent!==null);const e=els[j];if(!e)return null;if(["close","close-bg","reset","reset-ask","data-delete-yes","siri-test","siri-test-add","siri-share","nf-perm"].includes(e.dataset.act))return "skip";e.click();return e.dataset.act},j);cur=v.join("/")+" sheet:"+a;await p.waitForTimeout(a&&a.match(/quiz|pres-fb|prop/)?400:80)}}}
  // forms
  await go(v);const fn=await p.evaluate(()=>[...document.querySelectorAll('#view form[data-form]')].filter(f=>f.offsetParent!==null).length);
  for(let i=0;i<fn;i++){await go(v);
    const r=await p.evaluate(async i=>{const fs=[...document.querySelectorAll('#view form[data-form]')].filter(f=>f.offsetParent!==null);const f=fs[i];if(!f)return null;const kind=f.dataset.form;
      const d=new Date();d.setDate(d.getDate()+3);const ds=d.toISOString().slice(0,10);
      f.querySelectorAll('input,textarea,select').forEach(x=>{if(x.type==="hidden"||x.type==="checkbox"||x.type==="file"||x.tagName==="SELECT")return;if(String(x.value).trim())return;
        x.value=x.type==="date"?ds:x.type==="time"?"08:00":x.type==="number"?"5":x.inputMode==="decimal"?"2,5":(x.name==="v"?"25":x.name==="text"?"Halsweh und müde, Bein tut weh":"Test")});
      const before=document.body.innerText.length;const t=document.querySelector('#toast');t.hidden=true;f.requestSubmit();await new Promise(r=>setTimeout(r,450));
      return{kind,toast:!t.hidden?t.textContent:"",changed:document.body.innerText.length!==before}},i);
    if(!r)continue;forms++;cur=v.join("/")+" form:"+r.kind;if(!r.toast&&!r.changed)noEffect.push(cur);}
}
// sheets: profile save, coach chat, recipe
cur="sheet:profile";await go(["heute"]);await p.click('[data-act=open-profile]');await p.waitForTimeout(150);await p.evaluate(()=>document.querySelector('form[data-form=profile]').requestSubmit());await p.waitForTimeout(300);
cur="sheet:coach";await p.click('[data-act=open-coach]');await p.fill('#chat-q','Hallo');await p.evaluate(()=>document.querySelector('form[data-form=chat]').requestSubmit());await p.waitForTimeout(400);
const pm=await p.$('[data-act=prop-make]');if(pm){await pm.click();await p.waitForTimeout(400);const ap=await p.$('[data-act=prop-apply]');if(ap){await ap.click();await p.waitForTimeout(200)}}
console.log("clicks:",clicks,"forms:",forms);console.log("forms without visible effect:",noEffect);console.log("errors:",errs.length?errs:"none");if(NATIVE){console.log("Mitteilungen geplant:",await p.evaluate(()=>window.__notif.length));console.log("Server kontaktiert:",[...hosts].join(", ")||"keine");console.log("Daten im Gerätespeicher:",await p.evaluate(()=>{const v=localStorage.getItem("kompass:data/users/local/kompass");return v?Math.round(v.length/1024)+" KB":"FEHLT"}))}
await b.close()})();
