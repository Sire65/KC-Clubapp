-- KC-BACKUP-KOPF-NACHPRUEFUNG · echte Durchläufe der Sperre kc_backup_block_mutation() gegen ein LEERES Wegwerf-Postgres (nie gegen Neon).
-- Aufruf (nur lokal, z. B. Cloud-Sitzung mit Postgres 16):
--   psql -v ON_ERROR_STOP=1 -f supabase/neon/20261211_neon_backup_kopf_nachpruefung.sql … geht nicht allein – diese Datei legt erst die
--   Tabellen an und liest dann die Migration ein:  psql -v ON_ERROR_STOP=1 -h <sockel> -p <port> -U postgres -f tests/backup-kopf-nachpruefung.pg.sql
-- Erwartung: letzte Zeile „backup-kopf-nachpruefung (pg): ok“. Jede Abweichung bricht mit Fehler ab.
\set ON_ERROR_STOP 1
drop schema if exists kopf_test cascade;
drop table if exists public.kc_backup_verifications, public.kc_backup_snapshots, public.kc_backup_sets cascade;
create table public.kc_backup_sets (backup_set uuid primary key, started_at timestamptz, completed_at timestamptz, status text, table_count int, ok_count int, total_rows bigint, total_bytes bigint, note text);
create table public.kc_backup_snapshots (id bigserial primary key, backup_set uuid, taken_at timestamptz, table_name text, row_count bigint, content_hash text, payload jsonb, privacy_redacted boolean, source_project text);
create table public.kc_backup_verifications (id bigserial primary key, backup_set uuid, verified_at timestamptz, status text, checked_tables int, failed_tables int, detail jsonb);
\ir ../supabase/neon/20261211_neon_backup_kopf_nachpruefung.sql
create trigger kc_backup_sets_immutable before delete or update on public.kc_backup_sets for each row execute function public.kc_backup_block_mutation();
create trigger kc_backup_snapshots_immutable before delete or update on public.kc_backup_snapshots for each row execute function public.kc_backup_block_mutation();
create trigger kc_backup_verifications_immutable before delete or update on public.kc_backup_verifications for each row execute function public.kc_backup_block_mutation();

-- Satz A wie am 04.12.: Kopf „error“ mit 3 Tabellen, danach 4 Tabellen im Satz, erste Prüfung error, zweite ok 4/4
insert into public.kc_backup_sets values ('00000000-0000-4000-8000-00000000000a', '2026-12-04 00:40', '2026-12-04 06:30', 'error', 3, 3, 30, 300, 'n');
insert into public.kc_backup_snapshots (backup_set, table_name, row_count) select '00000000-0000-4000-8000-00000000000a', 't'||i, 10 from generate_series(1,4) i;
insert into public.kc_backup_verifications (backup_set, verified_at, status, checked_tables, failed_tables) values
  ('00000000-0000-4000-8000-00000000000a', '2026-12-04 06:30', 'error', 3, 0),
  ('00000000-0000-4000-8000-00000000000a', '2026-12-04 07:55', 'ok', 4, 0);
-- Satz B: Kopf „error“, neueste Prüfung ebenfalls error (eine ältere war ok) → darf NICHT ok werden
insert into public.kc_backup_sets values ('00000000-0000-4000-8000-00000000000b', '2026-12-03 00:40', '2026-12-03 06:30', 'error', 2, 2, 20, 200, 'n');
insert into public.kc_backup_snapshots (backup_set, table_name, row_count) select '00000000-0000-4000-8000-00000000000b', 't'||i, 10 from generate_series(1,2) i;
insert into public.kc_backup_verifications (backup_set, verified_at, status, checked_tables, failed_tables) values
  ('00000000-0000-4000-8000-00000000000b', '2026-12-03 06:30', 'ok', 2, 0),
  ('00000000-0000-4000-8000-00000000000b', '2026-12-03 07:55', 'error', 2, 1);
-- Satz C: Kopf „ok“
insert into public.kc_backup_sets values ('00000000-0000-4000-8000-00000000000c', '2026-12-05 00:40', '2026-12-05 06:30', 'ok', 2, 2, 20, 200, 'n');
insert into public.kc_backup_snapshots (backup_set, table_name, row_count) select '00000000-0000-4000-8000-00000000000c', 't'||i, 10 from generate_series(1,2) i;
insert into public.kc_backup_verifications (backup_set, verified_at, status, checked_tables, failed_tables) values ('00000000-0000-4000-8000-00000000000c', '2026-12-05 06:30', 'ok', 2, 0);
-- Satz D: läuft noch
insert into public.kc_backup_sets values ('00000000-0000-4000-8000-00000000000d', '2026-12-06 00:40', null, 'running', 1, 0, 10, 100, 'n');

create function pg_temp.gesperrt(q text) returns void language plpgsql as $$
begin
  begin execute q; exception when sqlstate '55000' then return; end;
  raise exception 'NICHT gesperrt, obwohl verboten: %', q;
end $$;

-- verboten
select pg_temp.gesperrt($q$update public.kc_backup_sets set status='ok', table_count=3, ok_count=3 where backup_set='00000000-0000-4000-8000-00000000000a'$q$); -- Tabellenzahl passt nicht zum Satz (4)
select pg_temp.gesperrt($q$update public.kc_backup_sets set status='ok', table_count=4, ok_count=3 where backup_set='00000000-0000-4000-8000-00000000000a'$q$); -- ok_count < table_count
select pg_temp.gesperrt($q$update public.kc_backup_sets set status='ok', table_count=4, ok_count=4, total_rows=1 where backup_set='00000000-0000-4000-8000-00000000000a'$q$); -- Zeilen sinken
select pg_temp.gesperrt($q$update public.kc_backup_sets set status='ok', table_count=4, ok_count=4, note='x' where backup_set='00000000-0000-4000-8000-00000000000a'$q$); -- Notiz geändert
select pg_temp.gesperrt($q$update public.kc_backup_sets set status='ok', table_count=4, ok_count=4, started_at=now() where backup_set='00000000-0000-4000-8000-00000000000a'$q$); -- Startzeit geändert
select pg_temp.gesperrt($q$update public.kc_backup_sets set status='running' where backup_set='00000000-0000-4000-8000-00000000000a'$q$); -- error → running
select pg_temp.gesperrt($q$update public.kc_backup_sets set status='ok', table_count=2, ok_count=2 where backup_set='00000000-0000-4000-8000-00000000000b'$q$); -- neueste Prüfung error
select pg_temp.gesperrt($q$update public.kc_backup_sets set status='error' where backup_set='00000000-0000-4000-8000-00000000000c'$q$); -- ok → error
select pg_temp.gesperrt($q$update public.kc_backup_sets set total_rows=999 where backup_set='00000000-0000-4000-8000-00000000000c'$q$); -- ok bleibt unveränderlich
select pg_temp.gesperrt($q$delete from public.kc_backup_sets where backup_set='00000000-0000-4000-8000-00000000000a'$q$); -- Löschen
select pg_temp.gesperrt($q$update public.kc_backup_verifications set status='ok' where backup_set='00000000-0000-4000-8000-00000000000b'$q$); -- Prüfung umschreiben
select pg_temp.gesperrt($q$update public.kc_backup_snapshots set row_count=0 where backup_set='00000000-0000-4000-8000-00000000000a'$q$); -- Daten umschreiben

-- erlaubt wie bisher: running → ok
update public.kc_backup_sets set status='ok', ok_count=1 where backup_set='00000000-0000-4000-8000-00000000000d';
-- neu erlaubt: error → ok mit Beleg, genau wie kc-db-backup-verify-v2 Version 13 es schreibt
update public.kc_backup_sets set table_count=4, ok_count=4, total_rows=greatest(total_rows,40), total_bytes=greatest(total_bytes,400), status='ok', completed_at=now()
 where backup_set='00000000-0000-4000-8000-00000000000a' and status in ('running','error');
do $$ begin
  if (select status from public.kc_backup_sets where backup_set='00000000-0000-4000-8000-00000000000a') <> 'ok' then raise exception 'Satz A nicht ok'; end if;
  if (select status from public.kc_backup_sets where backup_set='00000000-0000-4000-8000-00000000000b') <> 'error' then raise exception 'Satz B verändert'; end if;
end $$;
-- danach ist Satz A wieder unveränderlich
select pg_temp.gesperrt($q$update public.kc_backup_sets set status='error' where backup_set='00000000-0000-4000-8000-00000000000a'$q$);

drop table public.kc_backup_verifications, public.kc_backup_snapshots, public.kc_backup_sets cascade;
drop function public.kc_backup_block_mutation();
select 'backup-kopf-nachpruefung (pg): ok';
