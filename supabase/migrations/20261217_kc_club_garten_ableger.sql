-- KC-CLUB-GEBBLUME-ABLEGER (Konzept 17.12.2026, Freigabe Hansi „Passt so, bauen und sofort einspielen, Aushilfen auch, keine weiteren Ableger,
-- freies Beet anlegen, kein Vogel“): 4 Monate nach dem Säen darf das Geburtstagskind Ableger seiner Geburtstagsblume verschenken (an alle oder Einzelne,
-- Mitglieder und Aushilfen). Die Beschenkten pflanzen ihn innerhalb von 7 Tagen als Setzling ein – sonst verwelkt er.
-- (1) Eine Zeile je Ableger (von → an). Keine Inhalte, nur Personen-IDs, Art und Zeitpunkte. Nur der Club-Server (service_role); RLS an,
--     keine Rechte für anon/authenticated (KC-SUPABASE-GRANTS, KICC-Vertrag Regel 20). Gespiegelt und gesichert. Je Blume höchstens ein Ableger je Person.
-- (2) „Freies Beet“: Ableger wachsen in einem eigenen Ablegerbeet und nehmen keinen der 24 Plätze weg – die Grenze der Pflanzenliste steigt auf 24 + 12.
-- Nur additiv, wiederholbar.
-- Rückweg: drop table public.kc_club_garten_ableger; delete from public.kc_db_mirror_table_rules where table_name = 'kc_club_garten_ableger';
--          delete from public.kc_neon_resume_tables where table_name = 'kc_club_garten_ableger';
--          (Grenze erst zurück auf 24, wenn kein Garten mehr als 24 Pflanzen hat.)
create table if not exists public.kc_club_garten_ableger (
  id uuid primary key default gen_random_uuid(),
  von text not null references public.kc_core_people(person_id),
  an text not null references public.kc_core_people(person_id),
  art text not null check (art ~ '^[a-z]{2,30}$'),
  geb date not null,
  angeboten_am timestamptz not null default now(),
  status text not null default 'offen' check (status in ('offen', 'gepflanzt', 'abgelehnt', 'verwelkt')),
  erledigt_am timestamptz,
  check (von <> an),
  unique (von, geb, an)
);
create index if not exists kc_club_garten_ableger_an on public.kc_club_garten_ableger (an) where status = 'offen';
create index if not exists kc_club_garten_ableger_von on public.kc_club_garten_ableger (von, geb);
alter table public.kc_club_garten_ableger enable row level security;
revoke all on public.kc_club_garten_ableger from public, anon, authenticated;
grant select, insert, update, delete on public.kc_club_garten_ableger to service_role;
comment on table public.kc_club_garten_ableger is 'KC-CLUB-GEBBLUME-ABLEGER: verschenkte Ableger der Geburtstagsblume (von → an, Art, Status) – keine Inhalte';
insert into public.kc_db_mirror_table_rules (table_name, area, sensitivity, realtime_allowed, mirror_enabled, backup_enabled, note)
values ('kc_club_garten_ableger', 'Club-App', 'normal', false, true, true, 'KC-CLUB-GEBBLUME-ABLEGER: Ableger der Geburtstagsblume (17.12.2026)')
on conflict (table_name) do nothing;
insert into public.kc_neon_resume_tables (table_name) values ('kc_club_garten_ableger') on conflict (table_name) do nothing;

alter table public.kc_club_garten drop constraint if exists kc_club_garten_pflanzen_check;
alter table public.kc_club_garten add constraint kc_club_garten_pflanzen_check check (jsonb_typeof(pflanzen) = 'array' and jsonb_array_length(pflanzen) <= 36);
