/* Change – KI- und Lizenz-Server (Cloudflare Worker, Gratis-Tarif reicht für den Start).
   Aufgaben:
     1. Coach & KI-Funktionen: leitet Anfragen an Claude weiter. Der API-Schlüssel bleibt geheim.
     2. Schutz vor Missbrauch und Kosten: Herkunftsprüfung, Tageslimit pro Gerät, Gesamtlimit pro Tag,
        Grössen- und Längenbegrenzung. Change-Plus-Lizenzen bekommen ein höheres Limit.
     3. Lizenzen: Geschenk-Codes einlösen, Web-Käufe über Stripe bestätigen, signierte Lizenz-Codes ausstellen.
     4. Verkehr fürs Auto (optional, TomTom).

   Einstellungen (Cloudflare → Worker → Settings → Variables and Secrets):
     ANTHROPIC_API_KEY  Secret  Schlüssel von console.anthropic.com (dort auch ein Monats-Ausgabenlimit setzen!)
     APP_TOKEN          Secret  gleiches Wort wie aiToken in www/config.js (erste Hürde, nicht der einzige Schutz)
     LICENSE_SECRET     Secret  langes Zufallswort zum Signieren der Lizenz-Codes
     MODEL              Text    Hauptmodell, siehe docs.claude.com/en/docs/about-claude/models
     MODEL_QUICK        Text    (optional) günstigeres Modell für kurze Aufgaben (und für Gratis-Nutzer)
     MODEL_FREE         Text    (optional) eigenes Modell für Gratis-Nutzer (sonst MODEL_QUICK)
     REVENUECAT_SECRET  Secret  (optional) geheimer RevenueCat-Schlüssel (sk_…): erkennt Plus-Abos aus App Store / Google Play
     APP_URL            Text    Adresse deiner Web-App, z. B. https://deinname.github.io/kompass/
     ALLOWED_ORIGINS    Text    (optional) weitere erlaubte Herkünfte, mit Komma getrennt
     FREE_PER_DAY       Text    (optional) KI-Anfragen pro Gerät und Tag ohne Plus, Standard 10
     PLUS_PER_DAY       Text    (optional) mit Plus, Standard 60
     GIFT_CODES         Text    (optional) JSON, z. B. {"FREUNDIN-LEA":["plus"],"LOOK-2026":["look"]}
     STRIPE_SECRET      Secret  (optional) für Web-Käufe
     STRIPE_PRICES      Text    (optional) JSON: Stripe-Preis-ID → Extras, z. B. {"price_123":["plus"],"price_456":["look"]}
     TOMTOM_KEY         Secret  (optional) Verkehrsdaten
   Bindungen (optional, empfohlen): KV-Namespace LIMITS (Tageszähler), Rate-Limit RL (pro IP),
   für Geräte-Sync: R2-Bucket SYNC_R2 (empfohlen) oder KV-Namespace SYNC – siehe server/README.md. */

const PRODUCTS = ["plus", "look", "cycle", "learn", "stats"];

function corsFor(req, env) {
  const origin = req.headers.get("origin") || "";
  const allowed = ["capacitor://localhost", "https://localhost", "http://localhost", "ionic://localhost"];
  if (env.APP_URL) try { allowed.push(new URL(env.APP_URL).origin); } catch {}
  (env.ALLOWED_ORIGINS || "").split(",").map(s => s.trim()).filter(Boolean).forEach(o => allowed.push(o));
  const ok = !origin || allowed.includes(origin) || /^http:\/\/localhost(:\d+)?$/.test(origin);
  return { ok, headers: {
    "access-control-allow-origin": ok && origin ? origin : allowed[0],
    "access-control-allow-methods": "POST, GET, OPTIONS",
    "access-control-allow-headers": "content-type, x-kompass-token, x-change-device, x-change-license, x-change-rc",
    "vary": "origin" } };
}
const J = (o, s, h) => new Response(JSON.stringify(o), { status: s || 200, headers: { ...h, "content-type": "application/json" } });

/* ---------- Lizenz-Codes: base64url(JSON) + "." + HMAC-SHA256 ---------- */
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const b64uStr = s => b64u(new TextEncoder().encode(s));
async function hmac(secret, data) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64u(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data)));
}
async function hkey(secret, use) {
  return crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [use]);
}
/* extra: { exp, sub } – Abos laufen ab (exp) und werden über die Stripe-Abo-ID (sub) erneuert */
async function makeToken(env, ents, src, extra) {
  const payload = b64uStr(JSON.stringify({ ents: ents.filter(e => PRODUCTS.includes(e)), iat: Date.now(), src, ...(extra || {}) }));
  return payload + "." + await hmac(env.LICENSE_SECRET, payload);
}
async function readToken(env, token) {
  if (!token || !env.LICENSE_SECRET) return null;
  const [p, sig] = String(token).split(".");
  if (!p || !sig) return null;
  let sigBytes; try { sigBytes = Uint8Array.from(atob(sig.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0)); } catch { return null; }
  const ok = await crypto.subtle.verify("HMAC", await hkey(env.LICENSE_SECRET, "verify"), sigBytes, new TextEncoder().encode(p)); /* zeitkonstant */
  if (!ok) return null;
  try { const t = JSON.parse(atob(p.replace(/-/g, "+").replace(/_/g, "/"))); t.expired = !!(t.exp && t.exp < Date.now()); return t; } catch { return null; }
}
async function stripeGet(env, path) {
  const r = await fetch("https://api.stripe.com/v1/" + path, { headers: { authorization: "Bearer " + env.STRIPE_SECRET } });
  return r.ok ? r.json() : null;
}

/* ---------- Limits ----------
   • RL (optional, empfohlen): Cloudflare-Rate-Limiting-Bindung, schützt pro IP vor Bursts (z. B. 30 Anfragen / 60 s).
   • LIMITS (optional): KV für Tageszähler pro Gerät. Gratis-KV erlaubt ca. 1000 Schreibvorgänge pro Tag
     (≈ 1000 KI-Anfragen/Tag für alle zusammen); darüber Workers Paid (5 $/Monat). Fällt KV aus, läuft die Anfrage
     trotzdem – die harte Kostenbremse ist das Ausgabenlimit bei Anthropic. */
async function burstOk(env, key) {
  if (!env.RL || !env.RL.limit) return true;
  try { const { success } = await env.RL.limit({ key }); return success; } catch { return true; }
}
async function bump(env, key, max) {
  if (!env.LIMITS) return true;
  try {
    const n = +(await env.LIMITS.get(key)) || 0;
    if (n >= max) return false;
    await env.LIMITS.put(key, String(n + 1), { expirationTtl: 172800 });
  } catch {}
  return true;
}

/* ---------- Verkehr (optional) ---------- */
async function geo(q, env) {
  const r = await fetch("https://api.tomtom.com/search/2/geocode/" + encodeURIComponent(q) + ".json?limit=1&key=" + env.TOMTOM_KEY);
  const j = await r.json(); const p = j.results && j.results[0] && j.results[0].position; return p ? p.lat + "," + p.lon : null;
}
async function route(o, env, h) {
  if (!env.TOMTOM_KEY) return J({ min: null, error: "no TOMTOM_KEY" }, 200, h);
  const a = await geo(o.from, env), b = await geo(o.to, env); if (!a || !b) return J({ min: null, error: "address" }, 200, h);
  const r = await fetch("https://api.tomtom.com/routing/1/calculateRoute/" + a + ":" + b + "/json?traffic=true&travelMode=car&key=" + env.TOMTOM_KEY);
  const j = await r.json(); const s = j.routes && j.routes[0] && j.routes[0].summary; if (!s) return J({ min: null }, 200, h);
  return J({ min: Math.round(s.travelTimeInSeconds / 60), delay: Math.round((s.trafficDelayInSeconds || 0) / 60) }, 200, h);
}

/* ---------- Web-Kauf über Stripe: Rücksprung prüfen, Lizenz ausstellen ---------- */
async function stripeReturn(url, env) {
  const id = url.searchParams.get("session_id");
  const back = env.APP_URL;
  const go = frag => back ? Response.redirect(back + "#" + frag, 302) : new Response("Change: " + frag + " – bitte APP_URL beim Server eintragen.", { status: 200 });
  if (!id || !env.STRIPE_SECRET) return go("kauf=fehler");
  const s = await stripeGet(env, "checkout/sessions/" + encodeURIComponent(id) + "?expand[]=line_items");
  if (!s) return go("kauf=fehler");
  /* Nur wirklich bezahlte Käufe (nicht z. B. noch ausstehende Lastschriften) */
  if (!(s.payment_status === "paid" || s.payment_status === "no_payment_required")) return go("kauf=offen");
  let map = {}; try { map = JSON.parse(env.STRIPE_PRICES || "{}"); } catch {}
  const ents = [...new Set((s.line_items && s.line_items.data || []).flatMap(li => map[li.price && li.price.id] || []))];
  if (!ents.length) return go("kauf=unbekannt");
  const extra = s.mode === "subscription" && s.subscription ? { sub: String(s.subscription), exp: Date.now() + 35 * 864e5 } : {};
  return go("lizenz=" + await makeToken(env, ents, "stripe", extra));
}


/* ---------- Geräte-Synchronisierung (Ende-zu-Ende verschlüsselt) ----------
   Die App verschlüsselt ihre Daten mit einem Schlüssel aus dem Sync-Code (AES-GCM) und schickt nur den
   verschlüsselten Block. Der Server kennt weder Code noch Schlüssel und kann nichts lesen.
   Speicher: R2-Bucket SYNC_R2 (empfohlen, stark konsistent) oder KV-Namespace SYNC. */
const SYNC_MAX = 3 * 1024 * 1024;
async function syncGet(env, id) {
  if (env.SYNC_R2) { const o = await env.SYNC_R2.get("s/" + id); return o ? { rec: JSON.parse(await o.text()), etag: o.etag } : { rec: null }; }
  if (env.SYNC) { const t = await env.SYNC.get("s:" + id); return { rec: t ? JSON.parse(t) : null }; }
  return undefined;
}
/* R2: bedingtes Schreiben (nur wenn seit dem Lesen niemand geschrieben hat) → keine verlorenen Updates.
   KV kann das nicht garantieren; deshalb ist R2 empfohlen. */
async function syncPut(env, id, rec, etag) {
  const t = JSON.stringify(rec);
  if (env.SYNC_R2) return etag ? env.SYNC_R2.put("s/" + id, t, { onlyIf: { etagMatches: etag } }) : env.SYNC_R2.put("s/" + id, t);
  await env.SYNC.put("s:" + id, t, { expirationTtl: 400 * 864e2 }); /* nach 400 Tagen ohne Nutzung automatisch weg */
  return true;
}
async function sync(url, body, env, h) {
  const id = String(body.id || "");
  if (!/^[a-f0-9]{64}$/.test(id)) return J({ error: "bad id" }, 400, h);
  const got = await syncGet(env, id);
  if (got === undefined) return J({ error: "sync_off" }, 501, h);
  const cur = got.rec;
  if (url.pathname.endsWith("/sync/get")) return J(!cur ? { v: 0 } : cur.wiped ? { v: cur.v, wiped: true } : { v: cur.v, data: cur.data, at: cur.at }, 200, h);
  if (url.pathname.endsWith("/sync/delete")) {
    /* Grabstein statt Löschen: andere Geräte merken so, dass der Sync beendet wurde, und laden nichts mehr hoch.
       Er enthält keine Daten und verfällt (KV) bzw. wird per R2-Lebenszyklusregel entfernt. */
    await syncPut(env, id, { v: (cur ? cur.v : 0) + 1, wiped: true, at: Date.now() });
    return J({ ok: true }, 200, h);
  }
  if (url.pathname.endsWith("/sync/put")) {
    const data = body.data;
    if (!data || typeof data.iv !== "string" || typeof data.ct !== "string") return J({ error: "bad data" }, 400, h);
    if (data.ct.length > SYNC_MAX) return J({ error: "too_large" }, 413, h);
    const v = cur ? cur.v : 0;
    if (cur && cur.wiped) return J({ error: "conflict", v, wiped: true }, 409, h);
    if ((+body.base || 0) !== v) return J({ error: "conflict", v }, 409, h);
    const rec = { v: v + 1, data: { iv: data.iv, ct: data.ct }, at: Date.now() };
    const ok = await syncPut(env, id, rec, got.etag);
    if (ok === null) return J({ error: "conflict", v }, 409, h);
    return J({ v: rec.v, at: rec.at }, 200, h);
  }
  return J({ error: "unknown" }, 404, h);
}

/* ---- Challenges: gemeinsame Rangliste pro Challenge-Code (nur Spitzname + Punkte, keine Gesundheitsdaten) ---- */
async function chGet(env, id) {
  if (env.SYNC_R2) { const o = await env.SYNC_R2.get("c/" + id); return o ? JSON.parse(await o.text()) : null; }
  const kv = env.SYNC || env.LIMITS; if (!kv) return undefined; const t = await kv.get("c/" + id); return t ? JSON.parse(t) : null;
}
async function chPut(env, id, rec) {
  const t = JSON.stringify(rec);
  if (env.SYNC_R2) return env.SYNC_R2.put("c/" + id, t);
  const kv = env.SYNC || env.LIMITS; return kv.put("c/" + id, t, { expirationTtl: 60 * 864e2 });
}
async function challenge(url, body, env, h, device) {
  const id = String(body.id || "");
  if (!/^[a-z0-9]{8,16}$/.test(id)) return J({ error: "bad id" }, 400, h);
  let rec = await chGet(env, id);
  if (rec === undefined) return J({ error: "ch_off" }, 501, h);
  rec = rec || { e: {} };
  if (url.pathname.endsWith("/ch/score")) {
    const who = (await hmac("ch:" + id, device)).slice(0, 16);
    const n = String(body.name || "Jemand").replace(/[<>"'`\u0000-\u001f]/g, "").trim().slice(0, 20) || "Jemand";
    const pts = Math.max(0, Math.min(100000, Math.round(+body.points || 0)));
    rec.e[who] = { n, p: pts, at: Date.now() };
    const keys = Object.keys(rec.e); if (keys.length > 30) keys.sort((a, b) => rec.e[a].at - rec.e[b].at).slice(0, keys.length - 30).forEach(k => delete rec.e[k]);
    await chPut(env, id, rec);
    return J({ ok: true, me: who, board: Object.entries(rec.e).map(([k, v]) => ({ me: k === who, n: v.n, p: v.p, at: v.at })) }, 200, h);
  }
  return J({ board: Object.values(rec.e).map(v => ({ n: v.n, p: v.p, at: v.at })) }, 200, h);
}

/* ---- Rückmeldungen aus der App (Idee, Fehler, Lob). Lesen nur mit ADMIN_TOKEN. ---- */
async function fbStore(env) { return env.SYNC_R2 ? "r2" : (env.SYNC || env.LIMITS) ? "kv" : null; }
async function feedbackPut(env, body, h) {
  const st = await fbStore(env); if (!st) return J({ error: "fb_off" }, 501, h);
  const clean = (x, n) => String(x || "").replace(/[\u0000-\u0008\u000b-\u001f]/g, "").slice(0, n);
  const rec = { at: new Date().toISOString(), kind: ["idee", "fehler", "lob", "anderes"].includes(body.kind) ? body.kind : "anderes", stars: Math.max(0, Math.min(5, Math.round(+body.stars || 0))),
    text: clean(body.text, 2000), contact: /^[^\s@]{1,64}@[^\s@]{1,120}\.[^\s@]{2,20}$/.test(body.contact || "") ? clean(body.contact, 120) : "", meta: body.meta && typeof body.meta === "object" ? JSON.parse(clean(JSON.stringify(body.meta), 600) || "{}") : null };
  if (!rec.text && !rec.stars) return J({ error: "empty" }, 400, h);
  const key = "f/" + rec.at.slice(0, 10) + "/" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  if (st === "r2") await env.SYNC_R2.put(key, JSON.stringify(rec)); else await (env.SYNC || env.LIMITS).put(key, JSON.stringify(rec), { expirationTtl: 400 * 864e2 });
  return J({ ok: true }, 200, h);
}
async function feedbackList(env, h) {
  const st = await fbStore(env); if (!st) return J({ error: "fb_off" }, 501, h); const out = [];
  if (st === "r2") { const l = await env.SYNC_R2.list({ prefix: "f/", limit: 500 }); for (const o of l.objects.slice(-200)) { const x = await env.SYNC_R2.get(o.key); if (x) out.push(JSON.parse(await x.text())); } }
  else { const kv = env.SYNC || env.LIMITS; const l = await kv.list({ prefix: "f/", limit: 500 }); for (const k of l.keys.slice(-200)) { const t = await kv.get(k.name); if (t) out.push(JSON.parse(t)); } }
  return J({ count: out.length, feedback: out.reverse() }, 200, h);
}

const SYSTEM = "Du bist der Coach in der App Change (Slogan: You can do it). Du hilfst bei Tagesplanung, Training, Ernährung, Schlaf, Lernen und Zielen – freundlich, konkret, wissenschaftlich fundiert. " +
  "Du bist kein Arzt: Bei Warnzeichen (z. B. Brustschmerz, Atemnot, hohes Fieber, starke Schmerzen, Gedanken an Selbstverletzung) rätst du klar zu ärztlicher Hilfe bzw. zum Notruf 144 (Schweiz) / 112. " +
  "Keine Diäten unter dem Energiebedarf bei Jugendlichen, keine Diagnosen, keine Medikamenten-Dosierungen.";

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const { ok, headers: h } = corsFor(req, env);
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h });
    if (req.method === "GET" && url.pathname.endsWith("/stripe-return")) return stripeReturn(url, env);
    if (req.method === "POST" && url.pathname.endsWith("/feedback/list")) {
      if (!env.ADMIN_TOKEN || req.headers.get("x-admin-token") !== env.ADMIN_TOKEN) return J({ error: "unauthorized" }, 401, h);
      return feedbackList(env, h);
    }
    if (!ok) return J({ error: "origin" }, 403, h);
    if (req.method !== "POST") return J({ error: "POST only" }, 405, h);
    if (!env.APP_TOKEN || req.headers.get("x-kompass-token") !== env.APP_TOKEN) return J({ error: "unauthorized" }, 401, h);
    const raw = await req.text();
    if (raw.length > 12e6) return J({ error: "too_large" }, 413, h);
    let body; try { body = JSON.parse(raw); } catch { return J({ error: "bad json" }, 400, h); }
    const device = String(req.headers.get("x-change-device") || "anon").slice(0, 64);
    const today = new Date().toISOString().slice(0, 10);

    /* Code einlösen */
    const ip = req.headers.get("cf-connecting-ip") || "ip?";
    if (!await burstOk(env, ip)) return J({ error: "rate_limited" }, 429, h);

    if (url.pathname.includes("/sync/")) {
      if (!await burstOk(env, "sync:" + ip)) return J({ error: "rate_limited" }, 429, h);
      return sync(url, body, env, h);
    }

    if (url.pathname.endsWith("/feedback")) {
      if (!await bump(env, "fb:" + ip + ":" + today, 10)) return J({ error: "rate_limited" }, 429, h);
      return feedbackPut(env, body, h);
    }

    if (url.pathname.includes("/ch/")) {
      if (!await bump(env, "ch:" + ip + ":" + today, 400)) return J({ error: "rate_limited" }, 429, h);
      return challenge(url, body, env, h, device);
    }

    if (url.pathname.endsWith("/redeem")) {
      if (!env.LICENSE_SECRET) return J({ error: "no license secret" }, 500, h);
      if (!await bump(env, "r:" + ip + ":" + today, 20)) return J({ error: "rate_limited" }, 429, h);
      const code = String(body.code || "").trim().slice(0, 2000);
      const lic = await readToken(env, code);
      if (lic && Array.isArray(lic.ents)) {
        if (!lic.expired) return J({ ents: lic.ents.filter(e => PRODUCTS.includes(e)), token: code, exp: lic.exp || null }, 200, h);
        /* Abo abgelaufen? Bei Stripe nachfragen und ggf. verlängern */
        if (lic.sub && env.STRIPE_SECRET) {
          const sub = await stripeGet(env, "subscriptions/" + encodeURIComponent(lic.sub));
          if (sub && (sub.status === "active" || sub.status === "trialing")) {
            const exp = (sub.current_period_end ? sub.current_period_end * 1000 : Date.now() + 31 * 864e5) + 3 * 864e5;
            return J({ ents: lic.ents, token: await makeToken(env, lic.ents, "stripe", { sub: lic.sub, exp }), exp }, 200, h);
          }
        }
        return J({ ents: [], expired: true }, 200, h);
      }
      let gifts = {}; try { gifts = JSON.parse(env.GIFT_CODES || "{}"); } catch {}
      const ents = (gifts[code.toUpperCase()] || gifts[code] || []).filter(e => PRODUCTS.includes(e));
      if (!ents.length) return J({ ents: [] }, 200, h);
      return J({ ents, token: await makeToken(env, ents, "gift") }, 200, h);
    }

    if (body.route) {
      if (!await bump(env, "t:" + device + ":" + today, 60)) return J({ error: "rate_limited" }, 429, h);
      return route(body.route, env, h);
    }

    /* KI-Anfrage mit Limits */
    const lic = await readToken(env, req.headers.get("x-change-license"));
    const plus = !!(lic && !lic.expired && lic.ents && lic.ents.includes("plus")) || await rcPlus(env, req.headers.get("x-change-rc"));
    const perDay = plus ? (+env.PLUS_PER_DAY || 60) : (+env.FREE_PER_DAY || 10);
    /* Gerät UND IP zählen: eine neue Geräte-ID allein umgeht das Limit nicht */
    if (!await bump(env, "d:" + device + ":" + today, perDay)) return J({ error: "daily_limit", plus }, 429, h);
    if (!plus && !await bump(env, "i:" + ip + ":" + today, perDay * 4)) return J({ error: "daily_limit", plus }, 429, h);

    const msgs = Array.isArray(body.messages) ? body.messages.slice(-20) : [];
    if (!msgs.length) return J({ error: "no messages" }, 400, h);
    const imgs = (Array.isArray(body.images) ? body.images.slice(0, 4) : [])
      .filter(x => x && /^image\/(jpeg|png|webp|gif)$/.test(x.media_type) && typeof x.data === "string" && x.data.length < 7e6);
    const messages = msgs.map((m, i) => {
      const role = m.role === "assistant" ? "assistant" : "user";
      const text = String(m.content || "").slice(0, 40000);
      if (i === msgs.length - 1 && imgs.length) return { role, content: [...imgs.map(x => ({ type: "image", source: { type: "base64", media_type: x.media_type, data: x.data } })), { type: "text", text }] };
      return { role, content: text };
    });
    /* Gratis: günstiges Modell (MODEL_FREE, sonst MODEL_QUICK). Plus: bestes Modell (MODEL). Kurze Aufgaben immer MODEL_QUICK. */
    const model = body.tier === "quick" && env.MODEL_QUICK ? env.MODEL_QUICK : plus ? env.MODEL : (env.MODEL_FREE || env.MODEL_QUICK || env.MODEL);
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model, max_tokens: body.json ? 3000 : 1200, system: SYSTEM + (body.json ? " Antworte ausschliesslich mit gültigem JSON, ohne Erklärtext oder Markdown." : ""), messages })
    });
    if (r.status === 429) return J({ error: "rate_limited" }, 429, h);
    if (!r.ok) return J({ error: "upstream " + r.status }, 502, h);
    const out = await r.json();
    const text = (out.content || []).filter(c => c.type === "text").map(c => c.text).join("");
    return J({ text }, 200, h);
  }
};

/* Plus-Abo aus App Store / Google Play: bei RevenueCat nachfragen (1 h zwischengespeichert) */
async function rcPlus(env, id) {
  id = String(id || "").slice(0, 100);
  if (!env.REVENUECAT_SECRET || !id || !/^[\w$:.-]+$/.test(id)) return false;
  const kv = env.LIMITS || env.SYNC; const ck = "rc:" + id;
  try { if (kv) { const c = await kv.get(ck); if (c) return c === "1"; } } catch (e) {}
  let ok = false;
  try {
    const r = await fetch("https://api.revenuecat.com/v1/subscribers/" + encodeURIComponent(id), { headers: { authorization: "Bearer " + env.REVENUECAT_SECRET } });
    if (r.ok) { const j = await r.json(); const e = j && j.subscriber && j.subscriber.entitlements && j.subscriber.entitlements.plus;
      ok = !!(e && (!e.expires_date || Date.parse(e.expires_date) > Date.now())); }
  } catch (e) {}
  try { if (kv) await kv.put(ck, ok ? "1" : "0", { expirationTtl: 3600 }); } catch (e) {}
  return ok;
}
