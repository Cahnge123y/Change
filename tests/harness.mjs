// Erzeugt tests/out/app-test.html: die gebaute App mit Test-Attrappen für KI (sample) und Konto-Speicher (db).
// Die Attrappe friert geladene Daten ein – genau wie die echte claude.ai-Datenbank (wichtig, siehe Speicher-Fix v24).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../dist/change.html"), "utf8");
mkdirSync(join(here, "out"), { recursive: true });
writeFileSync(join(here, "out/app-test.html"), readFileSync(join(here, "stub-head.html"), "utf8") + app);
writeFileSync(join(here, "out/worker.mjs"), readFileSync(join(here, "../server/worker.js"), "utf8"));
console.log("Testseite erstellt: tests/out/app-test.html");
