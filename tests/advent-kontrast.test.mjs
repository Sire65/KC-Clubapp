// 3.73.0 KC-CLUB-ADVENT-KONTRAST (Hansi 30.11.2026 mit Bildschirmfoto: „In vielen Fenstern stimmt der Kontrast nicht. Checke jedes Fenster auf Fehler und Kontrast“).
// Die volle Prüfung im Browser (alle Designs × Tag/Nacht, jedes Türchen, axe-core): tools/hilfe/advent-kontrast-browser.mjs. Dieser Test sichert die Regeln ab.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8"), app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
// beige Karte: eigene helle Farben, auch nachts (die Nacht-Variablen würden graue Hinweise und dunkle Knöpfe auf Beige ergeben)
const karte = html.match(/\.ak-karte \{ --text: #1d1a17;[^}]*\}/)?.[0] || "";
for (const v of ["--grau: #5b4a44", "--karte2: #e6d6c0", "--text: #1d1a17"]) assert.ok(karte.includes(v), "ak-karte setzt " + v);
assert.ok(/\.ak-karte \.hinweis \{ color: #5b4a44; \}/.test(html), "Hinweise in der Karte dunkel genug");
assert.ok(/\.ak-karte a:not\(\.knopf\) \{ color: #741521;/.test(html), "Links in der Karte weinrot statt hellblau");
assert.ok(/\.ak-karte \.knopf \{ background: #e6d6c0; color: #1d1a17; \}/.test(html), "Knöpfe in der Karte hell mit dunkler Schrift");
// Knöpfe auf dem Foto: feste helle Fläche mit weinroter Schrift – stärker als .knopf (das sonst nachts dunkel färbt)
assert.ok(/#akBlatt \.knopf\.ak-fach \{ background: rgba\(243,233,220,\.95\); color: #741521; \}/.test(html), "ak-fach lesbar in jedem Design");
// Kopf bleibt stehen und deckt, Startseite scheint nicht durch
assert.ok(/\.ak-blatt \.ak-kopf \{ position: sticky;[^}]*background: rgba\(27,24,21,\.94\)/.test(html), "Kopf steht beim Blättern");
assert.ok(/\.blatt\.ak-blatt \{ background: rgba\(0,0,0,\.62\); \}/.test(html), "dunklerer Hintergrund hinter dem Kalender");
// kein Hinweis auf den Inhalt des heutigen Türchens (Überraschung)
assert.ok(!app.includes("Heute wartet etwas Süßes"), "Startzeile verrät nichts");
// Prüfwerkzeug ist abgeschirmt (KC-TESTS-OHNE-ECHTSERVER)
const werkzeug = readFileSync(new URL("../tools/hilfe/advent-kontrast-browser.mjs", import.meta.url), "utf8");
assert.ok(werkzeug.includes("OHNE_ECHTSERVER") && werkzeug.includes("r.abort()"), "Werkzeug abgeschirmt");
console.log("advent-kontrast: ok");
// 3.74.0 KC-CLUB-ADVENT-KUGEL-DEKO (Hansi 30.11.: bei der Weihnachtskugel stand „etwas Süßes“ – „Etwas zum Dekorieren für ein kleines Gesteck“)
assert.ok(app.includes('AK_RIEGEL("s8", "Etwas zum Dekorieren – zum Beispiel für ein kleines Gesteck.")'), "Türchen 8: Deko-Text");
assert.ok(/s8: \{[^}]*marke: "🎄 Deko"/.test(app) && app.includes('${P.marke || P.sym + " Süßigkeit"}'), "Türchen 8: Marke Deko statt Süßigkeit");
console.log("advent-kugel-deko: ok");
