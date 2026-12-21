// KC-CLUB-HEFT-THEMEN (Wunsch Hansi 21.12.2026 „Neues Thema muss auf der Folgeseite beginnen, wenn nur wenig Platz ist. Nicht Überschrift und 2 Sätze auf
// eine Seite und dann auf Folgeseite weiter. Nur ab 1/2 Seite Platz auf der gleichen Seite anzeigen … wie ein Profimagazin“): Satzregeln im A5-Heft.
// Aufruf: node tests/heft-themen.test.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
const teil = fs.readFileSync(new URL("../teile/magazin.js", import.meta.url), "utf8");
const von = teil.indexOf("const MAGH_REGEL = "), bis = teil.indexOf("async function magHeftSeiten(");
assert.ok(von > 0 && bis > von, "Satzregeln vor magHeftSeiten");
const MAGH = { ch: 690 };
const umbruch = new Function("MAGH", teil.slice(von, bis) + "\nreturn magHeftUmbruch;")(MAGH);
// Hilfen: Absätze à 60 px mit 10 px Abstand ab y, Themen als { o, u }
const absaetze = (y, n, h = 60) => Array.from({ length: n }, (_, i) => ({ o: y + i * (h + 10), u: y + i * (h + 10) + h, titel: false }));
const titel = (o, h = 24) => ({ o, u: o + h, titel: true });
const marke = (o) => ({ o, u: o + 1, titel: false });

// Regel 1: neues Thema in der unteren Hälfte, passt nicht ganz → beginnt auf der nächsten Seite
{ const a1 = absaetze(0, 6), t2 = 430, a2 = [marke(t2), titel(t2), ...absaetze(t2 + 34, 8)];
  const themen = [{ o: 0, u: t2 }, { o: t2, u: 2000 }];
  assert.equal(umbruch([...a1, ...a2], 0, 2000, themen), t2, "Thema ab 62 % → nächste Seite"); }
// … in der oberen Hälfte (mehr als eine halbe Seite frei) darf es anfangen
{ const t2 = 300, at = [...absaetze(0, 4), marke(t2), titel(t2), ...absaetze(t2 + 34, 10)];
  const z = umbruch(at, 0, 2000, [{ o: 0, u: t2 }, { o: t2, u: 2000 }]);
  assert.ok(z > t2 + 300 && z <= 690, "Thema ab 43 % bleibt, Seite wird gefüllt: " + z); }
// … und ein kurzes Thema, das ganz passt, bleibt auch unten auf der Seite
{ const t2 = 520, at = [...absaetze(0, 7), marke(t2), titel(t2), ...absaetze(t2 + 34, 1), marke(640), titel(640), ...absaetze(674, 10)];
  const z = umbruch(at, 0, 2000, [{ o: 0, u: t2 }, { o: t2, u: 640 }, { o: 640, u: 2000 }]);
  assert.equal(z, 640, "kurzes Thema passt ganz → bleibt, das nächste beginnt neu"); }
// Regel 2: Zwischenüberschrift mit nur einer Zeile darunter wandert mit
{ const at = [...absaetze(0, 8), titel(580), { o: 610, u: 640, titel: false }, { o: 645, u: 760, titel: false }];
  assert.equal(umbruch(at, 0, 2000, [{ o: 0, u: 2000 }]), 580, "Überschrift nicht allein unten"); }
// … auch wenn darunter viel Abstand ist: Kapitelüberschrift + eine Zeile, dann ein Bild, das nicht mehr passt (Fund Hansi S. 21) – Abstand zählt nicht als Text
{ const at = [...absaetze(0, 7), titel(560, 40), { o: 606, u: 640, titel: false }, { o: 668, u: 900, titel: false }];
  assert.equal(umbruch(at, 0, 2000, [{ o: 0, u: 2000 }]), 560, "Kapitel mit einer Zeile wandert mit dem Bild"); }
// … Rubrikenüberschrift im oberen Drittel, darunter nichts mehr auf der Seite (Fund Hansi: „Aus dem Archiv“ allein auf S. 19) → wandert trotzdem mit
{ const at = [...absaetze(0, 3), titel(220, 30), titel(254, 16), { o: 280, u: 1100, titel: false }];
  assert.equal(umbruch(at, 0, 2000, [{ o: 0, u: 2000 }]), 220, "Überschrift ohne Text darunter nie allein unten"); }
// Regel 3: kleiner Rest (bis 7 %) → Seite wird eingepasst statt ein Satz allein auf der nächsten Seite
{ const at = [...absaetze(0, 9, 66), { o: 684, u: 720, titel: false }];
  const z = umbruch(at, 0, 2000, [{ o: 0, u: 728 }, { o: 728, u: 2000 }]);
  assert.equal(z, 728, "Thema eingepasst zu Ende"); assert.ok(z <= 690 * 1.07, "höchstens 7 % enger"); }
// … großer Rest → normal umbrechen
{ const at = [...absaetze(0, 12, 66)];
  const z = umbruch(at, 0, 2000, [{ o: 0, u: 2000 }]); assert.ok(z <= 690, "ohne Einpassen: " + z); }
// Code im Heft: Themen gebaut, Satzregeln genutzt, Einpassen beim Zeichnen, deutsche Silbentrennung beim Zeichnen wie beim Messen
const heft = teil.slice(bis, teil.indexOf("// Heftreihenfolge", bis));
assert.ok(heft.includes("magHeftUmbruch(atome, a, b, themen)"), "Umbruch kennt die Themen");
assert.ok(heft.includes('"h3.mag-schlag, .mag-artikel, .mag-kasten, .mag-mitmachen"') && !/:has\(/.test(heft.replace(/\/\*[^*]*\*\//g, "")), "Themenanfänge ohne :has (ältere iPhones)");
const themenZeile = heft.split("\n").find((z) => z.includes('"h3.mag-schlag, .mag-artikel'));
assert.ok(themenZeile.indexOf("// ") === -1 || themenZeile.indexOf("// ") > themenZeile.lastIndexOf("forEach") && themenZeile.includes("const v = el.previousElementSibling"), "kein Zeilenkommentar schneidet den Code ab");
new Function("return () => {" + heft.slice(heft.indexOf("const themen = [];"), heft.indexOf("themen.forEach((t) => atome.push(")) + "}"); // Syntax des Themenblocks
assert.ok(heft.includes('v?.matches(".mag-marke-klein") ? v : el'), "kleine Marke über der Schlagzeile gehört zum Thema");
assert.ok(heft.includes("themen.forEach((t) => atome.push("), "Themenanfang ist Umbruchpunkt (Marke geht nicht verloren)");
assert.ok(/transform:scale\(\$\{f\.toFixed\(4\)\}\)/.test(heft), "eingepasste Seite wird verkleinert gezeichnet");
assert.ok(/xmlns="http:\/\/www\.w3\.org\/1999\/xhtml" lang="de"/.test(teil), "Seitenbild mit lang=de (sonst andere Trennung als beim Messen → Kästen angeschnitten)");
console.log("heft-themen: ok");
