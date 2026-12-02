# Shop einrichten: Extras verkaufen

Change ist **Freemium**. Die Grundfunktionen sind für immer gratis. Extras kann man dazukaufen:

| Extra | Schlüssel | Vorschlag | Art |
|---|---|---|---|
| Change Plus (alles + Coach ohne Tageslimit) | `plus` | CHF 4.90/Monat oder 39.–/Jahr | Abo |
| The Look | `look` | CHF 3.– | einmalig |
| Periodentracker | `cycle` | CHF 2.– | einmalig |
| Lern-Turbo (Scan, Kurztests, Vortrags-Feedback) | `learn` | CHF 3.– | einmalig |
| Statistik Pro (30/90 Tage) | `stats` | CHF 2.– | einmalig |

Preise und Texte änderst du in `www/config.js` unter `shop.products`, z. B. `{ look: { price: "2.–" } }`.

> **Solange `shop.enabled` auf `false` steht, ist in der App alles frei.** So kannst du zuerst testen.
> Mit `enabled: true, test: true` siehst du den Shop, „kaufst“ aber gratis. Das ist praktisch zum Ausprobieren und für Fotos im Store.

## Warum drei Wege?

- **iPhone-App:** Apple verlangt In-App-Käufe über den App Store. Externe Freischalt-Codes sind dort nicht erlaubt, deshalb blendet die App das Code-Feld auf dem iPhone aus.
- **Android-App:** Google verlangt Google Play Billing.
- **Web-App:** Hier kannst du frei wählen. Wir nutzen Stripe, weil es einfach ist und TWINT, Karte und Apple Pay unterstützt.

Für die beiden Stores nutzt Change **RevenueCat**. RevenueCat verbindet App Store und Google Play mit einer einzigen Schnittstelle und ist gratis bis 2'500 $ Umsatz pro Monat.

## 1. App Store und Google Play (RevenueCat)

1. Produkte anlegen:
   - **App Store Connect:** App → **Abonnements** → Gruppe „Change Plus“ → zwei Abos: `plus_yearly` (1 Jahr, 49.90 CHF, Einführungsangebot „7 Tage gratis“) und `plus_monthly` (1 Monat, 7.90 CHF). Für die Extras je einen *Nicht-verbrauchbaren* Kauf (z. B. `look_unlock`).
   - **Google Play Console:** Monetarisieren → **Abos** → `plus_yearly` (Basis-Abo jährlich, Angebot „7 Tage kostenloser Testzeitraum“) und `plus_monthly`; Extras als In-App-Produkte.
2. Auf **revenuecat.com** ein Projekt erstellen, die iOS-App und die Android-App hinzufügen.
3. Unter **Entitlements** genau diese Namen anlegen: `plus`, `look`, `cycle`, `learn`, `stats`. Dann jedes Produkt dem passenden Entitlement zuordnen.
4. Unter **Offerings** das Offering „default“ mit den Paketen **Annual** (`$rc_annual` → plus_yearly) und **Monthly** (`$rc_monthly` → plus_monthly) anlegen, die Extras als `look`, `cycle`, `learn`, `stats`.
   Falls deine Paket-IDs anders heissen, trägst du sie in `config.js → shop.packages` ein.
5. Die öffentlichen API-Schlüssel (`appl_…`, `goog_…`) in `www/config.js` eintragen und `enabled: true` setzen.
6. Das Plugin ist schon in `package.json`; `npm install` und `npm run ios` / `npm run android` genügen.
   Beim Worker zusätzlich das Secret `REVENUECAT_SECRET` (geheimer RevenueCat-Schlüssel `sk_…`) setzen: Dann erkennt der Server Plus-Abos und gibt den stärkeren Coach und 60 Fragen pro Tag frei.
7. Mit Testkonten testen (App Store Sandbox bzw. Google-Play-Lizenztester).

## 2. Web-App (Stripe)

1. Auf **stripe.com** pro Extra ein Produkt mit Preis anlegen.
2. Für jedes Produkt einen **Zahlungslink** erstellen. Unter „Nach der Zahlung“ wählst du *Weiterleiten* zu:
   `https://DEIN-WORKER.workers.dev/stripe-return?session_id={CHECKOUT_SESSION_ID}`
3. Beim Worker (siehe `server/README.md`) eintragen:
   - `STRIPE_SECRET`: geheimer Schlüssel von Stripe
   - `STRIPE_PRICES`: welche Preis-ID was freischaltet, z. B. `{"price_123":["plus"],"price_456":["look"]}`
   - `LICENSE_SECRET`: ein langes Zufallswort
   - `APP_URL`: Adresse deiner Web-App
4. Die Zahlungslinks in `www/config.js → shop.links` eintragen.

Nach dem Bezahlen schickt der Worker die Person mit einem signierten **Lizenz-Code** zurück in die App, und das Extra ist sofort frei. Auf einem neuen Gerät löst man diesen Code unter **Ich → Change Plus & Extras → Code einlösen** ein. Die Sicherung (Export) enthält ihn ebenfalls.

## 3. Geschenk-Codes (z. B. für Freundinnen)

Beim Worker `GIFT_CODES` setzen, z. B.:
```json
{"FREUNDIN-LEA":["plus"],"LOOK-GRATIS":["look"]}
```
Funktioniert in der Web-App und auf Android, nicht auf dem iPhone (Apple-Regel). Für das iPhone gibt es stattdessen Apples eigene *Angebotscodes* in App Store Connect.

## Rechtliches (kurz, keine Rechtsberatung)

- Preise inkl. MwSt. angeben. Ab CHF 100'000 Umsatz pro Jahr ist man in der Schweiz MWST-pflichtig. Die Stores rechnen die MwSt. in vielen Ländern selbst ab.
- Für ein Store-Konto und einen Stripe-Account muss man volljährig sein. Bei Minderjährigen läuft das über die Eltern.
- Im Store eine Datenschutz-URL angeben, siehe `PRIVACY.md`.
