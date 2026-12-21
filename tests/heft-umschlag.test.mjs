// KC-CLUB-HEFT-UMSCHLAG-GETRENNT (Wunsch Hansi 21.12.2026 „Bau einen Knopf nur Umschlag drucken und nur Innenteil drucken“ – Umschlag 200 g, innen 80 g):
// „📘 Nur Umschlag“ = äußerster Bogen (2 Druckseiten), „📄 Nur Innenteil“ = alle übrigen Bögen. Aufruf: node tests/heft-umschlag.test.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
const teil = fs.readFileSync(new URL("../teile/magazin.js", import.meta.url), "utf8");
const stueck = (anf, ende) => { const i = teil.indexOf(anf); assert.ok(i >= 0, anf); return teil.slice(i, teil.indexOf(ende, i)); };
const code = stueck("async function magHeftPdf(", "// Admin: Startnachricht an alle");
const lauf = async (art) => {
  const log = [], kn = { innerHTML: "" }, namen = [];
  const f = new Function("navigator", "window", "document", "MAGH", "magHeftBauen", "magHeftBoegen", "pdfAusCanvas", "teilenMitRueckfall", "melde", "URL", "File", "setTimeout", "$",
    code + "; return { magHeftPdf };")({ userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/142.0", maxTouchPoints: 0 }, {}, { createElement: () => ({ click() {}, remove() {}, style: {} }), body: { appendChild() {} }, getElementById: () => null },
    { cache: { nr: 1, seiten: Array.from({ length: 48 }, (_, i) => i + 1) } }, () => log.push("bauen"),
    (s) => Array.from({ length: s.length / 2 }, (_, i) => "B" + (i + 1)), // 48 Seiten → 24 Druckseiten (12 Blatt × vorne/hinten)
    (c, quer, s) => { log.push(s.join(",")); return "PDF"; }, async () => {}, () => {}, { createObjectURL: () => "blob:x", revokeObjectURL() {} },
    class { constructor(b, n) { namen.push(n); } }, () => {}, () => kn);
  await f.magHeftPdf(1, art);
  return { pdf: log[0], name: namen[0], html: kn.innerHTML };
};
let r = await lauf("umschlag");
assert.equal(r.pdf, "B1,B2", "Umschlag = erster Bogen vorne und hinten (Titel/Rückseite + Seite 2/vorletzte)");
assert.equal(r.name, "Club-Kueche_Nr1_Druckboegen_Umschlag.pdf");
assert.ok(/Umschlag fertig: 1 Blatt pro Heft/.test(r.html) && /beidseitig/.test(r.html) && /kurzen Kante/.test(r.html), "Hinweis Umschlag");
r = await lauf("innen");
assert.equal(r.pdf.split(",").length, 22, "Innenteil = übrige 11 Blatt (22 Druckseiten)"); assert.ok(r.pdf.startsWith("B3,B4,") && r.pdf.endsWith("B24"));
assert.equal(r.name, "Club-Kueche_Nr1_Druckboegen_Innenteil.pdf");
assert.ok(/Innenteil fertig: 11 Blätter pro Heft/.test(r.html) && /Sortieren/.test(r.html), "Hinweis Innenteil mit Sortieren");
r = await lauf("boegen"); assert.equal(r.pdf.split(",").length, 24, "alle Druckbögen unverändert"); assert.equal(r.name, "Club-Kueche_Nr1_Druckboegen_A4_quer.pdf");
r = await lauf("a5"); assert.equal(r.name, "Club-Kueche_Nr1_Heft_A5.pdf");
// Knöpfe und Erklärung im Heft-Fenster
assert.ok(teil.includes(`onclick="magHeftPdf(\${nr}, 'umschlag')">📘 Nur Umschlag</button>`) && teil.includes(`onclick="magHeftPdf(\${nr}, 'innen')">📄 Nur Innenteil</button>`), "zwei Knöpfe");
assert.ok(/<b>Umschlag auf festem Papier:<\/b>/.test(teil), "Erklärung „So wird es ein Heft“");
// Klammermarken nur auf dem ersten (äußeren) Bogen – der steckt in „Nur Umschlag“
assert.ok(/if \(!boegen\.length\) magHeftKlammerMarken/.test(teil));
// 4.108.0 (Hansi: „Mache hinten die beiden Wörter Klammer weg. Und die angedeutete Klammer in leichtem Grau“): keine Beschriftung, hellgrau
const klammer = stueck("function magHeftKlammerMarken(", "async function magHeftBauen");
assert.ok(!/fillText/.test(klammer) && !/#741521/.test(klammer), "Klammermarken ohne Wort „Klammer“ und nicht weinrot");
assert.ok(/farbe: "#bdb5af"/.test(teil) && /g\.strokeStyle = k\.farbe/.test(klammer), "Klammermarken hellgrau");
// KC-CLUB-HEFT-TITELRAHMEN: Titel-Doppelrahmen wie Rückseite (14/19 px), Platzhalter nie auf Papier
assert.ok(/\.hs-titel \.mag-titel::before \{ inset: 14px; border-width: 1\.5px; \} \.hs-titel \.mag-titel::after \{ inset: 19px; border-width: \.6px; \}/.test(teil), "Titelrahmen = Rückseitenrahmen");
assert.ok(/\.rueck::before \{ content: ""; position: absolute; inset: 14px; border: 1\.5px solid #c9a44c; \} \.rueck::after \{ content: ""; position: absolute; inset: 19px; border: \.6px solid #c9a44c; \}/.test(teil), "Rückseite unverändert");
assert.ok(/\.hs-titel \.mag-titelfoto small \{ display: none; \}/.test(teil), "Platzhalter-Hinweis nicht im Heft");
console.log("heft-umschlag: ok");
