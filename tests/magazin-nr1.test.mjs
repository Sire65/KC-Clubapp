// KC-CLUB-MAGAZIN-NR1 (06.11.2026): Club-Küche Nr. 1 = Januar 2027 mit Rückblick Weihnachtsmarkt, Küchenwitz und Küchentipps. Aufruf: node tests/magazin-nr1.test.mjs (offline)
import { seiteText } from "./seite.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const teil = lies("teile/magazin.js"), html = seiteText();
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const code = teil.slice(teil.indexOf("const MAG_START"), teil.indexOf("const MAG = {")) + "; const MAG = { jahr: 2027, monat: 1 };"
  + teil.slice(teil.indexOf("const MAG_RUBRIK_ART"), teil.indexOf("async function magStart"));
const { MAG_START, MAG_AUSGABEN, magHeftHtml, magNummer } = new Function("esc", "jsArg", code + "; return { MAG_START, MAG_AUSGABEN, magHeftHtml, magNummer };")(esc, JSON.stringify);
// erste Ausgabe im Januar 2027
assert.deepEqual(MAG_START, { jahr: 2027, monat: 1 }); assert.equal(magNummer(2027, 1), 1);
const nr1 = MAG_AUSGABEN[1];
assert.ok(nr1 && nr1.rueckblick && nr1.witz && Array.isArray(nr1.tipp) && nr1.tipp.length === 2, "Nr. 1: Rückblick, Witz, zwei Tipps");
// Rückblick Weihnachtsmarkt: echte Eckdaten, offene Ergebnisse als sichtbarer Platzhalter (nie erfunden)
const rb = magHeftHtml("rueckblick", nr1.rueckblick);
assert.ok(rb.includes("04.–13.12.") && rb.includes("Impressionen"), "Eckdaten, Impressionen");
// Kasten „Unser Angebot am Stand“ in Nr. 1 entfernt (Wunsch Hansi 19.12.2026); ohne Preise kein Kasten, mit Preisen weiter da
assert.ok(!nr1.rueckblick.angebot && !rb.includes("Angebot am Stand") && !rb.includes("Grünkohleintopf"), "Nr. 1 ohne Preiskasten");
const rbPreise = magHeftHtml("rueckblick", { ...nr1.rueckblick, angebot: [["Grünkohleintopf", "5,50"]] });
assert.ok(rbPreise.includes("Unser Angebot am Stand") && rbPreise.includes("Grünkohleintopf") && rbPreise.includes("5,50 €"), "Preiskasten erscheint, wenn Preise eingetragen sind");
assert.ok(nr1.rueckblick.fakten.every(([, v]) => v != null) && !/<small>Helfende/.test(rb), "keine offenen Zahlen mehr im Rückblick (Helfende raus, Hansi 21.12.2026)");
assert.ok(rb.includes("Einverständnis"), "Fotos nur mit Einverständnis");
assert.ok(rb.includes("eine Tonne Grünkohl") && rb.includes("<b>Reinhilde</b>") && rb.includes("<i>Vorweg gesagt") && !rb.includes("**"), "Weihnachtsmarkt-Nachlese 2026 (Hansi 07.12.) mit fett/kursiv");
assert.ok(rb.includes("<b>Fred</b> drückte uns aus der Eifel") && rb.includes("Einige Tage vor der Eröffnung"), "Nachlese: Fred aus der Eifel, einige Tage Vorbereitung (Hansi 11.12.)");
assert.ok(nr1.vorwort.absaetze[0].includes("auch in der Club-App findet") && nr1.vorwort.absaetze[1].includes("Zehn Tage") && nr1.vorwort.absaetze[1].includes("Nachbereitung"), "Vorwort Heft 1 (Hansi 10.12.)");
const pt = magHeftHtml("portraet", nr1.portraet);
assert.ok(pt.includes("Frikadellen") && pt.includes("Haus Pröbsting") && !pt.includes("Foto folgt") && pt.includes("magazin/portraet/nr01-hansi-jung.webp") && pt.includes("<b>Marienhospital Lünen</b>") && !pt.includes("**"), "Porträt Hansi in Heft 1 (10.12.), Foto seit 4.107.0");
assert.ok(nr1.auflage === "Erstausgabe – 30 Stück" && teil.includes(`const MAG_VERANTWORTLICH = "Hans-Joachim Koch"`) && teil.includes("<dt>Verantwortlich für den Inhalt</dt><dd>${esc(MAG_VERANTWORTLICH)}</dd>") && teil.includes("<dt>Auflage</dt>"), "Impressum Heft 1: verantwortlich Hansi, Auflage 30 (10.12.)");
assert.ok(nr1.hobby.bild === "magazin/hobby/nr01-jecke-berliner.webp" && fs.statSync(new URL("../magazin/hobby/nr01-jecke-berliner.webp", import.meta.url)).size < 200000 && magHeftHtml("hobby", nr1.hobby).includes("jecke-berliner.webp") && magHeftHtml("hobby", nr1.hobby).includes("nicht essbar"), "Bastelecke Heft 1: jecke Berliner mit Bild (Hansi 10.12.)");
{ const lk = magHeftHtml("links", nr1.links); assert.ok(nr1.links.length === 6 && nr1.links.every((l) => /^https:\/\//.test(l.url) && l.warum.length > 60 && fs.readFileSync(new URL("../" + l.qr, import.meta.url), "utf8").startsWith("<svg")) && lk.includes("bzfe.de/kueche-und-alltag/einkaufen/der-saisonkalender") && lk.includes("nr01-dge.svg") && lk.includes("toogoodtogo.com/de") && lk.includes("rel=\"noopener noreferrer\""), "Linktipps Heft 1: 6 Links mit QR und Begründung (Hansi 13.12.)"); assert.equal(magHeftHtml("links", []), ""); }
// Witz als Bonzettel, Tipps mehrspaltig und im farbigen Kasten
const w = magHeftHtml("witz", nr1.witz), t = magHeftHtml("tipp", nr1.tipp);
assert.ok(w.includes('class="mag-bon"') && w.includes("Niedrigtemperatur") && w.includes("Bon 0001"));
assert.ok(t.includes('class="mag-spalten"') && t.includes('class="mag-kasten"') && t.includes("Beurre blanc") && t.includes("Warum es funktioniert"));
assert.ok(w.includes("mag-einsenden") && t.includes("mag-einsenden") && rb.includes("mag-einsenden"), "Einsenden-Knopf für die nächste Ausgabe");
// Platzhalter bleiben für Rubriken ohne Heftinhalt; Ausgabe ohne Eintrag ändert nichts
assert.ok(teil.includes("else if (heft[r.id]) inhalt = magHeftHtml(r.id, heft[r.id]);"));
assert.equal(magHeftHtml("portraet", {}), ""); // 2.878.0: Backstube und Bastelecke haben jetzt Heftinhalt
// Gestaltung vorhanden
for (const k of [".mag-spalten", ".mag-kasten", ".mag-bon", ".mag-fakten", ".mag-fotos", ".mag-offen"]) assert.ok(html.includes(k + " "), "CSS " + k);
console.log("magazin-nr1: ok");
// KC-CLUB-MAGAZIN-OHNE-ANSCHRIFT (Hansi 19.12.2026): Impressum im Heft ohne Anschrift (c/o Klaus Zander) – das Impressum der App behält sie
assert.ok(!teil.includes("<dt>Anschrift</dt>") && !teil.includes("An den 12 Bäumen"), "Magazin-Impressum ohne Anschrift");
assert.ok(lies("app.js").includes("c/o Klaus Zander"), "App-Impressum unverändert mit Anschrift");
// KC-CLUB-MAGAZIN-OHNE-REDAKTION (Hansi 19.12.2026): im fertigen Heft lesen Mitglieder nirgends „Redaktion“ (Platzhalter sieht nur der Admin im Entwurf)
for (const t of ["von der Redaktion", "Zeilen der Redaktion", "sprecht die Redaktion", "in der Redaktion mitzumachen", "<dt>Redaktion</dt>"]) assert.ok(!teil.includes(t), "ohne Redaktion: " + t);
assert.ok(!JSON.stringify(nr1.vorwort).includes("Redaktion") && !JSON.stringify(nr1.club).includes("Redaktion"), "Nr. 1 Vorwort und Clubseite ohne Redaktion");
// KC-CLUB-MAGAZIN-OHNE-HELFENDE (Hansi 21.12.2026)
assert.ok(!/\["Helfende"/.test(fs.readFileSync(new URL("../teile/magazin.js", import.meta.url), "utf8")), "kein offenes Feld „Helfende“ im Rückblick");
console.log("✓ ohne Helfende-Feld");
