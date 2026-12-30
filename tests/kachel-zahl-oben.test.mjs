// KC-CLUB-KACHEL-ZAHL-OBEN (Wunsch Hansi 30.12.2026: „oben links neben dem Schalter zum Ein- und Ausklappen eine 2, 3, 4 – als Umschalter“,
// „der Griff ganz oben, nur auf der Startseite“). Statische Prüfung (offline).
import fs from "node:fs";
import assert from "node:assert/strict";
import { programmText } from "./programm.mjs";
const app = programmText(), lies = (d) => fs.readFileSync(new URL("../" + d, import.meta.url), "utf8"), html = lies("index.html"), css = lies("gestaltung.css");

// Knopf steht im Kopf der Startseite, direkt vor dem Griff
assert.ok(/<button type="button" class="kopf-kz" id="kachelZahl" onclick="kachelWeiter\(\)"[^>]*>▦ <b>2<\/b><\/button><!-- KC-CLUB-KACHEL-ZAHL-OBEN -->\n\s*<button type="button" class="kopf-pfeil kp-eins" id="kopfPfeil"/.test(html), "Knopf links neben dem Griff");
const hero = html.slice(html.indexOf('id="v-start"'), html.indexOf('id="kopfPfeil"'));
assert.ok(hero.includes('id="kachelZahl"') && html.split('id="kachelZahl"').length === 2, "nur einmal – im Kopf der Startseite");
assert.ok(/\.kopf-kz \{ position: absolute; top: 0; right: calc\(50% \+ 58px\);/.test(css), "sitzt links vom Griff");

// Umschalten 2 → 3 → 4 → 2 über die vorhandene Einstellung „Kachelgröße“ (kein zweiter Speicher)
const q = app.slice(app.indexOf("const KACHEL_ZAHL ="), app.indexOf("function einstellung(k, an)"));
let stufe = "normal"; const gesetzt = [], knopf = { b: { textContent: "" }, querySelector() { return this.b; }, setAttribute() {} };
const f = new Function("$", "kachelStufe", "kachelGroesse", "spur", q + "return { kachelWeiter, kachelZahlZeigen };")(() => knopf, () => stufe, (g, still) => { gesetzt.push([g, still]); stufe = g; }, () => {});
f.kachelWeiter(); f.kachelWeiter(); f.kachelWeiter();
assert.deepEqual(gesetzt, [["klein", true], ["mini", true], ["normal", true]], "2 → 3 → 4 → 2, ohne Meldung (die Zahl am Knopf zeigt es)");
stufe = "mini"; f.kachelZahlZeigen(); assert.equal(knopf.b.textContent, 4, "der Knopf zeigt den Stand");
assert.ok(!/localStorage/.test(q), "kein eigener Speicher");
assert.ok(/function kachelGroesse\(g, still\) \{[^\n]*\n[^\n]*\n[^\n]*\n\s*kachelZahlZeigen\(\);/.test(app) && /if \(!still\) melde\(g === "mini"/.test(app), "auch die Einstellung unten hält den Knopf aktuell");
assert.ok(/function kachelnZeigen\([^)]*\) \{ try \{ kachelZahlZeigen\(\); \}/.test(app), "beim Zeichnen der Startseite stimmt die Zahl");
console.log("kachel-zahl-oben: ok");
