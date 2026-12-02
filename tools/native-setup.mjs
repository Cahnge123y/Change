// Richtet Widget, Siri/Google-Befehle, Mikrofon, Standort und change://-Links in den Handy-Projekten ein.
// Aufruf nach `npx cap add android` bzw. `npx cap add ios`:  node tools/native-setup.mjs
// Mehrfach ausführen ist ok (erkennt, was schon eingebaut ist).
import { existsSync, readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { randomBytes } from "node:crypto";
import { fileURLToPath } from "node:url";

const root = process.env.CHANGE_ROOT || join(dirname(fileURLToPath(import.meta.url)), "..");
const N = join(root, "native");
const log = (...a) => console.log(...a);
const rd = p => readFileSync(p, "utf8");
const cp = (a, b) => { mkdirSync(dirname(b), { recursive: true }); copyFileSync(a, b); };
const PKG = "ch.kompass.lifecoach";
const todo = [];

/* ---------------- Android ---------------- */
const A = join(root, "android/app/src/main");
if (existsSync(A)) {
  const javaDir = join(A, "java", ...PKG.split("."));
  for (const f of readdirSync(join(N, "android/java"))) cp(join(N, "android/java", f), join(javaDir, f));
  for (const sub of ["layout", "xml", "drawable"]) for (const f of readdirSync(join(N, "android/res", sub))) cp(join(N, "android/res", sub, f), join(A, "res", sub, f));

  // Texte
  const sp = join(A, "res/values/strings.xml");
  let s = existsSync(sp) ? rd(sp) : `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n</resources>\n`;
  if (!s.includes("change_widget_desc")) {
    s = s.replace("</resources>", `    <string name="change_widget_desc">Flamme, Training und Kalorien von heute. Tippen zum Sprechen.</string>
    <string name="change_sc_voice">Sprechen</string>
    <string name="change_sc_voice_long">Mit dem Coach sprechen</string>
    <string name="change_sc_add">Eintragen</string>
</resources>`);
    writeFileSync(sp, s);
  }

  // Manifest
  const mp = join(A, "AndroidManifest.xml");
  let m = rd(mp);
  const perms = ["android.permission.RECORD_AUDIO", "android.permission.ACCESS_COARSE_LOCATION", "android.permission.ACCESS_FINE_LOCATION"];
  for (const p of perms) if (!m.includes(`"${p}"`)) m = m.replace(/(\s*)<application/, `$1<uses-permission android:name="${p}" />$1<application`);
  if (!m.includes('android:scheme="change"')) {
    const act = m.search(/<activity[^>]*MainActivity/);
    if (act < 0) throw new Error("MainActivity nicht im AndroidManifest gefunden");
    const end = m.indexOf("</intent-filter>", act);
    const at = end + "</intent-filter>".length;
    m = m.slice(0, at) + `
            <!-- Change: Siri/Google/Widget-Links change://voice und change://add -->
            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="change" />
            </intent-filter>
            <meta-data android:name="android.app.shortcuts" android:resource="@xml/shortcuts" />` + m.slice(at);
  }
  if (!m.includes("ChangeWidgetProvider")) {
    m = m.replace("</application>", `    <receiver android:name=".ChangeWidgetProvider" android:exported="true" android:label="Change">
            <intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE" /></intent-filter>
            <meta-data android:name="android.appwidget.provider" android:resource="@xml/change_widget_info" />
        </receiver>
    </application>`);
  }
  // Capacitor 8: kein Neuladen der WebView bei Grössenänderung
  m = m.replace(/android:configChanges="([^"]*)"/, (a, v) => v.includes("density") ? a : `android:configChanges="${v}|density"`);
  writeFileSync(mp, m);

  // Background Runner (Wecker im Hintergrund) braucht seine Bibliothek im Gradle-Pfad
  const bg = join(root, "android/app/build.gradle");
  if (existsSync(bg)) {
    let g = rd(bg);
    if (!g.includes("background-runner")) {
      if (/flatDir\s*\{\s*dirs\s+[^\n]*\n/.test(g)) g = g.replace(/flatDir\s*\{\s*dirs\s+[^\n]*\n/, "flatDir{\n        dirs '../../node_modules/@capacitor/background-runner/android/src/main/libs', '../capacitor-cordova-android-plugins/src/main/libs', 'libs'\n");
      else g += "\nrepositories {\n    flatDir {\n        dirs '../../node_modules/@capacitor/background-runner/android/src/main/libs', 'libs'\n    }\n}\n";
      writeFileSync(bg, g);
    }
  }

  // Plugin registrieren
  const ma = join(javaDir, "MainActivity.java");
  if (existsSync(ma)) {
    let j = rd(ma);
    if (!j.includes("ChangeWidgetPlugin")) {
      if (!j.includes("import android.os.Bundle;")) j = j.replace(/(package [^;]+;\s*)/, `$1\nimport android.os.Bundle;\n`);
      if (/onCreate\s*\(/.test(j)) j = j.replace(/(onCreate\s*\([^)]*\)\s*\{)/, `$1\n        registerPlugin(ChangeWidgetPlugin.class);`);
      else j = j.replace(/(class MainActivity extends BridgeActivity\s*\{)\s*\}?/, `$1
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(ChangeWidgetPlugin.class);
        super.onCreate(savedInstanceState);
        // Capacitor 8 / Android 15+: randlos, Abstände über env(safe-area-inset-*) im CSS
        androidx.activity.EdgeToEdge.enable(this);
    }
}`);
      writeFileSync(ma, j);
    }
  } else todo.push("Android: MainActivity.java nicht gefunden – registerPlugin(ChangeWidgetPlugin.class) vor super.onCreate einfügen.");
  log("✓ Android: Widget, Kurzbefehle (Sprechen/Eintragen), change://-Links, Mikrofon und Standort eingerichtet.");
} else log("· Android-Projekt fehlt (erst `npx cap add android`).");

/* ---------------- iOS ---------------- */
const I = join(root, "ios/App");
if (existsSync(I) && !existsSync(join(root, "www/fonts"))) todo.push("⚠ Schriften fehlen: zuerst `npm install`, dann nochmal `npm run ios` – sonst sieht die App anders aus als im Link.");
if (existsSync(I)) {
  cp(join(N, "ios/App/ChangeWidgetPlugin.swift"), join(I, "App/ChangeWidgetPlugin.swift"));
  cp(join(N, "ios/App/ChangeIntents.swift"), join(I, "App/ChangeIntents.swift"));
  cp(join(N, "ios/ChangeWidget/ChangeWidget.swift"), join(I, "ChangeWidget/ChangeWidget.swift"));

  cp(join(N, "ios/App/PrivacyInfo.xcprivacy"), join(I, "App/PrivacyInfo.xcprivacy"));

  // Dateien im Xcode-Projekt dem Ziel „App“ hinzufügen (wie „Add Files…“ in Xcode)
  const pp = join(I, "App.xcodeproj/project.pbxproj");
  if (existsSync(pp)) {
    const r = pbxAdd(rd(pp), [["ChangeWidgetPlugin.swift", "Sources", "sourcecode.swift"], ["ChangeIntents.swift", "Sources", "sourcecode.swift"], ["PrivacyInfo.xcprivacy", "Resources", "text.xml"]]);
    writeFileSync(pp, r.pbx);
    if (r.missed.length) todo.push("iOS: Diese Dateien in Xcode ins Ziel „App“ ziehen: " + r.missed.join(", "));
  }

  // Hintergrund-Wecker (BackgroundRunner) beim Start registrieren
  const ad = join(I, "App/AppDelegate.swift");
  if (existsSync(ad)) {
    let a = rd(ad);
    if (!a.includes("BackgroundRunnerPlugin")) {
      a = a.replace(/import Capacitor\n/, "import Capacitor\nimport CapacitorBackgroundRunner\n");
      const m = a.match(/didFinishLaunchingWithOptions[^{]*\{/);
      if (m) { const at = a.indexOf(m[0]) + m[0].length; a = a.slice(0, at) + "\n        BackgroundRunnerPlugin.registerBackgroundTask()\n        BackgroundRunnerPlugin.handleApplicationDidFinishLaunching(launchOptions: launchOptions)" + a.slice(at); writeFileSync(ad, a); }
      else todo.push("iOS: In AppDelegate.swift BackgroundRunnerPlugin.registerBackgroundTask() eintragen (siehe Capacitor Background Runner).");
    }
  }

  // App-Icon und Startbild aus resources/
  const icDir = join(I, "App/Assets.xcassets/AppIcon.appiconset");
  if (existsSync(join(icDir, "Contents.json"))) {
    const names = [...new Set((JSON.parse(rd(join(icDir, "Contents.json"))).images || []).map(x => x.filename).filter(Boolean))];
    if (names.length === 1) copyFileSync(join(root, "resources/icon.png"), join(icDir, names[0]));
    else todo.push("iOS: App-Icon: in Xcode Assets → AppIcon resources/icon.png (1024×1024) einsetzen, oder `npm run icons`.");
  }
  const spDir = join(I, "App/Assets.xcassets/Splash.imageset");
  if (existsSync(join(spDir, "Contents.json"))) for (const x of JSON.parse(rd(join(spDir, "Contents.json"))).images || []) if (x.filename) copyFileSync(join(root, "resources/splash.png"), join(spDir, x.filename));

  const pl = join(I, "App/Info.plist");
  if (existsSync(pl)) {
    let p = rd(pl);
    const add = (k, v) => { if (!p.includes(`<key>${k}</key>`)) p = p.replace(/<\/dict>\s*<\/plist>\s*$/, `\t<key>${k}</key>\n\t<string>${v}</string>\n</dict>\n</plist>\n`); };
    add("NSMicrophoneUsageDescription", "Change nutzt das Mikrofon, damit du mit deinem Coach sprechen kannst.");
    add("NSSpeechRecognitionUsageDescription", "Change wandelt deine Sprache in Text um. Es werden keine Aufnahmen gespeichert.");
    add("NSLocationWhenInUseUsageDescription", "Change zeigt dir mit deinem Standort Essen in der Nähe. Er wird nicht gespeichert.");
    add("NSCameraUsageDescription", "Change nutzt die Kamera für Essensfotos und Videos deiner Technik.");
    add("NSPhotoLibraryUsageDescription", "Change liest Fotos und Videos, die du auswählst.");
    const raw = (k, xml) => { if (!p.includes(`<key>${k}</key>`)) p = p.replace(/<\/dict>\s*<\/plist>\s*$/, `\t<key>${k}</key>\n\t${xml}\n</dict>\n</plist>\n`); };
    raw("ITSAppUsesNonExemptEncryption", "<false/>");
    raw("BGTaskSchedulerPermittedIdentifiers", "<array>\n\t\t<string>ch.kompass.lifecoach.alarm</string>\n\t</array>");
    raw("UIBackgroundModes", "<array>\n\t\t<string>fetch</string>\n\t\t<string>processing</string>\n\t</array>");
    raw("CFBundleLocalizations", "<array>\n\t\t<string>de</string>\n\t\t<string>en</string>\n\t\t<string>fr</string>\n\t\t<string>it</string>\n\t</array>");
    add("CFBundleDisplayName", "Change");
    raw("UIViewControllerBasedStatusBarAppearance", "<true/>");
    if (!p.includes("<string>change</string>")) p = p.replace(/<\/dict>\s*<\/plist>\s*$/, `\t<key>CFBundleURLTypes</key>\n\t<array>\n\t\t<dict>\n\t\t\t<key>CFBundleURLName</key>\n\t\t\t<string>${PKG}</string>\n\t\t\t<key>CFBundleURLSchemes</key>\n\t\t\t<array>\n\t\t\t\t<string>change</string>\n\t\t\t</array>\n\t\t</dict>\n\t</array>\n</dict>\n</plist>\n`);
    writeFileSync(pl, p);
  }
  const sb = join(I, "App/Base.lproj/Main.storyboard");
  if (existsSync(sb)) {
    let t = rd(sb);
    if (!t.includes("ChangeViewController")) { t = t.replace(/customClass="CAPBridgeViewController" customModule="Capacitor"/, 'customClass="ChangeViewController" customModule="App" customModuleProvider="target"'); writeFileSync(sb, t); }
  }
  log("✓ iOS: Dateien kopiert, Info.plist (Mikrofon, Sprache, Standort, Kamera, change://) und Storyboard angepasst.");
  todo.push(
    "iOS in Xcode (einmalig, ca. 5 Minuten – Details in APP-STORE.md):",
    "  1. Ziel „App“ → Signing & Capabilities → dein Team wählen.",
    "  2. File → New → Target → Widget Extension, Name „ChangeWidget“, ohne Live Activity/Configuration. Die erzeugte Swift-Datei löschen und ios/App/ChangeWidget/ChangeWidget.swift hinzufügen (Ziel „ChangeWidget“).",
    "  3. Bei beiden Zielen (App und ChangeWidget): + Capability → App Groups → group.ch.kompass.lifecoach.",
    "  4. Auf dem iPhone starten (▶). Siri: „Hey Siri, Change Coach“. Widget: Homescreen lange drücken → + → Change.");
} else log("· iOS-Projekt fehlt (erst `npx cap add ios`, nur auf dem Mac).");

if (todo.length) log("\nNoch von Hand:\n" + todo.join("\n"));

/* Fügt Dateien wie „Add Files to App“ ins Xcode-Projekt ein. Anker: AppDelegate.swift (Quellen) und Assets.xcassets (Ressourcen). */
function pbxAdd(pbx, files) {
  const id = () => randomBytes(12).toString("hex").toUpperCase();
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const ref = (pbx.match(/([0-9A-F]{24}) \/\* AppDelegate\.swift \*\/ = \{isa = PBXFileReference/) || [])[1];
  const anchor = { Sources: (pbx.match(/([0-9A-F]{24}) \/\* AppDelegate\.swift in Sources \*\/ = \{isa = PBXBuildFile/) || [])[1], Resources: (pbx.match(/([0-9A-F]{24}) \/\* Assets\.xcassets in Resources \*\/ = \{isa = PBXBuildFile/) || [])[1] };
  const missed = [];
  for (const [name, phase, type] of files) {
    if (pbx.includes(`/* ${name} */ = {isa = PBXFileReference`)) continue;
    const grp = ref && pbx.match(new RegExp("(\\t+)" + ref + " \\/\\* AppDelegate\\.swift \\*\\/,\\n"));
    const ph = anchor[phase] && pbx.match(new RegExp("(\\t+)" + anchor[phase] + " \\/\\* " + esc(phase === "Sources" ? "AppDelegate.swift" : "Assets.xcassets") + " in " + phase + " \\*\\/,\\n"));
    if (!grp || !ph || !pbx.includes("/* Begin PBXFileReference section */\n") || !pbx.includes("/* Begin PBXBuildFile section */\n")) { missed.push(name); continue; }
    const fr = id(), bf = id();
    pbx = pbx.replace("/* Begin PBXFileReference section */\n", `/* Begin PBXFileReference section */\n\t\t${fr} /* ${name} */ = {isa = PBXFileReference; lastKnownFileType = ${type}; path = ${name}; sourceTree = "<group>"; };\n`);
    pbx = pbx.replace("/* Begin PBXBuildFile section */\n", `/* Begin PBXBuildFile section */\n\t\t${bf} /* ${name} in ${phase} */ = {isa = PBXBuildFile; fileRef = ${fr} /* ${name} */; };\n`);
    pbx = pbx.replace(grp[0], grp[0] + `${grp[1]}${fr} /* ${name} */,\n`);
    pbx = pbx.replace(ph[0], ph[0] + `${ph[1]}${bf} /* ${name} in ${phase} */,\n`);
  }
  return { pbx, missed };
}
