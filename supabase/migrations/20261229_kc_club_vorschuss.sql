-- KC-CLUB-VORSCHUSS (Wunsch Hansi 29.12.2026: „Der Vorschuss muss zwischendurch eingegeben werden können. Pro Person unterschiedlich“ – „erstmal nur für
-- Admin“, Büro → Weihnachtsmarkt → „<Jahr> › Aufwandsentschädigungen“). Konzept: KICC docs/club-app-aufwandsentschaedigung/KONZEPT.md (Abschnitt 4b).
-- Ein Vorschuss = eine Zeile, beliebig viele je Person. Nichts wird gelöscht oder überschrieben: falsch eingegeben → Storno mit Grund.
-- Nur der Club-Server (service_role); RLS an, keine Rechte für anon/authenticated. Gespiegelt und gesichert. Nur additiv, wiederholbar.
-- Rückweg: drop table public.kc_club_vorschuss; delete from public.kc_db_mirror_table_rules where table_name = 'kc_club_vorschuss';
--          delete from public.kc_neon_resume_tables where table_name = 'kc_club_vorschuss';
create table if not exists public.kc_club_vorschuss (
  id uuid primary key,                  -- von der App vergeben: doppeltes Tippen legt nichts doppelt an
  person_id text not null references public.kc_core_people(person_id),
  event_id text not null check (event_id ~ '^KC-WM-[0-9]{4}$'),
  betrag numeric(10,2) not null check (betrag > 0 and betrag <= 5000),
  datum date not null,
  art text not null check (art in ('bar', 'ueberweisung')),
  notiz text check (notiz is null or char_length(notiz) <= 200),
  erstellt_von text not null,
  erstellt_am timestamptz not null default now(),
  storno_am timestamptz,
  storno_von text,
  storno_grund text check (storno_grund is null or char_length(storno_grund) between 1 and 200),
  check ((storno_am is null and storno_von is null and storno_grund is null) or (storno_am is not null and storno_von is not null and storno_grund is not null))
);
create index if not exists kc_club_vorschuss_event on public.kc_club_vorschuss (event_id, person_id, datum);
alter table public.kc_club_vorschuss enable row level security;
revoke all on public.kc_club_vorschuss from public, anon, authenticated;
grant select, insert, update, delete on public.kc_club_vorschuss to service_role;
comment on table public.kc_club_vorschuss is 'KC-CLUB-VORSCHUSS: Vorschüsse auf die Aufwandsentschädigung je Person und Weihnachtsmarkt. Nur kc-club (service_role).';
insert into public.kc_db_mirror_table_rules (table_name, area, sensitivity, realtime_allowed, mirror_enabled, backup_enabled, note)
values ('kc_club_vorschuss', 'Club-App', 'sensitive', false, true, true, 'KC-CLUB-VORSCHUSS: Vorschüsse je Person (29.12.2026)')
on conflict (table_name) do nothing;
insert into public.kc_neon_resume_tables (table_name) values ('kc_club_vorschuss') on conflict (table_name) do nothing;
