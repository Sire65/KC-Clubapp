// KC-CLUB-BUERO-FESTE-OHNE-SELBST (4.53.0, Wunsch Hansi 13.12.2026 „diesen Geburtstagsgruß darf Klaus nicht sehen“).
// Das Büro (Aktion buero_feste → Schreibtisch „Glückwunsch“, Bildschirm, Geburtstage & Jubiläen, Freud & Leid) zeigt nie den eigenen
// Geburtstag oder das eigene Jubiläum – sonst sieht das Geburtstagskind die Erinnerung und die Überraschung ist dahin.
// Aufruf: node tests/buero-feste-ohne-selbst.test.mjs (offline)
import fs from "node:fs";
import assert from "node:assert/strict";
const server = fs.readFileSync(new URL("../supabase/functions/kc-club/index.ts", import.meta.url), "utf8");
const f = server.slice(server.indexOf('case "buero_feste": {'), server.indexOf('case "buero_adressen"'));
assert.ok(f.length > 500, "Abschnitt buero_feste gefunden");
assert.ok(f.includes("if (!m.birth_date || m.person_id === ich.person_id) continue;"), "eigener Geburtstag wird übersprungen");
assert.ok(!/m\.person_id !== ich\.person_id/.test(f), "keine Ausnahme mehr, die den eigenen Geburtstag ohne Freigabe zeigt");
assert.ok(f.includes("if (!pp || pp.person_id === ich.person_id) continue;"), "eigenes Jubiläum wird übersprungen");
// eigener Geburtstag zählt auch nicht als „ohne Freigabe“ (die Prüfung steht vor dem Zähler)
assert.ok(f.indexOf("m.person_id === ich.person_id) continue;") < f.indexOf("ohneFreigabe++"), "Reihenfolge: erst sich selbst überspringen, dann zählen");
// Freigabe-Regeln für alle anderen unverändert
assert.ok(f.includes("if (!frei.has(m.person_id) && !rund) { ohneFreigabe++; continue; }"), "andere weiterhin nur mit Freigabe");
// Die öffentliche Geburtstagsliste (Startseite, eigener Geburtstagsvogel) bleibt wie sie ist
const g = server.slice(server.indexOf("async function geburtstageSichtbar"), server.indexOf("// ---------- KC-CLUB-WEITERLEITUNG"));
assert.ok(g.includes("m.person_id === ich.person_id"), "Startseite/eigener Geburtstag außerhalb des Büros unverändert");
console.log("buero-feste-ohne-selbst: ok");
