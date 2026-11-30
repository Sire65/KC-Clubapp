// 3.80.0 KC-CLUB-DRUCK-BLATT-EINPASSEN (Fund Hansi 30.11.2026 auf Willfrieds Handy: „Mittwoch 09. und Freitag 11. werden unten abgeschnitten“):
// Dienstplan-Blätter sind genau ein A4-Blatt (overflow: hidden). Mit größerer Handy-Schrift liefen Blätter mit zwei Tagen über – unten fehlten
// Personen, „Bedarf / besetzt“ und „Ampel“. Jetzt: Handy-Schriftvergrößerung gilt für Druckseiten nicht, und jedes übervolle Blatt wird vor
// Vorschau und PDF verkleinert statt abgeschnitten.
// Aufruf: node tests/dp-pdf-einpassen.test.mjs
import assert from "node:assert/strict";
import { programmText } from "./programm.mjs";
const app = programmText();
const stueck = (a, b) => { const i = app.indexOf(a), j = app.indexOf(b, i + 1); assert.ok(i > 0 && j > i, "Stelle fehlt: " + a); return app.slice(i, j); };

// 1. Einbindung: Vorschau, PDF und System-Druck
assert.ok(/const DRUCK_SCHRIFT_FEST = "html,body\{-webkit-text-size-adjust:100%!important;text-size-adjust:100%!important\}"/.test(app), "Handy-Schrift für Druckseiten fest");
assert.ok(/#druck\{display:block!important\} \$\{DRUCK_SCHRIFT_FEST\}/.test(app), "druckHtml (Vorschau + PDF) mit fester Schrift");
assert.ok(/@media print \{ \$\{DRUCK_SCHRIFT_FEST\} \}/.test(app), "System-Druck mit fester Schrift");
assert.ok(/rahmen\.onload = \(\) => \{ try \{ druckBlaetterEinpassen\(rahmen\.contentDocument\); \} catch \{\} \};/.test(app), "Vorschau passt die Blätter ein");
const pdf = stueck("async function druckPdfBlob()", "const druckDateiName");
assert.ok(pdf.indexOf("druckBlaetterEinpassen(doc);") > 0 && pdf.indexOf("druckBlaetterEinpassen(doc);") < pdf.indexOf("const hoehe = "), "PDF: erst einpassen, dann messen und zeichnen");
assert.ok(pdf.indexOf("druckBlaetterEinpassen(doc);") < pdf.indexOf("XMLSerializer"), "PDF: eingepasste Größe geht mit ins Bild (Inline-Stil)");

// 2. Verhalten mit einem nachgebauten Blatt: Höhe wächst mit Schrift (--zf) bzw. Zoom der Tabelle
const fn = new Function(stueck("function druckBlaetterEinpassen(doc)", "\n}\n") + "\n}\nreturn druckBlaetterEinpassen;")();
const blatt = ({ zeilen, zeileMm, zf = null, mitZf = true }) => {
  const vars = new Map(zf ? [["--zf", String(zf)]] : []), tab = { style: { zoom: "" } };
  const zfJetzt = () => (mitZf ? parseFloat(vars.get("--zf")) || 1 : 1), zoom = () => parseFloat(tab.style.zoom) || 1;
  Object.defineProperty(tab, "offsetHeight", { get: () => zeilen * zeileMm * zfJetzt() * zoom() });
  const bl = { clientHeight: 180, style: { getPropertyValue: (k) => vars.get(k) || "", setProperty: (k, v) => vars.set(k, v) }, querySelector: () => tab };
  Object.defineProperty(bl, "scrollHeight", { get: () => Math.max(180, 20 + tab.offsetHeight) });
  return { bl, tab, vars };
};
const doc = (bls) => ({ querySelectorAll: (q) => (assert.equal(q, "#druck .dpd-blatt"), bls.map((x) => x.bl)) });
const passt = (x) => x.bl.scrollHeight - x.bl.clientHeight <= 1;

const ok = blatt({ zeilen: 20, zeileMm: 7, zf: 1.03 }); // passt schon: unverändert
const voll = blatt({ zeilen: 26, zeileMm: 7, zf: 1.03 }); // Handy-Schrift: 26 × 7,2 mm > 160 mm
const sehrVoll = blatt({ zeilen: 26, zeileMm: 12, zf: 1.2 }); // so groß, dass --zf allein nicht reicht
const ohneZf = blatt({ zeilen: 30, zeileMm: 7, mitZf: false }); // Blatt ohne --zf-Schrift (z. B. Wunschplan)
const r = fn(doc([ok, voll, sehrVoll, ohneZf]));
assert.equal(ok.vars.get("--zf"), "1.03", "passendes Blatt bleibt, wie es ist");
assert.equal(r.length, 3, "nur übervolle Blätter werden angepasst");
for (const x of [voll, sehrVoll, ohneZf]) assert.ok(passt(x), "nach dem Einpassen passt jedes Blatt – nichts wird abgeschnitten");
assert.ok(parseFloat(voll.vars.get("--zf")) < 1.03 && !voll.tab.style.zoom, "erst die Schrift (--zf) kleiner, ohne Zoom");
assert.ok(parseFloat(sehrVoll.vars.get("--zf")) <= 0.6 && parseFloat(sehrVoll.tab.style.zoom) < 1, "reicht die Schrift nicht: Tabelle verkleinern");
assert.ok(parseFloat(ohneZf.tab.style.zoom) < 1, "Blatt ohne --zf: Tabelle verkleinern");
assert.ok(r.every((x) => x.passt), "Rückmeldung: alle passen");

console.log("dp-pdf-einpassen: alle Prüfungen bestanden");

// 3. iPhone „📤 Teilen“ (HTML-Datei, gedruckt außerhalb der App): vorher eingepasst
const teilen = stueck("async function druckTeilen()", "\n}\n");
assert.ok(/const html = await druckHtmlEingepasst\(false\);/.test(teilen), "Teilen gibt die eingepasste Seite weiter");
const ein = stueck("async function druckHtmlEingepasst(vorschau)", "\n}\n");
assert.ok(/druckBlaetterEinpassen\(ifr\.contentDocument\)/.test(ein) && /finally \{ ifr\.remove\(\); \}/.test(ein) && /catch \{ return html; \}/.test(ein), "unsichtbares Fenster, Fehler → wie bisher");
console.log("dp-pdf-einpassen: iPhone-Teilen geprüft");
