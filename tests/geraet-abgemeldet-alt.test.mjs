// KC-CLUB-GERAET-ABGEMELDET-ALT (4.3.0, Fund 03.12.2026 Fall Dieter): abgemeldete Geräte-Zugänge landen in kc_club_zugang_alt,
// damit ein abgemeldetes Gerät als „alter Link“ erkannt wird (Zugangs-Hilfe mit Mail-Knopf, Fremdzugriff mit sicherer Zuordnung) statt „unbekannt“.
// Aufruf: node tests/geraet-abgemeldet-alt.test.mjs (offline). Datenbank-Probelauf: tools/db-test/118_geraet_abgemeldet_alt_test.sql
import fs from "node:fs";
import assert from "node:assert/strict";
const lies = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8");
const roh = lies("../supabase/migrations/20261203_kc_club_zugang_geraete_alt.sql");
const sql = roh.replace(/--[^\n]*/g, "");

// Trigger auf der Geräte-Tabelle: Löschen und Abschalten
assert.match(sql, /create\s+trigger\s+kc_club_zugang_geraete_alt_merken\s+after\s+delete\s+or\s+update\s+of\s+aktiv\s+on\s+public\.kc_club_zugang_geraete\s+for\s+each\s+row/i, "Trigger nach Löschen/Abschalten");
assert.match(sql, /drop\s+trigger\s+if\s+exists\s+kc_club_zugang_geraete_alt_merken/i, "wiederholbar");
// nur aktive Geräte, Grund je nach Haupt-Zugang
assert.match(sql, /old\.aktiv\s+and\s+\(tg_op\s*=\s*'DELETE'\s+or\s+\(tg_op\s*=\s*'UPDATE'\s+and\s+not\s+new\.aktiv\)\)/i);
assert.match(sql, /exists\s*\(select\s+1\s+from\s+public\.kc_club_zugang\s+z\s+where\s+z\.person_id\s*=\s*old\.person_id\s+and\s+z\.aktiv\)\s+then\s+'ersetzt'\s+else\s+'abgeschaltet'/i, "ersetzt bei aktivem Haupt-Zugang, sonst abgeschaltet");
assert.match(sql, /insert\s+into\s+public\.kc_club_zugang_alt\s*\(token_hash,\s*person_id,\s*grund\)[\s\S]*on\s+conflict\s*\(token_hash\)\s+do\s+update/i);
// darf das Abmelden nie verhindern; DELETE-Trigger gibt old zurück
assert.match(sql, /exception\s+when\s+others\s+then\s+null/i, "Fehler beim Merken blockiert nie");
assert.match(sql, /if\s+tg_op\s*=\s*'DELETE'\s+then\s+return\s+old;/i);
// nur für den Trigger – keine Ausführungsrechte (KC-SECURITY-DEFINER-REGISTER, Normalfall)
assert.match(sql, /set\s+search_path\s*=\s*''/i);
assert.match(sql, /revoke\s+all\s+on\s+function\s+public\.kc_club_zugang_geraete_alt_merken\(\)\s+from\s+public,\s*anon,\s*authenticated;/i);
// nur der Fingerabdruck, keine neue Tabelle, Rückweg beschrieben
assert.ok(!/create\s+table/i.test(sql), "keine neue Tabelle");
assert.match(roh, /Rückweg: drop trigger if exists kc_club_zugang_geraete_alt_merken/);

// Club-Server nutzt kc_club_zugang_alt schon in Zugangs-Hilfe und Fremdzugriff (unverändert) – und löscht Geräte-Zugänge an den drei Stellen
const srv = lies("../supabase/functions/kc-club/index.ts");
assert.ok((srv.match(/from\("kc_club_zugang_alt"\)\.select\("person_id,ersetzt_am,grund"\)\.eq\("token_hash", hash\)/g) || []).length >= 2, "Server liest kc_club_zugang_alt");
assert.ok((srv.match(/from\("kc_club_zugang_geraete"\)\.delete\(\)\.eq\("person_id"/g) || []).length >= 3, "Geräte werden gelöscht (Trigger greift)");

// Datenbank-Probelauf mit Erwartung
const test = lies("../tools/db-test/118_geraet_abgemeldet_alt_test.sql"), erw = lies("../tools/db-test/118_erwartet.txt");
assert.match(test, /raise exception 'TESTBERICHT/);
assert.ok(!/KC-P-M\d/.test(test), "keine echten Personen im Probelauf");
for (const z of ["geraet_geloescht=ersetzt", "geraet_abgeschaltet=ersetzt", "alles_abgeschaltet=abgeschaltet", "haupt_trigger_unveraendert=t", "keine_doppelten=t"]) assert.ok(erw.includes(z), z);
assert.ok(lies("../.github/workflows/tests.yml").includes("node tests/geraet-abgemeldet-alt.test.mjs"), "läuft in der CI");
console.log("geraet-abgemeldet-alt: ok");
