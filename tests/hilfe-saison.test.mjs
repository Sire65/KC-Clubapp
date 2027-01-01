// KC-CLUB-HILFE-SAISON (Fund Hansi 23.12.2026): Hilfe-Einträge zu Weihnachtsmarkt, Dienstplanung, Sim-Jü, Clubjahr … erscheinen nur in ihrer Zeit
// als „💡 Tipp“, „🆕 Neu“ und Tipp des Tages; im Hilfe-Zentrum bleiben sie nachlesbar. Der Restaurant-Termin steht nicht doppelt in der Laufschrift.
// Aufruf: node tests/hilfe-saison.test.mjs (offline)
import assert from "node:assert/strict";
import fs from "node:fs";
const app = fs.readFileSync("app.js", "utf8") + "\n" + fs.readFileSync("teile/hilfetexte.js", "utf8") /* KC-CLUB-TEILE Stufe 6: Hilfetexte */;
const a = app.indexOf("function hilfeZeitPasst("), e = app.indexOf("\n}\n", a);
assert.ok(a > 0 && e > a, "hilfeZeitPasst vorhanden");
const passt = new Function("heuteIso", app.slice(a, e + 2) + "return hilfeZeitPasst;")(() => "2026-12-23");
// ohne Zeitraum: immer
assert.equal(passt({}), true); assert.equal(passt({ zeit: null }, "2026-06-01"), true);
// jährlich
const wunsch = { zeit: ["09-01", "11-30"] };
assert.equal(passt(wunsch, "2026-08-31"), false); assert.equal(passt(wunsch, "2026-09-01"), true); assert.equal(passt(wunsch, "2027-11-30"), true); assert.equal(passt(wunsch, "2026-12-01"), false);
assert.equal(passt(wunsch), false, "Vorgabe = heute (23.12.)");
// über den Jahreswechsel
const winter = { zeit: ["12-20", "01-06"] };
assert.equal(passt(winter, "2026-12-23"), true); assert.equal(passt(winter, "2027-01-06"), true); assert.equal(passt(winter, "2027-01-07"), false); assert.equal(passt(winter, "2026-12-19"), false);
// einmalig (volles Datum)
const einmal = { zeit: ["2026-12-16", "2027-01-16"] };
assert.equal(passt(einmal, "2026-12-23"), true); assert.equal(passt(einmal, "2027-01-17"), false); assert.equal(passt(einmal, "2027-12-23"), false);

// Einträge: Zeitraum gesetzt und gültig; am 23.12. ist nichts mehr von Markt/Dienstplanung dabei
const zeile = (id) => app.split("\n").find((l) => l.startsWith(`  { id: "${id}", `));
const zeit = (id) => { const m = /zeit: \["([\d-]+)", "([\d-]+)"\]/.exec(zeile(id) || ""); return m ? { zeit: [m[1], m[2]] } : null; };
const vorbei = ["dw_fertig", "wunschbogen", "dienstwunsch_hinweis", "dienst_uebersicht", "dienst_erinnerung", "ist_zeiten", "aufbau_check", "morgen_check", "haendlerausweis", "parkausweis",
  "dp_plaene", "dp_gruss", "dienst_stempeln", "kundenpreisliste", "dp_zeitraum", "druckordner", "mein_dienst", "viehmarkt", "clubmoment"];
for (const id of vorbei) { const z = zeit(id); assert.ok(z, `${id}: Zeitraum fehlt`); assert.equal(passt(z, "2026-12-23"), false, `${id}: am 23.12. nicht mehr als Tipp`); }
for (const id of ["rezept_weihnacht", "advents_gruss", "restaurant_essen"]) { const z = zeit(id); assert.ok(z, `${id}: Zeitraum fehlt`); assert.equal(passt(z, "2026-12-23"), true, `${id}: am 23.12. noch aktuell`); }
assert.equal(passt(zeit("dienstwunsch_hinweis"), "2027-10-15"), true, "Dienstwünsche: im Herbst wieder da");
assert.equal(passt(zeit("dp_plaene"), "2027-12-05"), true, "Dienstplan: zur Marktzeit wieder da");
let mitZeit = 0;
for (const m of app.matchAll(/^  \{ id: "(\w+)", .*, zeit: \["([\d-]+)", "([\d-]+)"\], seit: "[\d.]+"/gm)) { mitZeit++; assert.ok(/^(\d{2}-\d{2}|\d{4}-\d{2}-\d{2})$/.test(m[2]) && m[2].length === m[3].length, `${m[1]}: Zeitraum-Form`); }
assert.equal(mitZeit, 34, "34 Einträge mit Zeitraum"); // 4.236.0: + Ostern; // 4.190.0 KC-CLUB-HILFE-4890: + Weihnachten und Neujahr

// alle drei Stellen, die Hilfe-Einträge von selbst anbieten, beachten den Zeitraum – das Hilfe-Zentrum nicht (bleibt nachlesbar)
assert.ok(/const tipps = HILFE\.filter\(\(h\) => h\.thema !== "erste" && \(!h\.nur \|\| h\.nur\(\)\) && hilfeZeitPasst\(h\)\)/.test(app), "💡 Tipp in der Laufschrift");
assert.ok(/ilVersionNr\(h\.seit\) <= 10 && \(!h\.nur \|\| h\.nur\(\)\) && hilfeZeitPasst\(h\)\)/.test(app), "🆕 Neu in der Laufschrift");
assert.ok(/const neu = HILFE\.filter\(\(x\) => x\.thema !== "erste" && \(!x\.nur \|\| x\.nur\(\)\)\)\.filter\(\(x\) => hilfeZeitPasst\(x\)\)/.test(app), "Tipp des Tages");
assert.ok(/\.\.\.HILFE\.filter\(\(e\) => !e\.nur \|\| e\.nur\(\)\)\.map\(\(e\) => eintrag\("h"/.test(app), "Hilfe-Zentrum zeigt weiter alle");
assert.equal((app.match(/HILFE\.filter\(/g) || []).length, 4, "keine weitere Stelle ohne Prüfung dazugekommen");

// Restaurant-Besuch: angekündigter Termin am selben Tag wird übersprungen, solange die eigene Restaurant-Meldung läuft
const doppelt = app.split("\n").find((l) => l.includes("if (reTag) for (const lt of INIT?.laufbandTermine"));
assert.ok(doppelt, "Restaurant nicht doppelt");
{ const a2 = app.indexOf("function ilRestaurantTag()"), z = app.slice(a2, app.indexOf("\n", a2));
  const tag = (da) => new Function("ilRestaurant", "RE_ESSEN", z + "return ilRestaurantTag();")(() => da, { j: 2027, m: 1, t: 16 });
  assert.equal(tag({ id: "restaurant" }), "2027-01-16"); assert.equal(tag(null), "", "Meldung vorbei → Termin wird wieder normal angekündigt");
  // nachspielen: der angekündigte Termin am Restaurant-Tag fällt weg, andere bleiben
  const lauf = (reTag) => { const L = [{ id: "lauf:a" }, { id: "lauf:b" }, { id: "x" }];
    new Function("reTag", "INIT", "L", "isoBerlin", doppelt.trim().replace(/ \}$/, ""))(reTag, { laufbandTermine: [{ id: "a", beginn: "2027-01-16T17:00:00+00:00" }, { id: "b", beginn: "2027-01-20T09:00:00+00:00" }] }, L, (d) => d.toISOString().slice(0, 10));
    return L.map((m) => m.id); };
  assert.deepEqual(lauf("2027-01-16"), ["lauf:b", "x"]); assert.deepEqual(lauf(""), ["lauf:a", "lauf:b", "x"]); }
console.log("hilfe-saison: ok");
