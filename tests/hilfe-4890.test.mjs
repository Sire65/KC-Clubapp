// KC-CLUB-HILFE-4890 (Wunsch Hansi 28.12.2026: Lupe, Hilfe, Twinkey und Videos an die Neuheiten 4.83.0–4.189.0 anpassen, „Keine Admin Sachen nennen“).
// Aufruf: node tests/hilfe-4890.test.mjs (offline)
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { seiteText } from "./seite.mjs";
import { programmText } from "./programm.mjs";
const lies = (f) => readFileSync(new URL("../" + f, import.meta.url), "utf8");
const haupt = lies("app.js"), texteDatei = lies("teile/hilfetexte.js"), hilfe = lies("teile/hilfe.js"), videos = lies("teile/videos.js");
const h0 = texteDatei.indexOf("const HILFE = ["), HILFE = texteDatei.slice(h0, texteDatei.indexOf("\n];", h0));
const f0 = hilfe.indexOf("const TW_FAQ = ["), FAQ = hilfe.slice(f0, hilfe.indexOf("\n];", f0));
const l0 = hilfe.indexOf("    // KC-CLUB-HILFE-4890: Neuheiten"), l1 = hilfe.indexOf("// KC-CLUB-HILFE-4890 Ende", l0), LUPE = hilfe.slice(l0, l1);
assert.ok(l0 > 0 && l1 > l0, "Lupe-Block");
const zeile = (id, wo = HILFE) => wo.split("\n").find((z) => z.startsWith(`  { id: "${id}",`)) || "";
const nur = (z) => (z.match(/nur: \(\) => (.+?), (?:t|x|thema): "/) || [])[1] || "";
const themen = new Set([...haupt.slice(haupt.indexOf("const HILFE_THEMEN = [")).slice(0, 1800).matchAll(/\{ id: "([a-z]+)"/g)].map((m) => m[1]));

// --- Hilfe: neue Einträge mit derselben Freigabe wie die Funktion ---
const neu = { foto_status: "fstDarf()", foto_status_ansehen: "fstDarf()", termin_farbe: "", club_termine_kachel: "", privat_laufband: "", veranstaltung_zusage: "", grusskarte_spaeter: "",
  weihnachtswand: "", festbilder: "", ort_hinweis: 'frei("ort_hinweis")', radar: 'frei("ort_hinweis")', abstimmung_geplant: "!!ICH?.vorstand" };
for (const [id, gate] of Object.entries(neu)) {
  const z = zeile(id); assert.ok(z, "Hilfe " + id);
  assert.equal(nur(z), gate, `Freigabe ${id}`); assert.ok(z.includes('seit: "4.190.0"'), `${id}: seit`);
  assert.ok(themen.has((z.match(/thema: "([a-z]+)"/) || [])[1]), `${id}: Thema`);
}
for (const z of [...HILFE.split("\n").filter((z) => z.includes("KC-CLUB-HILFE-4890")), ...FAQ.slice(FAQ.indexOf("KC-CLUB-HILFE-4890")).split("\n"), ...LUPE.split("\n")])
  assert.ok(!/Admin/.test(z.replace(/KC-CLUB-[A-Z0-9-]+/g, "")) && !/ICH\?\.admin/.test(z), "ohne Admin: " + z.slice(0, 80));
for (const w of [HILFE, FAQ]) { const ids = [...w.matchAll(/\n  \{ id: "([^"]+)",/g)].map((m) => m[1]); assert.equal(ids.length, new Set(ids).size, "IDs eindeutig"); }

// --- Berichtigtes ---
assert.ok(!/Alles kommt zuerst in den/.test(zeile("ablagekorb")) && /In einen Club-Chat/.test(zeile("ablagekorb")) && /Android/.test(zeile("ablagekorb")), "Teilen: Club-Chat oder Ablagekorb");
assert.ok(!/dasselbe Fenster wie bei Dateien/.test(zeile("chatfoto_speichern")) && /direkt <b>groß/.test(zeile("chatfoto_speichern")), "Chat-Foto öffnet groß");
for (const id of ["kaefer", "klee"]) assert.ok(zeile(id).includes("„Tipp mich an!“"), id);
for (const w of ["Krippe", "Festtafel", "Weihnachtswand ansehen"]) assert.ok(zeile("weihnachtskarte").includes(w), "Weihnachtskarte: " + w);
assert.ok(zeile("jahreswechsel_gruss").includes("Glücksschwein") && zeile("advents_gruss").includes("tippe ihn an"));

// --- Beschriftungen stehen so im Programm ---
const programm = (programmText() + seiteText()).replace(HILFE, "").replace(FAQ, "").replace(LUPE, "");
for (const k of ["📷 Eigener Status (Foto/Text) …", "➕ Neuen Status erstellen", "📤 Status veröffentlichen", "👥 Alle", "👤 Nur ausgewählte", "1 Tag (24 Std.)", "💬 Antworten", "💬 In einen Club-Chat …", "📥 In den Ablagekorb",
  "📤 Teilen / Weiterleiten", "⬇️ Auf dem Gerät speichern", "🎄 Weihnachtswand ansehen", "💌 Selbst einen Gruß senden", "🌍 Jemand außerhalb", "📤 Karte teilen", "⬇️ Als Bild speichern", "🕒 Später", "📨 Sofort", "📬 Meine Weihnachtspost", "🕒 Geplant",
  "📌 Auf der Startseite", "📘 Nur Umschlag", "📄 Nur Innenteil", "↺ Rätsel von vorn", "📱 Bitte nicht in zwei Browsern", "📲 Das ist ein anderes Gerät", "Freischalten ab (freiwillig)", "⏳ Geplante Abstimmungen", "▶️ Jetzt freischalten",
  "📍 Hinweise am Ort", "📡 Orte-Radar", "🏠 Hier ist mein Zuhause", "📍 Ich bin da", "📡 Radar: Wer ist da?", "Du bist angekommen", "Tipp mich an!", "👥 Wer sieht den Termin?", "⏳ Countdown oben in der Termin-Kachel", "🌱 Jetzt aussäen"])
  assert.ok(programm.includes(k), "Beschriftung steht im Programm: " + k);

// --- Twinkey und Lupe führen zu vorhandener Hilfe, mit gleicher Freigabe ---
const fragen = FAQ.slice(FAQ.indexOf("KC-CLUB-HILFE-4890")).split("\n").filter((z) => z.startsWith("  { id:"));
assert.equal(fragen.length, 22, "22 neue Fragen (4.236.0: + Osterwand)");
for (const z of fragen) { const ziel = z.match(/hzZuEintrag\("h:([a-z_0-9]+)"\)/)[1]; assert.ok(zeile(ziel), "Ziel " + ziel); assert.equal(nur(z), nur(zeile(ziel)), "Twinkey-Freigabe " + ziel); }
let gate = ""; const lupe = [];
for (const z of LUPE.split("\n")) { const g = z.match(/^    \.\.\.\((.+?) \? \[/); if (g) gate = g[1]; else if (!z.startsWith("      ")) gate = "";
  for (const m of z.matchAll(/hzZuEintrag\("h:([a-z_0-9]+)"\)/g)) { lupe.push(m[1]); assert.ok(zeile(m[1]), "Lupe-Ziel " + m[1]); assert.equal(gate.replace(/^ICH/, "!!ICH"), nur(zeile(m[1])), "Lupe-Freigabe " + m[1]); } }
assert.equal(lupe.length, 29, "29 neue Lupe-Zeilen (4.236.0: + Osterkarte)");
for (const id of Object.keys(neu)) assert.ok(lupe.includes(id), "Lupe findet " + id);

// --- Videos ---
for (const [id, stand] of [["termin", 2], ["zusagen", 2], ["fotos", 3], ["status", 2], ["effekte", 6], ["chatprofi", 7]]) assert.ok(new RegExp(`\\{ id: "${id}", stand: "(\\d+)", zeit: `).exec(haupt)?.[1] >= stand, "Video-Fassung " + id);
for (const t of ["📷 Status mit Foto oder Text", "👥 Wer sieht den Termin?", "🐞 Marienkäfer und Kleeblatt", "🎄 Weihnachten und Neujahr", "🖼️ Fotos groß ansehen", "📲 Aus WhatsApp teilen"]) assert.ok(videos.includes(`t: "${t}"`), "Video-Schritt " + t);
assert.ok(/nur: \(\) => ptDarfTeilen\(\), vor:/.test(videos) && /nur: \(\) => fstDarf\(\), vor:/.test(videos), "Video-Schritte mit Freigabe");
console.log("hilfe-4890: ok");
