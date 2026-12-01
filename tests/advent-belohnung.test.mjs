// KC-CLUB-ADVENT-BELOHNUNG (Hansi 01.12.2026): 6 Pflegeprodukte als Dankeschön für die fleißigsten App-Nutzer (ohne Hansi, ohne Wilfried – er hat sie besorgt),
// Dieter (fast Glatze) nicht Anti-Schuppen. Nur die Person selbst sieht ihre Karte ab dem Tag; Liste + Mitnehmen für den Admin. Aufruf: node tests/advent-belohnung.test.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
import { programmText } from "./programm.mjs";
const js = programmText(), srv = fs.readFileSync(new URL("../supabase/functions/kc-club/index.ts", import.meta.url), "utf8");
// 01.12.2026 KC-CLUB-ADVENT-BELOHNUNG-REGISTRY: die Zuordnung steht in kc_club_konfig „advent_belohnung“ (Regel 4: keine Person fest im Programm)
assert.ok(!/KC-P-M\d{4}/.test(srv.slice(srv.indexOf("KC-CLUB-ADVENT-BELOHNUNG-REGISTRY"), srv.indexOf("KC-CLUB-ADVENT-BELOHNUNG-REGISTRY") + 3000)), "keine Person im Code");
assert.ok(/from\("kc_club_konfig"\)\.select\("wert"\)\.eq\("schluessel", "advent_belohnung"\)/.test(srv) && /async function adventBelohnung\(\)/.test(srv), "Registry in kc_club_konfig");
const fotos = new Function(js.slice(js.indexOf("const AK_BELOHNUNG_FOTOS = {"), js.indexOf("function akBelohnungZeigen")) + "; return AK_BELOHNUNG_FOTOS;")();
for (const p of Object.values(fotos)) { assert.ok(p, "Foto"); assert.ok(fs.existsSync(new URL("../" + p, import.meta.url)) && fs.statSync(new URL("../" + p, import.meta.url)).size < 80_000, "Foto vorhanden + klein: " + p); }
assert.equal(Object.keys(fotos).length, 9, "9 Produktarten mit Foto");
assert.ok(/bel = ADVENT_BELOHNUNG\.liste\[ich\.person_id\]/.test(srv), "Server: nur die eigene Belohnung");
assert.ok(/Number\(heute\.slice\(8, 10\)\) >= ADVENT_BELOHNUNG\.tag/.test(srv), "erst ab dem Tag");
assert.ok(/\(tag === 0 && !\(await adventBelohnung\(\)\)\.liste\[pid\]\)/.test(srv) && /\{ tag: 0, preis: produkt, belohnung: true \}/.test(srv), "übergeben + Mitnehmen mit Tag 0");
assert.ok(/belohnungen \}\);/.test(srv) && /🏆 Belohnungen \(fleißige App-Nutzer\)/.test(js), "Wer bekommt was: Abschnitt Belohnungen");
assert.ok(/function akBelohnungZeigen\(n\)/.test(js) && /Beispielbild \(KI\)/.test(js.slice(js.indexOf("function akBelohnungZeigen"))), "Karte im Türchen, KI-Bild gekennzeichnet");
console.log("advent-belohnung: ok");
