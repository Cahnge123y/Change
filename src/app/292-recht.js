/* ============ Rechtliches: Anbieter, Nutzungsbedingungen ============ */
/* Anbieterangaben (Impressum) nach Art. 3 Abs. 1 lit. s UWG (CH) bzw. § 5 DDG (DE) – in config.js unter „operator“ eintragen. */
const OP=(window.KOMPASS_CONFIG||{}).operator||{};
function opBlock(){if(!OP.name)return`<p class="small muted">Anbieter: ${window.KOMPASS_CONFIG?"bitte in config.js → operator eintragen (Name, Adresse, E-Mail).":"private Vorschau-Version auf claude.ai."}</p>`;
  return`<p class="small"><b>${esc(OP.name)}</b><br>${esc(OP.address||"")}${OP.email?`<br><a href="mailto:${esc(OP.email)}">${esc(OP.email)}</a>`:""}</p>`}
function vTerms(){const shop=SHOP_CFG.enabled;
  return`<div class="stack priv" style="gap:14px"><p class="muted">Stand: Oktober 2026. Kurz und verständlich – das Wichtigste zuerst.</p>
  <h3>Was Change ist</h3><p class="small">Ein persönlicher Planer für Alltag, Training, Essen, Schlaf, Lernen und Ziele. Change gibt allgemeine Tipps für dein Wohlbefinden.</p>
  <h3>Was Change nicht ist</h3><p class="small">Kein Medizinprodukt und keine ärztliche, psychologische oder ernährungsmedizinische Beratung. Change stellt keine Diagnosen. Bei Beschwerden wende dich an eine Fachperson, im Notfall an 144 (Schweiz) bzw. 112 (EU).</p>
  <h3>Wer Change nutzen darf</h3><p class="small">Ab 16 Jahren – jünger nur mit Einverständnis der Eltern.</p>
  <h3>Der Coach ist eine KI</h3><p class="small">Antworten erzeugt Claude (Anthropic). Sie können falsch oder unvollständig sein – prüfe Wichtiges nach.</p>
  ${shop?`<h3>Extras und Change Plus</h3><p class="small">Einmalkäufe gelten unbefristet für dein Konto im jeweiligen Store bzw. deinen Lizenz-Code. Change Plus verlängert sich automatisch um die gewählte Laufzeit und ist jederzeit zum Ende der Laufzeit kündbar – im App Store, bei Google Play oder über „Abo verwalten“ im Shop. Preise in CHF inkl. MwSt.</p>
  <h3>Widerruf (Kundinnen und Kunden in der EU)</h3><p class="small">Bei Käufen über die Web-Kasse hast du ein 14-tägiges Widerrufsrecht. Es erlischt, wenn du ausdrücklich zustimmst, dass die Freischaltung sofort beginnt. Käufe im App Store und bei Google Play richten sich nach deren Bedingungen.</p>`:""}
  <h3>Deine Daten</h3><p class="small">Siehe Datenschutz. Deine Einträge gehören dir; du kannst sie jederzeit exportieren oder löschen.</p>
  <h3>Verfügbarkeit und Haftung</h3><p class="small">Wir bemühen uns um eine zuverlässige App, können aber keine ununterbrochene Verfügbarkeit garantieren. Für Schäden haften wir nur bei Vorsatz oder grober Fahrlässigkeit, soweit gesetzlich zulässig. Zwingende Rechte als Konsumentin oder Konsument bleiben unberührt.</p>
  <h3>Recht</h3><p class="small">Es gilt Schweizer Recht. Zwingende Verbraucherschutzvorschriften deines Wohnsitzlandes bleiben anwendbar.</p>
  <h3>Anbieter</h3>${opBlock()}</div>`}
{const _p=vPrivacy;vPrivacy=function(){let h=_p();
  h=h.replace('<h3>Wofür?</h3>',`<h3>Synchronisierung zwischen Geräten</h3><p class="small">${SYNC_ON?"Nur wenn du sie einschaltest: Deine Daten werden auf deinem Gerät mit deinem Sync-Code verschlüsselt (AES-256) und verschlüsselt auf dem Server abgelegt. Der Server kann sie nicht lesen. „Sync beenden → Server-Kopie löschen“ entfernt sie sofort; unbenutzte Kopien werden nach spätestens 400 Tagen automatisch gelöscht.":"Auf claude.ai übernimmt das dein Claude-Konto: Deine Daten liegen in deinem privaten Bereich und erscheinen auf allen Geräten, auf denen du angemeldet bist."}</p>
  <h3>Wofür?</h3>`);
  h=h.replace('<h3>Deine Rechte</h3>','<h3>Anbieter</h3>'+opBlock()+'<h3>Deine Rechte</h3>');
  return h}}
document.addEventListener("click",e=>{const b=e.target.closest('[data-act="open-terms"]');if(b)openSheet("terms")});
{const _t=trustLinks;trustLinks=function(){return _t().replace(/<\/div><\/div>$/,`<button type="button" class="snd" data-act="open-terms"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/></svg></span><span><b>Nutzungsbedingungen</b><small>Kurz und verständlich</small></span><span class="small" style="font-weight:700;color:var(--accent)">Öffnen</span></button></div></div>`)}}
