// Startet alle automatischen Tests nacheinander. Exit-Code ≠ 0, wenn etwas fehlschlägt (für GitHub Actions).
const { execFileSync } = require("node:child_process");
const path = require("node:path");
const url = "file://" + path.join(__dirname, "out/app-test.html");
const env = { ...process.env, APP_TEST: url };
let failed = false;
for (const t of ["worker.mjs", "features.cjs", "pwa.cjs", "checks.cjs", "crawl.cjs"]) {
  console.log("\n▶ " + t);
  try {
    const out = execFileSync("node", [path.join(__dirname, t)], { env, encoding: "utf8", timeout: 600000 });
    process.stdout.write(out);
    if (/FAIL|errors: (?!none)|Fehler: (?!keine)/.test(out)) failed = true;
  } catch (e) { process.stdout.write(String(e.stdout || "")); console.error(String(e.stderr || e.message)); failed = true; }
}
console.log(failed ? "\n✗ Tests fehlgeschlagen" : "\n✓ Alle Tests bestanden");
process.exit(failed ? 1 : 0);
