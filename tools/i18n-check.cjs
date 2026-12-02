// Findet Texte, die in der englischen Ansicht noch deutsch sind. Aufruf: npm test (erzeugt tests/out), dann
// OUT=rest.json APP_TEST=file://$PWD/tests/out/app-test.html node tools/i18n-check.cjs
const { chromium } = require("playwright");const fs=require("fs");
const OUT=process.env.OUT;
const VIEWS=[["heute"],["training"],["essen","heute"],["essen","woche"],["essen","rezepte"],["essen","einkauf"],["ziele","meine"],["ziele","fortschritt"],["ziele","challenges"],["ziele","ziele"],["ziele","schule"],["kalender"],["ich","gesundheit"],["ich","statistik"],["ich","zyklus"],["ich","screen"],["ich","look"]];
const SHEETS=["open-profile","open-design","open-coach","open-privacy","open-science","open-terms","open-sync"];
(async()=>{const b=await chromium.launch();const set=new Map();
const tc=async(p,sel,t=150)=>{try{await p.click(sel,{timeout:2500});await p.waitForTimeout(t);return true}catch(e){return false}};
const grab=async(p,where)=>{const r=await p.evaluate(()=>{const out=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
  while(n=w.nextNode()){const t=n.nodeValue.trim();if(!t||!/[A-Za-zÄÖÜäöü]{2}/.test(t))continue;const pe=n.parentElement;if(!pe||pe.closest("script,style,svg,#splash"))continue;out.push(t)}
  document.querySelectorAll("[placeholder],[aria-label],[title]").forEach(e=>["placeholder","aria-label","title"].forEach(a=>{const v=e.getAttribute(a);if(v&&/[A-Za-zÄÖÜäöü]{2}/.test(v))out.push(v.trim())}));
  return out});r.forEach(t=>{if(!set.has(t))set.set(t,where)})};
for(const ls of [null,'{"items":{"plus":true}}']){
const p=await b.newPage({viewport:{width:390,height:844}});await p.route('**fonts.g*/**',r=>r.abort());
await p.goto(process.env.APP_TEST+(ls?"":"?noplus"));await p.evaluate(x=>{localStorage.clear();localStorage.setItem("change-ui",'{"onboarded":false,"lang":"en"}');if(x)localStorage.setItem("change-ent",x)},ls);await p.reload();await p.waitForTimeout(1200);
await p.evaluate(()=>{const t=document.getElementById("toast");if(t)new MutationObserver(()=>{window.__toasts=(window.__toasts||[]);window.__toasts.push(t.textContent)}).observe(t,{childList:true,characterData:true,subtree:true})});
// welcome flow
for(let i=0;i<6;i++){await grab(p,"welcome");const c1=await p.$("#wel-c1");if(c1){await p.check("#wel-c1");await p.check("#wel-c2")}if(!(await tc(p,"[data-act=wel-next]",200)))break}
await grab(p,"welcome");await p.keyboard.press("Escape");
for(const v of VIEWS){await p.keyboard.press('Escape');await tc(p,`.tab[data-tab=${v[0]}]`);await p.waitForTimeout(150);if(v[1]){const s=await p.$(`[data-act=sub][data-t=${v[0]}][data-v=${v[1]}]`);if(s){await s.click();await p.waitForTimeout(150)}}
  for(let i=0;i<8;i++){if(!(await tc(p,'#view [data-act=disclose] >> nth=0',60)))break}
  await tc(p,'[data-act=alerts-more]',80)
  await p.evaluate(()=>document.querySelectorAll("details").forEach(d=>d.open=true));
  await grab(p,v.join("/"));
  // click non-destructive toggles to reveal more
  for(const act of ["ev-form","act-form","exam-form","nw-mode","shop-open"]){if(await p.$(`#view [data-act=${act}]`)){try{await tc(p,`#view [data-act=${act}] >> nth=0`);await p.evaluate(()=>document.querySelectorAll("details").forEach(d=>d.open=true));await grab(p,v.join("/")+"+"+act);await p.keyboard.press("Escape")}catch(e){}}}
}
for(const s of SHEETS){await p.keyboard.press('Escape');await p.click('.tab[data-tab=ich]');await p.waitForTimeout(100);if(await tc(p,`[data-act=${s}] >> nth=0`,250)){await p.evaluate(()=>document.querySelectorAll("details").forEach(d=>d.open=true));await grab(p,s)}}
await p.keyboard.press('Escape');await p.click('.tab[data-tab=ich]');if(await tc(p,'[data-act=shop-open] >> nth=0',200)){await grab(p,"shop");for(const k of ["look","cycle","learn","stats"]){if(await tc(p,`#sheet [data-act=shop-open][data-v=${k}]`)){await grab(p,"shop-"+k)}}}
// quick input samples
await p.keyboard.press('Escape');await p.click('.tab[data-tab=heute]');for(const t of ["Morgen 14 Uhr Vortrag Bio","Kajak gefahren","62 kg","Milch kaufen","Pasta gegessen","Hausaufgaben bis Freitag","blabla"]){await p.fill("#qi-in",t);await p.press("#qi-in","Enter");await p.waitForTimeout(150);await grab(p,"qi");await tc(p,"[data-act=qi-clear]",80)}
const toasts=await p.evaluate(()=>window.__toasts||[]);toasts.forEach(t=>{if(!set.has(t))set.set(t,"toast")});
await p.close()}
await b.close();const de=[...set.entries()].filter(([t])=>/[äöüÄÖÜß]|\b(und|der|die|das|mit|für|nicht|ist|eine?|deine?|dich|dir|noch|oder|bitte|Tag|Woche|heute|morgen|Ziel|Schlaf|Essen|wenn|wie|zum|zur|auf|bei|aus)\b/.test(t));fs.writeFileSync(OUT,JSON.stringify(de,null,1));console.log("total",set.size,"german-looking:",de.length)})();
