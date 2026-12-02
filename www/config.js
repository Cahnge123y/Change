/* Einstellungen für die Handy-App / Web-App.
   aiUrl:   Adresse deines KI-Servers (siehe server/README.md). Leer = App funktioniert ohne Coach, Foto-Analyse & Co.
   aiToken: das gleiche Wort, das du beim Server als APP_TOKEN eingetragen hast.
   shop:    Freischaltbare Extras (siehe SHOP.md). Solange enabled:false ist, ist in der App alles frei. */
window.KOMPASS_CONFIG = {
  aiUrl: "",
  aiToken: "",
  appUrl: "",               // Adresse deiner Web-App (z. B. https://deinname.github.io/kompass/) – für Challenge-Einladungslinks
  privacyContact: "change.app@icloud.com",       // deine E-Mail für Datenschutz-Fragen (erscheint unter Ich → Datenschutz)
  operator: { name: "Angelina Aschwanden", address: "", email: "change.app@icloud.com" }, // address: leer lassen; sobald du Abos verkaufst, z. B. ein Postfach eintragen // Anbieter / Impressum – Pflicht, sobald du die App anderen anbietest
  shop: {
    enabled: false,          // true = Extras sind gesperrt, bis man sie kauft
    test: false,             // true = Testkäufe ohne Bezahlung (zum Ausprobieren)
    currency: "CHF",
    plans: { yearly: "49.90", monthly: "7.90", trialDays: 7, founder: "" }, // Change Plus (Anzeige ohne Store; in der Handy-App kommen die echten Preise aus dem Store). founder: z. B. "34.90" = Gründerpreis
    revenuecatAppleKey: "",  // RevenueCat → Project → API keys → App Store (appl_…)
    revenuecatGoogleKey: "", // RevenueCat → Project → API keys → Play Store (goog_…)
    packages: {},            // optional: eigene Paket-IDs, z. B. { plus: "$rc_monthly", look: "look_unlock" }
    links: {                 // Web-App: Stripe-Zahlungslinks (Rücksprung auf …/stripe-return, siehe SHOP.md)
      plus: "", look: "", cycle: "", learn: "", stats: ""
    },
    manageUrl: "",           // Web-Abo: Link zum Stripe-Kundenportal („Abo kündigen“)
    products: {}             // optional: Preise/Texte überschreiben, z. B. { look: { price: "2.–" } }
  }
};
