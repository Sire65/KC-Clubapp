-- KC-CLUB-GELESEN-MELDUNG (Wunsch Hansi 30.12.2026 „Wenn ein Mitglied meine Nachricht gelesen hat, will ich eine Meldung haben –
-- z. B. Klaus hat gerade deine Nachricht von 10:36 gelesen“): je Nachricht und Leser genau ein Eintrag (einmal melden), 30 Tage aufbewahrt.
-- Kein Inhalt – nur wer wann welche Nachricht geöffnet hat (dasselbe, was die Lese-Haken zeigen). Nur kc-club (service_role).
create table if not exists public.kc_club_gelesen_meldung (
  message_id uuid not null,
  leser text not null,
  absender text not null,
  thread_id uuid not null,
  gelesen_am timestamptz not null default now(),
  gezeigt_am timestamptz,
  primary key (message_id, leser)
);
create index if not exists kc_club_gelesen_meldung_absender on public.kc_club_gelesen_meldung (absender, gelesen_am desc);
alter table public.kc_club_gelesen_meldung enable row level security;
revoke all on public.kc_club_gelesen_meldung from public, anon, authenticated;
grant select, insert, update, delete on public.kc_club_gelesen_meldung to service_role;
comment on table public.kc_club_gelesen_meldung is 'KC-CLUB-GELESEN-MELDUNG: wer welche Nachricht des Admins wann geöffnet hat (für die Gelesen-Meldung, 30 Tage). Nur kc-club (service_role).';

-- Je Nachricht abweichend vom Schalter in den Einstellungen: Meldung ausdrücklich an oder aus
create table if not exists public.kc_club_gelesen_wunsch (
  message_id uuid primary key,
  person_id text not null,
  an boolean not null,
  am timestamptz not null default now()
);
alter table public.kc_club_gelesen_wunsch enable row level security;
revoke all on public.kc_club_gelesen_wunsch from public, anon, authenticated;
grant select, insert, update, delete on public.kc_club_gelesen_wunsch to service_role;
comment on table public.kc_club_gelesen_wunsch is 'KC-CLUB-GELESEN-MELDUNG: Gelesen-Meldung je Nachricht an/aus (weicht vom Schalter ab). Nur kc-club (service_role).';

-- Einstufung 'sensitive', nicht 'personal': 'personal' lehnt kc_db_mirror_snapshot ab, wenn die Tabelle dort nicht namentlich steht (Alarm 31.12.2026).
insert into public.kc_db_mirror_table_rules (table_name, area, sensitivity, realtime_allowed, mirror_enabled, backup_enabled, note)
values ('kc_club_gelesen_meldung', 'Club-App', 'sensitive', false, true, true, 'KC-CLUB-GELESEN-MELDUNG: Lese-Zeitpunkte für die Gelesen-Meldung (30.12.2026)'),
       ('kc_club_gelesen_wunsch', 'Club-App', 'normal', false, true, true, 'KC-CLUB-GELESEN-MELDUNG: je Nachricht an/aus (30.12.2026)')
on conflict (table_name) do nothing;
insert into public.kc_neon_resume_tables (table_name) values ('kc_club_gelesen_meldung'), ('kc_club_gelesen_wunsch') on conflict (table_name) do nothing;
