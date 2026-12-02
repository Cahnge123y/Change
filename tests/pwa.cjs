// Ende-zu-Ende-Test der eigenen App (www/) mit echtem Server-Code: Geräte-Sync zwischen zwei „Handys“.
const { chromium } = require("playwright");
const http = require("node:http"), fs = require("node:fs"), path = require("node:path");
const WWW = path.join(__dirname, "../www");
(async () => {
  const worker = (await import(path.join(__dirname, "out/worker.mjs"))).default;
  const kv = new Map(); const KV = { get: async k => kv.get(k) ?? null, put: async (k, v) => { kv.set(k, v); }, delete: async k => { kv.delete(k); } };
  const env = { APP_TOKEN: "tok", LICENSE_SECRET: "s", SYNC: KV, LIMITS: KV, MODEL: "m" };
  const srv = http.createServer(async (req, res) => {
    if (req.url.startsWith("/api/")) {
      let body = ""; for await (const c of req) body += c;
      const r = await worker.fetch(new Request("http://localhost:8799" + req.url.slice(4), { method: req.method, headers: req.headers, body: req.method === "POST" ? body : undefined }), env);
      res.writeHead(r.status, Object.fromEntries(r.headers)); res.end(await r.text()); return;
    }
    const f = path.join(WWW, decodeURIComponent(req.url.split("?")[0]).replace(/\/$/, "/index.html"));
    if (!f.startsWith(WWW) || !fs.existsSync(f)) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { "content-type": f.endsWith(".html") ? "text/html" : f.endsWith(".js") ? "text/javascript" : "application/octet-stream" }); res.end(fs.readFileSync(f));
  }).listen(8799);
  const b = await chromium.launch(); const res = [], errs = [];
  const ok = (n, c, i) => res.push((c ? "OK   " : "FAIL ") + n + (c || !i ? "" : "  → " + i));
  const device = async () => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
    await ctx.route("**/config.js", r => r.fulfill({ contentType: "text/javascript", body: 'window.KOMPASS_CONFIG={aiUrl:"http://localhost:8799/api",aiToken:"tok",shop:{enabled:false}};' }));
    await ctx.route("**fonts.g*/**", r => r.abort()); await ctx.route("**open-meteo**", r => r.abort()); await ctx.route("**opendata**", r => r.abort());
    const p = await ctx.newPage(); p.on("pageerror", e => errs.push(e.message));
    await p.addInitScript(() => { try { if (!localStorage.getItem("change-ui")) localStorage.setItem("change-ui", '{"onboarded":true,"lang":"de","consent":{"v":1}}'); } catch (e) {} });
    await p.goto("http://localhost:8799/"); await p.waitForTimeout(3800);
    await p.evaluate(() => { const s = document.getElementById("splash"); if (s) s.remove(); });
    return p;
  };
  const add = async (p, t) => { await p.keyboard.press("Escape"); await p.click(".tab[data-tab=heute]"); await p.fill("#qi-in", t); await p.press("#qi-in", "Enter"); await p.waitForTimeout(200); await p.click("[data-act=qi-apply]"); await p.waitForTimeout(400); };
  const A = await device();
  await add(A, "Morgen 9 Uhr Zahnarzt");
  await A.keyboard.press("Escape"); await A.click(".tab[data-tab=ich]"); await A.waitForTimeout(200); await A.click("[data-act=open-sync]"); await A.waitForTimeout(200);
  await A.click("[data-act=sync-start]"); await A.waitForTimeout(2500);
  const code = await A.evaluate(() => (JSON.parse(localStorage.getItem("change-sync") || "null") || {}).code);
  ok("Gerät A: Sync-Code erstellt", /^[A-Z2-9]{4}(-[A-Z2-9]{4}){4}$/.test(code || ""), code);
  const stored = [...kv.entries()].find(([k]) => k.startsWith("s:"));
  ok("Server speichert nur verschlüsselt", !!stored && !stored[1].includes("Zahnarzt") && JSON.parse(stored[1]).data.ct.length > 100);
  const B = await device();
  await B.keyboard.press("Escape"); await B.click(".tab[data-tab=ich]"); await B.waitForTimeout(200); await B.click("[data-act=open-sync]"); await B.waitForTimeout(200);
  await B.fill("#sy-c", code.toLowerCase().replace(/-/g, " ")); await B.click("form[data-form=sync-join] button"); await B.waitForTimeout(2500);
  await B.keyboard.press("Escape"); await B.click(".tab[data-tab=heute]"); await B.waitForTimeout(300);
  ok("Gerät B: Daten von A angekommen", (await B.evaluate(() => document.body.innerText)).includes("Zahnarzt"));
  await add(B, "Freitag Matheprüfung"); await B.waitForTimeout(5500);
  await A.evaluate(() => document.dispatchEvent(new Event("visibilitychange"))); await A.waitForTimeout(2500);
  await A.keyboard.press("Escape"); await A.click(".tab[data-tab=heute]"); await A.waitForTimeout(300);
  ok("Gerät A: Eintrag von B angekommen", (await A.evaluate(() => JSON.parse(localStorage.getItem("kompass-state")).events.map(e => e.title).join())).includes("Matheprüfung"));
  /* Gleichzeitig offline geändert → beide Einträge bleiben */
  await add(A, "Samstag Konzert"); await add(B, "Sonntag Geburtstag Lea");
  await A.waitForTimeout(5500); await B.evaluate(() => document.dispatchEvent(new Event("visibilitychange"))); await B.waitForTimeout(3000);
  await A.evaluate(() => document.dispatchEvent(new Event("visibilitychange"))); await A.waitForTimeout(3000);
  await B.evaluate(() => document.dispatchEvent(new Event("visibilitychange"))); await B.waitForTimeout(2500);
  const ta = await A.evaluate(() => JSON.parse(localStorage.getItem("kompass-state")).events.map(e => e.title).sort().join("|"));
  const tb = await B.evaluate(() => JSON.parse(localStorage.getItem("kompass-state")).events.map(e => e.title).sort().join("|"));
  ok("Gleichzeitige Änderungen: nichts geht verloren", ta === tb && /Konzert/.test(ta) && /Geburtstag/.test(ta), ta + " // " + tb);
  /* 3-Wege-Merge: Löschen bleibt gelöscht */
  const m = await A.evaluate(() => { const base = { events: [{ id: "a", t: 1 }, { id: "b", t: 1 }] }, x = { events: [{ id: "a", t: 1 }] }, y = { events: [{ id: "a", t: 1 }, { id: "b", t: 1 }, { id: "c", t: 1 }] };
    return window.ChangeMerge(base, x, y, true).events.map(e => e.id).join(); });
  ok("Gelöschtes kommt nicht zurück, Neues bleibt", m === "a,c", m);
  await A.keyboard.press("Escape"); await A.click(".tab[data-tab=ich]"); await A.click("[data-act=open-sync]"); await A.waitForTimeout(200);
  await A.click("[data-act=sync-stop-ask]"); await A.click("[data-act=sync-wipe]"); await A.waitForTimeout(1000);
  const tomb = [...kv.entries()].filter(([k]) => k.startsWith("s:")).map(([, v]) => JSON.parse(v));
  ok("Sync beenden löscht Server-Daten (nur Grabstein ohne Inhalt bleibt)", tomb.length === 1 && tomb[0].wiped === true && !tomb[0].data);
  await B.evaluate(() => document.dispatchEvent(new Event("visibilitychange"))); await B.waitForTimeout(2500);
  ok("Anderes Gerät beendet Sync ebenfalls", await B.evaluate(() => !localStorage.getItem("change-sync")));
  await b.close(); srv.close();
  console.log(res.join("\n")); console.log("Fehler: " + (errs.length ? errs.slice(0, 5).join(" / ") : "keine"));
})();
