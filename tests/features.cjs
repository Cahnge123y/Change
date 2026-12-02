// Gezielte Tests für Schnell-Eingabe, Coach-Erkennung, Shop, Einrichtung, Datenschutz und Speichern.
const { chromium } = require("playwright");
const URL = process.env.APP_TEST;
(async () => {
  const b = await chromium.launch();
  const res = [], errs = [];
  const ok = (n, c, info) => res.push((c ? "OK   " : "FAIL ") + n + (c || !info ? "" : "  → " + info));
  const page = async (q = "", ls = null) => {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } });
    await p.route("**fonts.g*/**", r => r.abort());
    p.on("pageerror", e => errs.push(e.message));
    await p.goto(URL + q);
    await p.evaluate(x => { localStorage.clear(); if (x) Object.entries(x).forEach(([k, v]) => localStorage.setItem(k, v)); }, ls);
    await p.reload(); await p.waitForTimeout(900);
    return p;
  };
  const iso = off => { const d = new Date(); d.setDate(d.getDate() + off); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };

  /* 1. Schnell-Eingabe versteht typische Sätze */
  let p = await page();
  const cases = [
    ["Morgen um 14 Uhr Präsentation in Bio", x => x.t === "event" && x.type === "vortrag" && x.title === "Präsentation in Bio" && x.date === iso(1) && x.time === "14:00"],
    ["Übermorgen Vorstellungsgespräch 10.15 Uhr", x => x.t === "event" && x.type === "bewerbung" && x.date === iso(2) && x.time === "10:15"],
    ["Zahnarzt am 3.11. um 9:30", x => x.t === "event" && x.title === "Zahnarzt" && x.time === "09:30" && /-11-03$/.test(x.date)],
    ["Pasta zum Mittag gegessen", x => x.t === "meal" && x.slot === "Mittagessen" && /^Pasta/.test(x.name)],
    ["62,5 kg", x => x.t === "health" && x.k === "weight" && x.v === 62.5],
    ["7,5 h geschlafen", x => x.t === "health" && x.k === "sleep" && x.v === 7.5],
    ["8'500 Schritte", x => x.t === "health" && x.k === "steps" && x.v === 8500],
    ["Hausaufgaben Französisch bis in 3 Tagen abgeben", x => x.t === "task" && x.due === iso(3) && /Französisch/.test(x.title)],
  ];
  for (const [txt, test] of cases) {
    await p.fill("#qi-in", txt); await p.press("#qi-in", "Enter"); await p.waitForTimeout(150);
    const items = await p.evaluate(() => [...document.querySelectorAll(".qi-card .qi-li")].length);
    const parsed = await p.evaluate(t => window.ChangeParse(t), txt);
    ok("Schnell-Eingabe: " + txt, items >= 1 && parsed.length >= 1 && test(parsed[0]), JSON.stringify(parsed));
    await p.click("[data-act=qi-clear]").catch(() => {});
  }
  await p.fill("#qi-in", "Milch, Brot und Eier kaufen"); await p.press("#qi-in", "Enter"); await p.waitForTimeout(150);
  ok("Einkauf: drei Dinge erkannt", (await p.$$(".qi-card .qi-li")).length === 3);
  await p.click("[data-act=qi-apply]"); await p.waitForTimeout(1200);
  await p.fill("#qi-in", "Morgen um 14 Uhr Präsentation in Bio"); await p.press("#qi-in", "Enter"); await p.waitForTimeout(150);
  await p.click("[data-act=qi-apply]"); await p.waitForTimeout(1300);
  ok("Eintrag erscheint auf Heute", (await p.evaluate(() => document.body.innerText)).includes("Präsentation in Bio"));
  await p.reload(); await p.waitForTimeout(1000);
  const st = await p.evaluate(() => JSON.parse(localStorage.getItem("MOCKDB") || "{}"));
  ok("Gespeichert im Konto (nach Neuladen)", (st.events || []).some(e => e.title === "Präsentation in Bio" && e.time === "14:00") && (st.shopping || []).length >= 3);
  ok("Prüfung/Vortrag → Lernplan verknüpft", (st.tasks || []).some(t => t.title === "Präsentation in Bio"));

  /* 2. Coach erkennt Termine im Chat */
  await p.click("[data-act=open-coach]"); await p.waitForTimeout(200);
  await p.fill("#chat-q", "Am Freitag habe ich eine Matheprüfung, wie lerne ich am besten?"); await p.press("#chat-q", "Enter"); await p.waitForTimeout(600);
  const cc = await p.evaluate(() => document.querySelector("#sheet .qi-card") ? document.querySelector("#sheet .qi-card").innerText : "");
  ok("Coach schlägt Eintrag vor", /Matheprüfung/.test(cc), cc);
  await p.click("#sheet [data-act=qi-apply]"); await p.waitForTimeout(1300);
  ok("Coach-Eintrag gespeichert", (await p.evaluate(() => JSON.parse(localStorage.getItem("MOCKDB")).events.some(e => e.title === "Matheprüfung"))));
  await p.close();

  /* 3. Nach Neuladen lässt sich weiter hinzufügen (eingefrorene Konto-Daten) */
  p = await page("", { MOCKDB: JSON.stringify({ profile: { name: "T" }, demo: false, tasks: [], events: [] }) });
  await p.fill("#qi-in", "Morgen Arzttermin um 8 Uhr"); await p.press("#qi-in", "Enter"); await p.waitForTimeout(150);
  await p.click("[data-act=qi-apply]"); await p.waitForTimeout(1300);
  ok("Hinzufügen nach Laden aus dem Konto", (await p.evaluate(() => JSON.parse(localStorage.getItem("MOCKDB")).events.length)) === 1);
  await p.close();

  /* 4. Shop: Extras gesperrt, Testkauf schaltet frei */
  p = await page("?noplus", { "change-ui": '{"onboarded":true,"lang":"de","consent":{"health":true,"age":true,"v":1}}' });
  await p.click(".tab[data-tab=ich]"); await p.waitForTimeout(200);
  await p.click("[data-act=sub][data-t=ich][data-v=statistik]"); await p.waitForTimeout(200);
  await p.click('[data-act=stat-range][data-v="30"]'); await p.waitForTimeout(250);
  ok("Statistik 30 Tage öffnet Shop", (await p.evaluate(() => (document.querySelector("#sheet .shop-hero h2") || {}).textContent)) === "Statistik Pro");
  await p.click("[data-act=shop-buy][data-v=stats]"); await p.waitForTimeout(300);
  ok("Testkauf schaltet frei", (await p.evaluate(() => !!JSON.parse(localStorage.getItem("change-ent")).items.stats)));
  await p.click('[data-act=stat-range][data-v="30"]'); await p.waitForTimeout(250);
  ok("Danach kein Shop mehr", !(await p.$("#sheet .shop-hero")));
  await p.close();

  /* 5. Einrichtung mit Einwilligung */
  p = await page("", { "change-ui": '{"onboarded":false,"lang":"de"}' });
  await p.evaluate(() => { const s = document.getElementById("splash"); if (s) s.remove(); });
  await p.waitForTimeout(800);
  ok("Einrichtung startet beim ersten Öffnen", !!(await p.$("[data-act=wel-next]")));
  await p.click("[data-act=wel-next]"); await p.click("[data-act=wel-next]"); await p.waitForTimeout(150);
  ok("Ohne Einwilligung kein Weiter", (await p.evaluate(() => document.querySelector(".wel-h").textContent)) === "Deine Daten gehören dir");
  await p.check("#wel-c1"); await p.check("#wel-c2"); await p.click("[data-act=wel-next]"); await p.waitForTimeout(150);
  ok("Mit Einwilligung weiter zu den Bereichen", (await p.evaluate(() => document.querySelector(".wel-h").textContent)) === "Was möchtest du nutzen?");
  await p.close();

  /* 6. Datenschutz: Export und Löschen */
  p = await page();
  await p.click(".tab[data-tab=ich]"); await p.waitForTimeout(200);
  await p.click("[data-act=open-privacy]"); await p.waitForTimeout(200);
  await p.click("[data-act=data-export]"); await p.waitForTimeout(400);
  const exp = await p.evaluate(() => { const t = document.querySelector("#exp-out textarea"); try { return JSON.parse(t.value).app; } catch (e) { return null; } });
  ok("Export erzeugt Change-Sicherung", exp === "Change");
  await p.click("[data-act=data-delete]"); await p.click("[data-act=data-delete-yes]"); await p.waitForTimeout(2200);
  ok("Alle Daten löschen", await p.evaluate(() => { const u = JSON.parse(localStorage.getItem("change-ui") || "{}"); const k = JSON.parse(localStorage.getItem("kompass-state") || "null"); const m = JSON.parse(localStorage.getItem("MOCKDB") || "{}"); return (!k || k.demo) && !(m.events || []).length; }));
  await p.close();


  /* 7. Spontane Aktivitäten & ohne Smartwatch */
  p = await page();
  const pa = await p.evaluate(() => ["1 h Kajak gefahren", "45 min locker Velo", "Gestern 2 Stunden gewandert", "Fussball gespielt", "Morgen Fussball 18 Uhr", "30 min Radio gehört"].map(t => window.ChangeParse(t)[0] || null));
  ok("Aktivität: 1 h Kajak", pa[0] && pa[0].t === "act" && pa[0].key === "kajak" && pa[0].min === 60);
  ok("Aktivität: 45 min locker Velo", pa[1] && pa[1].key === "velo" && pa[1].min === 45 && pa[1].int === 0);
  ok("Aktivität: gestern gewandert", pa[2] && pa[2].key === "wandern" && pa[2].min === 120 && pa[2].date === iso(-1));
  ok("Aktivität ohne Dauer → Dauer wird gefragt", pa[3] && pa[3].minGuess === true);
  ok("Geplantes Fussballspiel bleibt Termin", pa[4] && pa[4].t === "event");
  ok("„Radio gehört“ ist keine Aktivität", !pa[5] || pa[5].t !== "act");
  const before = await p.evaluate(() => document.querySelector("#view").innerText);
  await p.fill("#qi-in", "Kajak gefahren"); await p.press("#qi-in", "Enter"); await p.waitForTimeout(150);
  ok("Karte fragt nach Dauer", !!(await p.$("#qi-min")));
  await p.fill("#qi-min", "90"); await p.click("[data-act=qi-apply]"); await p.waitForTimeout(1300);
  const acts = await p.evaluate(() => JSON.parse(localStorage.getItem("MOCKDB")).acts);
  const todayAct = acts && Object.values(acts)[0];
  ok("Kajak 90 min gespeichert", !!todayAct && todayAct[0].min === 90 && todayAct[0].key === "kajak");
  await p.click(".tab[data-tab=training]"); await p.waitForTimeout(250);
  ok("Training zeigt „Weitere Aktivitäten“ mit Kajak", /Weitere Aktivitäten[\s\S]*Kajak/.test(await p.evaluate(() => document.querySelector("#view").innerText)));
  await p.click("[data-act=act-form]"); await p.waitForTimeout(150);
  await p.fill("#ac-n", "Klettern / Bouldern"); await p.fill("#ac-m", "60"); await p.click('form[data-form=act] button[type=submit]'); await p.waitForTimeout(300);
  ok("Formular: Klettern eingetragen", (await p.evaluate(() => document.querySelector("#view").innerText)).includes("Klettern"));
  await p.click(".tab[data-tab=ich]"); await p.click("[data-act=sub][data-t=ich][data-v=gesundheit]"); await p.waitForTimeout(200);
  await p.click("[data-act=nw-mode][data-v='1']"); await p.waitForTimeout(200);
  await p.fill("#nw-b", "22:30"); await p.fill("#nw-w", "06:45");
  await p.click("[data-act=nw-steps][data-v='10000']");
  await p.click('form[data-form=health-nw] button[type=submit]'); await p.waitForTimeout(1300);
  const h = await p.evaluate(() => { const m = JSON.parse(localStorage.getItem("MOCKDB")); return Object.values(m.health || {}).slice(-1)[0]; });
  ok("Ohne Uhr: Schlaf aus Bett-/Aufstehzeit (8,3 h)", h && h.sleep === 8.3 && h.est === true);
  ok("Ohne Uhr: kein Ruhepuls-Feld", !(await p.$("#nw-r")));
  ok("Ohne Uhr: Schritte geschätzt", h && h.steps === 10000);
  await p.close();

  /* 8. Sprachen */
  for (const [L, today, ph] of [["en", "Today", "Tomorrow at 2pm presentation biology"], ["fr", "Aujourd’hui", "Demain à 14h présentation de bio"], ["it", "Oggi", "Domani alle 14 presentazione di biologia"]]) {
    p = await page("", { "change-ui": JSON.stringify({ onboarded: true, consent: { v: 1 }, lang: L }) });
    const tabTxt = await p.evaluate(() => document.querySelector(".tab[data-tab=heute]").innerText.trim());
    ok(L + ": Oberfläche übersetzt (" + tabTxt + ")", tabTxt === today);
    const view = await p.evaluate(() => document.querySelector("#view").innerText);
    ok(L + ": keine deutschen Standardtexte auf Heute", !/\b(Beispieldaten|Wie geht es dir heute|Eigenes Profil anlegen)\b/.test(view));
    await p.fill("#qi-in", ph); await p.press("#qi-in", "Enter"); await p.waitForTimeout(200);
    const r = await p.evaluate(t => window.ChangeParse(t)[0], ph);
    ok(L + ": Schnell-Eingabe versteht die Sprache", r && r.t === "event" && r.type === "vortrag" && r.time === "14:00" && r.date === iso(1), JSON.stringify(r));
    await p.close();
  }

  /* 9. Sprache: Werte bleiben deutsch, eigene Einträge unübersetzt */
  p = await page("", { "change-ui": JSON.stringify({ onboarded: true, consent: { v: 1 }, lang: "en" }), MOCKDB: JSON.stringify({ demo: false, profile: { name: "T", weightKg: 60 }, events: [{ id: "e1", title: "Mittagessen mit Oma", type: "termin", date: iso(1), time: "12:00", checklist: [] }], tasks: [], savedAt: Date.now() }) });
  ok("en: eigener Eintrag bleibt unübersetzt", (await p.evaluate(() => document.querySelector("#view").innerText)).includes("Mittagessen mit Oma"));
  await p.click(".tab[data-tab=essen]"); await p.waitForTimeout(300);
  const mf = await p.$("form[data-form=meal]");
  if (mf) {
    await p.fill("form[data-form=meal] [name=name]", "Porridge"); await p.fill("form[data-form=meal] [name=kcal]", "400");
    await p.selectOption("form[data-form=meal] select[name=slot]", { label: "Breakfast" });
    await p.click("form[data-form=meal] button[type=submit]"); await p.waitForTimeout(1300);
    const slot = await p.evaluate(() => { const m = JSON.parse(localStorage.getItem("MOCKDB")).meals || {}; const all = [].concat(...Object.values(m)); const x = all.find(a => a.name === "Porridge"); return x && x.slot; });
    ok("en: Mahlzeit-Zeitpunkt wird intern deutsch gespeichert", slot === "Frühstück", slot);
  } else ok("en: Mahlzeit-Formular gefunden", false);
  await p.close();
  /* 10. Kalorien per Text (mit und ohne KI) und Essen in der Nähe */
  p = await page("", { MOCKDB: JSON.stringify({ demo: false, profile: { name: "T", weightKg: 60, city: "Bern" } }) });
  const le = await p.evaluate(() => window.ChangeEstimate("100 g Magerquark mit Himbeeren"));
  ok("Nährwert-Tabelle: 100 g Magerquark mit Himbeeren ≈ 100 kcal", le && le.kcal > 80 && le.kcal < 130 && le.protein >= 11, JSON.stringify(le));
  const le2 = await p.evaluate(() => window.ChangeEstimate("2 Eier, 1 Toast und ein Kaffee"));
  ok("Nährwert-Tabelle: Stückzahlen", le2 && le2.items.length === 3 && le2.kcal > 200 && le2.kcal < 320, JSON.stringify(le2 && le2.kcal));
  ok("Nährwert-Tabelle: Unbekanntes → null", await p.evaluate(() => window.ChangeEstimate("xyzblub") === null));
  await p.click(".tab[data-tab=essen]"); await p.waitForTimeout(300);
  ok("Kalorien-Feld sichtbar", !!(await p.$("form[data-form=kest] #ke-t")));
  await p.fill("#ke-t", "100 g Magerquark mit Himbeeren"); await p.click("form[data-form=kest] button[type=submit]"); await p.waitForTimeout(700);
  ok("Text-Schätzung zeigt Ergebnis zum Prüfen", !!(await p.$("#ke-res #ph-k")) && +(await p.inputValue("#ke-res #ph-k")) > 0);
  await p.click("#ke-res button[type=submit]"); await p.waitForTimeout(1300);
  const sv = await p.evaluate(() => { const m = JSON.parse(localStorage.getItem("MOCKDB")).meals || {}; return [].concat(...Object.values(m)).find(a => /Magerquark/.test(a.name)) });
  ok("Text-Schätzung wird eingetragen", sv && sv.kcal > 0 && sv.photo === false, JSON.stringify(sv));
  const near = await p.$$eval("#near a[data-near]", a => a.map(x => x.href));
  ok("Essen in der Nähe: Links mit Ort, ohne deutschen Füllsatz", near.length >= 5 && near.every(h => h.startsWith("https://www.google.com/maps/search/") && /Bern/.test(decodeURIComponent(h)) && !/N%C3%A4he%20von|Nähe von/.test(h)), near[0]);
  await p.fill('form[data-form="near-place"] input', "Zürich HB"); await p.click('form[data-form="near-place"] button'); await p.waitForTimeout(400);
  const near2 = await p.$eval("#near a[data-near]", a => decodeURIComponent(a.href));
  ok("Essen in der Nähe: eigener Ort wird genommen", /Zürich HB/.test(near2), near2);
  await p.close();
  /* ohne KI-Zugang */
  p = await b.newPage({ viewport: { width: 390, height: 844 } }); p.on("pageerror", e => errs.push(e.message));
  await p.addInitScript(() => { Object.defineProperty(window, "claude", { configurable: true, set(v) { this.__c = { use: async n => n === "sample" ? null : v.use(n) } }, get() { return this.__c } }) });
  await p.goto(URL); await p.waitForTimeout(1000); await p.click(".tab[data-tab=essen]"); await p.waitForTimeout(300);
  await p.fill("#ke-t", "200 g Reis mit Poulet"); await p.click("form[data-form=kest] button[type=submit]"); await p.waitForTimeout(500);
  ok("Ohne KI: Schätzung aus Tabelle", !!(await p.$("#ke-res")) && /Nährwert-Tabelle/.test(await p.innerText("#ke-res")));
  await p.close();
  /* 11. Standort-Schalter mit Liste in der Nähe */
  {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, geolocation: { latitude: 46.948, longitude: 7.447, accuracy: 25 }, permissions: ["geolocation"] });
    await ctx.route("**/api/interpreter", r => r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify({ elements: [
      { type: "node", lat: 46.9485, lon: 7.4475, tags: { amenity: "restaurant", name: "Poke Place", cuisine: "poke" } },
      { type: "way", center: { lat: 46.9500, lon: 7.4500 }, tags: { amenity: "fast_food", name: "Burger Ecke", cuisine: "burger" } },
      { type: "node", lat: 46.9470, lon: 7.4460, tags: { shop: "supermarket", name: "Migros" } } ] }) }));
    const q = await ctx.newPage(); q.on("pageerror", e => errs.push(e.message));
    await q.goto(URL); await q.waitForTimeout(1000); await q.click(".tab[data-tab=essen]"); await q.waitForTimeout(300);
    ok("Standort-Schalter vorhanden und aus", (await q.getAttribute('#near [data-act="near-toggle"]', "aria-checked")) === "false");
    await q.fill("#ke-t", "Entwurf bleibt"); await q.click('#near [data-act="near-toggle"]'); await q.waitForTimeout(1200);
    ok("Standort an: Schalter an + Genauigkeit", (await q.getAttribute('#near [data-act="near-toggle"]', "aria-checked")) === "true" && /25 m|30 m/.test(await q.innerText("#near")), await q.innerText("#near [data-act=near-toggle]"));
    const names = await q.$$eval("#near .near-li .n", a => a.map(x => x.textContent.trim()));
    ok("Liste in der Nähe, nach Distanz sortiert", names.length === 3 && names[0] === "Poke Place" && names[2] === "Burger Ecke", JSON.stringify(names));
    ok("Maps-Knöpfe nutzen Koordinaten", /@46\.94800,7\.44700,15z/.test(await q.$eval("#near a[data-near]", a => a.href)));
    ok("Getippter Text geht beim Standort-Update nicht verloren", (await q.inputValue("#ke-t")) === "Entwurf bleibt");
    await q.click('#near [data-act="near-f"][data-v="gesund"]'); await q.waitForTimeout(200);
    const g = await q.$$eval("#near .near-li .n", a => a.map(x => x.textContent.trim()));
    ok("Filter „Gesunde Wahl“", g.length === 2 && !g.includes("Burger Ecke"), JSON.stringify(g));
    await q.reload(); await q.waitForTimeout(1000); await q.click(".tab[data-tab=essen]"); await q.waitForTimeout(1500);
    ok("Schalter bleibt an und sucht beim Öffnen selbst", (await q.$$("#near .near-li")).length === 3);
    await q.click('#near [data-act="near-toggle"]'); await q.waitForTimeout(300);
    ok("Ausschalten blendet Liste aus", (await q.$$("#near .near-li")).length === 0 && !!(await q.$('form[data-form="near-place"]')));
    await ctx.close();
    const ctx2 = await b.newContext({ viewport: { width: 390, height: 844 } });
    const q2 = await ctx2.newPage(); q2.on("pageerror", e => errs.push(e.message));
    await q2.goto(URL); await q2.waitForTimeout(1000); await q2.click(".tab[data-tab=essen]"); await q2.waitForTimeout(300);
    await q2.click('#near [data-act="near-toggle"]'); await q2.waitForTimeout(1500);
    ok("Standort verweigert: Hilfe-Text statt Fehler", /gesperrt|eingebetteten|nicht gefunden/.test(await q2.innerText("#near")), await q2.innerText("#near"));
    await ctx2.close();
  }
  /* 12. Coach übernimmt Trainingsänderungen sofort */
  p = await page("", { MOCKDB: JSON.stringify({ demo: false, profile: { name: "T", weightKg: 60, mode: "sport", sport: "schwimmen", trainDays: [0,1,2,3,4,5,6], sessionMin: 45 } }) });
  const it = await p.evaluate(() => [window.ChangePlanIntent("Heute habe ich Lauftraining"), window.ChangePlanIntent("Jeden Dienstag laufen statt schwimmen"), window.ChangePlanIntent("Soll ich heute laufen?")]);
  ok("Coach erkennt „Heute habe ich Lauftraining“", it[0] && it[0].inS === "run" && !it[0].rec);
  ok("Coach erkennt wiederkehrend + statt", it[1] && it[1].rec && it[1].wd === 2 && it[1].outS === "swim" && it[1].inS === "run");
  ok("Fragen ändern den Plan nicht", it[2] === null);
  await p.click(".fab"); await p.waitForTimeout(300);
  await p.fill("#chat-q", "Heute habe ich Lauftraining"); await p.press("#chat-q", "Enter"); await p.waitForTimeout(900);
  ok("Coach zeigt „Im Trainingsplan eingetragen“", /Im Trainingsplan eingetragen/.test(await p.innerText("#sheet-body")));
  await p.click('[data-act="ca-rec"]'); await p.waitForTimeout(1300);
  await p.keyboard.press("Escape"); await p.click(".tab[data-tab=training]"); await p.waitForTimeout(300);
  ok("Heutiges Training ist jetzt Laufen statt Schwimmen", await p.evaluate(() => { const t = document.querySelector("#view").innerText; return /Lauf/.test(t) }));
  const nextWeek = await p.evaluate(() => JSON.parse(localStorage.getItem("MOCKDB")).planMods.filter(m => m.weekday === new Date().getDay() && m.s.sport === "run").length);
  ok("Gilt auch für kommende Wochen", nextWeek === 1);
  await p.close();

  /* 12b. Bitten als Frage, erledigtes Training, Kalorien passen sich an */
  p = await page("", { MOCKDB: JSON.stringify({ demo: false, profile: { name: "T", weightKg: 60, mode: "sport", sport: "schwimmen", trainDays: [0,1,2,3,4,5,6], sessionMin: 45 } }) });
  const it2 = await p.evaluate(() => ["Kannst du bitte eintragen, dass ich heute Lauftraining habe?", "Ich war heute eine Stunde joggen", "Mein Training heute fällt aus", "Heute kann ich nicht trainieren", "Bitte trag für morgen 45 min Velo ein", "Kann ich heute laufen gehen?"].map(t => window.ChangePlanIntent(t)));
  ok("Bitte als Frage wird eingetragen", it2[0] && it2[0].inS === "run" && it2[0].req);
  ok("Vergangenes Training = erledigt mit Dauer", it2[1] && it2[1].done && it2[1].min === 60);
  ok("Ausfall/kein Training = Ruhetag", it2[2] && it2[2].rest && it2[3] && it2[3].rest);
  ok("Bitte mit Dauer für morgen", it2[4] && it2[4].inS === "bike" && it2[4].min === 45);
  ok("Echte Frage ändert nichts", it2[5] === null);
  await p.click(".fab"); await p.waitForTimeout(300);
  await p.fill("#chat-q", "Kannst du bitte eintragen, dass ich heute Lauftraining habe?"); await p.press("#chat-q", "Enter"); await p.waitForTimeout(1200);
  const sb = await p.innerText("#sheet-body");
  ok("Bestätigung zeigt neues Kalorienziel", /Kalorienziel heute: \d+ kcal \(\+\d+\)/.test(sb), sb.slice(-300));
  ok("Kein doppelter Übernehmen-Knopf nach Auto-Eintrag", !(await p.$('[data-act="prop-make"]')));
  await p.fill("#chat-q", "Ich war heute eine Stunde joggen"); await p.press("#chat-q", "Enter"); await p.waitForTimeout(1500);
  const tr = await p.evaluate(() => JSON.parse(localStorage.getItem("MOCKDB")).training || {});
  ok("Training als erledigt mit 60 min gespeichert", Object.values(tr).some(r => r.done && r.min === 60), JSON.stringify(tr));
  ok("Kalorienziel steigt mit echter Dauer", /Als erledigt eingetragen[\s\S]*Kalorienziel heute: \d+ kcal \(\+\d+\)/.test(await p.innerText("#sheet-body")));
  await p.close();

  /* 12c. Ausfall wird angezeigt und klug nachgeholt */
  p = await page("", { MOCKDB: JSON.stringify({ demo: false, profile: { name: "T", weightKg: 60, mode: "sport", sport: "laufen", trainDays: [0,2,4,5].map(x => (x + new Date().getDay()) % 7), sessionMin: 45 } }) });
  await p.click(".fab"); await p.waitForTimeout(300);
  await p.fill("#chat-q", "Heute kann ich nicht trainieren"); await p.press("#chat-q", "Enter"); await p.waitForTimeout(1300);
  ok("Coach: Training verschoben (Karte)", /Training verschoben[\s\S]*nachgeholt am/.test(await p.innerText("#sheet-body")));
  await p.keyboard.press("Escape"); await p.click(".tab[data-tab=training]"); await p.waitForTimeout(300);
  ok("Training-Tab zeigt „Ausgefallen“ am Tag", /Ausgefallen:/.test(await p.innerText("#view")));
  const pl = await p.evaluate(() => window.ChangeRunPlan(7));
  ok("Einheit an einem freien Tag nachgeholt", pl.slice(1).some(l => /\(nachgeholt\)/.test(l)), pl.join(" | "));
  const ok2 = await p.evaluate(() => { const L = window.ChangeRunPlan(7).map(l => /(Intervall|Langer|nachgeholt)/.test(l)); for (let i = 1; i < L.length - 1; i++) if (L[i] && L[i + 1] && /Langer|Intervall/.test(window.ChangeRunPlan(7)[i + 1]) && /Langer.*nachgeholt|Intervall.*nachgeholt/.test(window.ChangeRunPlan(7)[i])) return false; return true });
  ok("Keine zwei harten Tage hintereinander durchs Nachholen", ok2);
  await p.close();
  p = await page("", { MOCKDB: JSON.stringify({ demo: false, profile: { name: "T", weightKg: 60, mode: "sport", sport: "laufen", trainDays: [0,1,2,3,4,5,6], sessionMin: 45 } }) });
  await p.click(".tab[data-tab=training]"); await p.waitForTimeout(300);
  await p.click('[data-act="skip-day"]'); await p.waitForTimeout(150); await p.click('[data-act="skip-go"][data-s="1"]'); await p.waitForTimeout(500);
  ok("„Geht heute nicht → Krank“ im Training-Tab: nichts nachholen, ruhiger weiter", /Krank – Training fällt aus/.test(await p.innerText("#view")) && /Plan angepasst/.test(await p.innerText("#view")));
  await p.click('[data-act="skip-undo"]'); await p.waitForTimeout(400);
  ok("Rückgängig stellt den Plan wieder her", !/Krank – Training fällt aus/.test(await p.innerText("#view")));
  await p.close();

  /* 13. Wettkampf-Vorbereitung */
  p = await page("", { MOCKDB: JSON.stringify({ demo: false, profile: { name: "T", weightKg: 60, birth: "2008-01-01" } }) });
  await p.click(".tab[data-tab=training]"); await p.waitForTimeout(300);
  await p.click('[data-act="ev-ex"] >> nth=0'); await p.waitForTimeout(600);
  ok("KI findet den Wettkampf (Name, Datum zum Prüfen)", /New York/.test(await p.innerText("#ev-card")) && (await p.inputValue("#ev-d")) === "2027-03-21");
  await p.click('form[data-form="ev-set"] button[type=submit]'); await p.waitForTimeout(600);
  const plan = await p.evaluate(() => window.ChangeRunPlan(200));
  ok("Plan läuft bis zum Renntag", plan.some(l => l.startsWith("2027-03-21") && /New York/.test(l)) && plan.some(l => l.startsWith("2027-03-20") && /Shakeout/.test(l)));
  const longs = plan.filter(l => /Langer Lauf/.test(l)).map(l => +l.split(" ").pop());
  ok("Langer Lauf wird länger (" + longs[0] + " → " + Math.max(...longs) + " min)", longs.length > 8 && Math.max(...longs) >= longs[0] * 1.8);
  ok("Ziel-Karte mit Countdown", /Dein Ziel/i.test(await p.innerText("#ev-card")));
  await p.close();

  /* 14. Challenges mit Punkten und Herausfordern */
  p = await page("", { MOCKDB: JSON.stringify({ demo: false, profile: { name: "Angi", weightKg: 60 } }) });
  await p.click(".tab[data-tab=ziele]"); await p.waitForTimeout(200); await p.click('[data-act=sub][data-v=challenges]'); await p.waitForTimeout(200);
  await p.click('[data-act=ch-start][data-v=water]'); await p.waitForTimeout(200); await p.click('#ch-view [data-act=ch-tick]'); await p.waitForTimeout(200);
  ok("Abhaken gibt Punkte", /10 Punkte/.test(await p.innerText("#ch-view .hero")));
  await p.click('#ch-view [data-act=ch-share]'); await p.waitForTimeout(200);
  const ctext = await p.inputValue("#ch-view textarea"); const ccode = ctext.match(/CH-[A-Za-z0-9_-]+/)[0];
  const parsed = await p.evaluate(c => window.ChangeChallenge.parse(c), ccode);
  ok("Einladungs-Code enthält Challenge + Punkte", parsed && parsed.k === "water" && parsed.p === 10 && parsed.n === "Angi");
  const q2 = await b.newPage(); await q2.goto(URL); await q2.evaluate(() => { localStorage.setItem("MOCKDB", JSON.stringify({ demo: false, profile: { name: "Lea" } })) }); await q2.reload(); await q2.waitForTimeout(900);
  await q2.click(".tab[data-tab=ziele]"); await q2.waitForTimeout(200); await q2.click('[data-act=sub][data-v=challenges]'); await q2.waitForTimeout(200);
  await q2.fill('form[data-form=ch-join] input', ccode); await q2.click('form[data-form=ch-join] button'); await q2.waitForTimeout(300);
  ok("Freundin nimmt Challenge an und sieht Rangliste", /Angi/.test(await q2.innerText("#ch-view")) && /Lea \(du\)/.test(await q2.innerText("#ch-view")));
  await q2.close();
  await p.click(".tab[data-tab=heute]"); await p.waitForTimeout(200);
  ok("Aktive Challenge auf Heute", /Challenges/.test(await p.innerText("#view")));
  ok("Neuer Studio-Look ist Standard", (await p.evaluate(() => document.documentElement.dataset.look)) === "studio");
  await p.close();
  /* 15. Budget (optional) und Rückmeldungen */
  p = await page("", { MOCKDB: JSON.stringify({ demo: false, profile: { name: "T", weightKg: 60 }, shopping: [{ id: "s1", n: "Poulet", g: 500, ing: ["Poulet", 500, "g", "fleisch"], cat: "fleisch", done: false }, { id: "s2", n: "Reis", g: 1000, ing: ["Reis", 1000, "g", "getr"], cat: "getr", done: false }] }) });
  ok("Preis-Schätzung plausibel (Poulet 500 g ≈ CHF 12)", await p.evaluate(() => { const c = window.ChangeBudget.itemCost({ n: "Poulet", g: 500, cat: "fleisch" }); return c > 8 && c < 16 }));
  await p.click(".tab[data-tab=essen]"); await p.waitForTimeout(200); await p.click('[data-act=sub][data-v=einkauf]'); await p.waitForTimeout(200);
  ok("Budget ist optional (Formular, nichts erzwungen)", !!(await p.$('form[data-form=budget]')) && !(await p.$("#budget")));
  await p.fill('form[data-form=budget] input[name=amt]', "50"); await p.click('form[data-form=budget] button'); await p.waitForTimeout(400);
  ok("Budget-Karte zeigt Einkaufsliste-Kosten", /Einkaufsliste ca\./.test(await p.innerText("#budget")));
  await p.click('[data-act=shop-done][data-v=s1]'); await p.waitForTimeout(300);
  await p.fill('form[data-form=spend] input[name=amt]', "9.5"); await p.fill('form[data-form=spend] input[name=what]', "Mensa"); await p.click('form[data-form=spend] button'); await p.waitForTimeout(1200);
  const sp = await p.evaluate(() => { const s = JSON.parse(localStorage.getItem("MOCKDB")).spend || {}; return [].concat(...Object.values(s)) });
  ok("Gekauftes + eigene Ausgabe zählen", sp.length === 2 && sp.some(x => x.src === "einkauf") && sp.some(x => x.what === "Mensa" && x.amt === 9.5), JSON.stringify(sp));
  await p.click(".fab"); await p.waitForTimeout(200); await p.fill("#chat-q", "Wie schlafe ich besser"); await p.press("#chat-q", "Enter"); await p.waitForTimeout(900);
  await p.click('[data-act=cfb][data-v=down]'); await p.waitForTimeout(200); await p.click('[data-act=cfb-why][data-v=lang]'); await p.waitForTimeout(1200);
  const fb = await p.evaluate(() => JSON.parse(localStorage.getItem("MOCKDB")).coachFb);
  ok("Coach-Rückmeldung 👎 + Grund gespeichert", fb && fb.down === 1 && fb.why.lang === 1, JSON.stringify(fb));
  await p.keyboard.press("Escape"); await p.click(".tab[data-tab=ich]"); await p.waitForTimeout(300); await p.click('[data-act=open-feedback]'); await p.waitForTimeout(300);
  await p.click('[data-act=fb-star][data-v="5"]'); await p.fill("#fb-t", "Bitte mehr Rezepte"); await p.click('form[data-form=feedback] button[type=submit]'); await p.waitForTimeout(1200);
  ok("App-Rückmeldung abgeschickt (ohne Server: gespeichert + kopierbar)", /Danke für deine Rückmeldung/.test(await p.innerText("#sheet-body")) && (await p.evaluate(() => (JSON.parse(localStorage.getItem("MOCKDB")).feedback || []).length)) === 1);
  await p.close();
  /* 16. Audit: Wissenschaft & Logik */
  { const isoD = o => { const d = new Date(); d.setDate(d.getDate() + o); return d.toISOString().slice(0, 10) };
    p = await page("", { MOCKDB: JSON.stringify({ demo: false, profile: { name: "T", weightKg: 60, heightCm: 168, sex: "w", birthYear: 2009, mode: "sport", sport: "laufen", trainDays: [1,3,5,0], sessionMin: 40, raceDate: isoD(42), raceName: "10 km", event: { name: "10 km", date: isoD(42), sport: "laufen", dist: 10, sure: true }, planStart: isoD(0) } }) });
    const longs = await p.evaluate(() => window.ChangeRunPlan(42).filter(l => /Langer Lauf/.test(l)).map(l => +l.split(" ").pop()));
    let maxJump = 0; for (let i = 1; i < longs.length; i++) maxJump = Math.max(maxJump, longs[i] / Math.max(...longs.slice(0, i)));
    ok("Langer Lauf: neue Bestmarke höchstens ~12 %/Woche, nach Erholungswoche ≤ 2 Wochen Steigerung (" + longs.join("→") + ")", maxJump <= 1.27 && longs.length >= 4);
    await p.close();
    p = await page("", { MOCKDB: JSON.stringify({ demo: false, profile: { name: "T", weightKg: 60, heightCm: 168, sex: "w", birthYear: 1995, mode: "sport", sport: "laufen", trainDays: [0,1,2,3,4,5,6], sessionMin: 60, raceDate: isoD(-20), raceName: "HM", event: { name: "HM", date: isoD(-20), sport: "laufen", dist: 21.1, sure: true }, planStart: isoD(-120) } }) });
    const after = await p.evaluate(() => window.ChangeRunPlan(14).filter(l => /Langer Lauf/.test(l)).map(l => +l.split(" ").pop()));
    ok("Nach dem Rennen kein Spitzen-Umfang mehr (" + after.join(",") + ")", after.length && Math.max(...after) <= 85);
    await p.close();
    p = await page("", { MOCKDB: JSON.stringify({ demo: false, profile: { name: "T", weightKg: 60, birthYear: 2010 } }) });
    await p.click(".tab[data-tab=ziele]"); await p.waitForTimeout(200); await p.click('[data-act=sub][data-v=challenges]'); await p.waitForTimeout(200);
    ok("Bewegungs-Challenge für Jugendliche = WHO 60 min/Tag (420/Woche)", /420 Minuten Bewegung/.test(await p.innerText("#ch-view")));
    await p.close();
    p = await page("", { MOCKDB: JSON.stringify({ demo: false, profile: { name: "T", weightKg: 60, mode: "sport", sport: "laufen", trainDays: [0,1,2,3,4,5,6].filter(x => x !== (new Date().getDay() + 1) % 7), sessionMin: 45 } }) });
    await p.evaluate(() => { window.ChangeSkip(new Date().toISOString().slice(0, 10)) });
    const t1 = await p.evaluate(() => { const d = new Date(); d.setDate(d.getDate() + 1); return d.toISOString().slice(0, 10) });
    await p.evaluate(t => window.ChangeSkip(t), t1);
    const pl2 = await p.evaluate(() => window.ChangeRunPlan(7).join(" | "));
    ok("Zweimal verschieben: keine doppelten Einheiten", !/\(nachgeholt\) \(nachgeholt\)/.test(pl2) && (pl2.match(/nachgeholt/g) || []).length <= 2, pl2);
    await p.close(); }
  /* 17. Mehr Optionen (Genuss) mit Kennzeichnung */
  p = await page("", { MOCKDB: JSON.stringify({ demo: false, profile: { name: "T", weightKg: 60 } }) });
  await p.click(".tab[data-tab=essen]"); await p.waitForTimeout(300);
  ok("Ausgewogene Optionen stehen oben, Genuss darunter", await p.evaluate(() => { const d = [...document.querySelectorAll("#treats details.treat")]; const i = d.findIndex(x => !x.classList.contains("ok-o")); return d.length > 4 && d[0].classList.contains("ok-o") && d.slice(i).every(x => !x.classList.contains("ok-o")) }));
  await p.click('[data-act=opt-f][data-v=gesund]'); await p.waitForTimeout(150);
  ok("Filter „Ausgewogen“ zeigt nur gesunde", (await p.$$("#treats details.treat:not(.ok-o)")).length === 0 && (await p.$$("#treats details.ok-o")).length > 0);
  await p.click('[data-act=opt-f][data-v=alle]'); await p.waitForTimeout(150);
  ok("Genuss-Optionen sichtbar und gekennzeichnet", (await p.$$("#treats details.treat")).length >= 2 && /Genuss/.test(await p.innerText("#treats")));
  await p.click("#treats details.treat:not(.ok-o) summary >> nth=0"); await p.waitForTimeout(150);
  const tx = await p.innerText("#treats details[open]");
  ok("Zeigt Anteil am Tagesziel, Rest, Risiken und leichtere Variante", /Tagesziels/.test(tx) && /(Adipositas)/.test(tx) && /Leichter/.test(tx), tx.slice(0, 200));
  await p.click("#treats details[open] [data-act=add-idea] >> nth=0"); await p.waitForTimeout(1200);
  ok("Leichtere Variante lässt sich eintragen", await p.evaluate(() => [].concat(...Object.values(JSON.parse(localStorage.getItem("MOCKDB")).meals || {})).length === 1));
  await p.close();
  /* 18. Coach trägt den ganzen Tag ein */
  p = await page("", { MOCKDB: JSON.stringify({ demo: false, profile: { name: "T", weightKg: 60, mode: "sport", sport: "laufen", trainDays: [new Date().getDay()], sessionMin: 45 } }) });
  await p.click(".fab"); await p.waitForTimeout(300);
  await p.fill("#chat-q", "Ich habe heute 9000 Schritte gemacht, zum Mittag Pasta gegessen, 7,5 Stunden geschlafen und war 45 min joggen und 30 min im Gym."); await p.press("#chat-q", "Enter"); await p.waitForTimeout(2500);
  const db = await p.evaluate(() => JSON.parse(localStorage.getItem("MOCKDB")));
  const T = await p.evaluate(() => new Date().toISOString().slice(0, 10));
  ok("Mahlzeit in Essen eingetragen (Kalorien zählen)", (db.meals[T] || []).some(m => /Pasta/.test(m.name) && m.kcal > 0));
  ok("Schritte und Schlaf in Gesundheit", db.health[T] && db.health[T].steps === 9000 && db.health[T].sleep === 7.5);
  ok("Lauf im Trainingsplan abgehakt", Object.entries(db.training || {}).some(([k, r]) => k.startsWith(T) && r.done && r.min === 45));
  ok("Gym als Aktivität eingetragen (nicht doppelt Laufen)", (db.acts[T] || []).length === 1 && db.acts[T][0].key === "kraft");
  ok("Karte „Eingetragen“ mit Kalorienstand", /Eingetragen[\s\S]*Heute gegessen: \d+ \/ \d+ kcal/.test(await p.innerText("#sheet-body")));
  await p.click('[data-act="log-undo"]'); await p.waitForTimeout(1300);
  const db2 = await p.evaluate(() => JSON.parse(localStorage.getItem("MOCKDB")));
  ok("Rückgängig entfernt Essen, Schritte, Schlaf, Aktivität", !(db2.meals[T] || []).length && !(db2.health[T] || {}).steps && !(db2.acts[T] || []).length);
  await p.close();
  p = await page("", { MOCKDB: JSON.stringify({ demo: false, profile: { name: "T", weightKg: 60 } }) });
  ok("Ohne KI: Tagesbericht wird lokal erkannt", await p.evaluate(() => { const r = window.ChangeLogLocal("Zum Frühstück Müesli mit Joghurt, zum Mittag Döner und am Abend Salat gegessen"); return r.filter(x => x.t === "meal").length === 3 }));
  await p.close();
  /* 19. Sprechen wie mit Siri (Spracherkennung + Vorlesen simuliert) */
  { const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
    await ctx.addInitScript(() => { const said = ["Ich habe heute 9000 Schritte gemacht", "Stopp"]; let i = 0;
      window.SpeechRecognition = window.webkitSpeechRecognition = function () { const r = this; r.start = () => setTimeout(() => { const t = said[i++] || "Stopp"; r.onresult && r.onresult({ results: [Object.assign([{ transcript: t }], { isFinal: true })] }); r.onend && r.onend() }, 150); r.stop = () => {} };
      window.__spoken = []; window.SpeechSynthesisUtterance = function (t) { this.text = t };
      Object.defineProperty(window, "speechSynthesis", { value: { speak: u => { window.__spoken.push(u.text); setTimeout(() => u.onend && u.onend(), 50) }, cancel: () => {}, getVoices: () => [] } }); });
    const q = await ctx.newPage(); q.on("pageerror", e => errs.push(e.message)); await q.goto(URL);
    await q.evaluate(() => { localStorage.setItem("MOCKDB", JSON.stringify({ demo: false, profile: { name: "T", weightKg: 60 } })) }); await q.reload(); await q.waitForTimeout(1000);
    await q.click(".fab"); await q.waitForTimeout(300);
    ok("Coach hat Mikrofon-Knopf und „Gespräch starten“", !!(await q.$('[data-act="v-mic"]')) && !!(await q.$('[data-act="v-start"]')));
    await q.click('[data-act="v-start"]'); await q.waitForTimeout(3500);
    const st = await q.evaluate(() => ({ spoken: window.__spoken.length, msgs: [...document.querySelectorAll("#chat .msg.u")].map(x => x.textContent), db: JSON.parse(localStorage.getItem("MOCKDB")) }));
    ok("Gesprochenes wird gesendet und eingetragen", st.msgs.includes("Ich habe heute 9000 Schritte gemacht") && Object.values(st.db.health || {}).some(h => h.steps === 9000), JSON.stringify(st.msgs));
    ok("Antwort wird vorgelesen, „Stopp“ beendet", st.spoken >= 1 && !(await q.$(".vbox")));
    await ctx.close(); }
  /* 20. Flamme, Auszeichnungen, Monats-Challenge */
  { const isoD = o => { const d = new Date(); d.setDate(d.getDate() + o); return d.toISOString().slice(0, 10) };
    const meals = {}; for (let i = 1; i <= 9; i++) if (i !== 4) meals[isoD(-i)] = [{ id: "m" + i, slot: "Mittagessen", name: "X", kcal: 500, p: 20 }];
    p = await page("", { MOCKDB: JSON.stringify({ demo: false, profile: { name: "T", weightKg: 60 }, meals }) });
    const sk = await p.evaluate(() => window.ChangeStreak());
    ok("Flamme zählt Tage am Stück, 1 Pause-Tag pro Woche erlaubt (" + sk.n + ")", sk.n === 8 && sk.joker.length === 1 && !sk.today);
    ok("Flamme in der Kopfzeile", /8/.test(await p.innerText("#flame")));
    await p.click(".tab[data-tab=essen]"); await p.waitForTimeout(200); await p.fill("#ke-t", "Apfel"); await p.click("form[data-form=kest] button[type=submit]"); await p.waitForTimeout(500); await p.click("#ke-res button[type=submit]"); await p.waitForTimeout(500);
    const sk2 = await p.evaluate(() => window.ChangeStreak());
    ok("Heute eintragen → Flamme brennt heute (+1)", sk2.today && sk2.n === 9, JSON.stringify(sk2));
    ok("Auszeichnungen werden freigeschaltet", (await p.evaluate(() => window.ChangeBadges())).includes("flame7"));
    await p.click("#flame"); await p.waitForTimeout(300);
    ok("Flamme antippen → Auszeichnungen-Ansicht", /Auszeichnungen/.test(await p.innerText("#view")) && (await p.$$(".badge.ok")).length >= 2);
    await p.click('[data-act=ch-start][data-v=train3w]'); await p.waitForTimeout(300);
    ok("Monats-Challenge „4 Wochen je 3× trainieren“ startet", /4 Wochen je 3× trainieren/.test(await p.innerText("#ch-view")));
    await p.close(); }
  /* 21. Coach 2.0: Video schicken, Design, Version */
  p = await page("", { MOCKDB: JSON.stringify({ demo: false, profile: { name: "Angelina", weightKg: 60 } }) });
  await p.click(".fab"); await p.waitForTimeout(300);
  ok("Chat begrüsst mit Namen und hat +, Mikro und Senden in der Eingabe", /Hallo Angelina/.test(await p.innerText("#sheet-body")) && !!(await p.$("form.pill label[for=chat-file]")) && !!(await p.$("form.pill .send")));
  await p.setInputFiles("#chat-file", "tests/fixtures/clip.webm"); await p.waitForTimeout(3000);
  ok("Video → Standbilder vorbereitet", /Standbilder/.test(await p.innerText("#att-pend")));
  await p.fill("#chat-q", "Wie ist meine Lauftechnik?"); await p.press("#chat-q", "Enter"); await p.waitForTimeout(1500);
  ok("Video wird mit Vorschau gesendet und beantwortet", (await p.$$("#chat .msg.u .att img")).length >= 2 && (await p.$$("#chat .msg.a.md")).length === 1);
  ok("Antworten mit Formatierung (fett/Listen)", await p.evaluate(() => window.ChangeMedia.mdLite("**Gut:** x\n- a\n- b").includes("<ul><li>a</li><li>b</li></ul>")));
  ok("Version sichtbar", await p.evaluate(() => window.ChangeVersion) === "49");
  await p.close();
  /* 22. Fixes Training „jeden Montag 1,5 Stunden“ + Flamme-Joker am Anfang */
  p = await page("", { MOCKDB: JSON.stringify({ demo: false, profile: { name: "T", weightKg: 60, mode: "sport", sport: "laufen", trainDays: [2, 4, 6], sessionMin: 45 } }) });
  await p.click(".fab"); await p.waitForTimeout(300);
  await p.fill("#chat-q", "Ich habe jeden Montag 1,5 Stunden Training"); await p.press("#chat-q", "Enter"); await p.waitForTimeout(1400);
  const mon = await p.evaluate(() => { const db = JSON.parse(localStorage.getItem("MOCKDB")); return (db.planMods || []).filter(m => m.weekday === 1 && m.s && m.s.min === 90).length });
  ok("„Jeden Montag 1,5 h Training“ wird dauerhaft gemerkt", mon === 1);
  ok("Bestätigung zeigt „Jeden Montag … (90 min)“", /Jeden Montag: .*\(90 min\)/.test(await p.innerText("#sheet-body")));
  await p.close();
  { const isoD = o => { const d = new Date(); d.setDate(d.getDate() + o); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0") };
    const meals = {}; for (let i = 2; i <= 6; i++) meals[isoD(-i)] = [{ id: "m" + i, slot: "Mittagessen", name: "X", kcal: 500, p: 20 }];
    p = await page("", { MOCKDB: JSON.stringify({ demo: false, profile: { name: "T", weightKg: 60 }, meals }) });
    const sk = await p.evaluate(() => window.ChangeStreak());
    const sameWeek = await p.evaluate(() => { const d = new Date(); const y = new Date(d); y.setDate(d.getDate() - 1); const m = x => { const z = new Date(x); z.setDate(z.getDate() - ((z.getDay() + 6) % 7)); return z.toDateString() }; return true });
    ok("Flamme bleibt, wenn gestern ein Pause-Tag war und heute noch nichts eingetragen ist (" + sk.n + ")", sk.n >= 4 && !sk.today, JSON.stringify(sk));
    await p.click("#flame"); await p.waitForTimeout(300);
    ok("„Was hat gezählt?“ erklärt jeden Tag", /Was hat gezählt/.test(await p.innerText("#view")));
    await p.close(); }
  /* 23. Siri & Widget: Einrichtung in der App – alle Knöpfe */
  { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1", permissions: ["clipboard-read", "clipboard-write"] });
    p = await ctx.newPage(); await p.route("**fonts.g*/**", r => r.abort()); p.on("pageerror", e => errs.push(e.message));
    await p.goto(URL); await p.evaluate(() => { localStorage.clear(); localStorage.setItem("MOCKDB", JSON.stringify({ demo: false, profile: { name: "T", weightKg: 60, mode: "sport", sport: "laufen", trainDays: [0, 1, 2, 3, 4, 5, 6], sessionMin: 45 } })) }); await p.reload(); await p.waitForTimeout(900);
    await p.click(".tab[data-tab=ich]"); await p.waitForTimeout(200);
    ok("Siri & Widget: Eintrag unter Ich", !!(await p.$("[data-act=open-siri]")));
    await p.click("[data-act=open-siri]"); await p.waitForTimeout(300);
    let body = await p.innerText("#sheet-body");
    ok("Siri & Widget: iPhone erkannt, Kurzbefehl-Schritte da", /iPhone/.test(body) && /URL öffnen/.test(body) && /Hey Siri, Change Coach/.test(body) && /Widget/.test(body), body.slice(0, 200));
    ok("Siri & Widget: Titel und kein Chat-Feld", /Siri & Widget/.test(await p.innerText("#sheet .sheet-h h2")) && !(await p.$("#sheet form[data-form=chat]")));
    ok("Siri & Widget: Link im Claude-Link = App-Link", /\?voice=1$|claude\.ai\/artifact\//.test(await p.inputValue("#siri-link")), await p.inputValue("#siri-link"));
    await p.click("[data-act=siri-copy]"); await p.waitForTimeout(300);
    const clip = await p.evaluate(() => navigator.clipboard.readText().catch(() => ""));
    ok("Knopf „Kopieren“ kopiert den Link und hakt Schritt 1 ab", clip === (await p.inputValue("#siri-link")) && !!(await p.$(".siri-step.done")), clip);
    ok("Knopf „Kurzbefehle öffnen“ zeigt auf shortcuts://", (await p.getAttribute("a[data-act=siri-mark]", "href")) === "shortcuts://create-shortcut");
    await p.click("[data-act=siri-done][data-v=s3]"); await p.waitForTimeout(1200);
    const saved = await p.evaluate(() => { const db = JSON.parse(localStorage.getItem("MOCKDB")); return db.siri && db.siri.done });
    ok("Häkchen „Erledigt“ wird gespeichert", saved && saved.s1 && saved.s3, JSON.stringify(saved));
    ok("Fortschritt zeigt 2 von 4", (await p.getAttribute(".siri-prog", "aria-valuenow")) === "2");
    await p.click("[data-act=siri-done][data-v=s3]"); await p.waitForTimeout(200);
    ok("Häkchen lässt sich wieder entfernen", (await p.getAttribute(".siri-prog", "aria-valuenow")) === "1");
    await p.click("[data-act=siri-os][data-v=android]"); await p.waitForTimeout(150);
    ok("Umschalten auf Android-Anleitung", /Hey Google/.test(await p.innerText("#sheet-body")));
    await p.click("[data-act=siri-os][data-v=desktop]"); await p.waitForTimeout(150);
    ok("Umschalten auf Computer-Anleitung (E-Mail-Knopf)", /Aufs Handy schicken/.test(await p.innerText("#sheet-body")) && /^mailto:/.test(await p.getAttribute("#sheet-body a[href^=mailto]", "href")));
    await p.click("[data-act=siri-test]"); await p.waitForTimeout(900);
    ok("Knopf „Gespräch testen“ öffnet den Coach", (await p.evaluate(() => document.querySelector("#sheet .sheet") && document.querySelector("#sheet .sheet").classList.contains("coach"))));
    await p.keyboard.press("Escape"); await p.waitForTimeout(200); await p.evaluate(() => { const x = document.querySelector("[data-act=close]"); if (x) x.click() }); await p.waitForTimeout(200);
    await p.click(".tab[data-tab=ich]"); await p.click("[data-act=open-siri]"); await p.waitForTimeout(200);
    await p.click("[data-act=siri-test-add]"); await p.waitForTimeout(700);
    ok("Knopf „Eintragen testen“ springt zur Schnell-Eingabe", await p.evaluate(() => document.activeElement && (document.activeElement.id === "qi-in" || document.activeElement.id === "chat-q")));
    const wd = await p.evaluate(() => window.ChangeWidgetData());
    ok("Widget-Daten: Flamme, Training, Kalorien", typeof wd.flame === "number" && wd.training && wd.kcalGoal > 0 && wd.date, JSON.stringify(wd));
    await p.goto(URL + "?voice=1"); await p.waitForTimeout(5200);
    const okd = await p.evaluate(() => { const db = JSON.parse(localStorage.getItem("MOCKDB")); return db.siri && db.siri.ok });
    ok("Start über Siri/Widget (?voice=1) wird als „Hat funktioniert“ gemerkt", !!okd, String(okd));
    await p.keyboard.press("Escape"); await p.waitForTimeout(300); await p.evaluate(() => { window.ChangeVoice.stop(); const x = document.querySelector("[data-act=close]"); if (x) x.click() }); await p.waitForTimeout(300);
    await p.click(".tab[data-tab=ich]"); await p.waitForTimeout(150);
    ok("Unter Ich steht „Eingerichtet ✓“", /Eingerichtet ✓/.test(await p.innerText("[data-act=open-siri]")));
    await ctx.close(); }
  /* 24. Handy-App: Widget bekommt Daten, Siri-Aktion „eintragen“ landet im Coach */
  { p = await b.newPage({ viewport: { width: 390, height: 844 } }); p.on("pageerror", e => errs.push(e.message)); await p.route("**fonts.g*/**", r => r.abort());
    await p.addInitScript(() => { window.__wg = []; window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "ios", Plugins: { ChangeWidget: { update: async o => { window.__wg.push(JSON.parse(o.json)) }, pending: async () => ({ a: "log", t: "Ich habe heute 8000 Schritte gemacht" }), addListener: () => {} } } } });
    const APP = "file://" + require("node:path").join(__dirname, "../www/index.html");
    await p.goto(APP); await p.evaluate(() => { localStorage.clear(); localStorage.setItem("kompass:data/users/local/kompass", JSON.stringify({ demo: false, savedAt: Date.now(), profile: { name: "T", weightKg: 60 } })) }); await p.reload(); await p.waitForTimeout(3500);
    ok("Handy-App: Widget erhält Flamme/Training/Kalorien", await p.evaluate(() => window.__wg.length > 0 && "flame" in window.__wg[window.__wg.length - 1]), await p.evaluate(() => JSON.stringify(window.__wg.slice(-1))));
    ok("Handy-App: „Hey Siri, in Change eintragen“ → wird erkannt (ohne KI: Schnell-Eingabe)", await p.evaluate(() => /8000|8'000/.test(((document.getElementById("chat") || {}).innerText || "") + ((document.querySelector(".qi-card") || {}).innerText || ""))), await p.evaluate(() => (document.querySelector(".qi-card") || {}).innerText || "keine Karte"));
    await p.click(".tab[data-tab=ich]").catch(() => {}); await p.evaluate(() => { const x = document.querySelector("[data-act=close]"); if (x) x.click() }); await p.click(".tab[data-tab=ich]"); await p.click("[data-act=open-siri]"); await p.waitForTimeout(200);
    const sb = await p.innerText("#sheet-body").catch(() => "");
    ok("Handy-App: Anleitung sagt „Siri ist schon bereit“", /Siri ist schon bereit|Siri is ready/.test(sb), sb.slice(0, 160));
    await p.close(); }
  /* 25. Mitteilungen nach Zeitplan */
  { p = await page("", { MOCKDB: JSON.stringify({ demo: false, profile: { name: "T", weightKg: 60, mode: "sport", sport: "laufen", trainDays: [0, 1, 2, 3, 4, 5, 6], sessionMin: 45 } }) });
    const tomorrow = () => p.evaluate(() => { const d = new Date(); d.setDate(d.getDate() + 1); return window.ChangeNotif.plan(d) });
    let pl = await tomorrow();
    ok("Mitteilungen: Erinnerung für Frühstück, Mittag- und Abendessen", ["Frühstück", "Mittagessen", "Abendessen"].every(s => pl.some(x => x.cat === "meal" && x.go.slot === s)), JSON.stringify(pl.map(x => x.title)));
    ok("Mitteilungen: Training, Morgen-Check-in, Schlafenszeit", pl.some(x => x.cat === "train") && pl.some(x => x.cat === "morning") && pl.some(x => x.cat === "sleep"));
    await p.click(".tab[data-tab=ich]"); await p.click("[data-act=open-notif]"); await p.waitForTimeout(300);
    let body = await p.innerText("#sheet-body");
    ok("Mitteilungen: Einstellungen offen, mit Hinweis für den Link", /Essen eintragen/.test(body) && /Hier im Link/.test(body), body.slice(0, 200));
    const m1 = pl.find(x => x.go && x.go.slot === "Mittagessen").min;
    await p.selectOption("#nf-delay", "60"); await p.waitForTimeout(300);
    pl = await tomorrow();
    ok("Mitteilungen: Essen-Erinnerung 60 statt 30 min nach dem Essen", pl.find(x => x.go && x.go.slot === "Mittagessen").min === m1 + 30);
    await p.click("[data-act=nf-tog][data-v=meal]"); await p.waitForTimeout(900);
    pl = await tomorrow();
    const sv = await p.evaluate(() => JSON.parse(localStorage.getItem("MOCKDB")).notif);
    ok("Mitteilungen: Schalter „Essen eintragen“ aus → keine Essens-Erinnerung, gespeichert", !pl.some(x => x.cat === "meal") && sv && sv.on.meal === false && sv.delay === 60, JSON.stringify(sv));
    await p.click("[data-act=nf-tog][data-v=meal]"); await p.waitForTimeout(200);
    await p.click("[data-act=nf-tog][data-v=water]"); await p.waitForTimeout(200);
    pl = await tomorrow();
    ok("Mitteilungen: Wasser einschalten → 3 Erinnerungen", pl.filter(x => x.cat === "water").length === 3);
    await p.click("[data-act=nf-pause]"); await p.waitForTimeout(200);
    ok("Mitteilungen: Alle aus / an", /Erinnerungen sind aus/.test(await p.innerText("#sheet-body")));
    await p.click("[data-act=nf-pause]"); await p.waitForTimeout(200);
    await p.click("[data-act=nf-test]"); await p.waitForTimeout(400);
    ok("Mitteilungen: Test-Erinnerung erscheint oben", await p.isVisible("#nf-banner") && /Mittagessen eintragen/.test(await p.innerText("#nf-banner")));
    await p.click("[data-act=nf-go]"); await p.waitForTimeout(600);
    ok("Mitteilungen: Tippen öffnet Essen mit „Mittagessen“ und Eingabefeld", await p.evaluate(() => document.getElementById("m-slot") && document.getElementById("m-slot").value === "Mittagessen" && document.activeElement && document.activeElement.id === "m-name"));
    await p.fill("#m-name", "Pasta"); await p.fill("#m-kcal", "600"); await p.press("#m-name", "Enter"); await p.waitForTimeout(500);
    const td = await p.evaluate(() => window.ChangeNotif.plan());
    ok("Mitteilungen: Mittagessen eingetragen → heute keine Mittagessen-Erinnerung mehr", !td.some(x => x.go && x.go.slot === "Mittagessen") , JSON.stringify(td.map(x => x.title)));
    await p.close(); }
  /* 26. Handy-App: Mitteilungen werden geplant, Tippen führt zum Essen */
  { p = await b.newPage({ viewport: { width: 390, height: 844 } }); p.on("pageerror", e => errs.push(e.message)); await p.route("**fonts.g*/**", r => r.abort());
    await p.addInitScript(() => { window.__ln = []; window.__lst = {}; window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "android", Plugins: { LocalNotifications: { checkPermissions: async () => ({ display: "granted" }), requestPermissions: async () => ({}), getPending: async () => ({ notifications: [] }), cancel: async () => {}, schedule: async o => { window.__ln.push(o.notifications) }, addListener: (n, f) => { window.__lst[n] = f } } } } });
    const APP = "file://" + require("node:path").join(__dirname, "../www/index.html");
    await p.goto(APP); await p.evaluate(() => { localStorage.clear(); localStorage.setItem("kompass:data/users/local/kompass", JSON.stringify({ demo: false, savedAt: Date.now(), profile: { name: "T", weightKg: 60 } })) }); await p.reload(); await p.waitForTimeout(3500);
    const ln = await p.evaluate(() => window.__ln[window.__ln.length - 1] || []);
    ok("Handy-App: Mitteilungen geplant, inkl. „Mittagessen eintragen?“", ln.length > 5 && ln.some(n => /Mittagessen eintragen/.test(n.title) && n.extra && n.extra.a === "meal"), JSON.stringify(ln.slice(0, 4).map(n => n.title)));
    await p.evaluate(() => window.__lst.localNotificationActionPerformed({ notification: { extra: { a: "meal", slot: "Abendessen" } } })); await p.waitForTimeout(700);
    ok("Handy-App: Tippen auf Mitteilung öffnet Essen → Abendessen", await p.evaluate(() => (document.getElementById("m-slot") || {}).value === "Abendessen"));
    await p.close(); }
  /* 27. Change Plus: Abo-Auswahl Jahr/Monat, Hinweise, Kauf (Vorschau), Plus-Hinweis nach 3 Tagen Flamme */
  { const isoD = o => { const d = new Date(); d.setDate(d.getDate() + o); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0") };
    const meals = {}; for (let i = 0; i < 4; i++) meals[isoD(-i)] = [{ id: "m" + i, slot: "Mittagessen", name: "X", kcal: 500, p: 20 }];
    p = await page("?noplus", { MOCKDB: JSON.stringify({ demo: false, profile: { name: "T", weightKg: 60 }, meals }) });
    ok("Plus: Hinweis nach 3 Tagen Flamme auf Heute", await p.isVisible(".plus-nudge"));
    await p.click("[data-act=plus-nudge]"); await p.waitForTimeout(400);
    let body = await p.innerText("#sheet-body");
    ok("Plus: Jahres- und Monatsabo mit Preisen", /Jährlich/.test(body) && /49\.90/.test(body) && /Monatlich/.test(body) && /7\.90/.test(body) && /4\.16/.test(body), body.slice(0, 300));
    ok("Plus: Jahresabo vorausgewählt, 7 Tage gratis", (await p.getAttribute("[data-act=plus-plan][data-v=yearly]", "aria-checked")) === "true" && /7 Tage gratis/.test(body));
    ok("Plus: Pflicht-Hinweise (Verlängerung, Kündigen, AGB, Datenschutz)", /verlängert sich automatisch/.test(body) && /Kündigen/.test(body) && !!(await p.$(".plan-legal [data-act=open-terms]")) && !!(await p.$(".plan-legal [data-act=open-privacy]")));
    await p.click("[data-act=plus-plan][data-v=monthly]"); await p.waitForTimeout(200);
    ok("Plus: Monatsabo wählbar", (await p.getAttribute("[data-act=plus-plan][data-v=monthly]", "aria-checked")) === "true" && /einen Monat/.test(await p.innerText(".plan-legal")));
    await p.click("[data-act=plus-buy]"); await p.waitForTimeout(500);
    ok("Plus: Kauf (Vorschau) schaltet Plus frei", await p.evaluate(() => { try { return !!JSON.parse(localStorage.getItem("change-ent") || "{}").items.plus } catch (e) { return false } }));
    ok("Plus: Hinweis verschwindet mit Plus", !(await p.$(".plus-nudge")));
    await p.close(); }
  /* 28. Für alle: Gesundheit & Sicherheit, Schrift & Bedienung */
  { p = await page("", { MOCKDB: JSON.stringify({ demo: false, profile: { name: "T", weightKg: 70, mode: "sport", sport: "laufen", trainDays: [0, 1, 2, 3, 4, 5, 6], sessionMin: 50 } }) });
    const titles = () => p.evaluate(() => { const a = []; for (let i = 0; i < 7; i++) { const d = new Date(); d.setDate(d.getDate() + i); a.push(...window.ChangeForAll.sessions(d).map(s => s.title)) } return a });
    const t0 = await titles();
    await p.click(".tab[data-tab=ich]"); await p.click("[data-act=open-hsafe]"); await p.waitForTimeout(200);
    ok("Gesundheit & Sicherheit: Liste mit 8 Situationen", (await p.$$("[data-act=hs-tog]")).length === 8);
    await p.click("[data-act=hs-tog][data-v=heart]"); await p.click("[data-act=hs-tog][data-v=kidney]"); await p.waitForTimeout(900);
    const t1 = await titles();
    ok("Herz: Intervalle werden locker", t0.some(x => /Intervall/i.test(x)) ? t1.filter(x => /Intervall/i.test(x)).every(x => /^Locker:/.test(x)) : true, JSON.stringify(t1));
    ok("Niere: Protein höchstens 0.8 g/kg", await p.evaluate(() => window.ChangeForAll.targets().protein <= 56));
    ok("Gesundheit: gespeichert und Hinweis auf Ärztin/Notruf", /Notruf 144/.test(await p.innerText("#sheet-body")) && await p.evaluate(() => { const d = JSON.parse(localStorage.getItem("MOCKDB")); return !!(d.profile.hs && d.profile.hs.heart) }));
    await p.evaluate(() => { const x = document.querySelector("[data-act=close]"); x && x.click() }); await p.click(".tab[data-tab=ich]"); await p.click("[data-act=open-ease]"); await p.waitForTimeout(200);
    await p.click("[data-act=ease-zoom][data-v='1.15']"); await p.click("[data-act=ease-simple]"); await p.waitForTimeout(300);
    ok("Schrift gross + Einfache Ansicht wirken", await p.evaluate(() => document.body.style.zoom === "1.15" && document.body.classList.contains("ease-simple")));
    await p.evaluate(() => { const x = document.querySelector("[data-act=close]"); x && x.click() }); await p.click(".tab[data-tab=heute]"); await p.waitForTimeout(300);
    ok("Grosse Schrift: Seite scrollt nicht seitwärts", await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
    await p.close(); }
  /* 29. Kalorien erst ab 16 */
  for (const by of [new Date().getFullYear() - 14, new Date().getFullYear() - 25]) {
    p = await page("", { MOCKDB: JSON.stringify({ demo: false, profile: { name: "L", weightKg: 50, birthYear: by } }) });
    const seen = [];
    for (const [t, s] of [["heute", null], ["essen", "heute"], ["essen", "rezepte"], ["ich", "statistik"]]) {
      await p.click(`.tab[data-tab=${t}]`); if (s) { const x = await p.$(`[data-act=sub][data-t=${t}][data-v=${s}]`); if (x) await x.click() } await p.waitForTimeout(500);
      seen.push(await p.evaluate(() => { let n = 0; const w = document.createTreeWalker(document.getElementById("view"), NodeFilter.SHOW_TEXT); while (w.nextNode()) { const e = w.currentNode.parentElement; if (e && e.offsetParent !== null && /kcal/i.test(w.currentNode.nodeValue)) n++ } return n }));
    }
    const young = new Date().getFullYear() - by < 16;
    await p.click(".tab[data-tab=essen]"); await p.click("[data-act=sub][data-t=essen][data-v=heute]"); await p.waitForTimeout(500);
    if (young) ok("Unter 16: nirgends Kalorien-Zahlen, Teller-Kompass da, Coach-Regel aktiv", seen.every(x => x === 0) && !!(await p.$(".kc-plate")) && await p.evaluate(() => window.ChangeKcal.coachRule()), JSON.stringify(seen));
    else ok("Ab 16: Kalorien sichtbar", seen.some(x => x > 0) && !(await p.evaluate(() => window.ChangeKcal.hidden())), JSON.stringify(seen));
    if (!young) { await p.click(".tab[data-tab=ich]"); await p.click("[data-act=open-hsafe]"); await p.waitForTimeout(200); await p.click("[data-act=kc-tog]"); await p.waitForTimeout(600);
      ok("Ab 16: Kalorien auf Wunsch ausblendbar", await p.evaluate(() => window.ChangeKcal.hidden())); }
    await p.close();
  }
  await b.close();
  console.log(res.join("\n"));
  console.log("Fehler: " + (errs.length ? errs.slice(0, 5).join(" / ") : "keine"));
})();
