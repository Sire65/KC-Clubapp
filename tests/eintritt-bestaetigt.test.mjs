// 4.237.0 KC-CLUB-EINTRITT-BESTAETIGT (Hansi 1.1.2027: Jubiläen stimmten nicht, Eintritte im KC Manager sind teilweise Platzhalter).
// Aufruf: node tests/eintritt-bestaetigt.test.mjs (offline)
import fs from "node:fs";
import assert from "node:assert/strict";
const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const server = lies("supabase/functions/kc-club/index.ts"), mig = lies("supabase/migrations/20270101_kc_club_eintritt_bestaetigt.sql");
const teil = (a, e) => { const i = server.indexOf(a); assert.ok(i >= 0, a); return server.slice(i, server.indexOf(e, i)); };
const norm = new Function(teil("function eintritteNorm(", "async function eintritteBestaetigt").replace("(wert: any): Map<string, string>", "(wert)") + "; return eintritteNorm;")();
const wert = JSON.parse(/'(\{[^']+\})'::jsonb/.exec(mig)[1]);
assert.equal(norm(wert).size, 8, "sieben seit 1991 und eine seit 2026");
assert.equal([...norm(wert).values()].filter((d) => d === "1991-05-01").length, 7);
assert.equal(norm({ a: "2015", b: "", c: null, d: "1.5.1991" }).size, 1, "nur JJJJ oder JJJJ-MM-TT");
for (const leer of [null, undefined, [], "x"]) assert.equal(norm(leer).size, 0, "ohne Einstellung ist jeder Eintritt offen");

// Jubiläen wirklich rechnen: 1. Mai 2027, alle im KC Manager mit Datum vom 1. Mai bzw. Platzhalter
const block = teil("        const jubilaeen: any[] = [];", "        const sort = (a: any").replace(/: any(\[\])?/g, "");
const rechne = (eintritte, ichId) => new Function("mg", "kern", "namensSchluessel", "ich", "eintritte", "naechster", "tageBis", "tage", "vorname", block + "; return jubilaeen;")(
  { payload: { data: ["A", "B", "C", "D"].map((x) => ({ firstName: x, lastName: x, joinedAt: "2015-05-01", exitDate: x === "D" ? "2020-01-01" : "" })) } },
  new Map(["A", "B", "C", "D"].map((x) => [x + x, { person_id: x, display_name: x }])), (a, b) => a + b, { person_id: ichId }, norm(eintritte),
  (md) => `2027-${md}`, () => 0, 60, (p) => p.person_id);
assert.deepEqual(rechne({ A: "1991-05-01", C: "2026", D: "1991-05-01" }, "X").map((j) => [j.person_id, j.jahre, j.eintritt]), [["A", 36, "1991"]], "B Platzhalter, C ohne Tag, D ausgetreten → kein Jubiläum");
assert.deepEqual(rechne({ A: "1991-05-01" }, "A"), [], "eigenes Jubiläum nie");

const liste = teil('case "buero_mitgliederliste": {', "// ----- KC-CLUB-FREUD-LEID");
assert.ok(/eintritt: eintritte\.get\(m\.person_id\) \?\? null/.test(liste) && !/joinedAt/.test(liste), "Mitgliederliste ohne Platzhalter");
assert.ok(/reverse\(\)\.join\("\."\) : "offen"/.test(lies("teile/buero.js")), "unbestätigt steht sichtbar als „offen“ da");
console.log("eintritt-bestaetigt: ok");
