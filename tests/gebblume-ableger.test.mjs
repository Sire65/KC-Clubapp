// 4.77.0 KC-CLUB-GEBBLUME-ABLEGER (Konzept 17.12.2026, Freigabe Hansi): Ableger der Geburtstagsblume verschenken.
// Aufruf: node tests/gebblume-ableger.test.mjs (offline)
import assert from "node:assert/strict";
import fs from "node:fs";
const srv = fs.readFileSync("supabase/functions/kc-club/index.ts", "utf8"), app = fs.readFileSync("app.js", "utf8") + "\n" + fs.readFileSync("teile/hilfetexte.js", "utf8") /* KC-CLUB-TEILE Stufe 6: Hilfetexte */, gt = fs.readFileSync("teile/garten.js", "utf8");
const sql = fs.readFileSync("supabase/migrations/20261217_kc_club_garten_ableger.sql", "utf8");
// Datenbank: RLS, nur service_role, Spiegel, Grenze 36, je Blume ein Ableger je Person
assert.ok(/alter table public\.kc_club_garten_ableger enable row level security;/.test(sql) && /revoke all on public\.kc_club_garten_ableger from public, anon, authenticated;/.test(sql), "RLS an, keine Rechte für anon");
assert.ok(/unique \(von, geb, an\)/.test(sql) && /check \(von <> an\)/.test(sql), "höchstens ein Ableger je Person und Blume, nie an sich selbst");
assert.ok(/kc_db_mirror_table_rules/.test(sql) && /jsonb_array_length\(pflanzen\) <= 36/.test(sql), "gespiegelt; freies Beet (24 + 12)");
// Server
assert.ok(/const ABLEGER_AB_TAGE = 120, ABLEGER_BIS_TAGE = 365, ABLEGER_FRIST_TAGE = 7, ABLEGER_SPAETER_TAGE = 7, GARTEN_ABLEGER_MAX = 12;/.test(srv), "4 Monate, Blumenjahr, 7 Tage Frist, Später = 7 Tage");
const blume = srv.slice(srv.indexOf("function ablegerBlume("), srv.indexOf("const ablegerFrist"));
assert.ok(/x\.geb && !x\.ableger/.test(blume), "Ableger bilden keine weiteren Ableger");
for (const a of ["garten_ableger_antwort", "garten_ableger_liste", "garten_ableger_schenken", "garten_ableger_annehmen"]) {
  assert.ok(srv.includes(`case "${a}"`), a + " im Server"); assert.ok(new RegExp(`aushilfe: \\[[\\s\\S]*"${a}"`).test(srv), a + " auch für Aushilfen"); }
assert.ok(/r\.zugang === "gast" \|\| r\.zugang === "tischgast"\)\) return false/.test(srv), "keine Gäste");
assert.ok(/alle \? \(rolle\.get\(m\.person_id\) as any\)\?\.zugang !== "passiv"/.test(srv), "„An alle“ ohne Passive");
assert.ok(/wachs: Math\.round\(GARTEN_GEB_ARTEN\[x\.art\] \/ 2\), ableger: \{ von: x\.von, name: nm\.get\(x\.von\) \|\| "", jahr:/.test(srv), "Setzling halb gewachsen mit Schild");
assert.ok(/update\(\{ status: "gepflanzt", erledigt_am: jetztIso \}\)\.eq\("id", id\)\.eq\("status", "offen"\)/.test(srv), "erst vermerken → nie doppelt");
assert.ok(/if \(gartenNormal\(pf\)\.length >= GARTEN_PFLANZEN_MAX\)/.test(srv), "Ableger nehmen keinen der 24 Plätze");
assert.ok(/meinGeburtstagTage, ableger: await pAbleger/.test(srv), "Startdaten");
assert.ok(/ableger: \{ name: String\(q\.ableger\.name/.test(srv) && !/ableger: \{ von: q\.ableger/.test(srv), "Club-Garten zeigt Ableger ohne Person-ID");
// App
assert.ok(/"gtAblegerFrage", "gtAblegerVerschenken", "gtAblegerGeschenk"\]/.test(app), "Einstiege im Garten-Teil");
assert.ok(/gtAbleger: "🌱 Ableger", gtAblegerWahl: "🌱 Ableger verschenken"/.test(app), "Fensternamen");
assert.ok(/setTimeout\(\(\) => \{ try \{ ablegerPruefen\(\); \} catch \(e\) \{ stillFehler\(e\); \} \}, 11000\)/.test(app) && /document\.querySelector\(FENSTER_OFFEN\)\) \{ if \(versuch < 10\) setTimeout\(\(\) => ablegerPruefen/.test(app), "beim Start, nie über einem Fenster");
assert.ok(/id: "ableger:" \+ x\.id, stufe: "gold", sym: "🌱"/.test(app) && /\$\{x\.wer\} hat deinen Ableger eingepflanzt/.test(app), "Laufschrift");
assert.ok(/id: "gebblume_ableger"/.test(app), "Hilfe");
// Garten-Teil
assert.ok(/Pflanze ihn schnell in deinen Garten ein, damit der Ableger nicht verwelkt\./.test(gt), "Text wie gewünscht");
assert.ok(/\["ja", "🌱 Ja, einpflanzen", 1\], \["spaeter", "⏰ Später"\], \["nein", "🙂 Nein, danke"\]/.test(gt), "Ja / Später / Nein");
assert.ok(/data-w="alle"/.test(gt) && /type="checkbox"/.test(gt), "an alle oder einzeln anhaken");
assert.ok(/🌱 Ablegerbeet/.test(gt) && /gt-abl-band/.test(gt), "eigenes Beet, grünes Band");
assert.ok(/\(typeof INIT !== "undefined" \? INIT : null\)\?\.ableger\?\.kann\?\.geb === p\.geb \? `<button type="button" class="knopf klein haupt" onclick="gtAblegerVerschenken\(\)">🌱 Ableger verschenken/.test(gt), "Eselsohr-Knopf");
const gen = new Function(gt.match(/const gtGenitiv = [^\n]*/)[0] + "; return gtGenitiv;")();
assert.equal(gen("Klaus"), "Klaus’"); assert.equal(gen("Anne"), "Annes");
assert.ok(/\.gt-abl-bild svg\{display:block;width:140px;height:140px;margin:0 auto\}/.test(gt) && /gtSvg\(a\.id, 2, false, false, true\)/.test(gt), "4.78.0: Bild mittig, Setzling größer");
console.log("gebblume-ableger: ok");
