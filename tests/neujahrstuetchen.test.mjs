// 4.175.0 KC-CLUB-NEUJAHRSTUETCHEN (Hansi 26.12.2026): 01.–06.01. ein virtuelles Samentütchen im Neujahrsgruß, einmal je Jahr, mit seltenem Glücksklee.
// Aufruf: node tests/neujahrstuetchen.test.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
const srv = fs.readFileSync("supabase/functions/kc-club/index.ts", "utf8"), gt = fs.readFileSync("teile/garten.js", "utf8"), app = fs.readFileSync("app.js", "utf8");
// Server: Zeitraum und Kennung je Jahr
const tat = new Function("return " + srv.match(/const gartenNeujahrTat = (\(tag: string\) => \{[^\n]*\});\n/)[1].replace(": string", ""))();
for (const [tag, soll] of [["2026-12-31", null], ["2027-01-01", "neujahr-2027"], ["2027-01-06", "neujahr-2027"], ["2027-01-07", null], ["2028-01-02", "neujahr-2028"]]) assert.equal(tat(tag), soll, tag);
assert.ok(/if \(nt && !\(g\.taten \|\| \[\]\)\.includes\(nt\)\) \{ g = await gartenSchreiben/.test(srv), "einmal je Jahr, auch mit mehreren Geräten");
assert.ok(/const nt = gd \? gartenNeujahrTat\(heute\) : null;/.test(srv), "nur mit Garten-Freigabe (Mitglieder und Aushilfen)");
assert.ok(/if \(GARTEN_NEUJAHR_ARTEN\[art\] && !gartenHatNeujahr\(g\)\) throw new Fehler/.test(srv), "Glücksklee nur mit Neujahrstütchen");
const zahl = srv.slice(srv.indexOf("async function gartenZahl()"), srv.indexOf("// Mein Geburtstagsgeschenk gerade fällig?"));
assert.ok(/\.select\("pflanzen"\)/.test(zahl) && !/person_id|name/i.test(zahl) && /< 600000/.test(zahl), "nur Zahlen, keine Namen, 10 Minuten gemerkt");
// Walnüsse: das Tütchen zählt nicht als besondere Tat
const runden = new Function("g", "HOERNCHEN_TAGE", "return " + srv.slice(srv.indexOf("function hoernchenAus(g: any)")).match(/const runden = ([^\n]*);/)[1].replaceAll("(x: string)", "(x)").replace(/\/\*.*?\*\//, ""));
assert.equal(runden({ tage: 0, taten: ["neujahr-2027"] }, 30), 0); assert.equal(runden({ tage: 0, taten: ["rezept", "neujahr-2027"] }, 30), 1);
// Garten: Auswahl, Rezept, Hinweis
let html = "", merk = {};
const u = { localStorage: { getItem: (k) => merk[k] ?? null, setItem: (k, v) => { merk[k] = v; }, removeItem: (k) => { delete merk[k]; } }, esc: (s) => String(s), stillFehler() {}, melde() {}, heuteIso: () => "2027-01-01",
  document: { getElementById: () => ({}), createElement: () => ({}), head: { appendChild() {} } }, blattAuf: (id, h) => { html = h; }, $: () => ({ querySelector: () => null }), aktuelleAnsicht: "start", api: async () => ({}), frei: () => true, nurTest: () => false };
const G = new Function(...Object.keys(u), gt + "; return { GT, GT_ARTEN, GT_REZEPTE, gtSvg, gtTuetchen, gtTuetenHinweis, gartenNeujahr, GT_TUETE_MERK, GT_CACHE };")(...Object.values(u));
for (const st of [0, 1, 2, 3, 4]) assert.ok(/^<svg[\s\S]*<\/svg>$/.test(G.gtSvg("gluecksklee", st)) && !/NaN|undefined/.test(G.gtSvg("gluecksklee", st)), "Zeichnung Stufe " + st);
const r = G.GT_REZEPTE.gluecksklee; assert.ok(r.zutaten.length > 5 && !/klee/i.test(r.zutaten.join()) && /nicht mitkochen/.test(r.dazu), "Klee gehört nicht in den Topf");
const g = { tage: 9, offen: 1, taten: ["neujahr-2027"], pflanzen: [], neujahr: { jahr: "2027", gaerten: 4, pflanzen: 11 } };
G.GT.g = g; G.gtTuetchen(); assert.ok(html.includes("gtWahl('gluecksklee')") && html.indexOf("🌿 Kräuter") < html.indexOf("🌸 Blumen") && /reif in 7 Tagen · 📖 Rezept/.test(html), "Glücksklee und Kräuter oben");
G.GT.g = { ...g, neujahr: undefined }; G.gtTuetchen(); assert.ok(html.includes("gluecksklee") && html.indexOf("🌸 Blumen") < html.indexOf("🌿 Kräuter"), "nach dem 6.1. geöffnet: Glücksklee noch da, Reihenfolge wie sonst");
G.GT.g = { ...g, neujahr: undefined, taten: ["rezept"] }; G.gtTuetchen(); assert.ok(!html.includes("gluecksklee"), "ohne Neujahrstütchen kein Glücksklee");
G.GT.g = { ...g, pflanzen: [{ art: "gluecksklee" }] }; G.gtTuetchen(); assert.ok(!html.includes("gluecksklee"), "nur einmal");
G.GT.g = { ...g, offen: 0 }; html = ""; G.gtTuetchen(true); assert.ok(html.includes("gtVorschauWahl('gluecksklee')") && !html.includes("gtWahl("), "Vorschau sät nichts");
assert.ok(G.gtTuetenHinweis(g, "2027-01-01").text.startsWith("🥂 Dein Neujahrsgeschenk"));
merk = { [G.GT_CACHE]: JSON.stringify({ tag: "2027-01-01", g }) };
assert.deepEqual(await G.gartenNeujahr(), { gaerten: 4, pflanzen: 11, eigene: 0 }); assert.equal(G.gtTuetenHinweis(g, "2027-01-02"), null, "gilt als gezeigt"); assert.ok(G.gtTuetenHinweis(g, "2027-01-04"), "Erinnerung nach 3 Tagen");
merk = { [G.GT_CACHE]: JSON.stringify({ tag: "2027-01-01", g: { ...g, offen: 0 } }) }; assert.equal(await G.gartenNeujahr(), null, "schon ausgesät → nichts");
// Gruß: nur Neujahr/nachträglich, nur mit Garten; kein doppelter Hinweis
assert.ok(/if \(!sil\) jwTuete\(f, !!vorschau, zu\)\.catch\(stillFehler\);/.test(app) && /async function jwTuete\([^\n]*\n  if \(!jwGartenDa\(\)\) return;/.test(app) && /tuete && !\(typeof jwTueteKommt === "function" && jwTueteKommt\(\)\)/.test(gt));
console.log("neujahrstuetchen: ok");
