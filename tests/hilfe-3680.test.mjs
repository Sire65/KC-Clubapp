// KC-CLUB-HILFE-3680 (Wunsch Hansi 29.11.2026 „Überprüfe die Club-App und baue die Hilfetexte, Lupe, Twinkey, Videofilme neu, damit alles an den neuen
// Programmstand angepasst ist – alles genau prüfen und sauber erklären, aber keine Admin-Funktionen“): Neuheiten 3.36.0–3.67.0.
// Aufruf: node tests/hilfe-3680.test.mjs
import { seiteText } from "./seite.mjs";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { programmText } from "./programm.mjs";
const lies = (f) => readFileSync(new URL("../" + f, import.meta.url), "utf8");
const app = lies("app.js") + "\n" + lies("teile/hilfetexte.js") /* KC-CLUB-TEILE Stufe 6: Hilfetexte */, hilfe = lies("teile/hilfe.js"), videos = lies("teile/videos.js");
const programm = programmText() + seiteText();

// --- HILFE ---
const h0 = app.indexOf("const HILFE = ["), HILFE = app.slice(h0, app.indexOf("\n];", h0));
const zeile = (id) => HILFE.split("\n").find((z) => z.includes(`{ id: "${id}",`)) || "";
const themen = new Set([...app.slice(app.indexOf("const HILFE_THEMEN = ["), app.indexOf("const HILFE_TIPP_THEMA")).matchAll(/\{ id: "([a-z]+)"/g)].map((m) => m[1]));
const alle = ["ta_passt_weiter", "ta_aufraeumen", "auto_weiterleitung", "foto_einfuegen", "erstattung_entwurf", "heimarbeit", "dp_zeitraum", "advents_gruss", "start_danke"];
const geaendert = ["ta_aendern", "dp_plaene"];
const freigabe = { club_garten: 'frei("garten")', mein_garten: 'frei("garten")', adventskalender: "akSichtbar()" };
const leitung = ["tu_aendern", "druckordner"];
for (const id of [...alle, ...geaendert, ...Object.keys(freigabe), ...leitung]) {
  const z = zeile(id);
  assert.ok(z, `Hilfe ${id} vorhanden`);
  assert.ok(/seit: "(3\.68|4\.66)\.0"/.test(z), /* 4.66.0 KC-CLUB-HILFE-4660: überarbeitet */ `Hilfe ${id} mit seit 3.68.0 (🆕 / Tipp des Tages)`);
  assert.ok(themen.has((z.match(/thema: "([a-z]+)"/) || [])[1]), `Hilfe ${id} hat ein gültiges Thema`);
}
assert.ok(/seit: "(3\.68|4\.66)\.0"/.test(zeile("mein_dienst")) && zeile("mein_dienst").includes("nur: () => !einfach()"), "mein_dienst: 3.68.0, weiter nur erweiterte Ansicht");
for (const id of [...alle, ...geaendert]) assert.ok(!/nur: /.test(zeile(id)), `Hilfe ${id} für alle Mitglieder`);
for (const [id, f] of Object.entries(freigabe)) assert.ok(zeile(id).includes(`nur: () => ${f}`), `Hilfe ${id} nur mit ${f}`);
for (const id of leitung) assert.ok(zeile(id).includes("nur: () => !!(ICH?.vorstand || ICH?.admin)") && /\(Clubleitung\)/.test(zeile(id)), `Hilfe ${id} nur für die Clubleitung`);
// keine Admin-Funktionen (Wunsch Hansi): keine reinen Admin-Hilfen, kein Admin-Text für Mitglieder, keine Hilfen zu Admin-Werkzeugen
const neu68 = HILFE.split("\n").filter((z) => /seit: "3\.68\.0"/.test(z));
for (const z of neu68) assert.ok(!/nur: \(\) => !!ICH\?\.admin\b/.test(z) && !/\bAdmin\b/.test(z.replace(/ICH\?\.admin/g, "")), "Hilfe 3.68.0 ohne Admin: " + (z.match(/id: "([^"]+)"/) || [])[1]);
for (const id of ["zugang_einzeln", "ablagekorb_protokoll", "qr_pseudonym", "advent_mitnehmen", "start_hinweis_setzen"]) assert.ok(!zeile(id), "keine Admin-Hilfe " + id);
assert.ok(!/Mitnehmen zum Markt|Wer bekommt was|Einzeln für diese Person|Als Protokoll-Anlage/.test(neu68.join("\n")), "keine Admin-Werkzeuge in den neuen Hilfen");
const ids = [...HILFE.matchAll(/\n  \{ id: "([^"]+)",/g)].map((m) => m[1]);
assert.equal(ids.length, new Set(ids).size, "Hilfe-IDs eindeutig (Morgen-Check gibt es schon seit 3.45.0)");

// veraltete Aussagen sind weg
assert.ok(!/Zeit bleibt|absagen und neu anfragen|Ändern \/ ergänzen/.test(zeile("ta_aendern")), "ta_aendern: Zeit ist seit 3.64.0 änderbar");
for (const k of ["„✏️ Ändern“", "Das ändert sich: …", "🏠 bei mir", "✖ kein Ort", "👍 Passt weiter", "🗺️ Karte"]) assert.ok(zeile("ta_aendern").includes(k), "ta_aendern nennt " + k);
// Wunsch Hansi 29.11.: „keine großartigen Erklärungen zu Adventskalender – dass er da ist und jeden Tag ein Türchen aufgemacht werden kann. Nix über Inhalte, Überraschung, Frühstück“
const VERRAET = /Süß|Nasch|Bastel|Spruch|Geschichte|Gutschein|Weihnachtsessen|Frühstück|Einladung|Nikolaus|Kinderriegel|Verlosung|gewinn|Überraschung für dich|Foto/i;
assert.ok(/jeden Tag/i.test(zeile("adventskalender")) && /Türchen/.test(zeile("adventskalender")) && !VERRAET.test(zeile("adventskalender")), "Hilfe Adventskalender: nur dass es ihn gibt, keine Inhalte");
assert.ok(!zeile("advent_gadget"), "keine Hilfe zur Verlosung (Inhalt)");
assert.ok(/Aushilfen/.test(zeile("mein_garten")) && /Kräutersoße/.test(zeile("mein_garten")) && /Johannisbeere/.test(zeile("mein_garten")), "mein_garten: Aushilfen, Sträucher-Rezepte, Kräutersoße");
assert.ok(/Alle … Dienste anzeigen/.test(zeile("mein_dienst")) && /zwei Dienste/.test(zeile("dp_plaene")), "Dienst: alle Dienste, zwei Dienste am Tag");

// Beschriftungen in der Hilfe stehen genauso im Programm
const knoepfe = ["✏️ Termin ändern", "👍 Passt weiter", "⚠️ Zeit geändert – passt es noch?", "⏳ neue Zeit noch nicht bestätigt", "✖ kein Ort", "🗺️ Karte", "📨 Absagen und Bescheid schicken", "🔕 Still absagen – ohne Info",
  "🗑️ Abgelaufene löschen", "↪️ Automatisch weiterleiten", "📨 Code senden", "Auch Nachrichten aus Gruppen", "↪️ Weitergeleitet – von", "leitet Nachrichten gerade weiter",
  "📋 Kopiertes einfügen (Foto oder Text)", "📝 Entwurf – wird von selbst gespeichert", "📝 Dein angefangener Antrag ist wieder da", "💾 Änderung übernehmen", "🗑️ Entwurf verwerfen",
  "➕ Stunden eintragen", "Mischung gemacht", "Alle Dienste anzeigen", "Dienstzeiten aus DP2 – wie oben", "📅 Ganzer Zeitraum", "⏱️ Ja, Stunden und km eintragen", "Alle Bastel- und Naschideen",
  "🌿 Alle Beete", "✂️ Reif & bald reif", "👤 Garten von …", "🔎 Wer hat …", "⭐ auch bei dir", "Grüne Kräutersoße aus deinem Garten", "🕯️ Adventsgesteck", "✏️ Terminfindung ändern"];
for (const k of knoepfe) assert.ok(programm.includes(k), "Beschriftung im Programm: " + k);

// --- „?“ je Bereich ---
const sicht = app.slice(app.indexOf("const HZ_SICHT_HILFEN = {"), app.indexOf("\n};", app.indexOf("const HZ_SICHT_HILFEN = {")));
for (const [bereich, id] of [["termine", "ta_aendern"], ["termine", "ta_passt_weiter"], ["termine", "ta_aufraeumen"], ["dienste", "dp_zeitraum"], ["dienste", "morgen_check"], ["erstattung", "erstattung_entwurf"],
  ["chat", "augen_im_chat"], ["chat", "foto_einfuegen"], ["chat", "auto_weiterleitung"], ["nachrichten", "auto_weiterleitung"]])
  assert.ok(new RegExp(`"${bereich}": \\[[^\\]]*"h:${id}"`).test(sicht), `„?“ in ${bereich} zeigt ${id}`);

// --- Twinkey ---
const f0 = hilfe.indexOf("const TW_FAQ = ["), FAQ = hilfe.slice(f0, hilfe.indexOf("\n];", f0)), faq = (id) => FAQ.split("\n").find((z) => z.includes(`{ id: "${id}",`)) || "";
for (const id of ["zeit-geaendert", "anfrage-absagen", "auto-weiterleiten", "foto-einfuegen", "augen-chat", "erstattung-speichern", "heimarbeit", "alle-dienste", "dienstplan-zeitraum", "zwei-dienste", "morgen-check", "advent-gruss", "danke-einsatz"])
  assert.ok(faq(id) && !/nur: /.test(faq(id)), "Twinkey-Frage für alle: " + id);
for (const id of ["club-garten", "garten-rezepte"]) assert.ok(faq(id).includes('nur: () => frei("garten")'), "Twinkey Garten nur mit Freigabe: " + id);
for (const id of ["terminfindung-aendern", "druckordner"]) assert.ok(faq(id).includes("nur: () => !!(ICH?.vorstand || ICH?.admin)"), "Twinkey nur Clubleitung: " + id);
assert.ok(!/die Zeit bleibt/.test(faq("terminanfrage-aendern")) && /Passt weiter/.test(faq("terminanfrage-aendern")), "Twinkey: Terminanfrage-Ändern aktualisiert");
assert.ok(!faq("advent-preis") && !faq("advent-verlosung") && faq("adventskalender").includes("nur: () => akSichtbar()") && !VERRAET.test(faq("adventskalender")), "Twinkey: Adventskalender ohne Inhalte, nur mit Freigabe");
assert.ok(!VERRAET.test(hilfe.slice(hilfe.indexOf("function suAppListe"), hilfe.indexOf("function suWoerter")).split("\n").filter((z) => /advent/i.test(z)).join("\n")) && !/h:advent_gadget/.test(hilfe), "Lupe: Adventskalender ohne Inhalte");
const tw68 = FAQ.slice(FAQ.indexOf("3.68.0 KC-CLUB-HILFE-3680"));
assert.ok(!/nur: \(\) => !!ICH\?\.admin\b/.test(tw68) && !/\bAdmin\b/.test(tw68.replace(/ICH\?\.admin/g, "")), "neue Twinkey-Fragen ohne Admin");
for (const id of [...FAQ.matchAll(/los: \(\) => hzZuEintrag\("h:([a-z_0-9]+)"\)/g)].map((m) => m[1])) assert.ok(zeile(id), "Twinkey verweist auf vorhandene Hilfe: " + id);
for (const g of ["verlegen", "weiterleitung", "einfuegen", "heimarbeit", "garten", "augen", "morgencheck", "advent"]) assert.ok(new RegExp(`\\["${g}"`).test(hilfe), "Wortgruppe " + g);
const faqIds = [...FAQ.matchAll(/\{ id: "([a-z0-9-]+)",/g)].map((m) => m[1]);
assert.equal(faqIds.length, new Set(faqIds).size, "Twinkey-Fragen ohne doppelte Kennung");

// --- Lupe ---
const lupe = hilfe.slice(hilfe.indexOf("function suAppListe"), hilfe.indexOf("function suWoerter"));
for (const id of ["ta_aendern", "ta_passt_weiter", "ta_aufraeumen", "foto_einfuegen", "erstattung_entwurf", "heimarbeit", "dp_zeitraum", "mein_dienst", "morgen_check", "advents_gruss", "start_danke"])
  assert.ok(lupe.includes(`hzZuEintrag("h:${id}")`), "Lupe führt zu " + id);
assert.ok(lupe.includes('ein("setWlStand")') && lupe.includes('ein("setImChat")'), "Lupe: Weiterleitung und Augen direkt in den Einstellungen");
assert.ok(/\.\.\.\(frei\("garten"\) \? \[\["🏡", "Club-Garten/.test(lupe) && /\.\.\.\(akSichtbar\(\) \? \[\["🎄", "Adventskalender/.test(lupe), "Lupe: Garten/Advent nur mit Freigabe");
assert.ok(/\.\.\.\(ICH\?\.vorstand \|\| ICH\?\.admin \? \[\["✏️", "Terminfindung ändern"/.test(lupe) && !/\(ICH\?\.admin \? \[\[/.test(lupe), "Lupe: Clubleitung nur mit Rolle, keine Admin-Einträge");

// --- Erklär-Videos ---
const rg = (n) => { const a = videos.indexOf(`const ${n} = [`); return videos.slice(a, videos.indexOf("\n];", a)); };
const TF = rg("RG_TERMINFINDEN"), DI = rg("RG_DIENST"), ER = rg("RG_ERSTATTUNG"), CP = rg("RG_CHATPROFI"), PU = rg("RG_PUSH"), PR = rg("RG_PRIVAT");
assert.ok(!/die Zeit bleibt/.test(TF) && TF.includes('t: "✏️ Ändern – auch Zeit und Ort"') && TF.includes('t: "⚠️ Zeit geändert – passt es noch?"') && /still absagst/.test(TF), "Termin-Video: ändern, passt es noch, absagen");
assert.ok(DI.includes('sel: ["#dpGanzKnopf"]') && /Alle Dienste anzeigen/.test(DI), "Dienst-Video: ganzer Zeitraum, alle Dienste");
assert.ok(/von selbst gespeichert/.test(ER), "Erstattungs-Video: Entwurf");
assert.ok(CP.includes('t: "📋 Kopiertes einfügen"') && CP.includes('t: "👀 Augen im Chat"') && CP.includes('t: "↪️ Automatisch weiterleiten"'), "Chat-Video: einfügen, Augen, weiterleiten");
assert.ok(PU.includes('sel: [rgFeld("setWlStand")]') && PR.includes('sel: [rgFeld("setImChat")]'), "Push- und Privatsphäre-Video");
for (const [id, st] of [["terminfinden", "3"], ["chatprofi", "6"], ["dienst", "4"], ["erstattung", "3"], ["push", "2"], ["privat", "3"]])
  assert.ok(+(app.match(new RegExp(`\\{ id: "${id}", stand: "(\\d+)", zeit: "\\d\\d\\.\\d\\d\\.2026"`)) || [])[1] >= +st, `Video ${id}: Fassung ${st} oder neuer (Bewertungen getrennt)`); // 4.66.0 KC-CLUB-HILFE-4660: spätere Fassungen erlaubt
const tv0 = app.indexOf("const TW_VIDEOS = {"), TV = app.slice(tv0, app.indexOf("\n};", tv0));
for (const k of ["h:ta_aendern", "h:auto_weiterleitung", "h:foto_einfuegen", "h:augen_im_chat", "h:erstattung_entwurf", "h:dp_zeitraum"]) assert.ok(TV.includes(`"${k}": [`), "Twinkey zeigt passendes Video: " + k);
// Videos schalten nichts um und senden nichts: die neuen Stationen tippen nichts an
for (const t of ["📋 Kopiertes einfügen", "↪️ Automatisch weiterleiten", "👀 Zeigen, dass ich im Chat bin", "📅 Ganzer Zeitraum"]) {
  const st = videos.split("\n").find((z) => z.includes(`t: "${t}"`)) || ""; assert.ok(st && !/live:/.test(st), "Video-Station nur zeigen: " + t);
}
console.log("hilfe-3680: ok");
