# Change – You can do it · als Handy-App (iOS & Android)

> **App Store (iPhone):** [APP-STORE.md](APP-STORE.md) · **Google Play (Android):** [PLAY-STORE.md](PLAY-STORE.md)

Dieses Projekt macht aus „Change“ eine echte App. Es gibt drei Wege, vom schnellsten zum aufwändigsten.

| Weg | Dauer | Kosten | Ergebnis |
|---|---|---|---|
| **A. Web-App (PWA)** | ca. 10 min | gratis | Icon auf dem Home-Bildschirm (iPhone & Android), funktioniert offline |
| **B. Android-App (APK)** | ca. 20 min | gratis | Installierbare Android-App mit Erinnerungen |
| **C. App Store / Play Store** | 1–3 Tage | Apple 99 $/Jahr, Google 25 $ einmalig | Offizielle Apps in den Stores |

Für alle Wege brauchst du ein kostenloses Konto bei **GitHub** (github.com).

---

## Schritt 0: Projekt auf GitHub hochladen

1. Auf github.com einloggen → oben rechts **+** → **New repository** → Name `kompass` → **Create**.
2. Auf der leeren Repo-Seite **„uploading an existing file“** antippen.
3. Den **Inhalt** dieses Ordners hineinziehen (alle Dateien und Ordner, auch `.github`) → **Commit changes**.
   Tipp: Am Computer geht das am einfachsten. Der Ordner `.github` ist auf manchen Geräten versteckt.

## A. Web-App (iPhone und Android, sofort)

1. Im Repo: **Settings → Pages → Source: GitHub Actions**.
2. **Actions**-Tab → „Web-App veröffentlichen“ → **Run workflow**. Nach ca. 1 Minute steht dort die Adresse, z. B. `https://deinname.github.io/kompass/`.
3. Adresse auf dem Handy öffnen:
   - **iPhone (Safari):** Teilen → **Zum Home-Bildschirm**
   - **Android (Chrome):** Menü ⋮ → **App installieren**

Kompass startet dann wie eine App, im Vollbild und ohne Browserleiste.
Erinnerungen per Push gibt es nur bei Weg B und C.

## B. Android-App (APK)

1. Nach dem Hochladen baut GitHub die App automatisch: **Actions → „Android-App bauen“**. Das dauert ca. 8 Minuten.
2. Im fertigen Lauf unten bei **Artifacts** → **Kompass-Android** herunterladen und entpacken → `app-debug.apk`.
3. Datei aufs Android-Handy schicken und öffnen. Einmalig „Installation aus unbekannten Quellen“ erlauben.

Die App fragt beim ersten Start, ob sie Erinnerungen senden darf, zum Beispiel für Training, Losgehen, Termine, Runterfahren und den Lagebericht am Morgen.

## C. Offizielle Apps im App Store und Play Store

Dafür braucht es:
- **iPhone:** einen Mac mit Xcode und ein Apple-Developer-Konto (99 $/Jahr).
  Ohne Mac geht es über einen Cloud-Dienst wie **Codemagic** oder **Ionic Appflow**, die iOS-Apps für dich bauen und zu TestFlight hochladen.
- **Android:** ein Google-Play-Konto (25 $ einmalig).

Am Mac:
```bash
npm install
npm run icons        # App-Icons aus resources/icon.png erzeugen
npm run ios          # erstellt das iOS-Projekt und öffnet Xcode
```
In Xcode unter **Info** diese Einträge ergänzen (Essensfotos, Scan, The Look und Standort):
- `NSCameraUsageDescription`: „Kompass nutzt die Kamera für Essensfotos, Prüfungsscans und Stilberatung.“
- `NSPhotoLibraryUsageDescription`: „Kompass liest Fotos, die du auswählst.“
- `NSLocationWhenInUseUsageDescription`: „Change zeigt dir mit deinem Standort Essen in der Nähe. Er wird nicht gespeichert.“

Für Android in `android/app/src/main/AndroidManifest.xml` vor `<application>` ergänzen (für „Standort verwenden“):
```xml
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
```

Für „Mit dem Coach sprechen“ zusätzlich:
- `NSMicrophoneUsageDescription`: „Change nutzt das Mikrofon, damit du mit deinem Coach sprechen kannst.“
- `NSSpeechRecognitionUsageDescription`: „Change wandelt deine Sprache in Text um. Es werden keine Aufnahmen gespeichert.“
- Unter **Info → URL Types** ein URL-Schema `change` anlegen (damit der Siri-Kurzbefehl `change://voice` die App im Gesprächsmodus öffnet).

Android (`AndroidManifest.xml`): `<uses-permission android:name="android.permission.RECORD_AUDIO" />` und in der Activity einen Intent-Filter für das Schema `change`.

Dann unter **Signing & Capabilities** dein Team wählen → **Product → Archive** → zu App Store Connect hochladen.

Für Android mit Android Studio: `npm install && npm run android` → **Build → Generate Signed App Bundle** → im Play Console hochladen.

---

## Siri, Google Assistant & Widget

**In der Handy-App funktioniert das ohne Einrichtung durch die Nutzer:**
- iPhone: „Hey Siri, Change Coach“ (Coach hört sofort zu) und „Hey Siri, in Change eintragen“ (Siri fragt „Was soll ich eintragen?“, z. B. „8000 Schritte“). Die Sätze kennt Siri direkt nach der Installation (App Shortcuts, iOS 16+).
- Widget (iPhone & Android): Flamme, heutiges Training, Kalorien, Knöpfe „Sprechen“ und „Eintragen“.
- Android: „Hey Google, öffne Change“; App-Icon lange drücken → „Sprechen“/„Eintragen“ (auch als Knopf auf den Homescreen ziehbar).

Für dich als Entwicklerin: `npm run android` bzw. `npm run ios` führt `tools/native-setup.mjs` automatisch aus (Dateien aus `native/` kopieren, Manifest/Info.plist anpassen). Android ist danach fertig. Auf dem Mac in Xcode einmalig: Widget-Ziel anlegen und App Group `group.ch.kompass.lifecoach` setzen – das Skript zeigt die 5 Schritte an.

**Im Link (claude.ai) und in der Web-App** gibt es unter **Ich → Siri & Widget** eine Schritt-für-Schritt-Anleitung passend zum Gerät, mit Knöpfen zum Kopieren, Öffnen und Testen (Kurzbefehl „Change Coach“ + Kurzbefehle-Widget).

---

## Der Coach und die KI-Funktionen

Auf claude.ai laufen Coach, Foto-Analyse, Rezepte, Kurztests, Vortrags-Feedback und The Look automatisch.
In der eigenen App braucht es dafür einen kleinen KI-Server. Die Anleitung steht in **`server/README.md`** und dauert ca. 10 Minuten.
Danach trägst du Adresse und Passwort in **`www/config.js`** ein.

Ohne Server funktioniert alles andere trotzdem: Tagesplan, Training, Kalender, Ziele, Rezepte, Einkaufsliste, Fortschritt, Zyklus und so weiter.


## Wetter und smarter Wecker

- **Wetter oben rechts:** Kommt live von Open-Meteo (gratis, ohne Konto) für den Ort aus deinem Profil. Auf der Startseite steht eine Wetterkarte mit Tipps, zum Beispiel „Regen ab 16:00 – Schirm mitnehmen“. Bei Regen siehst du den Hinweis auch beim Losgehen.
- **Smarter Wecker** (Profil → Orte & Weg → „Smarter Wecker“): Kompass rechnet rückwärts: Beginn (Arbeit, Schule oder früher Termin) − Puffer − Weg − Zeit fürs Fertigmachen = Weckzeit. Die Bettzeit am Vorabend passt sich automatisch an.
- **Vorstellen bei Verspätung:**
  - **ÖV (Schweiz):** Fahrplan und Verspätungen kommen live von transport.opendata.ch, ohne Konto.
  - **Auto:** Stau-Daten kommen von TomTom über deinen KI-Server. Dafür einen Gratis-Schlüssel auf developer.tomtom.com holen und beim Worker als `TOMTOM_KEY` eintragen.
  - **Schnee oder starker Regen:** Bei Auto, Velo und zu Fuss rechnet Kompass automatisch mehr Zeit ein.
  - Eine Hintergrund-Prüfung schaut in den 3 Stunden vor dem Wecker etwa alle 15 Minuten nach und stellt den Wecker vor, wenn es länger dauert.
- **Ehrlich gesagt:** Auf Android läuft die Hintergrund-Prüfung zuverlässig. Auf dem iPhone entscheidet das System selbst, wann Apps im Hintergrund laufen dürfen, deshalb kann die Prüfung dort ausfallen. Der Wecker ist eine Mitteilung mit Ton. Er klingelt nicht wie der eingebaute Wecker, wenn das Handy stumm ist oder ein Fokus aktiv ist. Stell für wichtige Tage zur Sicherheit einen normalen Wecker als Backup. (Ab iOS 26 erlaubt Apple echte Wecker für Apps über „AlarmKit“. Das wäre ein nächster Ausbauschritt, braucht aber eigenen Swift-Code.)

## Gut zu wissen

- **Deine Daten bleiben auf dem Handy.** Es gibt keine Synchronisierung zwischen Geräten und kein Konto. Wer das Handy wechselt, beginnt neu. Eine Sync-Funktion wäre ein möglicher nächster Schritt.
- **Was in der App anders ist als auf claude.ai:** Die Daten werden lokal gespeichert statt in deinem Claude-Konto, und die KI läuft über deinen eigenen Server.
- **Gesundheitsdaten automatisch** aus Apple Health bzw. Google Health Connect einzulesen ist mit einem Zusatz-Plugin möglich, aber noch nicht eingebaut.
- **Datensicherung:** Unter Ich → Datenschutz & deine Daten kannst du exportieren, importieren und alles löschen. Das ist praktisch beim Handywechsel.

## Neu in Version 2

- **Schnell-Eingabe auf „Heute“ und im Coach:** Du sagst oder tippst „Morgen 14 Uhr Präsentation Bio“, „Pasta zum Mittag gegessen“, „62,5 kg“ oder „Milch und Brot kaufen“. Die App zeigt, was sie erkannt hat, und trägt es nach einem Tipp ein. Das funktioniert auch ohne Internet und ohne KI-Kosten. Spracheingabe gibt es, wo das Handy sie anbietet.
- **„Jetzt dran“:** Oben auf „Heute“ steht, was gerade ansteht und was als Nächstes kommt.
- **Wochenrückblick für Lebensziele:** Liegst du hinter deinem Plan, schlägt die App vor, wann du aufholst, und plant es auf Wunsch ein.
- **Einrichtung beim ersten Start:** Einwilligung, Bereiche wählen, Farbe, Ton.
- **Shop mit Extras** (The Look, Periodentracker, Lern-Turbo, Statistik Pro, Change Plus), siehe **`SHOP.md`**. Solange er nicht eingeschaltet ist, ist alles frei.
- **Datenschutz:** Einwilligung, Erklärung in einfachen Worten, Export, Import und Löschen. Die Vorlage für den Store findest du in **`PRIVACY.md`**.
- **Wissenschaft hinter Change:** Unter Ich steht, wie die App rechnet, mit Quellen.
- **Sicherer KI-Server:** Limits pro Gerät und Tag, Gesamtlimit, Herkunftsprüfung, Lizenz-Codes. Siehe **`server/README.md`**.

## Mehrsprachig (Deutsch, English, Français, Italiano)
- Die App startet in der Sprache des Handys. Umstellen kannst du bei der Einrichtung oder unter **Ich → Design & Ton → Sprache**.
- Die Texte stehen in `src/app/293-i18n-data.js`. Die Übersetzungs-Ebene ist `294-sprache.js`. Der Coach antwortet in der gewählten Sprache. Die Schnell-Eingabe versteht alle vier Sprachen (`295-eingabe-mehrsprachig.js`).
- Neue deutsche Texte erscheinen in anderen Sprachen zunächst auf Deutsch. `tools/i18n-check.cjs` listet solche Stellen auf.

## Für Entwicklerinnen und Entwickler

```
src/shell.html        Aufbau, Design, Start-Animation, Farben, Ton
src/app/*.js          App-Logik in Modulen (000-start … 990-boot), nach Nummer zusammengesetzt
src/pwa-head.html     Kopf für die Web-/Handy-App
tools/build.mjs       baut www/index.html (App) und dist/change.html (Einzeldatei, z. B. claude.ai)
tests/                automatische Browser-Tests (Playwright)
www/native.js         Brücke zum Handy: Speicher, KI-Server, Erinnerungen, Käufe
server/worker.js      KI- und Lizenz-Server (Cloudflare Worker)
```

- Ändern: Dateien in `src/` bearbeiten, dann `npm run build`. **`www/index.html` nicht von Hand ändern**, die Datei wird bei jedem Build überschrieben.
- Testen: `npm install --no-save playwright && npx playwright install chromium && npm test`.
  Die Tests prüfen unter anderem die Schnell-Eingabe, Shop, Einrichtung, Datenschutz, das Speichern nach dem Neuladen und klicken alle Knöpfe und Formulare durch.
- Auf GitHub laufen die Tests bei jedem Push automatisch (**Actions → Tests**).
