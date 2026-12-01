// KC-CLUB-ADVENT-BELOHNUNG (Hansi 01.12.2026): 6 Pflegeprodukte als Dankeschön für die fleißigsten App-Nutzer (ohne Hansi, ohne Wilfried – er hat sie besorgt),
// Dieter (fast Glatze) nicht Anti-Schuppen. Nur die Person selbst sieht ihre Karte ab dem Tag; Liste + Mitnehmen für den Admin. Aufruf: node tests/advent-belohnung.test.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
import { programmText } from "./programm.mjs";
const js = programmText(), srv = fs.readFileSync(new URL("../supabase/functions/kc-club/index.ts", import.meta.url), "utf8");
const B = Function("return " + srv.match(/const ADVENT_BELOHNUNG = (\{ tag: \d+, liste: \{[^}]*\} as Record<string, string> \});/)[1].replace(" as Record<string, string>", ""))();
assert.equal(Object.keys(B.liste).length, 6, "6 Produkte, 6 Personen");
assert.ok(!B.liste["KC-P-M0006"] && !B.liste["KC-P-002"], "nicht Wilfried (hat sie besorgt), nicht Hansi");
assert.notEqual(B.liste["KC-P-M0008"], "NIVEA MEN Anti-Schuppen-Shampoo", "Dieter nicht Anti-Schuppen");
assert.equal(new Set(Object.values(B.liste)).size, 6, "jedes Produkt einmal");
const fotos = new Function(js.slice(js.indexOf("const AK_BELOHNUNG_FOTOS = {"), js.indexOf("function akBelohnungZeigen")) + "; return AK_BELOHNUNG_FOTOS;")();
for (const p of Object.values(B.liste)) { assert.ok(fotos[p], "Foto für " + p); assert.ok(fs.existsSync(new URL("../" + fotos[p], import.meta.url)) && fs.statSync(new URL("../" + fotos[p], import.meta.url)).size < 80_000, "Foto vorhanden + klein: " + p); }
assert.ok(/const bel = ADVENT_BELOHNUNG\.liste\[ich\.person_id\]/.test(srv), "Server: nur die eigene Belohnung");
assert.ok(/Number\(heute\.slice\(8, 10\)\) >= ADVENT_BELOHNUNG\.tag/.test(srv), "erst ab dem Tag");
assert.ok(/\(tag === 0 && !ADVENT_BELOHNUNG\.liste\[pid\]\)/.test(srv) && /\{ tag: 0, preis: produkt, belohnung: true \}/.test(srv), "übergeben + Mitnehmen mit Tag 0");
assert.ok(/belohnungen \}\);/.test(srv) && /🏆 Belohnungen \(fleißige App-Nutzer\)/.test(js), "Wer bekommt was: Abschnitt Belohnungen");
assert.ok(/function akBelohnungZeigen\(n\)/.test(js) && /Beispielbild \(KI\)/.test(js.slice(js.indexOf("function akBelohnungZeigen"))), "Karte im Türchen, KI-Bild gekennzeichnet");
console.log("advent-belohnung: ok");
