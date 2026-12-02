const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});await p.route('**fonts.g*/**',r=>r.abort());
const errs=[];p.on('pageerror',e=>errs.push(e.message));const res=[];
const ok=(n,c)=>res.push((c?"OK   ":"FAIL ")+n);
await p.goto(process.env.APP_TEST);await p.waitForTimeout(800);
const txt=()=>p.evaluate(()=>document.body.innerText);
const openAll=async()=>{for(let i=0;i<8;i++){const d=await p.$('#view [data-act=disclose]');if(!d)break;await d.click();await p.waitForTimeout(80)}};
const tab=async(t,s)=>{await p.keyboard.press('Escape');await p.click(`.tab[data-tab=${t}]`);if(s)await p.click(`[data-act=sub][data-t=${t}][data-v=${s}]`);await p.waitForTimeout(150);await openAll()};
// Tagesziele
await tab('ziele','meine');await p.fill('#tr-n','Wasser Test');await p.fill('#tr-t','2,5');await p.fill('#tr-u','l');await p.fill('#tr-s','0,25');await p.click('#trk-form button[type=submit]');await p.waitForTimeout(250);
ok("Tagesziel mit Komma hinzufügen",(await txt()).includes("Wasser Test")&&(await txt()).includes("2,5 l"));
await p.click('[data-act=trk-preset] >> nth=0');await p.waitForTimeout(200);ok("Tagesziel-Vorlage",(await p.$$('.trk')).length>=2);
await p.fill('#tr-n','Leer');await p.fill('#tr-t','');await p.click('#trk-form button[type=submit]');await p.waitForTimeout(200);
ok("Pflichtfeld-Hinweis",(await p.textContent('#toast')).includes("fehlt"));
await tab('heute');const before=await p.textContent('.trk');await p.click('.trk [data-act=trk][data-n="1"] >> nth=0');await p.waitForTimeout(200);ok("Tagesziel + auf Startseite",(await p.textContent('.trk'))!==before);
// Prüfung
await tab('ziele','schule');await p.click('[data-act=exam-form] >> nth=0');await p.fill('#eq-t','Chemie');await p.fill('#eq-tp','Atome, Bindungen');await p.click('#exam-form button[type=submit]');await p.waitForTimeout(250);
ok("Prüfung hinzufügen",(await txt()).includes("Chemie")&&(await txt()).includes("Bindungen"));
await p.click('[data-act=quiz] >> nth=0');await p.waitForTimeout(400);await p.click('[data-act=quiz-pick][data-v="0"]');await p.click('[data-act=quiz-next]');await p.click('[data-act=quiz-show]');await p.click('[data-act=quiz-self][data-v="1"]');await p.waitForTimeout(200);
ok("Kurztest durchführen",(await txt()).includes("100 %"));await p.keyboard.press('Escape');
// Aufgabe
await tab('ziele','schule');await p.fill('#t-title','Hausaufgabe X');await p.click('form[data-form=task] button[type=submit]');await p.waitForTimeout(200);ok("Aufgabe hinzufügen",(await txt()).includes("Hausaufgabe X"));
// Lebensziel
await tab('ziele','ziele');await p.click('[data-act=goal-preset][data-v="1"]');await p.click('#goal-form button[type=submit]');await p.waitForTimeout(200);ok("Lebensziel hinzufügen",(await txt()).includes("Klavierstück"));
await p.click('[data-act=goal-ai] >> nth=0');await p.waitForTimeout(400);ok("Lebensziel-Plan vom Coach",(await txt()).includes("m1"));
// Fortschritt
await tab('ziele','fortschritt');await p.click('[data-act=metric-preset] >> nth=0');await p.waitForTimeout(150);const mf=await p.$('form[data-form=mlog] input[name=v]');await mf.fill('62,4');await p.evaluate(()=>document.querySelector('form[data-form=mlog]').requestSubmit());await p.waitForTimeout(200);ok("Messwert eintragen (Komma)",(await txt()).includes("62,4"));
// Essen
await tab('essen','heute');await p.fill('#m-name','Apfel');await p.fill('#m-kcal','80');await p.click('form[data-form=meal] button[type=submit]');await p.waitForTimeout(200);ok("Mahlzeit eintragen",(await txt()).includes("Apfel"));
await tab('essen','rezepte');await p.click('[data-act=recipe] >> nth=0');await p.waitForTimeout(200);await p.click('.sheet [data-act=units][data-v=haushalt]');await p.click('[data-act=rv-shop]');await p.waitForTimeout(200);await p.keyboard.press('Escape');
await tab('essen','einkauf');ok("Rezept → Einkaufsliste",(await p.$$('[data-act=shop-done]')).length>0);
await tab('essen','woche');for(const id of['chickenbowl','lachs'])await p.click(`[data-act=like][data-v=${id}]`);await p.click('[data-act=plan-week]');await p.waitForTimeout(250);ok("Wochenplan",(await txt()).includes("Deine Woche"));
// Training
await tab('training');const ch=await p.$('[data-act=done]');if(ch){await ch.click();await p.waitForTimeout(200)}ok("Training abhaken (Ruhetag = nichts abzuhaken)",!ch||!!(await p.$('.check.on')));
// Gesundheit
await tab('ich','gesundheit');await p.fill('#h-sleep','7,5');await p.click('[data-act=energy][data-v="4"]');await p.click('form[data-form=health] button[type=submit]');await p.waitForTimeout(200);ok("Check-in mit Komma",(await p.textContent('#toast')).includes("gespeichert"));
// Statistik
await tab('ich','statistik');ok("Statistik sichtbar",(await p.$$('svg.viz')).length>=5);await p.click('[data-act=stat-range][data-v="7"]');await p.waitForTimeout(200);ok("Statistik 7 Tage",(await txt()).includes("7 Tagen davor"));
// Kalender
await tab('kalender');await p.fill('#ce-t','Zahnarzt');await p.click('form[data-form=cal-event] button[type=submit]');await p.waitForTimeout(200);ok("Kalender-Termin",(await txt()).includes("Zahnarzt"));
// Startseite Lagebericht + Wichtig
await tab('heute');await p.click('[data-act=mood][data-v="Halsweh"]');await p.click('form[data-form=report] button[type=submit]');await p.waitForTimeout(400);ok("Lagebericht",(await txt()).includes("Lagebericht"));
await p.click('[data-act=ev-form]');await p.fill('#ev-t','Mathe Klausur');await p.selectOption('#ev-ty','pruefung');await p.click('#ev-form button[type=submit]');await p.waitForTimeout(200);
await tab('ziele','schule');ok("Prüfung aus Wichtig erscheint unter Schule",(await txt()).includes("Mathe Klausur"));
// Profil speichern
await p.click('[data-act=open-profile]');await p.fill('#p-name','Testperson');await p.evaluate(()=>document.querySelector('form[data-form=profile]').requestSubmit());await p.waitForTimeout(250);await tab('heute');ok("Profil speichern",(await txt()).includes("Testperson"));
// Coach + Übernahme
await p.click('[data-act=open-coach]');await p.fill('#chat-q','Mehr trinken');await p.evaluate(()=>document.querySelector('form[data-form=chat]').requestSubmit());await p.waitForTimeout(300);ok("Coach antwortet",(await txt()).includes("Test-Coach"));
await p.click('[data-act=prop-make]');await p.waitForTimeout(300);await p.click('[data-act=prop-apply]');await p.waitForTimeout(200);await p.keyboard.press('Escape');await tab('training');ok("Coach → Trainingsplan",(await txt()).includes("Mehr trinken"));
// Persistenz
await p.waitForTimeout(1000);await p.reload();await p.waitForTimeout(900);await tab('ziele','meine');ok("Daten nach Neuladen da",(await txt()).includes("Wasser Test"));
console.log(res.join("\n"));console.log("Fehler:",errs.length?errs:"keine");await b.close()})();
