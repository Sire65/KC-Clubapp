// 4.144.0 KC-CLUB-WEIHNACHTSGRUSS-DRAN (Wunsch Hansi 24.12.2026): im Fenster „Weihnachtsgruß senden“ blinkt die Überschrift des Schritts, der dran ist,
// bis dort gewählt ist. Aufruf: node tests/weihnachtsgruss-dran.test.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
import { programmText } from "./programm.mjs";
const app = programmText(), ix = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
// Rechenkern aus dem Programm herausgelöst: welcher Schritt ist dran?
const wgDran = new Function(`${app.match(/function wgDran\(w = WG\) \{[\s\S]*?\n\}/)[0].replace("w = WG", "w")}\nreturn wgDran;`)();
const leer = { extern: null, vorlage: "", titel: "", text: "", eigen: "", absender: "Hansi", alle: false, gruppen: [], personen: [], wannGewaehlt: false };
const mit = (x) => ({ ...leer, ...x });
assert.equal(wgDran(null), 0, "kein Fenster");
assert.equal(wgDran(leer), 1, "zuerst: Für wen?");
assert.equal(wgDran(mit({ extern: false })), 2, "dann: Karte");
assert.equal(wgDran(mit({ extern: false, vorlage: "haus" })), 3, "dann: Überschrift");
assert.equal(wgDran(mit({ extern: false, vorlage: "haus", titel: "Frohes Fest!" })), 4, "dann: Gruß");
assert.equal(wgDran(mit({ extern: false, vorlage: "haus", titel: "T", eigen: "   " })), 4, "nur Leerzeichen ist kein Gruß");
const bisGruss = { extern: false, vorlage: "haus", titel: "T", text: "Frohe Weihnachten!" };
assert.equal(wgDran(mit({ ...bisGruss, text: "", eigen: "Eigener Gruß" })), 6, "eigener Text zählt als Gruß");
assert.equal(wgDran(mit({ ...bisGruss, absender: " " })), 5, "Unterschrift nur, wenn das Feld leer ist");
assert.equal(wgDran(mit(bisGruss)), 6, "Vorname steht schon drin → gleich: An wen?");
for (const wer of [{ alle: true }, { gruppen: ["g1"] }, { personen: ["p1"] }]) assert.equal(wgDran(mit({ ...bisGruss, ...wer })), 7, "Empfänger gewählt → Wann senden? " + JSON.stringify(wer));
assert.equal(wgDran(mit({ ...bisGruss, alle: true, wannGewaehlt: true })), 8, "alles gewählt → Sende-Knopf");
assert.equal(wgDran(mit({ ...bisGruss, wannGewaehlt: true })), 6, "Empfänger wieder herausgenommen → An wen? blinkt erneut");
assert.equal(wgDran(mit({ ...bisGruss, extern: true })), 8, "außerhalb: nach Gruß und Unterschrift gleich der Teilen-Knopf");
assert.equal(wgDran(mit({ extern: true, vorlage: "haus" })), 3, "außerhalb: dieselben Schritte 2–5");
// Einbau: jede Überschrift gekennzeichnet, genau eine blinkt, Aktualisierung bei jeder Wahl und Eingabe
for (const [n, t] of [[1, "1. Für wen?"], [2, "2. Karte"], [3, "3. Überschrift"], [4, "4. Gruß"], [5, "5. Unterschrift"], [6, "6. An wen?"], [7, "7. Wann senden?"]])
  assert.ok(app.includes(`<div class="wg-schritt" data-wd="${n}">${t}</div>`), "Überschrift gekennzeichnet: " + t);
assert.ok(/h\.classList\.toggle\("wg-dran", an\); if \(an\) h\.setAttribute\("aria-current", "step"\); else h\.removeAttribute\("aria-current"\);/.test(app), "genau die Überschrift, die dran ist – auch für Vorleseprogramme");
assert.ok(/\$\("wgKnopf"\)\?\.classList\.toggle\("wg-dran-knopf", n === 8\)/.test(app), "alles gewählt: Sende-Knopf leuchtet");
assert.ok(/function wgVorschau\(\) \{ wgDranZeigen\(\);/.test(app) && /wgDranZeigen\(\); \/\/ 4\.144\.0: Empfänger gewählt oder wieder herausgenommen/.test(app), "wird bei Wahl, Eingabe und Empfänger-Änderung neu bestimmt");
assert.ok(/onclick="WG\.spaeter=\$\{e\};WG\.wannGewaehlt=true;wgZeichnen\(\)"/.test(app) && /spaeter: false, wannGewaehlt: false, wann: wgWannVorschlag\(\) \};/.test(app), "Wann senden?: Antippen merkt die Wahl, „Sofort“ bleibt vorgewählt");
// Aussehen: nur Farbe und Schein (keine Bewegung), dunkel eigener Ton, ohne Animation fester Strich
const kf = ix.match(/@keyframes wgDran \{[^\n]*/)[0];
assert.ok(/50% \{ color: var\(--wd, #c98a00\); text-shadow:/.test(kf) && !/transform/.test(kf), "Blinken ohne Bewegung – gilt auch bei „Bewegung reduzieren“");
assert.ok(/\.wg-schritt\.wg-dran \{ animation: wgDran 1\.5s ease-in-out infinite; \} :root\.dunkel \.wg-schritt\.wg-dran \{ --wd: #fff; \}/.test(ix), "ruhiger Takt; im Dunkelmodus Gold ↔ Weiß");
assert.ok(/:root\.ohne-anim \.wg-schritt\.wg-dran \{ animation: none; text-decoration: underline;/.test(ix) && /:root\.ohne-anim \.wg-dran-knopf \{ animation: none;/.test(ix), "„Animierte Knöpfe“ aus: fester Strich, kein Blinken");
assert.ok(/\.wg-schritt\.wg-dran::before \{ content: "👉 "; \}/.test(ix), "Zeiger davor – auch ohne Farbsehen erkennbar");
assert.ok(/\{ id: "weihnachtsgruss_schritte", thema: "darstellung", sym: "👉"/.test(app), "Hilfethema");
console.log("weihnachtsgruss-dran: ok");
