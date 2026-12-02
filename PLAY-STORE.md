# Change bei Google Play – Schritt für Schritt

Die Android-App hat **den gleichen Code, das gleiche Design und die gleichen Funktionen** wie der Link in Claude (Version 49). Dazu kommen echte Mitteilungen, ein Widget und App-Kurzbefehle („Sprechen“, „Eintragen“).

**Gute Nachricht: Für Android brauchst du keinen Mac und nicht einmal einen eigenen Computer.** GitHub baut die App für dich.

## Was schon fertig ist

- **Gleiches Aussehen:** Die Schriften werden beim Bauen automatisch mitgeliefert.
- **Daten nur auf dem Handy:** Alles liegt im App-Speicher des Geräts. Es gibt kein Konto, und die Daten sind im Android-Backup enthalten. Nur Coach-Fragen gehen an deinen KI-Server, gespeichert werden sie dort nicht.
- **Aktuelle Google-Regeln:**
  - Capacitor 8 mit **Ziel-API 36 (Android 16)**. Pflicht für neue Apps seit 31. August 2026.
  - Randlose Darstellung (Android 15+).
  - Mitteilungs-Berechtigung (Android 13+).
- **Alles eingebaut:** Widget, Kurzbefehle, change://-Links, Mikrofon, Standort, Wecker im Hintergrund, Icon und Startbild.
- **Automatischer Bau:** Bei jeder Änderung baut GitHub eine **Test-App (APK)** und, sobald der Schlüssel eingerichtet ist, das **Google-Play-Paket (AAB)**. Die Versionsnummer zählt automatisch hoch.

## Was du brauchst

1. **GitHub-Konto** (gratis). Lade den Ordner als *privates* Repository hoch.
2. **Google-Play-Entwicklerkonto:** einmalig 25 USD, play.google.com/console.
   - Du musst **mindestens 18 Jahre** alt sein. Sonst eröffnen deine Eltern das Konto.
3. **KI-Server** wie beim iPhone (`server/README.md`), dann `aiUrl`/`aiToken` in `www/config.js` eintragen. Ohne Server funktioniert alles ausser dem Coach.
4. **Datenschutzerklärung als Webseite** (z. B. PRIVACY.md über GitHub Pages) und Support-E-Mail. In `www/config.js` auch `operator` und `privacyContact` ausfüllen.

## Schritt 1 – Test-App aufs eigene Handy

1. Ordner auf GitHub hochladen.
2. GitHub → **Actions** → „Android-App bauen“ läuft automatisch (ca. 10 Minuten).
3. Unten bei **Artifacts** → **Change-zum-Testen** herunterladen und entpacken. Die Datei `app-debug.apk` aufs Handy laden und öffnen.
   - Android fragt, ob Installationen aus dieser Quelle erlaubt sind → erlauben.
4. Testen: Sieht alles gleich aus? Kommen Mitteilungen (Ich → Mitteilungen → Test-Erinnerung)? Funktioniert das Widget (Homescreen lange drücken → Widgets → Change)?

## Schritt 2 – Upload-Schlüssel (einmalig)

Google Play verlangt, dass die App „unterschrieben“ ist.

1. GitHub → Actions → **„Android-Schlüssel erstellen“** → **Run workflow** → ein Passwort ausdenken und eingeben (gut merken!).
2. Beim fertigen Lauf das Artifact **Upload-Schluessel** herunterladen und **sicher aufbewahren**: Passwort-Manager oder USB-Stick, nicht verlieren.
3. GitHub → Settings → **Secrets and variables → Actions** → **New repository secret**, vier Stück:
   - `ANDROID_KEYSTORE_BASE64` = Inhalt der Datei `upload.jks.base64.txt`
   - `ANDROID_KEYSTORE_PASSWORD` = dein Passwort
   - `ANDROID_KEY_ALIAS` = `change`
   - `ANDROID_KEY_PASSWORD` = dein Passwort
4. Den Lauf „Android-Schlüssel erstellen“ danach löschen (⋯ → Delete workflow run).
5. Ab jetzt liefert jeder Bau zusätzlich **Change-fuer-Google-Play** (`app-release.aab`).

> Verlierst du den Schlüssel, ist das nicht schlimm. Google verwaltet den eigentlichen App-Schlüssel („Play App Signing“), und den Upload-Schlüssel kann der Google-Support zurücksetzen.

## Schritt 3 – App in der Play Console anlegen

play.google.com/console → **App erstellen**:

- **Name:** „Change – You can do it“. Standardsprache Deutsch. App, kostenlos.
- **App-Einrichtung (Dashboard), alles ausfüllen:**
  - **Datenschutzerklärung:** URL eintragen.
  - **App-Zugriff:** „Alle Funktionen ohne besonderen Zugriff verfügbar“ (kein Login).
  - **Werbung:** Nein.
  - **Einstufung des Inhalts:** Fragebogen ausfüllen (Kategorie „Alle anderen App-Typen“, ehrlich antworten).
  - **Zielgruppe:** 13+ oder 16+ wählen. Bei „unter 13“ gelten strenge Familien-Regeln.
  - **Datensicherheit:**
    - Daten erhoben: **Ja**, und zwar nur „Andere nutzergenerierte Inhalte“ (Coach-Fragen) und „Fotos“ (wenn man ein Essensfoto analysieren lässt).
    - Für beide: **nur kurzfristig verarbeitet** (ephemeral), **nicht geteilt**, **verschlüsselt übertragen**, Zweck **App-Funktionen**.
    - Gesundheits- und Fitnessdaten bleiben auf dem Gerät, sie werden nicht erhoben.
    - Falls du Rückmeldungen mit E-Mail zulässt: zusätzlich „E-Mail-Adresse“, optional.
    - Löschung: „Daten werden nicht gespeichert“ bzw. in der App unter Ich → Datenschutz löschbar.
  - **Gesundheits-Apps:** Erklärung ausfüllen. „Fitness / Ernährung / Schlaf“, **kein Medizinprodukt**.
  - **Berechtigungen:** Für „Exakte Wecker“ angeben: „Wecker und Erinnerungen zur vom Nutzer geplanten Zeit“.
- **Store-Eintrag:**
  - Kurzbeschreibung (80 Zeichen), z. B. „Dein Coach plant deinen Tag: Training, Essen, Schlaf – ohne viel Nachdenken.“
  - Lange Beschreibung.
  - App-Symbol 512×512: `resources/icon.png` verkleinern.
  - Funktionsgrafik 1024×500.
  - Mindestens 2 Handy-Screenshots, am besten von der Test-App.

## Schritt 4 – Geschlossener Test (Pflicht für neue private Konten)

Neue **private** Entwicklerkonten müssen die App zuerst **mit mindestens 12 Testerinnen und Testern 14 Tage lang** geschlossen testen. Erst danach lässt Google „Produktion“ zu.

1. **Testen → Geschlossener Test → Track erstellen** → Tester per E-Mail-Liste hinzufügen (Freundinnen, Familie, Team; Gmail-Adressen).
2. **Neuen Release erstellen** → `app-release.aab` hochladen → Versionshinweis → **Überprüfen → Einführen**.
3. Den Test-Link an alle schicken. Wichtig: Alle müssen **beitreten, die App installieren und 14 Tage lang dabei bleiben**.
4. Nach 14 Tagen im Dashboard **Zugriff auf Produktion beantragen** (ein paar Fragen zum Test beantworten).
5. **Produktion → Neuer Release** → gleiches AAB → **Zur Überprüfung senden**. Die Prüfung dauert meist ein paar Tage.

Konten von Organisationen (mit D-U-N-S-Nummer) haben diese 14-Tage-Pflicht nicht.

## Neue Version später

Änderungen auf GitHub hochladen. GitHub baut automatisch ein neues `app-release.aab` mit höherer Versionsnummer. In der Play Console → Produktion → Neuer Release → hochladen.

## Alternative: auf dem eigenen Computer bauen

Android Studio (Windows/Mac/Linux) und Node.js 22 installieren, dann im Ordner:

```
npm install
npm run android
```

Android Studio öffnet sich → **Build → Generate Signed App Bundle**.

## Häufige Ablehnungsgründe und was schon vorbereitet ist

| Google-Regel | Stand in Change |
|---|---|
| Ziel-API 36 | Capacitor 8, targetSdk 36 |
| Datensicherheit muss stimmen | Daten lokal, Angaben oben übernehmen |
| Gesundheit / irreführende Aussagen | Hinweis „keine ärztliche Beratung“, Quellen in der App |
| Funktioniert nicht | KI-Server vor dem Einreichen einrichten |
| Käufe | Nur über Google Play (RevenueCat), `shop.enabled: false` für den Start |
