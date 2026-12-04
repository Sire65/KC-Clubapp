// 4.6.0 KC-CLUB-ERSTATTUNG-EINSATZ-DATUM (Fund Frank 04.12.2026): Zeit fürs Stundenkonto an einem Einsatz, der an einem anderen Tag war,
// meldet schon das Formular (Vorschau, „Hinzufügen“, „Senden“ mit gemerktem Entwurf) – nicht erst der Server beim Senden.
// Führt ersEinsatzDatumFehler aus app.js aus und prüft die Einbindung. Aufruf: node tests/erstattung-einsatz-datum.test.mjs (offline)
import fs from "node:fs";
import assert from "node:assert/strict";
import { programmText } from "./programm.mjs";
const app = programmText();
const server = fs.readFileSync(new URL("../supabase/functions/kc-club/index.ts", import.meta.url), "utf8");

// ---------- 1. Prüfung ausführen ----------
const a = app.indexOf("function ersEinsatzDatumFehler("), b = app.indexOf("function ersZeitVorschau()", a);
assert.ok(a > 0 && b > a, "ersEinsatzDatumFehler fehlt");
const ERS = { stunden: { einsaetze: [
  { id: "SE-EDV", titel: "Elektroinstallation EDV an der Bude", fest: true, von: "2026-11-30", bis: "2026-11-30" },
  { id: "SE-AUFBAU", titel: "Aufbau", fest: true, von: "2026-11-20", bis: "2026-11-22" },
  { id: "SE-GEPLANT", titel: "Grünkohl", fest: false, von: "2026-11-10", bis: "2026-11-10" },
  { id: "SE-LAUF", titel: "Besorgungen & Fahrten", laufend: true, fest: true, von: null, bis: null },
  { id: "SE-ALT", titel: "Alter Server", von: "2026-11-10", bis: "2026-11-10" }, // ohne „fest“ (Server vor 4.6.0) → keine Prüfung
] } };
const pruefe = Function("ERS", app.slice(a, b) + "\nreturn ersEinsatzDatumFehler;")(ERS);
const frank = pruefe("SE-EDV", "2026-12-03");
assert.match(frank, /Elektroinstallation EDV an der Bude“ war am 30\.11\.2026 – dein Datum ist der 03\.12\.2026/);
assert.match(frank, /„Wofür\?“.*„➕ Ohne Einsatz“/);
assert.equal(pruefe("SE-EDV", "2026-11-30"), "", "richtiger Tag");
assert.equal(pruefe("SE-AUFBAU", "2026-11-21"), "", "im Zeitraum");
assert.match(pruefe("SE-AUFBAU", "2026-11-23"), /vom 20\.11\.2026 bis 22\.11\.2026/);
assert.equal(pruefe("SE-GEPLANT", "2026-12-03"), "", "Termin nicht fest → Server prüft auch nicht");
assert.equal(pruefe("SE-LAUF", "2026-12-03"), "", "laufender Einsatz");
assert.equal(pruefe("SE-ALT", "2026-12-03"), "", "ohne fest-Angabe keine Sperre");
assert.equal(pruefe("SE-GIBTSNICHT", "2026-12-03"), "", "unbekannt → Server entscheidet");
assert.equal(pruefe("SE-EDV", ""), "", "ohne Datum keine Meldung");

// ---------- 2. Einbindung ----------
const vorschau = app.slice(b, app.indexOf("\n}", b));
assert.ok(vorschau.includes('ersEinsatzDatumFehler(st.special_event_id, $("ersDatum")?.value)'), "Vorschau warnt");
assert.ok(app.includes('<select id="ersZeitEinsatz" onchange="ersZeitVorschau()">'), "Einsatz-Wechsel aktualisiert die Vorschau");
assert.ok(app.includes(`oninput="if(ERS.art==='fahrt')erstattungVorschau();ersZeitVorschau()"`), "Datums-Wechsel aktualisiert die Vorschau");
const hinzu = app.slice(app.indexOf("async function erstattungHinzu()"), app.indexOf("p.stunden = zeit;"));
assert.ok(hinzu.includes("ersEinsatzDatumFehler(zeit.special_event_id, datum)"), "Hinzufügen sperrt");
const senden = app.slice(app.indexOf("async function erstattungSenden()"), app.indexOf('api("erstattung_senden"'));
assert.ok(/ERS\.pos\.entries\(\)[\s\S]*ersEinsatzDatumFehler\(x\.stunden\.special_event_id, x\.datum\)[\s\S]*✏️ Ändern/.test(senden), "Senden prüft gemerkte Positionen vor der Rückfrage");
assert.ok(senden.indexOf("ersEinsatzDatumFehler") < senden.indexOf("await frage(`Erstattung über"), "Prüfung vor der Rückfrage");

// ---------- 3. Server liefert „fest“ wie shEinsatzPruefen ----------
const angebot = server.slice(server.indexOf("async function ersStundenAngebot("), server.indexOf("\n}", server.indexOf("async function ersStundenAngebot(")));
assert.ok(angebot.includes('fest: e.termin_status === "FEST"'), "Angebot meldet festen Termin");
assert.ok(/if \(ev\.termin_status === "FEST" && ev\.wiederkehrend !== "laufend"\)/.test(server), "Server-Regel unverändert (Formular spiegelt sie)");
// ---------- 4. „Ohne Einsatz“ im Formular (KC-CLUB-ERSTATTUNG-OHNE-EINSATZ) ----------
assert.ok(app.includes("const ersOhne = (id) =>"), "App kennt „Ohne Einsatz“");
assert.ok(app.includes("ohne angelegten Einsatz: Die Zeit geht an den Planer"), "Vorschau erklärt die Bestätigung");
assert.ok(app.includes("Std. ohne Einsatz gehen an den Planer"), "Rückfrage beim Senden nennt es");
assert.ok(app.includes("Std. beim Planer"), "„Meine Anträge“ zeigt offene Zeit");
assert.ok(server.includes("for (const [id, ort] of SH_OHNE_EINSATZ) einsaetze.push("), "Server bietet die Kennungen an");
console.log("✓ erstattung-einsatz-datum: alle Prüfungen grün");
