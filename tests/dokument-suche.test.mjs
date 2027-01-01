// KC-CLUB-DOKUMENT-SUCHE + KC-CLUB-RICHTIG-EINSORTIERT (Wunsch Hansi 01.01.2027): Live-Suche über alle Dokumente, falsch Einsortiertes erkennen.
// Aufruf: node tests/dokument-suche.test.mjs (offline). Ablauf im Browser: tests/inhaltsverzeichnis.browser.mjs.
import fs from "node:fs";
import assert from "node:assert/strict";
import { programmText } from "./programm.mjs";
import { FASSUNG_REGEL } from "../supabase/functions/kc-club/fassungen.js";
const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8"), app = programmText(), srv = lies("supabase/functions/kc-club/index.ts");
const teil = (von, bis) => { const i = app.indexOf(von), j = app.indexOf(bis, i + 1); assert.ok(i >= 0 && j > i, von); return app.slice(i, j); };
const feste = Function("return " + srv.match(/const FESTE_ORDNER[^=]*= (\{[\s\S]*?\n\});/)[1])();
const P = new Function("lsLesen", "stillFehler", 'const AR_AUTO = { aktion: ["🎉", "Aktionen"] };' + teil("const suNorm = ", "function suMusterFuer(") + teil("const arWoerter = ", "const AR_SUCH_SEITE") + 'const AR_ZIEL_KEY = "x";' + teil("const AR_VORSCHLAG = [", "// ---------- KC-CLUB-ARCHIV-MENUE") + teil("const AR_PASST_KEY", "let AR_ABLAGE")
  + "\nreturn { arSuchen, arFalschVorschlaege };")(() => null, () => {});

// ----- Suche -----
const ordner = [...Object.entries(feste).map(([k, f]) => ({ id: k, kennung: k, titel: f.titel, register: f.register, nur_vorstand: !["chronik", "protokolle"].includes(k) })), { id: "ich", besitzer: "X", eigen: true, titel: "Probe", register: ["Rechnungen", "Dienste", "Fotos", "Sonstiges"] }];
const x = (id, ordner_id, register, titel, datum, mehr = {}) => ({ id, ordner_id, register, titel, datum, status: "ok", aktuell: null, name: titel + ".pdf", ...mehr });
const d = { ordner, fassungen: FASSUNG_REGEL, alben: [{ id: "al", name: "Grillabend", jahr: 2026 }], auto: [{ id: "au", art: "aktion", titel: "Sommerfest", text: "im Garten", datum: "2026-08-01" }], dokumente: [
  x("alt", "weihnachtsmarkt", "Planung & Dienste", "Dienstplan Markt", "2026-11-21", { aktuell: "neu" }), x("neu", "weihnachtsmarkt", "Planung & Dienste", "Dienstplan Markt", "2026-11-25"), x("frueh", "weihnachtsmarkt", "Planung & Dienste", "Dienstplan Entwurf", "2025-10-01"),
  x("im", "weihnachtsmarkt", "Planung & Dienste", "Neuer Dienstplan", "2026-12-01"), x("beschr", "vertraege", "Kasse", "Liste", "2026-12-24", { beschreibung: "gehört zum Dienstplan", stichworte: ["Übung"] }), x("fremd", "gibtsnicht", "x", "Dienstplan geheim", "2026-01-01")] };
const ids = (q, o) => P.arSuchen(d, q, o).treffer.map((e) => e.x.id);
assert.deepEqual(ids("dienstplan"), ["neu", "frueh", "im", "beschr", "alt"], "Titelanfang, neueste zuerst; im Titel; woanders; frühere Fassung zuletzt; Unbekanntes nie");
assert.deepEqual(ids("DIENSTPLAN november"), ["neu", "alt"], "Monat"); assert.deepEqual(ids("25.11.2026"), ["neu"]); assert.deepEqual(ids("uebung"), ["beschr"], "Umlaute"); assert.deepEqual(ids("plan dienst entw"), ["frueh"], "Wörter in beliebiger Folge");
let s = P.arSuchen(d, "dinstplan markt"); assert.ok(s.aehnlich && s.treffer[0].x.id === "neu", "Tippfehler"); assert.ok(!P.arSuchen(d, "dienstplan").aehnlich); assert.equal(P.arSuchen(d, "  ").treffer.length, 0); assert.equal(P.arSuchen(d, "xyzxyz").treffer.length, 0);
assert.deepEqual(ids("grillabend"), ["al"]); assert.deepEqual(ids("sommerfest garten"), ["au"]); assert.ok(ids("versicherungen").includes("vertraege"), "Ordner über sein Register"); assert.deepEqual(ids("liste", "weihnachtsmarkt"), [], "nur dieser Ordner"); assert.deepEqual(ids("dienstplan", "vertraege"), ["beschr"]);
const viele = { ordner, dokumente: Array.from({ length: 3000 }, (_, i) => x("n" + i, "vertraege", "Kasse", "Beleg Nummer " + i, "2026-01-01")) }, t0 = performance.now(); P.arSuchen(viele, "beleg 29"); assert.ok(performance.now() - t0 < 500, "bleibt beim Tippen flüssig");
assert.doesNotMatch(teil("function arSuchen(", "const AR_SUCH_SEITE"), /AR\.jahr|AR\.register|persoenlich/, "kein Filter versteckt Treffer");

// ----- Richtig einsortiert? -----
const falsch = (dok, o = dok.ordner_id, gemerkt = []) => P.arFalschVorschlaege({ ...d, dokumente: [dok] }, ordner.find((y) => y.id === o), gemerkt).map((f) => `${f.o.id} › ${f.r}`)[0] || null;
for (const [o, reg, titel, ziel, name] of [["fahrten", "Planung", "Reisebestätigung Kreuzfahrt", "fahrten › Buchungen"], ["weihnachtsmarkt", "Checklisten", "Kassenbon Köcheclub", "weihnachtsmarkt › Einkauf & Kasse", "Zaehlformular_A4.pdf"], ["weihnachtsmarkt", "Checklisten", "Händler Ausweise Weihnachtsmarkt 2026", "weihnachtsmarkt › Planung & Dienste"],
  ["weihnachtsmarkt", "Sonstiges", "Notfallnummern_Weihnachtsmarkt_2026", "weihnachtsmarkt › Planung & Dienste"], ["weihnachtsmarkt", "Sonstiges", "Etikettenschilder", "anleitungen › Schilder"], ["weihnachtsmarkt", "Planung & Dienste", "Dienst tauschen Club App", "anleitungen › App & Anmelden"],
  ["weihnachtsmarkt", "Planung & Dienste", "Dienstplan Weihnachtsmarkt Werne 2026", null], ["weihnachtsmarkt", "Preise & Werbung", "Werbeplakat Einzelseite", null], ["weihnachtsmarkt", "Planung & Dienste", "Lageplan Weihnachtsmarkt", null], ["vertraege", "Verträge", "Vertrag Köcheclub", null], ["besprechungen", "Unterlagen", "Erstattung Stunden km Entwurf", null],
  ["anleitungen", "Geräte", "Winterhalter Kurzanleitung", null], ["personal", "Meldungen", "Rechnung Meldung", null], ["ich", "Sonstiges", "Rechnung Fahrtkosten", "ich › Rechnungen"], ["ich", "Sonstiges", "Mietvertrag Halle", null], ["ich", "Sonstiges", "Irgendwas", null]])
  assert.equal(falsch(x("1", o, reg, titel, "2026-01-01", name ? { name } : {})), ziel, titel);
assert.equal(falsch(x("1", "vertraege", "Sonstiges", "Zeitungsartikel WA", "2026-01-01")), null, "nie aus „nur Clubleitung“ in einen Ordner für alle");
assert.equal(falsch(x("1", "fahrten", "Planung", "Reisebestätigung Kreuzfahrt", "2026-01-01"), "fahrten", ["1"]), null, "„Passt so“ bleibt still");
// ----- Einbau -----
const bu = lies("teile/buero.js"), fs2 = lies("teile/fassungen.js"); assert.match(bu, /class="bu-suchfeld" onclick="arSuchBlatt\(\)"/, "Feld im Büro"); assert.match(fs2, /onclick='einmal\(this, \(\) => afsUmsortieren/, "verschoben wird nur auf Antippen");
assert.ok(lies(".github/workflows/tests.yml").includes("node tests/dokument-suche.test.mjs"), "läuft in der CI");
console.log("dokument-suche: ok");
