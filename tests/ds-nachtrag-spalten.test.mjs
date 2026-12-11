// 4.47.0 KC-CLUB-DS-NACHTRAG-SPALTEN (Fund Hansi 11.12.2026): „Kommen vergessen“ legt Kommen + Gehen in EINEM insert an. Fehlt einer Zeile eine Spalte,
// setzt die Bibliothek sie auf NULL – „nachgetragen“ ist NOT NULL, der Nachtrag scheiterte immer. Beide Zeilen müssen dieselben Spalten haben.
// Aufruf: node tests/ds-nachtrag-spalten.test.mjs (offline)
import fs from "node:fs";
import assert from "node:assert/strict";
const server = fs.readFileSync(new URL("../supabase/functions/kc-club/index.ts", import.meta.url), "utf8");
const a = server.indexOf('zeilen.push({ ...basis, art: "in", zeit: new Date(nachtragMs)'), b = server.indexOf("} else zeilen.push(", a);
assert.ok(a > 0 && b > a, "Nachtrag-Zweig gefunden");
const block = server.slice(a, b);
const objekte = [...block.matchAll(/\{ \.\.\.basis, ([^\n]*?) \}(?=[,)])/g)].map((m) => m[1]);
assert.equal(objekte.length, 2, "Kommen und Gehen");
// Schlüssel der obersten Ebene (Klammern in Werten wie Math.max(...) überspringen)
const schluessel = (t) => { const k = []; let tiefe = 0, teil = ""; for (const c of t + ",") { if ("([{".includes(c)) tiefe++; if (")]}".includes(c)) tiefe--; if (c === "," && tiefe === 0) { const m = /^\s*(\w+)\s*:/.exec(teil); if (m) k.push(m[1]); teil = ""; } else teil += c; } return k.sort(); };
const basisText = server.slice(server.lastIndexOf("const basis = { person_id", a), a);
assert.ok(/erstellt_von: ich\.person_id, spontan \};/.test(basisText), "spontan steht für beide Zeilen in basis");
const [kommen, gehen] = objekte.map((o) => schluessel(o).filter((k) => k !== "spontan")); // spontan: in basis, das Kommen setzt es nur genauer
assert.deepEqual(kommen, gehen, `gleiche Spalten: Kommen ${kommen} / Gehen ${gehen}`);
for (const s of ["nachgetragen", "pause_min", "grund"]) assert.ok(kommen.includes(s), "Spalte " + s);
// NOT-NULL-Spalten mit Vorgabewert müssen in beiden Zeilen ausdrücklich stehen
assert.ok(/nachgetragen: true/.test(objekte[0]) && /nachgetragen: false/.test(objekte[1]), "nachgetragen ausdrücklich gesetzt");
console.log("ds-nachtrag-spalten: alles OK");
