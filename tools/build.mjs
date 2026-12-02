// Baut Change aus den Quellen in src/ zusammen.
//   src/shell.html      Aufbau + Design (HTML/CSS, frühe Skripte für Splash, Farben, Ton)
//   src/app/*.js        App-Logik, nach Nummer sortiert (000-start … 990-boot)
//   src/pwa-head.html   Kopf für die Handy-/Web-App (Manifest, Icons)
// Ergebnis:
//   www/index.html      Handy-App + Web-App (lädt config.js und native.js)
//   dist/change.html    Einzeldatei-Version (z. B. für claude.ai)
// Aufruf: node tools/build.mjs
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync, copyFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const rd = p => readFileSync(join(root, p), "utf8");

const files = readdirSync(join(root, "src/app")).filter(f => f.endsWith(".js")).sort();
const js = files.map(f => rd("src/app/" + f)).join("");
const shell = rd("src/shell.html");

// Kurzer Selbsttest: Syntax prüfen, bevor etwas geschrieben wird
try { new Function(js); } catch (e) { console.error("Syntaxfehler im App-Code:", e.message); process.exit(1); }

mkdirSync(join(root, "dist"), { recursive: true });
writeFileSync(join(root, "dist/change.html"), shell + "\n<script>\n" + js + "\n</script>\n");

/* Datenschutz: Die App lädt keine Schriften von Google-Servern (IP-Übermittlung, vgl. LG München I, 3 O 17493/20).
   Sind die Fontsource-Pakete installiert (passiert automatisch in GitHub Actions), werden die Schriften lokal mitgeliefert;
   sonst nutzt die App die Systemschrift des Handys. */
const FONTS = [["figtree", "Figtree", [400, 500, 600, 700]], ["bricolage-grotesque", "Bricolage Grotesque", [500, 700]], ["ibm-plex-mono", "IBM Plex Mono", [400, 500]]];
let faces = "";
for (const [pkg, fam, ws] of FONTS) for (const w of ws) {
  const src = join(root, "node_modules/@fontsource", pkg, "files", `${pkg}-latin-${w}-normal.woff2`);
  if (!existsSync(src)) continue;
  mkdirSync(join(root, "www/fonts"), { recursive: true });
  copyFileSync(src, join(root, "www/fonts", `${pkg}-${w}.woff2`));
  faces += `@font-face{font-family:"${fam}";font-style:normal;font-weight:${w};font-display:swap;src:url(fonts/${pkg}-${w}.woff2) format("woff2")}`;
}
const appShell = shell.replace(/<link[^>]+fonts\.(googleapis|gstatic)\.com[^>]*>\n?/g, "") ;
const cut = appShell.indexOf("</style>") + "</style>".length;
const html = rd("src/pwa-head.html") + (faces ? "<style>" + faces + "</style>\n" : "") + appShell.slice(0, cut) + "\n</head>\n<body>\n" + appShell.slice(cut) +
  '\n<script src="config.js"></script>\n<script src="native.js"></script>\n<script>\n' + js + "\n</script>\n</body>\n</html>\n";
writeFileSync(join(root, "www/index.html"), html);

if (!faces) console.warn("⚠ Schriften fehlen (npm install ausführen) – die App sähe sonst anders aus als im Link.");
console.log(`Gebaut: ${files.length} Module, ${(js.length / 1024).toFixed(0)} KB Code → www/index.html (${faces ? "Schriften lokal" : "Systemschrift"}), dist/change.html`);
