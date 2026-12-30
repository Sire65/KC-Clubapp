-- KC-CLUB-AUFWAND-BLATT (Hansi 30.12.2026: „bereite das Abrechnungsblatt vor, erstmal nur für Admin, und baue ein Eingabefeld für den Betrag ein, damit das
-- änderbar ist“): Satz je Stunde für die Aufwandsentschädigung, je Weihnachtsmarkt. Jede Änderung = neue Zeile, die neueste gilt (nichts wird überschrieben);
-- satz null = „wieder offen“. Konzept: KICC docs/club-app-aufwandsentschaedigung/KONZEPT.md.
-- Nur der Club-Server (service_role); RLS an, keine Rechte für anon/authenticated. Gespiegelt und gesichert. Nur additiv, wiederholbar.
-- Rückweg: drop table public.kc_club_aufwand_satz; delete from public.kc_db_mirror_table_rules where table_name = 'kc_club_aufwand_satz';
--          delete from public.kc_neon_resume_tables where table_name = 'kc_club_aufwand_satz';
create table if not exists public.kc_club_aufwand_satz (
  id uuid primary key default gen_random_uuid(),
  event_id text not null check (event_id ~ '^KC-WM-[0-9]{4}$'),
  satz numeric(6,2) check (satz is null or (satz > 0 and satz <= 100)),
  erstellt_von text not null,
  erstellt_am timestamptz not null default clock_timestamp()
);
create index if not exists kc_club_aufwand_satz_event on public.kc_club_aufwand_satz (event_id, erstellt_am desc);
alter table public.kc_club_aufwand_satz enable row level security;
revoke all on public.kc_club_aufwand_satz from public, anon, authenticated;
grant select, insert, update, delete on public.kc_club_aufwand_satz to service_role;
comment on table public.kc_club_aufwand_satz is 'KC-CLUB-AUFWAND-BLATT: Satz je Stunde der Aufwandsentschädigung je Weihnachtsmarkt, neueste Zeile gilt. Nur kc-club (service_role).';
insert into public.kc_db_mirror_table_rules (table_name, area, sensitivity, realtime_allowed, mirror_enabled, backup_enabled, note)
values ('kc_club_aufwand_satz', 'Club-App', 'sensitive', false, true, true, 'KC-CLUB-AUFWAND-BLATT: Satz je Stunde (30.12.2026)')
on conflict (table_name) do nothing;
insert into public.kc_neon_resume_tables (table_name) values ('kc_club_aufwand_satz') on conflict (table_name) do nothing;
