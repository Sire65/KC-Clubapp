// KC-CLUB-RADAR (4.182.0, Wunsch Hansi 27.12.2026): Radar „Wer ist da?“ und Orte. Rechenregeln und Vertrag (kein Standort bei „Wer ist da“). Offline.
// Aufruf: node tests/radar.test.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const teil = lies("teile/radar.js"), app = lies("app.js"), sw = lies("sw.js");
const rein = teil.slice(teil.indexOf("const RD_C"), teil.indexOf("// ----- Fenster"));
const R = new Function(rein + "return { rdVerteilen, rdAbend, rdStand, rdPeilung, rdOrte, rdWeit, rdVorname, rdEchoZeit, rdKurs, rdSchilder };")();
const abstand = (p) => Math.hypot(p.x, p.y);

// Verteilung: da innen, erwartet außen, niemand übereinander, immer gleich
for (const n of [1, 2, 7, 25]) {
  const da = Array.from({ length: n }, (_, i) => ({ id: "d" + i, name: "D" + i })), erw = Array.from({ length: n }, (_, i) => ({ id: "e" + i, name: "E" + i }));
  const p = R.rdVerteilen(da, erw); assert.equal(p.length, 2 * n);
  assert.ok(p.filter((x) => x.da).every((x) => abstand(x) <= 60) && p.filter((x) => !x.da).every((x) => Math.abs(abstand(x) - 88) < 0.2), "innen/außen bei " + n);
  assert.equal(new Set(p.map((x) => x.x + "|" + x.y)).size, 2 * n, "keine zwei Punkte auf einer Stelle bei " + n); assert.deepEqual(R.rdVerteilen(da, erw), p);
}
assert.deepEqual(R.rdVerteilen([], []), []);
// Clubabend: abgesagt und nicht gemeldet stehen nicht am Rand; wer da ist, steht nicht doppelt; Mitglieder ohne Liste (keine Leitung) sehen nur „da“
const ab = R.rdAbend({ anwesend: [{ person_id: "A", name: "A" }], mitglieder: [{ person_id: "A", name: "A", zusage: "ja" }, { person_id: "B", name: "B", zusage: "ja" }, { person_id: "C", name: "C", zusage: "vielleicht" }, { person_id: "D", name: "D", zusage: "nein" }, { person_id: "E", name: "E", zusage: null }] });
assert.deepEqual([ab.da.map((x) => x.id), ab.erwartet.map((x) => x.id)], [["A"], ["B", "C"]]); assert.deepEqual(R.rdAbend({ anwesend: [{ person_id: "A", name: "A" }] }).erwartet, []);
// Markt-Stand: jede Einordnung der Tafel landet an der richtigen Stelle – Unbekanntes nie als „da“
const d = { s: Date.parse("2026-12-05T10:00:00Z"), e: Date.parse("2026-12-05T14:00:00Z") }, arten = { anwesend: "da", ueberzeit: "da", frueh: "da", spontan: "da", kasse_offen: "da", nur_plan: "erwartet", kommt: "erwartet", gegangen: "rest", gehen_fehlt: "rest", etwas_neues: "rest" };
for (const [art, wo] of Object.entries(arten)) { const g = R.rdStand([{ id: "X", name: "X" }], 0, () => ({ art, d, ueberMin: 5 })); assert.deepEqual([g.da.length, g.erwartet.length, g.rest.length], [+(wo === "da"), +(wo === "erwartet"), +(wo === "rest")], art); }
assert.equal(R.rdStand([{ id: "X", name: "X" }], 0, () => ({ art: "spontan", d: null })).da[0].text, "hilft spontan");
// Peilung und Orte
const ich = { lat: 52, lon: 7 }; for (const [b, grad] of [[{ lat: 53, lon: 7 }, 0], [{ lat: 52, lon: 8 }, 90], [{ lat: 51, lon: 7 }, 180], [{ lat: 52, lon: 6 }, 270]]) assert.ok(Math.abs(((R.rdPeilung(ich, b) - grad + 540) % 360) - 180) < 1, "Peilung " + grad);
const meter = (a, b) => Math.hypot((b.lat - a.lat) * 111195, (b.lon - a.lon) * 111195 * Math.cos((a.lat * Math.PI) / 180));
const o = R.rdOrte(ich, [{ name: "weit", lat: 52.3, lon: 7 }, { name: "nah", lat: 52.002, lon: 7 }, { name: "hier", lat: 52.0005, lon: 7, radius: 150 }, { name: "ost", lat: 52, lon: 7.1 }], meter);
assert.deepEqual(o.map((x) => x.name), ["hier", "nah", "ost", "weit"], "nächster zuerst"); assert.ok(abstand(o[0]) < abstand(o[1]) && abstand(o[1]) < abstand(o[2]) && abstand(o[2]) < abstand(o[3]) && o.every((x) => abstand(x) <= 90), "nah innen, weit außen, alles im Bild");
assert.deepEqual([o[0].hier, o[1].hier, o[1].richtung, o[2].richtung], [true, false, "Norden", "Osten"]); assert.ok(o[3].y < 0 && Math.abs(o[3].x) < 1 && o[2].x > 0, "Norden oben, Osten rechts");
assert.deepEqual([R.rdWeit(44), R.rdWeit(949), R.rdWeit(1234), R.rdWeit(14200), R.rdVorname("  Anna Maria Beispiel ")], ["40 m", "950 m", "1,2 km", "14 km", "Anna"]);
// 4.185.0 Kompass: Blickrichtung aus dem Lage-Ereignis; ohne echte Himmelsrichtung nichts raten
assert.deepEqual([R.rdKurs({ webkitCompassHeading: 47 }), R.rdKurs({ absolute: true, alpha: 270 }), R.rdKurs({ absolute: true, alpha: 0 }), R.rdKurs({ absolute: true, alpha: 350 }, 90)], [47, 90, 0, 100]);
for (const e of [null, {}, { alpha: 90 }, { absolute: false, alpha: 90 }, { absolute: true, alpha: null }, { webkitCompassHeading: NaN }]) assert.equal(R.rdKurs(e), null, JSON.stringify(e));
const ko = R.rdOrte(ich, [{ name: "nord", lat: 52.1, lon: 7 }], meter, 90)[0]; assert.ok(ko.x < -50 && Math.abs(ko.y) < 1 && ko.richtung === "Norden", "Blick nach Osten: der Norden liegt links, heißt aber weiter Norden");
assert.ok(/removeEventListener\("deviceorientationabsolute", rdKursHoeren\)/.test(teil) && /if \(!\$\("rdBlatt"\)\) \{ rdKompass\(false\);/.test(teil) && /RD\.kompass && RD\.kurs === null\) \{ rdKompass\(false\)/.test(teil), "Kompass hört beim Schließen auf und gibt ohne Sensor auf");
// Namen in derselben Richtung überdecken sich nicht: jeder bekommt eine eigene Zeile
const sch = R.rdSchilder([{ name: "Eins", x: -80, y: 0, weit: "50 km" }, { name: "Zwei", x: -60, y: 0, weit: "2 km" }, { name: "Drei", x: -40, y: 1, weit: "1 km" }, { name: "Fern", x: 60, y: 0, weit: "9 km" }], true);
assert.deepEqual(sch.map((p) => p.dy), [0, 8, 16, 0]); // -8 läge für „Drei“ (y 1) noch zu dicht an „Eins“
// Vertrag
assert.deepEqual([...new Set([...teil.matchAll(/\bapi\("(\w+)"/g)].map((m) => m[1]))].sort(), ["dienst_tafel", "ort_lage"], "nur diese Abfragen – keine neue Server-Aktion");
assert.ok(!/\bapi\([^)]*\b(lat|lon|pos)\b/.test(teil) && !/getCurrentPosition|watchPosition/.test(teil), "kein Standort an den Server, kein eigener Standortzugriff");
assert.equal((teil.match(/ortHolen\(/g) || []).length, 1); assert.ok(/a === "orte"\) \{ if \(!ortAktiv\(\)\) throw/.test(teil), "Standort nur in der Orte-Ansicht und nur mit eingeschalteten Hinweisen");
assert.ok(/async function rdStart\(ansicht\) \{\s*if \(!frei\("ort_hinweis"\)\) return/.test(teil), "Freigabe"); assert.ok(/veraltet/.test(teil) && !/prefers-reduced-motion/.test(teil) && /html\.spar \.rd-dreh,html\.spar \.rd-echo\{animation-duration:4s!important;animation-iteration-count:infinite!important\}/.test(teil), "Strahl dreht auch im Sparmodus");
assert.ok(/\.rd-still \.rd-dreh,\.rd-still \.rd-echo,\.rd-kompass \.rd-echo\{animation:none!important\}/.test(teil) && /einst\("animiert", true\) \? "" : " rd-still"/.test(teil), "aus nur über die eigene Einstellung „Bewegungen“");
// Echo: der Strahl (Vorderkante 30°) trifft Osten nach 1/6 Umlauf, Norden kurz vor dem Ende, die Mitte wie Norden
const nah = (a, b) => Math.abs(a - b) < 0.01; assert.ok(nah(R.rdEchoZeit(50, 0), (60 / 360) * 4) && nah(R.rdEchoZeit(0, -50), (330 / 360) * 4) && nah(R.rdEchoZeit(0, 0), R.rdEchoZeit(0, -9)) && nah(R.rdEchoZeit(0, 50), (150 / 360) * 4));
assert.ok(/await teilLaden\("diensttafel"\)/.test(teil) && /rdStand\(RD\.tafel\.zeilen, t, dtfEinordnen\)/.test(teil), "Einordnung von der Tafel – keine zweite Regel");
assert.ok(app.includes('radar: { einstieg: ["rdStart"]') && /radar: "[\w-]{16}"/.test(sw), "Teil registriert");
assert.ok(/\$\{esc\(o\.weit\)\} Luftlinie im \$\{o\.richtung\}/.test(teil) && /Die Entfernungen sind Luftlinie/.test(teil), "Radar sagt, dass es Luftlinie misst");
console.log("radar: alles grün");
