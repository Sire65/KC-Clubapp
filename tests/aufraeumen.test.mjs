// KC-CLUB-AUFRAEUM-KACHEL (4.90.0, KICC-F-118): Admin-Kachel „🧹 Aufräumen“ – Ampel, Auswahl, Auswertung; Server nur Admin; ein Kern in der Datenbank.
// Aufruf: node tests/aufraeumen.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const lies = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const srv = lies("supabase/functions/kc-club/index.ts"), teil = lies("teile/aufraeumen.js"), app = lies("app.js"), sw = lies("sw.js");
const sql = lies("supabase/migrations/20261219_kicc_f118_aufraeumen.sql");

// --- App: Kachel nur für den Admin, Teil registriert, Fenstername ---
assert.ok(/aufraeumen: \{ einstieg: \["aufrStart"\], sri: "sha384-[A-Za-z0-9+/=]{64}" \}/.test(app) && /aufraeumen: "/.test(sw.match(/const TEILE = \{[^}]*\}/)[0]), "Teil registriert (App + Service Worker)");
assert.ok(/\["aufraeumen", "🧹", "Aufräumen", "app"\]/.test(app) && /if \(id === "aufraeumen"\) return aufrStart\(\);/.test(app), "Admin-Kachel");
assert.ok(/case "aufraeumen": return typeof aufrLage === "function" \? aufrLage\(\) : \["keine", /.test(app), "Kachel ohne Daten: neutral, nie OK");
assert.ok(/aufrBlatt: "🧹 Aufräumen/.test(app), "Fenstername");
assert.ok(/async function aufrStart\(frisch = false\) \{\s*if \(!ICH\?\.admin\) return;/.test(teil), "Teil öffnet nur für den Admin");
assert.ok(!/setInterval|setTimeout\(aufrStart/.test(teil), "nichts im Hintergrund");

// --- Server: drei Aktionen, alle nur Admin, nur geprüfte Kennungen, Nachweis im Protokoll ---
for (const a of ["aufraeumen_lage", "aufraeumen_ausfuehren", "aufraeumen_zurueckholen"]) {
  const i = srv.indexOf(`case "${a}": {`); assert.ok(i > 0, "Server-Aktion " + a);
  assert.ok(/^case "[a-z_]+": \{\s*nurAdmin\(ich\);/.test(srv.slice(i, i + 200)), a + ": nur Admin, als Erstes");
  assert.ok(teil.includes(`api("${a}"`), "App ruft " + a);
}
const fall = srv.slice(srv.indexOf('case "aufraeumen_ausfuehren"'), srv.indexOf('case "aufraeumen_zurueckholen"'));
assert.ok(/filter\(\(x: string\) => AUFR_KENNUNG\.test\(x\)\)/.test(fall) && /gelb_ok: p\.gelb_ok === true/.test(fall) && /wer: ich\.person_id/.test(fall), "nur geprüfte Kennungen, Gelb nur ausdrücklich");
assert.ok(/p_aktion: "abschluss"/.test(fall) && /protokoll\(ich\.person_id, "admin_aufgeraeumt"/.test(fall), "Abschluss-Messung und Nachweis (admin_… bleibt im Protokoll)");
assert.ok(!/case "db_belegung"[^]*case "aufraeumen_[^]*case "freigaben_liste"/.test(srv), "nicht im Abschnitt des alten Aufräumens");
const kennung = new RegExp(srv.match(/const AUFR_KENNUNG = \/(.+)\/;/)[1]), sicherung = new RegExp(srv.match(/const AUFR_SICHERUNG = \/(.+)\/;/)[1]);
for (const ok of ["technik-messwerte", "fremdzugriff", "s:kc_internal.kc_club_fremdzugriff_sicherung_20261219", "s:public.kicc_program_heartbeats_sicherung_20261209"]) assert.ok(kennung.test(ok), ok);
for (const nein of ["", "s:auth.users", "kc_club_nachrichten; drop", "s:public.x'--", "A", "s:storage.objects_sicherung_20260101"]) assert.ok(!kennung.test(nein), "abgelehnt: " + nein);
assert.ok(sicherung.test("kc_club_protokoll_sicherung_20261219_3_2") && !sicherung.test("kc_club_zugang") && !sicherung.test("kc_club_fra_sicherung"), "Zurückholen nur für datierte Sicherungen");

// --- Teil: Logik echt ausführen (ohne Browser, ohne Netz) ---
const adGr = (b) => (b == null ? "unbekannt" : b < 1048576 ? Math.max(1, Math.round(b / 1024)) + " KB" : (b / 1048576).toLocaleString("de-DE", { maximumFractionDigits: 1 }) + " MB");
const kern = teil.slice(teil.indexOf("const AUFR = "), teil.indexOf("async function aufrStart"));
const T = new Function("adGr", kern + "\nreturn { AUFR, aufrWaehlbar, aufrAlleGruenen, aufrSumme, aufrPostenText, aufrAuswertung, aufrLage };")(adGr);
const lage = { db_bytes: 262144000,
  posten: [{ id: "a", ampel: "gruen", loeschbar: 30, eintraege: 30, bytes: 31457280, behalten_tage: 7 }, { id: "b", ampel: "gruen", loeschbar: 0, eintraege: 5, bytes: 1000, behalten_tage: 7 },
    { id: "c", ampel: "gelb", loeschbar: 12, eintraege: 12, bytes: 5000, behalten_tage: 1 }, { id: "d", ampel: "grau", grund: "Tabelle nicht gefunden" }, { id: "e", ampel: "rot", loeschbar: 99 }, { id: "f", loeschbar: 99 }],
  sicherungen: [{ id: "s:kc_internal.x_sicherung_20261001", ampel: "gruen", loeschbar: 6, eintraege: 6, bytes: 8192, entfernen: true }] };
assert.deepEqual(lage.posten.map(T.aufrWaehlbar), [true, false, true, false, false, false], "anhakbar nur Grün/Gelb mit etwas zum Löschen – Grau, Unbekanntes, Leeres nie");
assert.deepEqual(T.aufrAlleGruenen(lage), ["a", "s:kc_internal.x_sicherung_20261001"], "„Alle“ hakt kein Gelb an");
assert.deepEqual(T.aufrSumme(lage, new Set(["a", "c", "d", "e", "gibtsnicht"])), { ids: ["a", "c"], posten: 2, eintraege: 42, gelb: 1 }, "Summe nur über Anhakbares");
assert.match(T.aufrPostenText(lage.posten[3]), /^⚪ gesperrt/); assert.match(T.aufrPostenText(lage.posten[5]), /^⚪ gesperrt/);
assert.match(T.aufrPostenText(lage.posten[0]), /🟢 gefahrlos · 30 Einträge · 30 MB · behält die letzten 7 Tage · 30 löschbar/);
assert.equal(T.aufrLage(null)[0], "keine"); assert.match(T.aufrLage(lage)[1], /3 Posten zum Leeren · Datenbank 250 MB/);
const aus = T.aufrAuswertung({ db_vorher: 262144000, db_nachher: 136314880, geloescht: 30, sicherung_bytes: 0,
  posten: [{ id: "a", titel: "Messwerte", status: "ok", weg: "neu_geschrieben", geloescht: 30, bytes_vorher: 31457280, bytes_nachher: 0 },
    { id: "z", titel: "Zeitplan", status: "ok", weg: "geloescht", geloescht: 4, bytes_vorher: 5000000, bytes_nachher: 5000000 }, { id: "c", titel: "Gelb", status: "nicht_bestaetigt", grund: "Gelb braucht die Bestaetigung." }] });
assert.equal(aus.posten[0].text, "30 Einträge gelöscht · vorher 30 MB · jetzt 0 KB");
assert.match(aus.posten[1].text, /Platz wird von der Datenbank wiederverwendet/);
assert.equal(aus.posten[2].ok, false);
assert.equal(aus.gesamt, "Gesamte Datenbank: vorher 250 MB · jetzt 130 MB");
assert.match(T.aufrAuswertung({ db_vorher: 262144000, posten: [] }).gesamt, /jetzt noch nicht gemessen$/, "ohne Messung kein Schätzwert");

// --- Datenbank-Kern (Kopie der KICC-Quelle): gesperrt für Unangemeldete, Gelb mit Sicherung, keine Nachrichten-Tabellen im Register ---
assert.ok(/revoke all on function public\.kc_aufraeumen\(text, jsonb\) from public, anon;/.test(sql) && /grant execute on function public\.kc_aufraeumen\(text, jsonb\) to authenticated, service_role;/.test(sql), "kein anon");
assert.ok(/'kc_aufraeumen', 'function', 'security_definer_authenticated_execute', 'accepted_required'/.test(sql), "Prüfregister-Eintrag");
assert.ok(/if r\.ampel = 'gelb' and not coalesce\(p_gelb_ok, false\) then/.test(sql) && /create table kc_internal\.%I as select \* from %s where %s/.test(sql), "Gelb: Bestätigung und Sicherung");
const register = sql.slice(sql.indexOf("insert into kc_internal.kc_aufraeum_register"), sql.indexOf("on conflict (id) do update"));
assert.ok(!/nachricht|chat|anlage|mitglied|person|finanz|kasse|archiv|dienst|zugang'|member_push|requests/i.test(register.replace(/'mitglied_details'|Club App|Nachricht zugestellt wurde \(ohne Inhalt\)/g, "")), "Register enthält keine Nachrichten-, Mitglieder-, Finanz- oder Archiv-Tabellen");
assert.equal((sql.match(/enable row level security/g) || []).length >= 4, true, "RLS für alle neuen Tabellen und Sicherungen (Regel 20)");
console.log("aufraeumen: ok");
