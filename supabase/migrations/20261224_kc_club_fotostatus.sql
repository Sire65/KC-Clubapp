-- KC-CLUB-FOTOSTATUS (4.153.0, Wunsch Hansi 24.12.2026: „ähnlich WhatsApp. Im Status einen Eintrag für manuell. Dann ein Foto, mehrere Fotos, Selfie,
-- Galerie, Datei usw. Einen Status ablaufen lassen. Und abfragen, wer sich den Status angesehen hat“ – „Ja so bauen, aber Aushilfen dürfen auch,
-- sichtbar alle oder nur ausgewählte, alle Details“).
-- Ein Beitrag = 1–10 Einträge (Foto und/oder Text), läuft nach 1/3/7 Tagen ab. nur_fuer = null → alle Mitglieder und Aushilfen, sonst Liste von Personen.
-- Fotos hängen als Objekt-Anlagen (art 'fotostatus') am Beitrag. Nur der Club-Server (service_role); RLS an, keine Rechte für anon/authenticated.
-- Gespiegelt und gesichert. Nur additiv, wiederholbar.
-- Rückweg: drop table public.kc_club_fotostatus_gesehen; drop table public.kc_club_fotostatus;
--          delete from public.kc_db_mirror_table_rules where table_name in ('kc_club_fotostatus','kc_club_fotostatus_gesehen');
--          delete from public.kc_neon_resume_tables where table_name in ('kc_club_fotostatus','kc_club_fotostatus_gesehen');
create table if not exists public.kc_club_fotostatus (
  id uuid primary key default gen_random_uuid(),
  person_id text not null references public.kc_core_people(person_id),
  erstellt timestamptz not null default now(),
  ablauf timestamptz not null,
  nur_fuer jsonb,                       -- null = alle Mitglieder und Aushilfen; sonst ["KC-P-…", …]
  eintraege jsonb not null              -- [{ "bild": "<Anlage>"|null, "text": "…", "farbe": 0 }]
);
create index if not exists kc_club_fotostatus_ablauf on public.kc_club_fotostatus (ablauf);
create table if not exists public.kc_club_fotostatus_gesehen (
  beitrag_id uuid not null references public.kc_club_fotostatus(id) on delete cascade,
  person_id text not null references public.kc_core_people(person_id),
  zeit timestamptz not null default now(),
  primary key (beitrag_id, person_id)
);
alter table public.kc_club_fotostatus enable row level security;
alter table public.kc_club_fotostatus_gesehen enable row level security;
revoke all on public.kc_club_fotostatus, public.kc_club_fotostatus_gesehen from public, anon, authenticated;
grant select, insert, update, delete on public.kc_club_fotostatus to service_role;
grant select, insert, update, delete on public.kc_club_fotostatus_gesehen to service_role;
comment on table public.kc_club_fotostatus is 'KC-CLUB-FOTOSTATUS: Foto-/Text-Status eines Mitglieds, läuft von selbst ab';
comment on table public.kc_club_fotostatus_gesehen is 'KC-CLUB-FOTOSTATUS: wer hat welchen Status wann angesehen (sieht nur der Ersteller)';
insert into public.kc_db_mirror_table_rules (table_name, area, sensitivity, realtime_allowed, mirror_enabled, backup_enabled, note)
values ('kc_club_fotostatus', 'Club-App', 'normal', false, true, true, 'KC-CLUB-FOTOSTATUS: Foto-Status (24.12.2026)'),
       ('kc_club_fotostatus_gesehen', 'Club-App', 'normal', false, true, true, 'KC-CLUB-FOTOSTATUS: angesehen von (24.12.2026)')
on conflict (table_name) do nothing;
insert into public.kc_neon_resume_tables (table_name) values ('kc_club_fotostatus'), ('kc_club_fotostatus_gesehen') on conflict (table_name) do nothing;
alter table public.kc_club_objekt_anlagen drop constraint if exists kc_club_objekt_anlagen_art_check;
alter table public.kc_club_objekt_anlagen add constraint kc_club_objekt_anlagen_art_check
  check (art = any (array['vorschlag','terminumfrage','terminanfrage','treffen','wunsch','aktentasche','weihnachtsgruss','fotostatus']));
