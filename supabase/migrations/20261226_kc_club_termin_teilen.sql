-- KC-CLUB-TERMIN-TEILEN (Wunsch Hansi 26.12.2026: „Private Termine für alle oder einzelne oder Gruppen freigegeben in Club App. Schreibrecht.“ – „Ja so bauen“)
-- Konzept: KICC docs/club-app-termine-teilen/KONZEPT.md, Schritt 1.
--   kc_club_privattermin_freigabe: wer einen privaten Termin sieht (alle Mitglieder, eine Gruppe, eine Person) und ob er ihn ändern darf.
--   kc_club_privattermin_sicht(): die EINE Regel „wer sieht was“ – alle anderen Funktionen und der Club-Server fragen nur sie.
-- Bestehende private Termine bleiben privat (keine Zeile = nur ich). Nur additiv, wiederholbar. Zugriff nur über den Club-Server (service_role).
-- Reihenfolge: ZUERST diese Migration, dann Server und App.
-- Rückweg (erst App und Server zurück): drop function public.kc_club_privattermin_teilen(uuid, text, jsonb), public.kc_club_privattermin_freigaben(text, uuid),
--   public.kc_club_privattermine_geteilt(text, timestamptz, timestamptz, uuid), public.kc_club_privattermin_sicht(uuid, text);
--   drop table public.kc_club_privattermin_freigabe; alter table public.kc_club_privattermine drop column geaendert_von;
--   delete from public.kc_db_mirror_table_rules where table_name = 'kc_club_privattermin_freigabe';
--   delete from public.kc_neon_resume_tables where table_name = 'kc_club_privattermin_freigabe';
alter table public.kc_club_privattermine add column if not exists geaendert_von text references public.kc_core_people(person_id);

create table if not exists public.kc_club_privattermin_freigabe (
  id uuid primary key default gen_random_uuid(),
  termin_id uuid not null references public.kc_club_privattermine(id) on delete cascade,
  ziel text not null check (ziel in ('alle', 'gruppe', 'person')),
  gruppe_id uuid references public.kc_club_gruppen(thread_id) on delete cascade,
  person_id text references public.kc_core_people(person_id),
  recht text not null default 'lesen' check (recht in ('lesen', 'schreiben')),
  erstellt_am timestamptz not null default now(),
  check ((ziel = 'gruppe') = (gruppe_id is not null) and (ziel = 'person') = (person_id is not null))
);
create unique index if not exists kc_club_privattermin_freigabe_ziel on public.kc_club_privattermin_freigabe (termin_id, ziel, coalesce(gruppe_id::text, person_id, ''));
create index if not exists kc_club_privattermin_freigabe_person on public.kc_club_privattermin_freigabe (person_id) where person_id is not null;
create index if not exists kc_club_privattermin_freigabe_gruppe on public.kc_club_privattermin_freigabe (gruppe_id) where gruppe_id is not null;
alter table public.kc_club_privattermin_freigabe enable row level security;
revoke all on public.kc_club_privattermin_freigabe from public, anon, authenticated;
grant select, insert, update, delete on public.kc_club_privattermin_freigabe to service_role;
comment on table public.kc_club_privattermin_freigabe is 'KC-CLUB-TERMIN-TEILEN: wer einen privaten Termin sieht oder ändern darf';

-- Wer sieht welchen Termin (ohne den Besitzer)? Gruppen immer nach aktuellem Stand; „alle“ ohne Aushilfen und Gäste; ist der Besitzer
-- ausgeschieden, sieht niemand mehr etwas. Mehrere Treffer (Gruppe + einzeln): eine Zeile, höchstes Recht. gezielt = nicht nur über „alle“.
create or replace function public.kc_club_privattermin_sicht(p_termin uuid default null, p_person text default null)
returns table (termin_id uuid, person_id text, recht text, gezielt boolean)
language sql stable set search_path = '' as $$
  select f.termin_id, p.person_id, case when bool_or(f.recht = 'schreiben') then 'schreiben' else 'lesen' end, bool_or(f.ziel <> 'alle')
  from public.kc_club_privattermin_freigabe f
  join public.kc_club_privattermine t on t.id = f.termin_id
  join public.kc_core_people b on b.person_id = t.person_id and b.active
  join public.kc_core_people p on p.active and p.person_id <> t.person_id and (p_person is null or p.person_id = p_person)
  left join public.kc_club_rollen r on r.person_id = p.person_id
  where (p_termin is null or f.termin_id = p_termin)
    and case f.ziel
      when 'person' then f.person_id = p.person_id
      when 'gruppe' then exists (select 1 from public.kc_communication_thread_participants tp where tp.thread_id = f.gruppe_id and tp.person_id = p.person_id)
      else coalesce(r.ist_admin, false) or coalesce(r.zugang, 'mitglied') not in ('aushilfe', 'gast') end
  group by f.termin_id, p.person_id
$$;

-- Mit mir geteilte Termine (ein JSON-Wert, damit keine Zeilengrenze still etwas abschneidet). Erinnerung und Startseite des Besitzers gehen niemanden etwas an.
create or replace function public.kc_club_privattermine_geteilt(p_person text, p_von timestamptz default null, p_bis timestamptz default null, p_termin uuid default null)
returns jsonb language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', t.id, 'person_id', t.person_id, 'titel', t.titel, 'beginn', t.beginn, 'ende', t.ende, 'ganztaegig', t.ganztaegig,
      'ort', t.ort, 'notiz', t.notiz, 'wiederholung', t.wiederholung, 'wiederholung_bis', t.wiederholung_bis, 'ausnahmen', t.ausnahmen,
      'geaendert_am', t.geaendert_am, 'geaendert_von', t.geaendert_von, 'recht', s.recht, 'gezielt', s.gezielt) order by t.beginn), '[]'::jsonb)
  from public.kc_club_privattermin_sicht(p_termin, p_person) s join public.kc_club_privattermine t on t.id = s.termin_id
  where p_person is not null and (p_bis is null or t.beginn <= p_bis)
    and (p_von is null or case when t.wiederholung = 'keine' then coalesce(t.ende, t.beginn) >= p_von
      else t.wiederholung_bis is null or t.wiederholung_bis >= (p_von - (coalesce(t.ende, t.beginn) - t.beginn))::date - 1 end)
$$;

-- Für den Besitzer: mit wem sind meine Termine geteilt? { "<termin>": { "frei": [ … ], "geaendert_von": … } }
create or replace function public.kc_club_privattermin_freigaben(p_person text, p_termin uuid default null)
returns jsonb language sql stable set search_path = '' as $$
  select coalesce(jsonb_object_agg(x.id, jsonb_build_object('frei', x.frei, 'geaendert_von', x.geaendert_von)), '{}'::jsonb) from (
    select t.id, t.geaendert_von, jsonb_agg(jsonb_build_object('ziel', f.ziel, 'id', coalesce(f.gruppe_id::text, f.person_id), 'recht', f.recht,
        'name', case f.ziel when 'gruppe' then g.name when 'person' then p.display_name end, 'symbol', g.symbol) order by f.erstellt_am, f.id) as frei
    from public.kc_club_privattermine t join public.kc_club_privattermin_freigabe f on f.termin_id = t.id
    left join public.kc_club_gruppen g on g.thread_id = f.gruppe_id
    left join public.kc_core_people p on p.person_id = f.person_id
    where t.person_id = p_person and (p_termin is null or t.id = p_termin)
    group by t.id) x
$$;

-- Freigaben eines eigenen Termins in einem Zug ersetzen (ganz oder gar nicht). Liste: [{ "ziel": "alle|gruppe|person", "id": "…", "recht": "lesen|schreiben" }]
create or replace function public.kc_club_privattermin_teilen(p_termin uuid, p_person text, p_freigaben jsonb)
returns integer language plpgsql set search_path = '' as $$
declare n integer;
begin
  perform 1 from public.kc_club_privattermine t where t.id = p_termin and t.person_id = p_person for update;
  if not found then raise exception 'KC_NICHT_BESITZER'; end if;
  delete from public.kc_club_privattermin_freigabe f where f.termin_id = p_termin
    and not exists (select 1 from jsonb_array_elements(p_freigaben) j where j->>'ziel' = f.ziel and coalesce(j->>'id', '') = coalesce(f.gruppe_id::text, f.person_id, ''));
  insert into public.kc_club_privattermin_freigabe (termin_id, ziel, gruppe_id, person_id, recht)
    select p_termin, j->>'ziel', case when j->>'ziel' = 'gruppe' then (j->>'id')::uuid end, case when j->>'ziel' = 'person' then j->>'id' end, j->>'recht'
    from jsonb_array_elements(p_freigaben) j
  on conflict (termin_id, ziel, (coalesce(gruppe_id::text, person_id, ''))) do update set recht = excluded.recht;
  select count(*) into n from public.kc_club_privattermin_freigabe f where f.termin_id = p_termin;
  return n;
end $$;

revoke all on function public.kc_club_privattermin_sicht(uuid, text) from public, anon, authenticated;
revoke all on function public.kc_club_privattermine_geteilt(text, timestamptz, timestamptz, uuid) from public, anon, authenticated;
revoke all on function public.kc_club_privattermin_freigaben(text, uuid) from public, anon, authenticated;
revoke all on function public.kc_club_privattermin_teilen(uuid, text, jsonb) from public, anon, authenticated;
grant execute on function public.kc_club_privattermin_sicht(uuid, text) to service_role;
grant execute on function public.kc_club_privattermine_geteilt(text, timestamptz, timestamptz, uuid) to service_role;
grant execute on function public.kc_club_privattermin_freigaben(text, uuid) to service_role;
grant execute on function public.kc_club_privattermin_teilen(uuid, text, jsonb) to service_role;

-- Spiegel und Sicherung wie die Termine selbst
insert into public.kc_db_mirror_table_rules (table_name, area, sensitivity, realtime_allowed, mirror_enabled, backup_enabled, note)
values ('kc_club_privattermin_freigabe', 'Club-App', 'normal', false, true, true, 'KC-CLUB-TERMIN-TEILEN: Freigaben privater Termine (26.12.2026)')
on conflict (table_name) do nothing;
insert into public.kc_neon_resume_tables (table_name) values ('kc_club_privattermin_freigabe') on conflict (table_name) do nothing;
