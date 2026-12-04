-- KC-CLUB-TECHNIK-MESSWERTE (04.12.2026, Freigabe Hansi „eigene Tabelle umsetzen“): Technik-Messwerte raus aus kc_club_protokoll.
-- Anlass: Die Nachtsicherung 04.12. blieb unvollständig – kc_club_protokoll (20 MB) war allein zu groß für kc-db-backup-worker
-- (WORKER_RESOURCE_LIMIT). 11 MB davon waren „egress_messung“ (Datenverkehr je Server-Instanz, ~520/Tag), 2,5 MB „waechter_stand“.
-- Beides sind Messwerte ohne Personen und ohne Inhalte (nur Namen und Zahlen) – sie bekommen eine eigene Tabelle.
-- Nichts wird gelöscht: die Zeilen werden verschoben (gleiche Zeit, gleiche Daten). Aufbewahrung wie bisher: 60 Tage (Wartungslauf).
-- Rechte wie kc_club_protokoll: nur der Club-Server (service_role); gespiegelt und gesichert.
-- Eingespielt in zwei Schritten: (1) Tabelle + egress_messung verschieben (der alte Server liest sie nie), (2) nach dem Server 4.6.0
-- waechter_stand verschieben (der Server liest den letzten Stand – erst verschieben, wenn er in der neuen Tabelle nachschaut). Wiederholbar.
-- Rückweg: insert into public.kc_club_protokoll(zeit, person_id, aktion, details) select zeit, null, aktion, details from public.kc_club_technik_messwerte;
--          drop table public.kc_club_technik_messwerte; delete from public.kc_db_mirror_table_rules where table_name = 'kc_club_technik_messwerte';
--          delete from public.kc_neon_resume_tables where table_name = 'kc_club_technik_messwerte'; Server-Stand vor 4.6.0.
create table if not exists public.kc_club_technik_messwerte (
  id bigint generated always as identity primary key,
  zeit timestamptz not null default now(),
  aktion text not null check (aktion in ('egress_messung', 'waechter_stand')),
  details jsonb not null default '{}'::jsonb
);
create index if not exists kc_club_technik_messwerte_aktion_zeit on public.kc_club_technik_messwerte (aktion, zeit desc);
alter table public.kc_club_technik_messwerte enable row level security;
revoke all on public.kc_club_technik_messwerte from public, anon, authenticated;
grant select, insert, update, delete on public.kc_club_technik_messwerte to service_role;
comment on table public.kc_club_technik_messwerte is 'KC-CLUB-TECHNIK-MESSWERTE: Technik-Messwerte des Club-Servers (egress_messung, waechter_stand) – keine Personen, keine Inhalte; 60 Tage';
insert into public.kc_db_mirror_table_rules (table_name, area, sensitivity, realtime_allowed, mirror_enabled, backup_enabled, note)
values ('kc_club_technik_messwerte', 'Club-App', 'sensitive', false, true, true, 'KC-CLUB-TECHNIK-MESSWERTE: Technik-Messwerte aus dem Protokoll (04.12.2026)')
on conflict (table_name) do nothing;
insert into public.kc_neon_resume_tables (table_name) values ('kc_club_technik_messwerte') on conflict (table_name) do nothing;

-- Schritt 1: egress_messung verschieben
with weg as (delete from public.kc_club_protokoll where aktion = 'egress_messung' returning zeit, aktion, details)
insert into public.kc_club_technik_messwerte (zeit, aktion, details) select zeit, aktion, details from weg;

-- Schritt 2 (nach Server 4.6.0): waechter_stand verschieben
-- with weg as (delete from public.kc_club_protokoll where aktion = 'waechter_stand' returning zeit, aktion, details)
-- insert into public.kc_club_technik_messwerte (zeit, aktion, details) select zeit, aktion, details from weg;
