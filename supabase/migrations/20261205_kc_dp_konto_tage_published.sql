-- KICC-F-115 / KC-CLUB-KONTOAUSZUG (Wunsch Hansi 05.12.2026: „In Club App bei Mein Stundenkonto muss ein Button Kontoauszug hin … wie in dp3“):
-- DP2 (Build 340) veröffentlicht die TAGESZEILEN seines Kontoauszugs je Person (Wunsch, Soll, Ist geprüft, Ist aus Buchungen, Hinweise als Code,
-- Marker, Minuten), damit der „🧾 Kontoauszug“ der Club-App denselben Aufbau und dieselben Zahlen zeigt wie DP2 (eine Wahrheit, keine zweite Rechnung).
-- Konzept: KICC docs/KONZEPT-CLUB-KONTOAUSZUG.md. Vertrag KC_DP_KONTO_V2 (V1 kc_dp_konto_published bleibt unverändert).
-- Schreiben nur DP2 über kc_dp_konto_tage_publish (Planungsrolle); lesen nur der Club-Server (service_role) – jedes Mitglied sieht dort nur sich,
-- Clubleitung/Planer andere (protokolliert). Gesamtstand je Veranstaltung: fehlende Tage werden weich auf 'removed' gesetzt.
-- Unveränderte Zeilen (gleiche Prüfsumme) werden nicht neu geschrieben. Keine Freitext-Gründe, keine Stimmung (DP2 sendet sie nicht).
-- Rein additiv. Rückweg: drop function public.kc_dp_konto_tage_publish(text, text, jsonb); drop table public.kc_dp_konto_tage_published;

create table if not exists public.kc_dp_konto_tage_published (
  id uuid primary key default gen_random_uuid(),
  org_id text not null,
  event_id text not null check (char_length(event_id) between 1 and 80),
  person_id text not null check (char_length(person_id) between 1 and 80),
  work_date date not null,
  wunsch jsonb not null default '[]'::jsonb check (jsonb_typeof(wunsch) = 'array'),
  soll jsonb not null default '[]'::jsonb check (jsonb_typeof(soll) = 'array'),
  ist jsonb not null default '[]'::jsonb check (jsonb_typeof(ist) = 'array'),
  buchungen jsonb not null default '[]'::jsonb check (jsonb_typeof(buchungen) = 'array'),
  hinweise jsonb not null default '[]'::jsonb check (jsonb_typeof(hinweise) = 'array'),
  marker jsonb not null default '[]'::jsonb check (jsonb_typeof(marker) = 'array'),
  w_min integer not null default 0 check (w_min between 0 and 2880),
  s_min integer not null default 0 check (s_min between 0 and 2880),
  i_min integer not null default 0 check (i_min between 0 and 2880),
  b_min integer not null default 0 check (b_min between 0 and 2880),
  sp_min integer not null default 0 check (sp_min between 0 and 2880),
  p_min integer not null default 0 check (p_min between 0 and 2880),
  rp_min integer not null default 0 check (rp_min between 0 and 2880),
  self_min integer not null default 0 check (self_min between 0 and 2880),
  status text not null default 'published' check (status in ('published', 'removed')),
  checksum text not null check (char_length(checksum) between 1 and 200),
  published_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (org_id, event_id, person_id, work_date),
  check (pg_column_size(wunsch) + pg_column_size(soll) + pg_column_size(ist) + pg_column_size(buchungen) + pg_column_size(hinweise) + pg_column_size(marker) < 16000)
);
create index if not exists kc_dp_konto_tage_published_person on public.kc_dp_konto_tage_published (org_id, person_id, work_date) where status = 'published';

alter table public.kc_dp_konto_tage_published enable row level security;
revoke all on table public.kc_dp_konto_tage_published from public, anon, authenticated;
grant select, insert, update, delete on public.kc_dp_konto_tage_published to service_role;
-- Keine Policy: RLS an + alle Rechte entzogen = kein direkter Zugriff (nur service_role und die Funktion unten).
comment on table public.kc_dp_konto_tage_published is 'KICC-F-115: Tageszeilen des DP2-Kontoauszugs je Person (Wunsch/Soll/Ist/Buchungen/Hinweise/Marker). Schreiben nur DP2 per kc_dp_konto_tage_publish; lesen nur kc-club (service_role). Contract KC_DP_KONTO_V2.';

create or replace function public.kc_dp_konto_tage_publish(p_org_id text, p_event_id text, p_rows jsonb)
returns jsonb
language plpgsql
security definer
set search_path to 'pg_catalog', 'public', 'pg_temp'
as $function$
declare v_event text := trim(coalesce(p_event_id, '')); v_neu integer; v_weg integer;
begin
  if (select auth.uid()) is null then raise exception 'Anmeldung erforderlich'; end if;
  if not exists (select 1 from public.kc_dp_memberships m where m.user_id = (select auth.uid()) and m.org_id = p_org_id and m.active is true
                 and m.role in ('admin','planner','duty_manager')) then
    raise exception 'Keine aktive dp2-Planungsberechtigung';
  end if;
  if char_length(v_event) not between 1 and 80 then raise exception 'Veranstaltung fehlt'; end if;
  if jsonb_typeof(p_rows) is distinct from 'array' then raise exception 'Zeilen müssen eine Liste sein'; end if;
  if jsonb_array_length(p_rows) > 20000 then raise exception 'Zu viele Zeilen'; end if;

  with neu as (
    select r.* from jsonb_to_recordset(p_rows) as r(person_id text, work_date date, wunsch jsonb, soll jsonb, ist jsonb, buchungen jsonb, hinweise jsonb, marker jsonb,
      w_min integer, s_min integer, i_min integer, b_min integer, sp_min integer, p_min integer, rp_min integer, self_min integer, checksum text)
  ), auf as (
    insert into public.kc_dp_konto_tage_published as k (org_id, event_id, person_id, work_date, wunsch, soll, ist, buchungen, hinweise, marker,
      w_min, s_min, i_min, b_min, sp_min, p_min, rp_min, self_min, status, checksum, published_at, updated_at)
    select p_org_id, v_event, left(n.person_id, 80), n.work_date,
      case when jsonb_typeof(n.wunsch) = 'array' then n.wunsch else '[]'::jsonb end, case when jsonb_typeof(n.soll) = 'array' then n.soll else '[]'::jsonb end,
      case when jsonb_typeof(n.ist) = 'array' then n.ist else '[]'::jsonb end, case when jsonb_typeof(n.buchungen) = 'array' then n.buchungen else '[]'::jsonb end,
      case when jsonb_typeof(n.hinweise) = 'array' then n.hinweise else '[]'::jsonb end, case when jsonb_typeof(n.marker) = 'array' then n.marker else '[]'::jsonb end,
      coalesce(n.w_min, 0), coalesce(n.s_min, 0), coalesce(n.i_min, 0), coalesce(n.b_min, 0), coalesce(n.sp_min, 0), coalesce(n.p_min, 0), coalesce(n.rp_min, 0), coalesce(n.self_min, 0),
      'published', left(n.checksum, 200), now(), now()
    from neu n
    on conflict (org_id, event_id, person_id, work_date) do update set
      wunsch = excluded.wunsch, soll = excluded.soll, ist = excluded.ist, buchungen = excluded.buchungen, hinweise = excluded.hinweise, marker = excluded.marker,
      w_min = excluded.w_min, s_min = excluded.s_min, i_min = excluded.i_min, b_min = excluded.b_min, sp_min = excluded.sp_min, p_min = excluded.p_min,
      rp_min = excluded.rp_min, self_min = excluded.self_min, status = 'published', checksum = excluded.checksum, published_at = now(), updated_at = now()
    where k.checksum is distinct from excluded.checksum or k.status <> 'published'
    returning 1
  )
  select count(*) into v_neu from auf;

  update public.kc_dp_konto_tage_published k set status = 'removed', updated_at = now()
   where k.org_id = p_org_id and k.event_id = v_event and k.status = 'published'
     and not exists (select 1 from jsonb_array_elements(p_rows) e where e->>'person_id' = k.person_id and (e->>'work_date')::date = k.work_date);
  get diagnostics v_weg = row_count;
  return jsonb_build_object('ok', true, 'geschrieben', v_neu, 'entfernt', v_weg, 'zeilen', jsonb_array_length(p_rows));
end;
$function$;
revoke all on function public.kc_dp_konto_tage_publish(text, text, jsonb) from public, anon;
grant execute on function public.kc_dp_konto_tage_publish(text, text, jsonb) to authenticated;

-- KC-SECURITY-DEFINER-REGISTER: DP2 ruft die Funktion direkt auf (angemeldet, Planungsrolle)
insert into public.kc_security_reviewed_exceptions (object_schema, object_name, object_type, finding_code, decision, reason, reviewed_at, review_after, active)
select 'public', 'kc_dp_konto_tage_publish', 'function', 'security_definer_authenticated_execute', 'accepted_required',
  'KICC-F-115 05.12.2026: verlangt auth.uid() und aktive DP-Rolle admin/planner/duty_manager für p_org_id; schreibt nur kc_dp_konto_tage_published dieser Organisation/Veranstaltung, höchstens 20000 Zeilen. Kein anon.',
  now(), now() + interval '6 months', true
 where not exists (select 1 from public.kc_security_reviewed_exceptions r
                    where r.object_schema = 'public' and r.object_name = 'kc_dp_konto_tage_publish' and r.finding_code = 'security_definer_authenticated_execute' and r.active);

-- Datenvertrag + Spiegel/Sicherung (wie die anderen kc_dp_*-Tabellen)
insert into public.kc_core_data_contract (data_area, app_id, is_owner, may_read, may_write, tables_hint, note, contract_version, created_at, updated_at)
values
  ('kontoauszug', 'KC_DP', true, true, true, 'kc_dp_konto_tage_published', 'DP2 veröffentlicht die Tageszeilen des Kontoauszugs je Person (kc_dp_konto_tage_publish)', 'KC_DP_KONTO_V2', now(), now()),
  ('kontoauszug', 'KC_CLUBAPP', false, true, false, 'kc_dp_konto_tage_published', 'Club-App zeigt sie als „🧾 Kontoauszug“ in Mein Stundenkonto (nur lesen, über kc-club)', 'KC_DP_KONTO_V2', now(), now())
on conflict (data_area, app_id) do nothing;
insert into public.kc_db_mirror_table_rules(table_name, area, sensitivity, realtime_allowed, mirror_enabled, backup_enabled, note, updated_at) values
  ('kc_dp_konto_tage_published', 'KC DP', 'sensitive', false, true, true, 'Kontoauszug-Tageszeilen DP2 → Club-App (Kontoauszug) – gespiegelt und gesichert', now())
on conflict (table_name) do nothing;
insert into public.kc_neon_resume_tables(table_name, captured_at)
select 'kc_dp_konto_tage_published', now() where not exists (select 1 from public.kc_neon_resume_tables x where x.table_name = 'kc_dp_konto_tage_published');
