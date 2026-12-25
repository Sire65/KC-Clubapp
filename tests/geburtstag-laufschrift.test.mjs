// 4.73.0 KC-CLUB-GEBURTSTAG-LAUFSCHRIFT (Wunsch Hansi 17.12.2026): Geburtstage vorn in der Laufschrift mit 💬 Gratulieren, nicht beim Geburtstagskind selbst.
// Aufruf: node tests/geburtstag-laufschrift.test.mjs (offline)
import assert from "node:assert/strict";
import fs from "node:fs";
const app = fs.readFileSync("app.js", "utf8") + "\n" + fs.readFileSync("teile/hilfetexte.js", "utf8") /* KC-CLUB-TEILE Stufe 6: Hilfetexte */;
const z = app.split("\n").find((l) => l.includes('id: "geb:" + g.person_id'));
assert.ok(z, "Geburtstags-Meldung vorhanden");
assert.ok(/if \(g\.person_id !== ICH\?\.person_id\)/.test(z), "Geburtstagskind sieht sich nicht");
assert.ok(/stufe: "gold"/.test(z), "gelb statt weiß");
assert.ok(/knoepfe: \[\["💬 Gratulieren", `gratulieren\('\$\{esc\(g\.person_id\)\}', true\)`\]\]/.test(z), "Knopf Gratulieren");
assert.ok(/String\(m\.id\)\.startsWith\("geb:"\) \|\| l\.indexOf\(m\) < 7\)/.test(app), "fällt nie hinter die 7");
assert.ok(/const gb = rest\.filter\(\(m\) => String\(m\.id\)\.startsWith\("geb:"\)\)/.test(app), "nach vorn sortiert");
assert.ok(/const bleibt = \(m\) => \/\^\(advent\|gk\|geb(?:\|[a-z]+)*\):\//.test(app), "auch bei ausgeschalteter Info-Leiste"); // 4.119.0: + wg (Weihnachtspost)
assert.ok(/id: "geburtstag_laufband"/.test(app), "Hilfe-Eintrag");
// Sortierung nachspielen
const zeile = app.split("\n").find((l) => l.includes("const gb = rest.filter"));
const rest = [{ id: "advent:17" }, { id: "x1" }, { id: "x2" }, { id: "geb:K" }, { id: "_tipp" }];
new Function("rest", zeile)(rest);
assert.deepEqual(rest.map((m) => m.id), ["advent:17", "geb:K", "x1", "x2", "_tipp"], "Geburtstag gleich nach dem Türchen");
const r2 = [{ id: "x1" }, { id: "geb:K" }]; new Function("rest", zeile)(r2);
assert.deepEqual(r2.map((m) => m.id), ["geb:K", "x1"], "ohne Türchen ganz vorn");
console.log("geburtstag-laufschrift: ok");
