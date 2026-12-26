// KC-CLUB-TA-AENDERN-ALLES / KC-CLUB-TA-ORTE / KC-CLUB-TU-AENDERN (29.11.2026, Wunsch Hansi „Nicht neu erstellen, sondern alles ändern. Zeit, Datum, Anlass, Ort, Text usw.“ – „Ja bauen“)
// Antworten Hansi: F1 Zusagen bleiben stehen · F2 Anfragender und Admin · F3 mit Adresse und Karten-Link · F4 alle Terminarten
import fs from "node:fs";
import assert from "node:assert/strict";
import { programmText } from "./programm.mjs";
const app = programmText(), srv = fs.readFileSync(new URL("../supabase/functions/kc-club/index.ts", import.meta.url), "utf8");
const fall = (a, b) => { const i = srv.indexOf(`case "${a}"`); assert.ok(i > 0, `Server-Aktion ${a} fehlt`); return srv.slice(i, b ? srv.indexOf(`case "${b}"`, i) : i + 6000); };

// --- Terminanfrage komplett ändern ---
const ae = fall("terminanfrage_aendern", "terminanfrage_passt_weiter");
assert.match(ae, /if \(alsAdmin && !ich\.admin\)/, "F2: Admin darf auch");
assert.match(ae, /if \(a\.spiel_id\) throw/, "Partie-Termine bleiben gesperrt");
assert.match(ae, /p\.beginn !== undefined/, "alte App ohne Zeitfelder: Zeit bleibt");
assert.match(ae, /Der neue Termin liegt in der Vergangenheit/);
assert.match(ae, /Das Ende liegt vor dem Beginn/);
assert.match(ae, /if \(zeitNeu\) \{ werte\.erinnerung_gesendet_am = null; werte\.kurz_erinnert_am = null; \}/, "Erinnerungen der Anfrage laufen neu");
assert.match(ae, /kc_club_erinnerungen"\)\.update\(\{ gesendet_am: null \}\)\.eq\("anfrage_id", a\.id\)/, "eigene Erinnerungen laufen neu");
assert.match(ae, /empfaengerMitZeit\(\{ vorschlag_beginn: null, vorschlag_ende: null \}, vorschlagAltWerte\(z, null\)/, "Gegenvorschlag/andere Zeit → früherer Vorschlag");
assert.ok(!/antwort: null/.test(ae), "F1: Antworten bleiben stehen (werden nicht geleert)");
assert.match(ae, /extra\.verlegt_am = stand/, "Verlegung wird gemerkt");
assert.match(ae, /spalteFehlt\(error\) && Object\.keys\(extra\)\.length\) \(\{ error \} = await db\.from\("kc_club_terminanfragen"\)\.update\(werte\)/, "ohne neue Spalten speichert der Server trotzdem");
assert.match(ae, /📅 Termin verlegt: /); assert.match(ae, /📍 Neuer Ort: /); assert.match(ae, /Passt weiter/);
assert.match(ae, /\.\.\.\(alsAdmin \? \[String\(a\.erstellt_von\)\] : \[\]\)/, "ändert der Admin, erfährt es der Anfragende");
// --- Passt weiter ---
const pw = fall("terminanfrage_passt_weiter", "terminanfrage_orte");
assert.match(pw, /eq\("person_id", ich\.person_id\)\.maybeSingle\(\)/, "nur Angefragte");
assert.match(pw, /empfaengerAendern\(\{ geantwortet_am: jetzt\(\)/, "Antwort bleibt, Bestätigung zählt neu");
assert.ok(!/antwort:/.test(pw.slice(pw.indexOf("empfaengerAendern"), pw.indexOf("empfaengerAendern") + 80)), "Antwort selbst bleibt");
for (const z of [srv, app]) assert.match(z, /"terminanfrage_gegenvorschlag", "terminanfrage_passt_weiter"/, "Aushilfen dürfen bestätigen (Zugang gleich in App und Server)");
// --- Orte mit Anschrift nur bei Freigabe ---
const or = fall("terminanfrage_orte", "terminanfrage_empfaenger_entfernen");
assert.match(or, /eq\("bereich", "kontakt_adresse"\)\.eq\("erlaubt", true\)/, "Freigabe der Anschrift");
assert.match(or, /adresse: adr && \(id === ich\.person_id \|\| frei\.has\(id\)\) \? adr : null/, "ohne Freigabe keine Anschrift");
assert.match(or, /if \(a\.erstellt_von !== ich\.person_id && !ich\.admin\) throw/, "nur wer ändern darf");
// Karten-Link (Server und App gleich)
const sk = /function ortKarte\(ort: string \| null\) \{ return ([^\n]+); \}/.exec(srv); assert.ok(sk, "ortKarte");
const ortKarte = new Function("ort", "return " + sk[1]);
assert.equal(ortKarte("bei Dieter"), "", "ohne Anschrift kein Link");
assert.equal(ortKarte(null), "");
assert.equal(ortKarte("bei Dieter – Musterweg 3, 59368 Werne"), "https://www.openstreetmap.org/search?query=" + encodeURIComponent("Musterweg 3, 59368 Werne"));
const ak = /const taOrtKarte = \(ort\) => \(([^\n]+)\);\n/.exec(app); assert.ok(ak, "taOrtKarte");
assert.match(new Function("ort", "return " + ak[1])("bei Dieter – Musterweg 3, 59368 Werne"), /search\?query=Musterweg%203%2C%2059368%20Werne/);
// --- App ---
assert.match(app, /function taAendern\(id\) \{\s*const a = TA\.liste\.find\(\(x\) => x\.id === id\); if \(!a \|\| !\(a\.vonMir \|\| ICH\?\.admin\)/);
for (const f of ["taAeTag", "taAeVon", "taAeBis", "taAeAnlass", "taAeOrt", "taAeNotiz", "taAeFrist", "taAeGv"]) assert.ok(app.includes(`id="${f}"`), `Feld ${f}`);
assert.match(app, /<b>Das ändert sich:<\/b>/, "Vorschau der Änderung");
assert.match(app, /api\("terminanfrage_orte", \{ id \}\)/);
assert.match(app, /⚠️ Zeit geändert – passt es noch\?/); assert.match(app, /taPasstWeiter\(/);
const nv = /const taNachVerlegung = \(a, geantwortet\) => ([^;]+);/.exec(app); assert.ok(nv);
const taNachVerlegung = new Function("a", "geantwortet", "return " + nv[1]);
assert.equal(taNachVerlegung({ verlegtAm: "2026-11-29T12:00:00Z" }, "2026-11-28T10:00:00Z"), true, "Antwort vor Verlegung → fragen");
assert.equal(taNachVerlegung({ verlegtAm: "2026-11-29T12:00:00Z" }, "2026-11-29T13:00:00Z"), false, "nach Verlegung bestätigt");
assert.equal(taNachVerlegung({ verlegtAm: null }, "2026-11-28T10:00:00Z"), false, "nie verlegt");
assert.equal(taNachVerlegung({ verlegtAm: "2026-11-29T12:00:00Z" }, null), false, "noch keine Antwort → normale Frage");
// --- Terminfindung ändern ---
const tu = fall("terminumfrage_aendern", "terminumfrage_loeschen");
assert.match(tu, /if \(!ich\.vorstand && !ich\.admin && u\.erstellt_von !== ich\.person_id\) throw/);
assert.match(tu, /if \(u\.status !== "offen"\) throw/);
assert.match(tu, /Ein Terminvorschlag gehört nicht zu dieser Terminfindung/, "fremde Vorschläge abgewiesen");
assert.match(tu, /Bitte 2 bis 10 Terminvorschläge angeben/);
assert.ok(tu.indexOf("await geloescht(ich, \"terminumfrage_vorschlag\"") < tu.indexOf("kc_club_terminumfrage_antworten\").delete()"), "erst sichern, dann löschen");
assert.match(tu, /live_option/, "Live-Vorschlag nicht streichen");
assert.ok(!/terminumfrage_antworten"\)\.(update|delete)\(\)[^;]*\.eq\("option_id", y\.id\)/.test(tu), "F1: Kreuze an verschobenen Vorschlägen bleiben");
assert.match(srv, /darfAendern: u\.status === "offen" && \(ich\.vorstand \|\| ich\.admin \|\| u\.erstellt_von === ich\.person_id\)/);
assert.match(app, /onclick="umfrageAendern\('\$\{u\.id\}'\)">✏️ Ändern/);
assert.match(app, /api\("terminumfrage_aendern", \{ id, titel: /);
// --- Privattermine und Club-Treffen waren schon komplett änderbar (bleibt) ---
assert.match(srv, /case "privattermin_speichern"[\s\S]{0,3400}if \(da\) \{\s*const werte: Record<string, unknown> = \{ \.\.\.zeile, [\s\S]{0,600}db\.from\("kc_club_privattermine"\)\.update\(werte\)/); // 4.177.0 KC-CLUB-TERMIN-TEILEN: auch wer „ändern“ darf
assert.match(srv, /case "treffen_speichern"/);
// --- Migration ---
const mig = fs.readFileSync(new URL("../supabase/migrations/20261129_kc_club_ta_aendern_alles.sql", import.meta.url), "utf8");
assert.match(mig, /add column if not exists verlegt_am timestamptz/); assert.match(mig, /add column if not exists vorher jsonb/); assert.match(mig, /Rückweg:/);
console.log("termin-aendern-alles: ok");
