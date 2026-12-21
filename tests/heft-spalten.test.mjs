// KC-CLUB-HEFT-SPALTEN (Fund Hansi 21.12.2026 beim Teilen von Nr. 1: „Die Überschrift der Nachlese ist da, dann ganz viel Platz, erst auf der nächsten Seite
// geht es weiter“): im A5-Heft (Teilen und „Als Heft drucken“) laufen lange Zweispalter einspaltig, damit die Seite zwischen Absätzen bricht – kein
// Leerraum, keine falsche Lesereihenfolge, keine verlorenen Zeilen am Schnitt. Kurze Zweispalter bleiben zweispaltig. Inhaltsverzeichnis passt auf eine Seite.
// Aufruf: node tests/heft-spalten.test.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
const teil = fs.readFileSync(new URL("../teile/magazin.js", import.meta.url), "utf8");
const i = teil.indexOf("async function magHeftSeiten("), heft = teil.slice(i, teil.indexOf("// Heftreihenfolge", i));
assert.ok(heft.includes(".hs .mag-spalten { columns: 2; column-gap: 16px; } .hs .mag-spalten.heft-einspaltig { columns: 1; }"), "einspaltig per Klasse");
const markieren = heft.indexOf('heft.querySelectorAll(".mag-spalten").forEach((e) => { if (e.getBoundingClientRect().height > MAGH.ch / 3) e.classList.add("heft-einspaltig"); });');
const messen = heft.indexOf("const atome = [...heft.querySelectorAll(MAGH_ATOM)]");
assert.ok(markieren > 0 && messen > markieren, "erst lange Zweispalter umstellen, dann messen");
assert.ok(heft.includes('[...heft.querySelectorAll(MAGH_ATOM)].filter((e) => !e.classList.contains("heft-einspaltig"))'), "einspaltige Blöcke sind kein Atom – ihre Absätze sind es");
assert.ok(/\.mag-heft-inhalt li \{[^}]*padding: 1px 0;/.test(heft), "Inhaltsverzeichnis enger (passt auf eine Seite)");
// Verhalten der Markierung: kurz bleibt zweispaltig, lang wird einspaltig
const MAGH = { ch: 685 }, el = (h) => ({ getBoundingClientRect: () => ({ height: h }), classList: { add(k) { this.k = k; } } });
const bloecke = [el(120), el(228), el(400), el(1300)]; // Grenze: ein Drittel Seite (685 / 3 ≈ 228)
const zeile = heft.slice(markieren, heft.indexOf("\n", markieren));
new Function("heft", "MAGH", zeile)({ querySelectorAll: () => bloecke }, MAGH);
assert.deepEqual(bloecke.map((b) => b.classList.k || "zweispaltig"), ["zweispaltig", "zweispaltig", "heft-einspaltig", "heft-einspaltig"]);
console.log("heft-spalten: ok");
