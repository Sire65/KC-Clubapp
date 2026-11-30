// 3.69.0 KC-CLUB-GEB-VORSCHLAG (Hansi 30.11.2026: „baue automatisch ein, dass die Club-App selber 3 Wochen vor einem Geburtstag den Vorschlag an mich macht:
// Klaus hat am x Geburtstag. Möchtest du eine Karte starten?“). Aufruf: node tests/geb-vorschlag.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const teil = app.slice(app.indexOf("const GBV = {"), app.indexOf("async function dankeHinweis(h) {"));
// Rechenteil ausführen
const heuteIso = () => "2026-11-30";
const f = new Function("heuteIso", "ICH", teil.slice(0, teil.indexOf("async function gbvMerken")) + "; return { gbvTageBis, gbvKandidaten };");
const { gbvTageBis, gbvKandidaten } = f(heuteIso, { person_id: "ich" });
assert.deepEqual(gbvTageBis("12-17", "2026-11-30"), { datum: "2026-12-17", tage: 17 }, "Klaus am 17.12. → in 17 Tagen");
assert.deepEqual(gbvTageBis("01-05", "2026-11-30"), { datum: "2027-01-05", tage: 36 }, "Geburtstag im Januar → nächstes Jahr");
const M = [{ person_id: "klaus", geburtstag: "12-17" }, { person_id: "anne", geburtstag: "12-21" }, { person_id: "zuspaet", geburtstag: "12-01" },
  { person_id: "weit", geburtstag: "12-22" }, { person_id: "geheim", geburtstag: null }, { person_id: "ich", geburtstag: "12-10" }];
const ids = (merk = {}) => gbvKandidaten(M, merk, "2026-11-30", "ich").map((x) => x.m.person_id);
assert.deepEqual(ids(), ["klaus", "anne"], "2 bis 21 Tage vorher, nächster zuerst; nicht ich, nicht ohne freigegebenen Geburtstag, nicht morgen (1 Tag), nicht in 22 Tagen");
assert.deepEqual(ids({ "2026-12-17": { klaus: "nein" } }), ["anne"], "„Nein, danke“ → für diesen Geburtstag nicht mehr");
assert.deepEqual(ids({ "2026-12-17": { klaus: "spaeter:2026-11-30" } }), ["anne"], "„Später“ → heute nicht mehr");
assert.deepEqual(ids({ "2026-12-17": { klaus: "spaeter:2026-11-29" } }), ["klaus", "anne"], "„Später“ von gestern → heute wieder");
// Ablauf
assert.ok(/if \(!ICH\?\.admin \|\| GBV\.lauf \|\| GBV\.gefragt\) return;/.test(teil), "nur für den Admin, höchstens eine Frage je Start");
assert.ok(/laufend = \(\(await api\("gk_gemeinsam_liste"\)\)\?\.karten \|\| \[\]\)\.map\(\(k\) => k\.fuer\); \} catch \{ return; \}/.test(teil), "nicht, wenn schon eine gemeinsame Karte läuft (Liste unbekannt → nicht fragen)");
assert.ok(teil.includes("hat am ${esc(tag)} Geburtstag</b>") && teil.includes("Möchtest du eine <b>gemeinsame Karte</b> starten?"), "Text wie gewünscht");
assert.ok(teil.includes('data-w="ja">👥 Ja, Karte starten') && teil.includes('data-w="spaeter">⏰ Später') && teil.includes('data-w="nein">Nein, danke'), "drei Antworten");
assert.ok(teil.includes('await kartenBaukasten(pid, "geburtstag");'), "Ja öffnet die Geburtstagskarte (offen bis: 1 Tag vorher, KC-CLUB-GK-BIS)");
assert.ok(/setTimeout\(gbVorschlagPruefen, 11000\); \/\* 3\.69\.0 KC-CLUB-GEB-VORSCHLAG \*\//.test(app) && /if \(GBV\.offen\) \{ GBV\.offen = false;/.test(app), "beim Start und beim Zurückkommen auf die Startseite");
assert.ok(/einstSpeichern\("geb_vorschlag", neu\)/.test(teil), "gemerkt geräteübergreifend");
assert.ok(/geb_vorschlag: \(w\) => Object\.fromEntries/.test(readFileSync(new URL("../supabase/functions/kc-club/index.ts", import.meta.url), "utf8")), "Server nimmt die Einstellung geb_vorschlag nur geprüft an");
console.log("geb-vorschlag: ok");
