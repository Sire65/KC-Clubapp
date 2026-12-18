// 4.82.0 KC-CLUB-SPUR-RECHENZEIT (Fund Hansi 17.12.2026 „Fehler 546“ bei 📊 Was nutzt jeder? (30 Tage)): berlinTag/berlinStunde bauen nicht mehr
// bei jedem Aufruf ein neues Intl.DateTimeFormat (16.929 Schritte ≈ 1,2 s Rechenzeit → „CPU Time exceeded“), sondern nutzen EINEN Umrechner je Instanz.
// Aufruf: node tests/spur-rechenzeit.test.mjs (offline)
import assert from "node:assert/strict";
import fs from "node:fs";
const srv = fs.readFileSync(new URL("../supabase/functions/kc-club/index.ts", import.meta.url), "utf8");
const a = srv.indexOf("const BERLIN_TAG_FMT = "), b = srv.indexOf("\n", srv.indexOf("const berlinStunde = "));
assert.ok(a > 0 && b > a, "Umrechner gefunden");
const block = srv.slice(a, b);
assert.equal((block.match(/new Intl\.DateTimeFormat\(/g) || []).length, 2, "genau zwei Umrechner, einmal gebaut");
assert.ok(!/const berlin(Tag|Stunde) = \(d: Date\) => [^\n]*new Intl\.DateTimeFormat/.test(srv), "kein neuer Umrechner je Aufruf");
const { berlinTag, berlinStunde } = new Function("TZ", block.replace(/\(d: Date\)/g, "(d)") + "\nreturn { berlinTag, berlinStunde };")("Europe/Berlin");
// gleiche Ergebnisse wie bisher – auch um Mitternacht und an den Zeitumstellungen (29.03.2026, 25.10.2026)
const altTag = (d) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
const altStunde = (d) => Number(new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Berlin", hourCycle: "h23", hour: "2-digit" }).format(d));
for (const iso of ["2026-12-17T18:32:43Z", "2026-12-17T22:59:59Z", "2026-12-17T23:00:00Z", "2026-03-29T00:59:59Z", "2026-03-29T01:00:00Z", "2026-10-25T00:30:00Z", "2026-10-25T01:30:00Z", "2026-06-30T21:59:59Z", "2026-06-30T22:00:00Z", "2027-01-01T00:00:00Z"]) {
  const d = new Date(iso);
  assert.equal(berlinTag(d), altTag(d), "Tag " + iso); assert.equal(berlinStunde(d), altStunde(d), "Stunde " + iso);
}
assert.equal(berlinTag(new Date("2026-12-17T23:00:00Z")), "2026-12-18"); assert.equal(berlinStunde(new Date("2026-12-17T23:00:00Z")), 0);
// Rechenzeit: 20.000 Schritte (mehr als 30 Tage Wege am 17.12.2026) weit unter der Server-Grenze von 2 s
const t0 = Date.parse("2026-11-17T00:00:00Z"), c = process.cpuUsage();
for (let i = 0; i < 20000; i++) berlinTag(new Date(t0 + i * 129600));
const ms = (process.cpuUsage(c).user + process.cpuUsage(c).system) / 1000;
assert.ok(ms < 500, `20.000 Tage umrechnen braucht ${Math.round(ms)} ms Rechenzeit (Grenze im Test 500 ms)`);
// „Was nutzt jeder?“ nutzt weiter berlinTag je Schritt
assert.ok(/case "spur_uebersicht": \{[\s\S]{0,1600}e\.tage\.add\(berlinTag\(new Date\(t\)\)\)/.test(srv), "Übersicht zählt aktive Tage über berlinTag");
console.log("spur-rechenzeit: ok");
