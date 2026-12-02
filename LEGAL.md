# Rechts-Check Change (Stand: Oktober 2026)

> Keine Rechtsberatung. Diese Übersicht zeigt, was in der App bereits umgesetzt ist und was du vor dem Start noch tun musst. Lass sie vor dem Verkauf von einer Fachperson prüfen. Viele Kantone und Hochschulen bieten günstige Startup-Beratung an.

Ampel: ✅ in der App umgesetzt · 🟡 von dir zu erledigen · 🔴 Risiko, vor dem Store-Start klären

## 1. Datenschutz (Schweiz: revDSG · EU: DSGVO)
- ✅ **Gesundheitsdaten nur mit ausdrücklicher Einwilligung** (Art. 9 DSGVO, Art. 6 Abs. 7 revDSG). Abfrage beim ersten Start, bei bestehenden Nutzern einmalig nachgeholt.
- ✅ **Altersgrenze 16** oder Einverständnis der Eltern (Art. 8 DSGVO, in den EU-Ländern 13–16 Jahre). In der Schweiz zählt die Urteilsfähigkeit.
- ✅ **Datensparsamkeit:**
  - Daten liegen auf dem Gerät.
  - Sync ist Ende-zu-Ende verschlüsselt.
  - Der Server speichert keine Gesundheitsinhalte. Gespeichert werden nur: verschlüsselte Sync-Kopien (freiwillig), Challenge-Spitzname + Punkte (freiwillig), Rückmeldungen mit optionaler E-Mail (freiwillig, max. 400 Tage).
  - Keine Werbung, kein Tracking, keine Analyse-Dienste.
- ✅ **Betroffenenrechte direkt in der App:** Export (Auskunft und Datenübertragbarkeit), Import, Löschen.
- ✅ **Keine Cookies oder Tracker, nur technisch nötiger Gerätespeicher.** Deshalb braucht es kein Cookie-Banner.
- ✅ **Keine Google Fonts von Google-Servern** in der eigenen App (vgl. LG München I, 3 O 17493/20). Die Schriften werden beim Build lokal mitgeliefert.
- ✅ **Datenschutzerklärung** in der App und als `PRIVACY.md` – ergänzt um Standort (OpenStreetMap), Challenges, Rückmeldungen, Budget und Wettkampf-Suche (Audit v41).
- ✅ **Standort nur nach aktivem Einschalten**, gerundet auf ca. 100 m an OpenStreetMap, Quelle „© OpenStreetMap-Mitwirkende“ angezeigt (ODbL).
- 🟡 **Overpass-Nutzungsregeln:** Der öffentliche Server ist für kleine Nutzung gedacht. Bei vielen Nutzern einen eigenen Overpass-Server oder einen kommerziellen Anbieter nehmen.
- 🟡 Name, Adresse und E-Mail in `PRIVACY.md` und `www/config.js → operator` eintragen.
- 🟡 Die Datenschutzerklärung **öffentlich online** stellen, z. B. als Seite auf GitHub Pages. App Store und Google Play verlangen eine öffentliche URL.
- 🟡 **Verzeichnis der Verarbeitungstätigkeiten** (Art. 30 DSGVO, Art. 12 revDSG) anlegen. Weil Gesundheitsdaten verarbeitet werden, gilt die Ausnahme für kleine Anbieter nicht. Eine Seite genügt: welche Daten, wofür, wo gespeichert, wie lange, welche Empfänger (Anthropic, Cloudflare, Apple/Google, Stripe, RevenueCat).
- 🟡 **Datenschutz-Folgenabschätzung** (Art. 35 DSGVO, Art. 22 revDSG) machen, sobald viele Menschen die App nutzen. Bei Gesundheitsdaten von Jugendlichen ist das ratsam. Vorlage: EDÖB-Merkblatt DSFA.
- 🟡 **Auftragsverarbeitungsverträge:**
  - Anthropic (DPA mit Standardvertragsklauseln, über die Commercial Terms)
  - Cloudflare (DPA im Dashboard akzeptieren)
  - Stripe und RevenueCat (jeweils DPA)

## 2. KI (EU-KI-Verordnung · Anthropic-Regeln)
- ✅ **Transparenzpflicht** (Art. 50 Abs. 1 KI-VO, gilt seit 2. August 2026): Im Coach steht dauerhaft, dass man mit einer KI schreibt. Die Digital-Omnibus-Verschiebung betrifft nur Hochrisiko-Systeme, nicht diese Pflicht.
- ✅ **Anthropic-Vorgaben für Angebote mit Minderjährigen:**
  - KI-Hinweis
  - Sicherheitsregeln im Coach
  - Notfall-Hinweise
  - Altersabfrage
  - Die Einhaltung wird öffentlich erklärt, siehe `PRIVACY.md`.
- 🟡 In der Anthropic-Konsole **ein Ausgabenlimit setzen**. Bei Minderjährigen zusätzlich den Child-Safety-System-Prompt von Anthropic prüfen und übernehmen, falls Anthropic ihn bereitstellt.

## 3. Gesundheit und Medizinprodukte (EU-MDR 2017/745 · CH: MepV)
- 🔴 **Risiko „Morgen-Lagebericht“:** Software, die Beschwerden bewertet und daraus Empfehlungen ableitet, kann als Medizinprodukt gelten (MDR Regel 11). Dann bräuchte es eine CE-Zertifizierung.
  - **Umgesetzt:** Der Bericht ist klar auf Alltag, Training und Wohlbefinden ausgerichtet. Die KI darf keine Diagnosen stellen, keine Krankheiten vermuten, keine verschreibungspflichtigen Medikamente oder Dosierungen nennen und verweist bei Warnzeichen auf Ärztin oder Notruf.
  - **Empfehlung:**
    - Im Store die App als **Lifestyle/Fitness** einordnen, nicht als „Medizin“.
    - Keine Formulierungen wie „erkennt Krankheiten“ verwenden.
    - Vor einem grossen Start die Einordnung kurz von Swissmedic oder einer Fachperson bestätigen lassen (MDCG 2019-11 nennt Apps für allgemeines Wohlbefinden ausdrücklich als Nicht-Medizinprodukte).
- ✅ Hinweis „kein Medizinprodukt, ersetzt keine ärztliche Beratung“ in der App, in den Nutzungsbedingungen und in der Datenschutzerklärung.
- 🟡 Google Play: **Health-Apps-Erklärung** in der Play Console ausfüllen. In die Store-Beschreibung gehören der Satz „Change ist kein Medizinprodukt und diagnostiziert, behandelt, heilt oder verhindert keine Krankheiten“ und ein Hinweis, bei Fragen eine Fachperson zu fragen.

## 4. Verkauf und Abos
- ✅ **Preise in CHF inkl. MwSt.** (Preisbekanntgabeverordnung).
- ✅ **iPhone:** Freischalten nur über In-App-Kauf (App-Store-Richtlinie 3.1.1). Das Feld für Geschenk-Codes ist dort ausgeblendet.
- ✅ **Widerrufsrecht EU:** Bei Web-Käufen bestätigt man vor dem Kauf, dass die Freischaltung sofort beginnt und das Widerrufsrecht damit erlischt (Art. 16 lit. m Verbraucherrechte-Richtlinie). Schweizer Kundinnen und Kunden haben kein gesetzliches Widerrufsrecht.
- ✅ **Abo kündigen** direkt aus dem Shop: Link zu App Store, Google Play bzw. Stripe-Kundenportal (`manageUrl`). Deutschland verlangt bei Web-Abos einen „Kündigungsbutton“ (§ 312k BGB).
- ✅ **Nutzungsbedingungen** in der App.
- 🟡 **Anbieterangaben (Impressum)** eintragen (`operator`). In der Schweiz ist das Pflicht für Online-Verkauf (Art. 3 Abs. 1 lit. s UWG), in Deutschland nach § 5 DDG.
- 🟡 In Stripe den **Kundenportal-Link** erstellen und als `shop.manageUrl` eintragen.
- 🟡 **MWST:** In der Schweiz besteht die Pflicht ab CHF 100'000 Umsatz pro Jahr. Apple und Google rechnen die MwSt. in den meisten Ländern selbst ab. Bei Stripe-Verkäufen in die EU gelten die EU-Regeln für digitale Leistungen (OSS).
- 🔴 **Volljährigkeit:** Store-Entwicklerkonten, Stripe und RevenueCat setzen 18 Jahre voraus. Bis dahin müssen die Eltern als Vertragspartner auftreten oder eine Firma gründen (z. B. eine Einzelfirma auf ihren Namen).

## 5. Store-Pflichtangaben
- 🟡 **Apple:**
  - App-Datenschutzangaben ausfüllen: Gesundheit & Fitness (App-Funktionalität, nicht mit der Identität verknüpft), ungefährer Standort (nur App-Funktionalität), Kontaktinfo E-Mail (optional, nur für Rückmeldungen), Nutzerinhalte (Fotos/Text an die KI), Käufe. Kein Tracking.
  - Altersfreigabe: Apple nutzt seit 2025/26 die Stufen 4+, 9+, 13+, 16+, 18+. Fragebogen ehrlich ausfüllen (KI-Chat, Gesundheit/Fitness). Empfehlung: 13+.
  - **Medizinprodukt-Status angeben:** Seit 26. März 2026 müssen neue Apps der Kategorie Gesundheit & Fitness in App Store Connect angeben, ob sie ein reguliertes Medizinprodukt sind (EU/UK/USA). Für Change: „kein Medizinprodukt“ – Voraussetzung ist, dass der Lagebericht keine Diagnosen stellt (siehe Punkt 3).
  - Ein Account-Löschen-Knopf ist nicht nötig, weil es keine Konten gibt.
- 🟡 **Google:**
  - Data-Safety-Formular ausfüllen: Daten verschlüsselt übertragen, Löschung möglich.
  - Health-Apps-Erklärung (siehe oben).
  - Zielgruppe: ab 13. Wenn die App Kinder unter 13 ansprechen soll, gelten die strengeren Families-Regeln.

## 6. Audit v41 (Nov 2026) – neue Funktionen
- ✅ Wettkampf-Suche als KI-Vorschlag gekennzeichnet, Datum muss geprüft werden; Hinweis „bei Beschwerden/Vorerkrankungen ärztlich abklären“ beim Plan.
- ✅ Lauf-Plan: Unter 18 kein volles Marathon-Training (Hinweis + vorsichtigere Steigerung), Steigerung des langen Laufs max. ca. 12 %/Woche.
- ✅ Challenges: kein öffentliches Verzeichnis, nur private Codes; keine Gesundheitswerte im Code. WHO-Ziel für Jugendliche (60 min/Tag) statt Erwachsenen-Ziel.
- ✅ Rückmeldungen: E-Mail freiwillig, technische Infos abwählbar, Zweck + Speicherdauer in der Datenschutzerklärung.
- ✅ Budget: Preise klar als Schätzung gekennzeichnet, keine Finanzberatung.
- ✅ Krankheit: kein Nachholen, Hinweis „bei Fieber kein Sport bis 24 h fieberfrei“, Plan danach ruhiger.

## 7. v45: Sprechen & Belohnungen
- ✅ Mikrofon nur nach Antippen, kein Dauer-Mithören; Datenschutz erklärt (Spracherkennung durch Apple/Google bzw. Gerät, keine Aufnahmen gespeichert).
- 🟡 iOS: NSMicrophoneUsageDescription + NSSpeechRecognitionUsageDescription eintragen (README). Apple-Datenschutzangaben: „Audiodaten“ werden nicht von Change erhoben.
- ✅ Flamme mit Pause-Joker (1 Tag/Woche) – bewusst ohne Druck/Verlustangst, passend für Jugendliche; keine Belohnungen an Essensmengen gekoppelt.

## Fazit
Technisch ist Change datenschutzfreundlich gebaut: wenig Daten, Verschlüsselung, Einwilligung, volle Kontrolle für Nutzerinnen und Nutzer. Vor einem öffentlichen Start fehlen vor allem Formalitäten:
- Impressum
- öffentliche Datenschutz-URL
- Verarbeitungsverzeichnis
- Verträge mit den Dienstleistern
- Store-Formulare

Zwei Punkte musst du bewusst klären:
- **Volljährigkeit** für Store- und Zahlungskonten
- **Medizinprodukt-Einordnung** des Lageberichts. Halte ihn auf Wohlbefinden ausgerichtet oder lass ihn prüfen.
