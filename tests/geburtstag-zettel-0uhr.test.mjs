// 4.72.0 KC-CLUB-GEBURTSTAG-ZETTEL-0UHR (Wunsch Hansi 17.12.2026): Geburtstags-Zettel ab 0 Uhr automatisch, nicht erst beim Öffnen durch das Geburtstagskind.
// Aufruf: node tests/geburtstag-zettel-0uhr.test.mjs (offline)
import assert from "node:assert/strict";
import fs from "node:fs";
const srv = fs.readFileSync("supabase/functions/kc-club/index.ts", "utf8");
const lauf = srv.slice(srv.indexOf("async function gebZettelLauf()"), srv.indexOf("async function geburtstagZettelAbnehmen()"));
assert.ok(lauf.length > 100, "gebZettelLauf vorhanden");
assert.ok(/berlinStunde\(new Date\(\)\) > 12\) return/.test(lauf) && /notausLesen\(\)\)\.aktiv/.test(lauf), "0–12 Uhr, Notaus");
assert.ok(/\.eq\("bereich", "geburtstag"\)\.eq\("erlaubt", true\)/.test(lauf) && /aktiveMitglieder\(\)/.test(lauf), "nur aktive mit freigegebenem Geburtstag");
assert.ok(/gebTrifft\(String\(m\.birth_date\), heute\)/.test(lauf), "Geburtstag heute (29.02. wie bisher über gebTrifft)");
assert.ok(/await geburtstagZettel\(\{ person_id: m\.person_id, name: m\.display_name, vorname: vorname\(m\) \} as Ich, heute\)/.test(lauf), "gleicher Kern und gleiche Sperre wie beim Öffnen");
assert.ok(/clubZettelAushaengen\(ich\.person_id, `geburtstag_zettel_\$\{heute\.slice\(0, 4\)\}`/.test(srv), "Sperre einmal je Mitglied und Jahr");
assert.ok(/if \(stuendlich\) await gebZettelLauf\(\)\.catch\(/.test(srv), "im Stundenlauf");
assert.ok(/if \(meinGeburtstag\) await geburtstagZettel\(ich, berlinTag\(new Date\(\)\)\)/.test(srv), "Aufhängen beim Öffnen bleibt (Rückfall)");
console.log("geburtstag-zettel-0uhr: ok");
