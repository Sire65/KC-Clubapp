-- Neon „KC Core Mirror“ (purple-hat-23047492) · KC-BACKUP-KOPF-NACHPRUEFUNG (11.12.2026, Freigabe Hansi „Ja machen“)
--
-- Fund: Satz 559e169c… vom 04.12.2026 steht in kc_backup_sets auf „error“ (323 Tabellen), obwohl die zweite Prüfung um 07:55 UTC
-- 327/327 Tabellen „ok“ ergab (kc_backup_verifications). kc-db-backup-verify-v2 Version 13 will den Kopf dann von „error“ auf „ok“ setzen
-- („eine spaetere bestandene Pruefung darf ‚error‘ aufheben“), die Unveränderlichkeits-Sperre kc_backup_block_mutation() erlaubt
-- Änderungen am Kopf aber nur aus „running“. Der Fehler wird im Prüfdienst still abgefangen (kopf.error) – der Kopf bleibt für immer „error“.
--
-- Korrektur an der Quelle (der Sperre), eng begrenzt: zusätzlich erlaubt ist NUR der Übergang error → ok, und nur wenn
--   * Satz-Kennung, Startzeit und Notiz gleich bleiben und alle Zählwerte nicht sinken,
--   * ok_count = table_count = Anzahl der Tabellen, die wirklich im Satz liegen,
--   * die NEUESTE Prüfung dieses Satzes „ok“ ist, mit 0 Fehlern und genau dieser Tabellenzahl.
-- Alles andere bleibt gesperrt: ok → error, ok → ok mit anderen Werten, error → running, Löschen außerhalb der Aufbewahrungsregel,
-- TRUNCATE, jede Änderung an kc_backup_snapshots und kc_backup_verifications. Keine Tabelle, keine Daten, kein Trigger werden geändert –
-- nur der Funktionsrumpf (create or replace, gleiche Signatur).
--
-- Einspielen: von Hand im Neon-SQL-Editor bzw. per Neon-Werkzeug (kein Workflow für Neon; db-einspielen.yml gilt nur für Supabase).
-- Test: node tests/backup-kopf-nachpruefung.test.mjs (Vertrag) – mit lokalem Postgres zusätzlich echte Durchläufe.
-- Rückweg: Funktionsstand vor dieser Datei = derselbe Rumpf ohne den Block „KC-BACKUP-KOPF-NACHPRUEFUNG“ (unten markiert).

create or replace function public.kc_backup_block_mutation()
 returns trigger
 language plpgsql
as $function$
BEGIN
  IF TG_OP='TRUNCATE' THEN RAISE EXCEPTION 'KC backup archive is immutable: TRUNCATE is not permitted on %', TG_TABLE_NAME USING ERRCODE='55000'; END IF;
  IF TG_TABLE_NAME='kc_backup_sets' AND TG_OP='UPDATE' THEN
    IF OLD.status='running' AND NEW.backup_set=OLD.backup_set AND NEW.started_at=OLD.started_at AND NEW.table_count>=OLD.table_count AND NEW.ok_count>=OLD.ok_count AND NEW.total_rows>=OLD.total_rows AND NEW.total_bytes>=OLD.total_bytes AND NEW.status IN ('running','ok','error') THEN RETURN NEW; END IF;
    -- KC-BACKUP-KOPF-NACHPRUEFUNG (11.12.2026): eine spätere bestandene Prüfung hebt „error“ auf – nur error → ok, nur mit Beleg
    IF OLD.status='error' AND NEW.status='ok'
       AND NEW.backup_set=OLD.backup_set AND NEW.started_at=OLD.started_at
       AND NEW.note IS NOT DISTINCT FROM OLD.note
       AND NEW.table_count>=OLD.table_count AND NEW.ok_count>=OLD.ok_count AND NEW.total_rows>=OLD.total_rows AND NEW.total_bytes>=OLD.total_bytes
       AND NEW.ok_count=NEW.table_count
       AND NEW.table_count=(SELECT count(*) FROM public.kc_backup_snapshots s WHERE s.backup_set=NEW.backup_set)
       AND EXISTS (
         SELECT 1 FROM (
           SELECT v.status, v.failed_tables, v.checked_tables FROM public.kc_backup_verifications v
            WHERE v.backup_set=NEW.backup_set ORDER BY v.verified_at DESC, v.id DESC LIMIT 1
         ) neueste
         WHERE neueste.status='ok' AND neueste.failed_tables=0 AND neueste.checked_tables=NEW.table_count)
    THEN RETURN NEW; END IF;
    -- Ende KC-BACKUP-KOPF-NACHPRUEFUNG
  END IF;
  -- KICC-F-103: nur ueber kc_backup_retention_anwenden(), nur freigegebene Saetze, nie juenger als 7 Tage, nie der neueste ok-Satz
  IF TG_OP='DELETE'
     AND OLD.backup_set::text = ANY(string_to_array(coalesce(current_setting('kc.backup_retention', true), ''), ','))
     AND EXISTS (SELECT 1 FROM public.kc_backup_sets s WHERE s.backup_set = OLD.backup_set AND s.started_at < now() - interval '7 days')
     AND OLD.backup_set IS DISTINCT FROM (SELECT s.backup_set FROM public.kc_backup_sets s WHERE s.status='ok' ORDER BY s.started_at DESC LIMIT 1)
  THEN RETURN OLD; END IF;
  RAISE EXCEPTION 'KC backup archive is immutable: % is not permitted on %', TG_OP, TG_TABLE_NAME USING ERRCODE='55000';
END; $function$;
