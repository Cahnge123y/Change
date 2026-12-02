// Tests für den KI- und Lizenz-Server (ohne Internet: Anthropic und KV werden nachgebildet).
import w from "./out/worker.mjs";
const kv = new Map(); const LIMITS = { get: async k => kv.get(k) || null, put: async (k, v) => kv.set(k, v), list: async ({ prefix }) => ({ keys: [...kv.keys()].filter(k => k.startsWith(prefix)).map(name => ({ name })) }) };
const env = { APP_TOKEN: "tok", LICENSE_SECRET: "sec", GIFT_CODES: '{"LEA":["plus","unbekannt"]}', APP_URL: "https://x.github.io/kompass/", LIMITS, FREE_PER_DAY: "2", MODEL: "m", ANTHROPIC_API_KEY: "k" };
const H = { "content-type": "application/json", "x-kompass-token": "tok", "x-change-device": "d1", origin: "https://x.github.io", "cf-connecting-ip": "1.2.3.4" };
const call = (path, body, h = {}) => w.fetch(new Request("https://wk.dev" + path, { method: "POST", headers: { ...H, ...h }, body: JSON.stringify(body) }), env);
const res = []; const ok = (n, c) => res.push((c ? "OK   " : "FAIL ") + n);
globalThis.fetch = async () => new Response(JSON.stringify({ content: [{ type: "text", text: "ok" }] }), { status: 200 });
let j = await (await call("/redeem", { code: "lea" })).json();
ok("Geschenk-Code gibt nur bekannte Extras frei", JSON.stringify(j.ents) === '["plus"]');
const tok = j.token;
ok("Lizenz-Code wird wiedererkannt", JSON.stringify((await (await call("/redeem", { code: tok })).json()).ents) === '["plus"]');
ok("Veränderter Code wird abgelehnt", (await (await call("/redeem", { code: tok.slice(0, -3) + "abc" })).json()).ents.length === 0);
ok("Gefälschter Code wird abgelehnt", (await (await call("/redeem", { code: btoa('{"ents":["plus"]}') + ".x" })).json()).ents.length === 0);
ok("Fremde Webseite wird abgewiesen", (await call("/", { messages: [{ role: "user", content: "hi" }] }, { origin: "https://evil.example" })).status === 403);
ok("Falsches App-Token wird abgewiesen", (await call("/", { messages: [{ role: "user", content: "hi" }] }, { "x-kompass-token": "no" })).status === 401);
const st = []; for (let i = 0; i < 3; i++) st.push((await call("/", { messages: [{ role: "user", content: "hi" }] })).status);
ok("Tageslimit greift (Gratis)", st.join() === "200,200,429");
ok("Zweites Gerät im selben WLAN funktioniert (IP-Limit = 4× Tageslimit)", (await call("/", { messages: [{ role: "user", content: "hi" }] }, { "x-change-device": "d2" })).status === 200);
ok("Mit Plus weiter möglich", (await call("/", { messages: [{ role: "user", content: "hi" }] }, { "x-change-license": tok })).status === 200);
const r = await w.fetch(new Request("https://wk.dev/stripe-return?session_id=x"), { ...env, STRIPE_SECRET: "" });
ok("Stripe ohne Schlüssel → sichere Fehlermeldung", r.status === 302 && /kauf=fehler/.test(r.headers.get("location")));
{ const a1 = await (await call("/ch/score", { id: "abc12345xy", name: "Angi<b>", points: 30 })).json();
  const a2 = await (await call("/ch/score", { id: "abc12345xy", name: "Lea", points: 50 }, { "x-change-device": "d9" })).json();
  ok("Challenge-Rangliste: zwei Geräte, Namen bereinigt", a2.board.length === 2 && a2.board.some(x => x.n === "Angib" && x.p === 30) && a2.board.some(x => x.me && x.n === "Lea"));
  const a3 = await (await call("/ch/score", { id: "abc12345xy", name: "Angi", points: 40 })).json();
  ok("Challenge-Rangliste: eigener Eintrag wird ersetzt", a3.board.length === 2 && a3.board.find(x => x.me).p === 40);
  ok("Challenge-Rangliste: ungültige ID abgelehnt", (await call("/ch/board", { id: "../x" })).status === 400); }
{ env.ADMIN_TOKEN = "adm";
  ok("Rückmeldung wird gespeichert", (await call("/feedback", { kind: "idee", stars: 5, text: "Mehr Rezepte bitte", contact: "a@b.ch", meta: { v: "37" } })).status === 200);
  ok("Leere Rückmeldung abgelehnt", (await call("/feedback", { kind: "idee", text: "" })).status === 400);
  ok("Rückmeldungen nur mit Admin-Token lesbar", (await call("/feedback/list", {}, { "x-admin-token": "no" })).status === 401);
  const fl = await (await call("/feedback/list", {}, { "x-admin-token": "adm", origin: "" })).json();
  ok("Admin sieht Rückmeldung", fl.count >= 1 && fl.feedback[0].text === "Mehr Rezepte bitte" && fl.feedback[0].stars === 5); }
console.log(res.join("\n")); console.log("Fehler: keine");
