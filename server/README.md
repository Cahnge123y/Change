# KI- und Lizenz-Server für Change (ca. 15 Minuten)

Coach, Foto-Analyse, Rezepte, Kurztests, Vortrags-Feedback und die Freischalt-Codes brauchen einen kleinen Server. Auf claude.ai läuft die KI automatisch. In der eigenen App hält dieser Server deinen API-Schlüssel geheim, damit niemand ihn aus der App auslesen kann.

1. Konto bei https://console.anthropic.com erstellen, Guthaben aufladen und einen API-Schlüssel erzeugen.
   **Unter „Limits“ unbedingt ein Monats-Ausgabenlimit setzen** (z. B. 20 $). Das ist die wichtigste Kostenbremse.
2. Gratis-Konto bei https://dash.cloudflare.com → Workers & Pages → Create → Worker.
3. Inhalt von `worker.js` in den Editor kopieren → Deploy.
4. **Empfohlen:** Storage & Databases → KV → Namespace „change-limits“ anlegen. Dann beim Worker unter Settings → Bindings → KV namespace mit dem Variablennamen `LIMITS` verbinden. Erst damit zählen die Tageslimits.
   Gratis-KV reicht für ca. 500 KI-Anfragen pro Tag für alle zusammen. Für mehr gibt es Workers Paid (5 $/Monat).
   Wer mit `wrangler` arbeitet, nimmt die fertige `wrangler.toml`. Sie richtet zusätzlich ein Burst-Limit pro IP ein (`RL`).
   **Für die Geräte-Synchronisierung:** einen R2-Bucket „change-sync“ anlegen und als `SYNC_R2` verbinden. Das ist empfohlen, weil R2 sofort überall den gleichen Stand hat und im Gratis-Kontingent sehr viel Platz bietet. Alternativ geht ein KV-Namespace mit dem Namen `SYNC`.
   Ohne eine dieser Bindungen zeigt die App „Sync auf dem Server nicht eingerichtet“.
   Beim R2-Bucket unter **Settings → Object lifecycle rules** eine Regel „Objekte nach 400 Tagen löschen“ anlegen. Dann verschwinden unbenutzte Sync-Kopien automatisch, wie es in der Datenschutzerklärung steht.
5. Worker → Settings → Variables and Secrets:

| Name | Typ | Wert |
|---|---|---|
| `ANTHROPIC_API_KEY` | Secret | dein Schlüssel |
| `APP_TOKEN` | Secret | langes Zufallswort (gleich wie `aiToken` in `www/config.js`) |
| `LICENSE_SECRET` | Secret | anderes langes Zufallswort (für Lizenz-Codes) |
| `MODEL` | Text | aktuelles Modell, siehe https://docs.claude.com/en/docs/about-claude/models |
| `MODEL_QUICK` | Text | günstigeres Modell (z. B. `claude-haiku-5-5`): für kurze Aufgaben und für Gratis-Nutzer |
| `MODEL_FREE` | Text | optional: eigenes Modell nur für Gratis-Nutzer |
| `REVENUECAT_SECRET` | Secret | geheimer RevenueCat-Schlüssel (`sk_…`): erkennt Plus-Abos aus App Store / Google Play |
| `APP_URL` | Text | Adresse deiner Web-App, z. B. `https://deinname.github.io/kompass/` |
| `FREE_PER_DAY` | Text | optional, Standard 10 KI-Anfragen pro Gerät und Tag |
| `PLUS_PER_DAY` | Text | optional, Standard 60 mit Change Plus |
| `GIFT_CODES` | Text | optional, z. B. `{"FREUNDIN-LEA":["plus"]}` |
| `STRIPE_SECRET`, `STRIPE_PRICES` | Secret/Text | optional für Web-Käufe, siehe `SHOP.md` |
| `TOMTOM_KEY` | Secret | optional: Stau-Daten fürs Auto |

6. Worker-Adresse und `APP_TOKEN` in `www/config.js` eintragen.

## Schutz vor Missbrauch und hohen Kosten (mehrere Ebenen)

1. **Ausgabenlimit bei Anthropic.** Teurer als dieses Limit kann es nie werden.
2. **Limit pro Gerät und pro Internet-Anschluss (IP)** (`FREE_PER_DAY`, mit Plus höher). Eine neue Geräte-ID allein umgeht das Limit also nicht. Mit `RL` gibt es zusätzlich ein Burst-Limit pro IP.
3. **Lizenzen:** signiert (HMAC) und zeitkonstant geprüft. Abos laufen ab und werden bei Stripe nachgeprüft.
4. **Herkunftsprüfung:** Der Server antwortet nur deiner App und deiner Web-Seite.
5. **Grössenlimits:** höchstens 4 Bilder, begrenzte Textlänge und Antwortlänge.
6. **`APP_TOKEN`** als erste Hürde. Weil es in der App steht, ist es nicht wirklich geheim. Deshalb gibt es die anderen Ebenen.

## Challenges (Rangliste)

Mit `SYNC_R2` (oder einem KV `SYNC`/`LIMITS`) gibt es für Challenges eine Live-Rangliste. Gespeichert werden pro Challenge-Code nur Spitzname, Punkte und Zeitpunkt (max. 30 Einträge, bei KV nach 60 Tagen gelöscht; bei R2 greift die 400-Tage-Regel). Ohne Server funktionieren Challenges trotzdem – dann tauscht man den Stand per Code aus.

## Rückmeldungen lesen

In der App gibt es „Ich → Rückmeldung geben“ (Idee, Fehler, Lob, Sterne). Mit `SYNC_R2` oder einem KV werden sie im Worker gespeichert (KV: 400 Tage).
Lege beim Worker ein Secret `ADMIN_TOKEN` (langes Zufallswort) an. Dann liest du alle Rückmeldungen so (Terminal oder z. B. die App „HTTP Shortcuts“):
```
curl -X POST https://DEIN-WORKER.workers.dev/feedback/list -H "x-admin-token: DEIN_ADMIN_TOKEN"
```
Ohne Server öffnet die App eine fertige E-Mail an `operator.email` bzw. `privacyContact` aus `www/config.js`.

## Datenschutz

Was jemand dem Coach schickt, geht über den Worker an Anthropic. Der Worker speichert keine Inhalte, nur einen Zähler pro Gerät und Tag, der nach 48 Stunden gelöscht wird.
