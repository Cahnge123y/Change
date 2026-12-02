/* Kompass Hintergrund-Prüfung (Capacitor Background Runner).
   Läuft ca. alle 15 Minuten (Android zuverlässig, iOS nach Ermessen des Systems).
   Prüft in den 3 Stunden vor dem Wecker Stau/ÖV-Verspätungen und stellt den Wecker bei Bedarf vor. */
addEventListener("setAlarm", (resolve, reject, args) => {
  try { CapacitorKV.set("alarm", JSON.stringify(args || {})); resolve(); } catch (e) { reject(e); }
});
addEventListener("checkCommute", async (resolve, reject) => {
  try {
    const raw = CapacitorKV.get("alarm"); const cfg = raw && raw.value ? JSON.parse(raw.value) : null;
    if (!cfg || !cfg.alarms || !cfg.alarms.length || !cfg.from || !cfg.to) return resolve();
    const now = Date.now(); const a = cfg.alarms.find(x => x.at > now);
    if (!a || a.at - now > 3 * 3600000) return resolve();
    const arriveBy = new Date(a.arrive - cfg.buffer * 60000);
    let min = null, note = "";
    if (cfg.mode === "oev") {
      const d = arriveBy.toISOString().slice(0, 10), t = arriveBy.toTimeString().slice(0, 5);
      const r = await fetch("https://transport.opendata.ch/v1/connections?limit=4&isArrivalTime=1&from=" + encodeURIComponent(cfg.from) + "&to=" + encodeURIComponent(cfg.to) + "&date=" + d + "&time=" + t);
      const j = await r.json();
      const cs = (j.connections || []).map(c => ({ dep: new Date((c.from.prognosis && c.from.prognosis.departure) || c.from.departure), an: new Date((c.to.prognosis && c.to.prognosis.arrival) || c.to.arrival), delay: c.from.delay || 0 })).filter(c => c.an <= arriveBy).sort((x, y) => y.dep - x.dep);
      if (cs[0]) { min = Math.round((arriveBy - cs[0].dep) / 60000) + 5; note = cs[0].delay > 0 ? "ÖV-Verspätung +" + cs[0].delay + " min" : ""; }
    } else if (cfg.mode === "auto" && cfg.aiUrl) {
      const r = await fetch(cfg.aiUrl, { method: "POST", headers: { "content-type": "application/json", "x-kompass-token": cfg.aiToken }, body: JSON.stringify({ route: { from: cfg.from, to: cfg.to } }) });
      const j = await r.json(); if (j.min != null) { min = j.min + 5; note = j.delay > 2 ? "Stau +" + j.delay + " min" : ""; }
    }
    if (min == null) return resolve();
    const newAt = a.arrive - (cfg.buffer + min + cfg.getReady) * 60000;
    if (newAt < a.at - 3 * 60000 && newAt > now) {
      CapacitorNotifications.schedule([{ id: 900, title: "Wecker – früher aufstehen", body: (note || "Längerer Weg") + ". Neue Weckzeit, damit du pünktlich bist.", scheduleAt: new Date(newAt) }]);
      a.at = newAt; CapacitorKV.set("alarm", JSON.stringify(cfg));
    }
    resolve();
  } catch (e) { reject(e); }
});
