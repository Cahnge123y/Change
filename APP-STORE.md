# Change im Apple App Store – Schritt für Schritt

Dieses Paket ist die iPhone-App von Change. Sie hat **genau den gleichen Code, das gleiche Design und die gleichen Funktionen** wie der Link in Claude (Version 49). Zusätzlich gibt es in der App echte Mitteilungen, Siri-Befehle und ein Widget.

## Was schon fertig ist

- **Gleiches Aussehen:** Farben, Bilder und Animationen sind identisch. Die drei Schriften (Figtree, Bricolage Grotesque, IBM Plex Mono) werden bei `npm install` mitgeliefert. Sie werden lokal geladen, nicht von Google.
- **Daten nur auf dem Gerät:** Alle Einträge liegen im App-Speicher des iPhones (UserDefaults über Capacitor Preferences). Sie sind im iPhone-Backup bzw. in iCloud-Backup enthalten. Es gibt kein Konto und keinen Login.
  - Nur wenn die Person den Coach bzw. eine KI-Funktion benutzt, geht diese eine Frage (Text/Foto) an **deinen** KI-Server und die Antwort kommt zurück. Der Server speichert die Inhalte nicht.
  - Freiwillig und nur auf Wunsch: Geräte-Sync (Ende-zu-Ende verschlüsselt), Challenge-Rangliste mit Freunden (Name + Punkte), Rückmeldungen an dich.
- **Apple-Pflichtteile:** Datenschutz-Manifest (`PrivacyInfo.xcprivacy`), alle Berechtigungstexte (Mikrofon, Spracherkennung, Kamera, Fotos, Standort), Verschlüsselungs-Angabe, App-Icon, Startbild und Sprachen (DE/EN/FR/IT).
- **iPhone-Funktionen:**
  - Mitteilungen nach deinem Tagesplan.
  - Siri: „Hey Siri, Change Coach“, „Hey Siri, in Change eintragen“.
  - Widget.
  - Wecker mit Arbeitsweg im Hintergrund.
- **Käufe:** In der iPhone-App werden nie Web-Zahlungslinks gezeigt (Apple-Regel 3.1.1). Extras laufen nur über Apple (RevenueCat, siehe SHOP.md). Für die erste Einreichung empfohlen: `shop.enabled: false`, dann ist alles gratis.
- **Getestet:** Die komplette App wurde im iPhone-App-Modus automatisch durchgeklickt: 308 Knöpfe und 35 Formulare, ohne Fehler. Kontaktiert wurde nur der KI-Server, die Daten lagen im Gerätespeicher (`npm run test:iphone`).

## Was du brauchst

1. **Mac mit Xcode 26 oder neuer** (aus dem Mac App Store) und **Node.js 22+** (nodejs.org). Ohne Mac geht es nur über einen Cloud-Mac (z. B. MacinCloud) oder eine Person mit Mac.
2. **Apple Developer Program**: 99 USD pro Jahr, developer.apple.com/programs.
   - Unter 18: Das Konto muss eine erwachsene Person (z. B. Eltern) eröffnen. Du bleibst die Entwicklerin.
3. **KI-Server** für Coach, Foto-Kalorien, Rezepte, Video-Analyse usw.:
   - Im Link übernimmt das Claude. In der App braucht es deinen eigenen Server mit Anthropic-API-Schlüssel (Anleitung: `server/README.md`, Cloudflare, ca. 15 Minuten).
   - Kosten: je nach Nutzung, pro Coach-Nachricht wenige Rappen.
   - **Ohne Server funktioniert alles andere, aber der Coach ist ausgeschaltet.**
4. **Datenschutzerklärung als Webseite** (z. B. PRIVACY.md auf GitHub Pages) und eine Support-E-Mail.

## Schritt 1 – Einstellungen (www/config.js)

```js
aiUrl: "https://dein-server.workers.dev",   // aus server/README.md
aiToken: "dein-geheimes-wort",
privacyContact: "deine@email.ch",
operator: { name: "Dein Name", address: "Ort, Land", email: "deine@email.ch" },
shop: { enabled: false, ... }
```

## Schritt 2 – Projekt auf dem Mac erstellen

Im Terminal im entpackten Ordner:

```
npm install
npm run ios
```

Das baut die App, erstellt das Xcode-Projekt und richtet alles automatisch ein: Siri, Mitteilungen, Datenschutz-Manifest, Icon, Berechtigungen und Hintergrund-Wecker. Danach öffnet sich Xcode.

Das Projekt nutzt Capacitor 8 mit Swift Package Manager, CocoaPods ist nicht nötig. Die App läuft ab iOS 15. Siri-Befehle gibt es ab iOS 16.

## Schritt 3 – In Xcode (einmalig, ca. 5 Minuten)

1. Links auf **App** klicken → Ziel **App** → **Signing & Capabilities** → **Team** wählen (dein Developer-Konto).
2. **Widget:** File → New → Target → **Widget Extension** → Name `ChangeWidget` (Haken bei „Live Activity“ und „Configuration Intent“ weg) → Finish.
   - Die neu erzeugte Datei `ChangeWidget.swift` im Ordner ChangeWidget löschen.
   - Dann `ios/App/ChangeWidget/ChangeWidget.swift` ins Ziel „ChangeWidget“ ziehen.
3. Bei **beiden** Zielen (App und ChangeWidget): **+ Capability** → **App Groups** → `group.ch.kompass.lifecoach` anhaken.
4. iPhone per Kabel anschliessen, oben das iPhone wählen, ▶ drücken. Die App startet auf deinem Handy.

**Kurz prüfen:**
- Sieht die App gleich aus wie im Link?
- Funktioniert der Coach?
- Kommt unter Ich → Mitteilungen die Test-Erinnerung?
- Funktioniert „Hey Siri, Change Coach“?
- Lässt sich das Widget hinzufügen?

## Schritt 4 – App Store Connect

appstoreconnect.apple.com → **Meine Apps → +**:

- **Name:** z. B. „Change – You can do it“ (muss frei sein). **Bundle-ID:** `ch.kompass.lifecoach`. **SKU:** `change-1`.
- **Kategorie:** Gesundheit und Fitness (zweite: Lifestyle).
- **Altersfreigabe:** Fragebogen ehrlich ausfüllen. Gesundheitsinfos ja, keine medizinische Behandlung, KI-Chat ja.
- **App-Datenschutz („Nutrition Label“):**
  - Tracking: **Nein**.
  - Erhobene Daten: **Andere Nutzerinhalte**. Zweck „App-Funktionalität“, nicht mit der Person verknüpft. Das sind die Coach-Fragen, die an den KI-Server gehen.
  - Falls du Rückmeldungen mit E-Mail erlaubst: zusätzlich **E-Mail-Adresse** für „Kundensupport“.
  - Gesundheitsdaten bleiben auf dem Gerät und gelten daher nicht als „erhoben“.
- **Datenschutz-URL** und **Support-URL** eintragen.
- **Screenshots:**
  - iPhone 6,9″ (1320 × 2868), 3 bis 10 Stück. Am einfachsten im Simulator „iPhone 16 Pro Max“ mit ⌘S.
  - Gute Motive: Heute-Plan, Coach-Chat, Training, Essen mit Kalorien, Flamme/Challenges.
- **Hinweise für die Prüfung (App Review Notes):**
  > Kein Login nötig. Alle Daten bleiben auf dem Gerät. Der Coach ist eine KI (Hinweis im Chat). Change ist kein Medizinprodukt und gibt keine Diagnosen. Siri: „Hey Siri, Change Coach“. Mitteilungen: Ich → Mitteilungen → Test-Erinnerung.

## Schritt 5 – Hochladen und einreichen

1. In Xcode oben **Any iOS Device (arm64)** wählen → **Product → Archive**.
2. **Distribute App → App Store Connect → Upload**.
3. In App Store Connect zuerst **TestFlight**: Lade dich und Freunde zum Testen ein. Läuft alles, dann unter der Version den Build wählen → **Zur Prüfung einreichen**.
4. Die Prüfung dauert meist 1 bis 3 Tage.

## Neue Version später

Code ändern (oder neue Version von Claude holen) und dann:

```
npm run ios
```

In Xcode die Versionsnummer erhöhen (General → Version / Build), danach Archive → Upload.

## Häufige Ablehnungsgründe und was schon vorbereitet ist

| Apple-Regel | Stand in Change |
|---|---|
| 1.4.1 Gesundheit | Hinweis „keine ärztliche Beratung“, Quellen unter „Wissenschaft hinter Change“ |
| 2.1 Funktioniert nicht | Ohne KI-Server ist der Coach aus. Darum vor dem Einreichen den Server einrichten. |
| 4.2 Nur eine Webseite | Echte iPhone-Funktionen: Mitteilungen, Siri, Widget, Wecker im Hintergrund |
| 5.1.1 Datenschutz | Kein Konto, Daten lokal, Datenschutz-Manifest, Datenschutzerklärung |
| 3.1.1 Käufe | Keine Web-Zahlungslinks in der iPhone-App |
| Impressum/Anbieter | `operator` in config.js ausfüllen |
