// 4.76.0 KC-CLUB-GEBBLUME-LAUFSCHRIFT (Wunsch Hansi 17.12.2026): Geburtstagskind wird in der Laufschrift auf seine Blume im Eselsohr hingewiesen.
// Aufruf: node tests/gebblume-laufschrift.test.mjs (offline)
import assert from "node:assert/strict";
import fs from "node:fs";
const app = fs.readFileSync("app.js", "utf8") + "\n" + fs.readFileSync("teile/hilfetexte.js", "utf8") /* KC-CLUB-TEILE Stufe 6: Hilfetexte */;
const fn = app.slice(app.indexOf("function ilGebBlume()"), app.indexOf("function esGebBlumeAuf()"));
// nachspielen
let speicher = {}, an = true, blume = null;
const ilGebBlume = new Function("esGebBlume", "esAn", "esLies", "heuteIso", "ES_GEB_HINWEIS_TAGE", fn + "; return ilGebBlume;")(
  () => blume, () => an, (k, d) => (k in speicher ? speicher[k] : d), () => "2026-12-17", 7);
assert.equal(ilGebBlume(), null, "ohne Blume kein Hinweis");
blume = { art: "schokokosmee", geb: "2026-12-17" };
assert.equal(ilGebBlume(), blume, "frisch gesät → Hinweis");
speicher.gebblume_gesehen = "2026-12-17"; assert.equal(ilGebBlume(), null, "angesehen → weg");
speicher = {}; an = false; assert.equal(ilGebBlume(), null, "Eselsohr aus → kein Hinweis"); an = true;
blume = { art: "x", geb: "2026-12-09" }; assert.equal(ilGebBlume(), null, "nach 7 Tagen weg");
blume = { art: "x", geb: "2026-12-10" }; assert.ok(ilGebBlume(), "am 7. Tag noch da");
assert.ok(/add\(\{ id: "geb:blume:" \+ gb\.geb, stufe: "gold", sym: "🌸"/.test(app) && /knoepfe: \[\["🌸 Ansehen", "esGebBlumeAuf\(\)"\]\]/.test(app), "Laufschrift-Meldung mit Knopf");
assert.ok(/function esGebBlumeAuf\(\) \{ esOeffnen\("gebblume"\); \}/.test(app), "öffnet das Eselsohr beim 🎂-Reiter");
assert.ok(/if \(k === "gebblume"\) \{ const p = esGebBlume\(\); if \(p\) esSchreib\("gebblume_gesehen", p\.geb\);/.test(app), "Ansehen wird gemerkt");
assert.ok(/id: "gebblume_laufband"/.test(app), "Hilfe-Eintrag");
console.log("gebblume-laufschrift: ok");
