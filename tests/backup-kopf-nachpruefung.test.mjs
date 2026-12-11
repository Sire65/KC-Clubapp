// KC-BACKUP-KOPF-NACHPRUEFUNG (11.12.2026, Freigabe Hansi „Ja machen“): Die Unveränderlichkeits-Sperre in Neon erlaubt zusätzlich nur
// error → ok am Kopf eines Backup-Satzes, und nur mit Beleg (neueste Prüfung ok, 0 Fehler, Tabellenzahl = Satz). Fund: Satz vom 04.12.2026
// blieb „error“, obwohl die zweite Prüfung 327/327 ok war – der Prüfdienst (Version 13) durfte den Kopf nicht ändern.
// Aufruf: node tests/backup-kopf-nachpruefung.test.mjs
// Echte Durchläufe (nur mit lokalem Wegwerf-Postgres, nie gegen Neon): psql -v ON_ERROR_STOP=1 -f tests/backup-kopf-nachpruefung.pg.sql
import fs from "node:fs";
import assert from "node:assert/strict";
const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const m = lies("supabase/neon/20261211_neon_backup_kopf_nachpruefung.sql");
const v = lies("supabase/functions/kc-db-backup-verify-v2/index.ts");
const block = m.slice(m.indexOf("-- KC-BACKUP-KOPF-NACHPRUEFUNG (11.12.2026)"), m.indexOf("-- Ende KC-BACKUP-KOPF-NACHPRUEFUNG"));

// Nur der Funktionsrumpf ändert sich – keine Tabelle, kein Trigger, keine Daten
assert.ok(/create or replace function public\.kc_backup_block_mutation\(\)/.test(m), "ersetzt nur die Sperr-Funktion");
assert.ok(!/^\s*(drop|alter|truncate|delete|update|insert|create\s+trigger|create\s+table)\b/im.test(m.replace(/--.*$/gm, "").replace(/\$function\$[\s\S]*\$function\$/, "")), "außer der Funktion nichts");

// Bisherige Regeln unverändert vorhanden
assert.ok(m.includes("IF TG_OP='TRUNCATE' THEN RAISE EXCEPTION 'KC backup archive is immutable: TRUNCATE is not permitted on %'"), "TRUNCATE bleibt gesperrt");
assert.ok(m.includes("IF OLD.status='running' AND NEW.backup_set=OLD.backup_set AND NEW.started_at=OLD.started_at AND NEW.table_count>=OLD.table_count AND NEW.ok_count>=OLD.ok_count AND NEW.total_rows>=OLD.total_rows AND NEW.total_bytes>=OLD.total_bytes AND NEW.status IN ('running','ok','error') THEN RETURN NEW; END IF;"), "running-Regel unverändert");
assert.ok(m.includes("current_setting('kc.backup_retention', true)") && m.includes("interval '7 days'"), "Aufbewahrungsregel KICC-F-103 unverändert");
assert.ok(/RAISE EXCEPTION 'KC backup archive is immutable: % is not permitted on %'/.test(m), "Standard bleibt: gesperrt");

// Neuer Übergang: eng begrenzt
assert.ok(block.includes("OLD.status='error' AND NEW.status='ok'"), "nur error → ok");
assert.ok(!/NEW\.status\s+IN/.test(block), "kein anderer Zielstatus");
assert.ok(block.includes("NEW.backup_set=OLD.backup_set AND NEW.started_at=OLD.started_at"), "Kennung und Startzeit fest");
assert.ok(block.includes("NEW.note IS NOT DISTINCT FROM OLD.note"), "Notiz fest");
assert.ok(block.includes("NEW.total_rows>=OLD.total_rows AND NEW.total_bytes>=OLD.total_bytes"), "Zählwerte sinken nicht");
assert.ok(block.includes("NEW.ok_count=NEW.table_count"), "alle Tabellen ok");
assert.ok(/NEW\.table_count=\(SELECT count\(\*\) FROM public\.kc_backup_snapshots s WHERE s\.backup_set=NEW\.backup_set\)/.test(block), "Tabellenzahl = wirklich im Satz");
assert.ok(/ORDER BY v\.verified_at DESC, v\.id DESC LIMIT 1/.test(block) && block.includes("neueste.status='ok' AND neueste.failed_tables=0 AND neueste.checked_tables=NEW.table_count"), "Beleg: neueste Prüfung ok, 0 Fehler, gleiche Tabellenzahl");

// Passt zum Prüfdienst: der schreibt zuerst die Prüfung, dann den Kopf (aus running oder error, mit ok_count = geprüft − Fehler)
assert.ok(v.indexOf("insert into public.kc_backup_verifications") < v.indexOf("update public.kc_backup_sets"), "Prüfdienst: Beleg vor Kopf");
assert.ok(/status in \('running','error'\) returning status/.test(v), "Prüfdienst hebt error auf");
assert.ok(fs.existsSync(new URL("./backup-kopf-nachpruefung.pg.sql", import.meta.url)), "echte Durchläufe vorhanden");
console.log("backup-kopf-nachpruefung: ok");
