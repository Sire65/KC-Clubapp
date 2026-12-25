// 4.67.0 KC-CLUB-ESELSOHR-GEBURTSTAGSBLUME (Wunsch Hansi 16.12.2026): Geburtstagsblume ein Jahr lang auf der Rückseite des Kopfes (Eselsohr),
// größer als im Garten, mit Schild und Schleife. Aufruf: node tests/eselsohr-geburtstagsblume.test.mjs (offline)
import assert from "node:assert/strict";
import fs from "node:fs";
const app = fs.readFileSync("app.js", "utf8") + "\n" + fs.readFileSync("teile/hilfetexte.js", "utf8") /* KC-CLUB-TEILE Stufe 6: Hilfetexte */, gt = fs.readFileSync("teile/garten.js", "utf8");
// 1) Reiter nur, solange die Geburtstagsblume höchstens 365 Tage alt ist (aus dem Garten-Speicher, keine Abfrage)
const stueck = app.slice(app.indexOf("const ES_GEB_TAB"), app.indexOf("const ES_FARBEN"));
let speicher = null, heute = "2026-12-17";
const E = new Function("gartenSpeicher", "heuteIso", "ES_TABS", stueck + "; return { esGebBlume, esTabsAlle, esTabKnoepfe };")(() => speicher, () => heute, [["uhr", "🕰️", "Uhr"]]);
assert.equal(E.esGebBlume(), null); assert.equal(E.esTabsAlle().length, 1, "ohne Garten kein 🎂-Reiter");
speicher = { g: { pflanzen: [{ art: "rose" }, { art: "edelweiss", geb: "2025-12-17" }, { art: "enzian", geb: "2026-12-17" }] } };
assert.equal(E.esGebBlume().art, "enzian", "die neueste Geburtstagsblume");
assert.equal(E.esTabsAlle()[0][0], "gebblume"); assert.match(E.esTabKnoepfe(), /esTab\('gebblume'\)/);
heute = "2027-12-17"; assert.equal(E.esGebBlume().art, "enzian", "genau ein Jahr: noch da");
heute = "2027-12-18"; assert.equal(E.esGebBlume(), null, "nach einem Jahr weg"); assert.equal(E.esTabsAlle().length, 1);
assert.ok(!/api\(/.test(stueck), "keine Abfrage");
// 2) esTab: Reiterleiste passt sich an, Garten-Teil wird nachgeladen, Anzeige über gtGebBuehne
const tab = app.slice(app.indexOf("function esTab(k) {"), app.indexOf("const esSichtbar"));
assert.ok(/leiste\.innerHTML = esTabKnoepfe\(\)/.test(tab) && /teilLaden\("garten"\)/.test(tab) && /gtGebBuehne\(f, esGebBlume\(\), ICH\?\.vorname \|\| ""\)/.test(tab));
assert.ok(/\$\{esTabKnoepfe\(\)\}<\/div>/.test(app), "Rückseite baut die Reiter über esTabKnoepfe");
// 3) Große Ansicht: Schleife, Blume, Holzschild mit Name/Geburtstag, Resttage – mit Stellvertretern gerendert
const umgebung = { localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, esc: (t) => String(t), heuteIso: () => heute, blattAuf() {},
  document: { getElementById: () => null, createElement: () => ({}), head: { appendChild() {} }, documentElement: { classList: { contains: () => false } } } };
const G = new Function(...Object.keys(umgebung), gt + "; return { gtGebBuehne };")(...Object.values(umgebung));
const f = {}, t = new Date(Date.now() - 10 * 864e5).toISOString();
G.gtGebBuehne(f, { art: "lotus", geb: new Date(Date.now() - 10 * 864e5).toISOString().slice(0, 10), gesaet: t, gegossen: t, geduengt: t, stand: t, wachs: 0 }, "Klaus");
for (const teil of ["gt-gg-schleife", "gt-gg-schild", "gt-gg-pfosten", "🎂 Geburtstagsblume", "Lotusblume", "für Klaus", "gt-geb-band", "hier noch 355 Tage", "gartenStart()"]) assert.ok(f.innerHTML.includes(teil), teil);
assert.ok(/\.gt-gg-blume \.gt-bild\{width:min\(56vw,230px\)/.test(gt), "größer als im Garten (96 px)");
assert.ok(/ohne-anim/.test(gt.slice(gt.indexOf("function gtGebBuehne"), gt.indexOf("function gtGebBuehne") + 2000)), "Funkeln nicht bei „ohne Animationen“");
assert.ok(/Eselsohr → 🎂/.test(gt) && /Reiter <b>🎂 Geburtstagsblume<\/b>/.test(app), "Hinweis nach dem Säen und Hilfe");
console.log("eselsohr-geburtstagsblume: ok");
