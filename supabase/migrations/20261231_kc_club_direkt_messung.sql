-- KC-CLUB-DIREKT-MESSUNG (4.216.0, 31.12.2026, Wunsch Hansi „Auswertung, wie viele über die direkte Leitung gehen und wie schnell … mit Vergleich zum
-- alten Weg, und in der Info zu der Nachricht auch anzeigen“): je Nachricht und Empfänger, der beim Senden in der App war, eine Technik-Zeile –
-- Weg, Grund und Zeit bis zur Anzeige. Kein Text, kein Chat, kein Absender. Nach 31 Tagen (oder mit der Nachricht) gelöscht. Nur kc-club (service_role).
-- Rückweg: Funktionen und Tabelle löschen; der Server verschickt dann wie bisher, nur ohne Messung.
create table if not exists public.kc_club_direkt_messung (
  message_id uuid not null references public.kc_communication_messages(id) on delete cascade,
  person_id text not null,
  gesendet_am timestamptz not null,
  art text not null check (art in ('express', 'wichtig', 'normal')),
  weg text not null check (weg in ('direkt', 'alt')),
  grund text check (grund in ('inhalt', 'aus', 'gebremst', 'fehler')),
  gemeldet_am timestamptz,
  gezeigt text check (gezeigt in ('direkt', 'alt')),
  ms integer check (ms between 0 and 300000),
  primary key (message_id, person_id)
);
create index if not exists kc_club_direkt_messung_zeit on public.kc_club_direkt_messung (gesendet_am);
alter table public.kc_club_direkt_messung enable row level security;
revoke all on public.kc_club_direkt_messung from public, anon, authenticated;
grant select, insert, update, delete on public.kc_club_direkt_messung to service_role;
comment on table public.kc_club_direkt_messung is 'KC-CLUB-DIREKT-MESSUNG: Weg und Dauer der Zustellung in die offene App (31 Tage, kein Inhalt). Nur kc-club (service_role).';

-- p_personen null = alle Teilnehmer außer dem Absender, die gerade in der App sind (gleiche Regeln wie kc_club_rt_direkt)
create or replace function public.kc_club_direkt_merken(p_message uuid, p_thread uuid, p_ohne text, p_zeit timestamptz, p_art text, p_weg text, p_grund text, p_personen text[], p_sek integer) returns void
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.kc_club_direkt_messung (message_id, person_id, gesendet_am, art, weg, grund)
  select p_message, z.person_id, p_zeit, p_art, p_weg, p_grund
    from public.kc_club_zugang z
   where z.person_id is distinct from p_ohne
     and exists (select 1 from public.kc_communication_thread_participants t where t.thread_id = p_thread and t.person_id = z.person_id)
     and case when p_personen is not null then z.person_id = any(p_personen)
              else z.aktiv and z.zuletzt_gesehen > now() - make_interval(secs => p_sek)
                   and not exists (select 1 from public.kc_club_person_sperre s where s.person_id = z.person_id and s.aktiv) end
   group by z.person_id
  on conflict (message_id, person_id) do update set weg = excluded.weg, grund = excluded.grund;
  if random() < 0.02 then delete from public.kc_club_direkt_messung where gesendet_am < now() - interval '31 days'; end if;
end $$;

-- Rückmeldung der App: p_liste = [{ id, weg: 'direkt'|'alt'|null, vor: ms seit der Anzeige }]. Die Uhrzeit rechnet der Server (p_eingang) – die Uhr des
-- Handys spielt keine Rolle. Nur eigene, noch nicht gemeldete Zeilen; unplausible Zeiten gelten als „angekommen, Zeit unbekannt“.
create or replace function public.kc_club_direkt_melden(p_person text, p_liste jsonb, p_eingang timestamptz) returns integer
language plpgsql security definer set search_path = '' as $$
declare v_n integer;
begin
  update public.kc_club_direkt_messung d
     set gemeldet_am = now(), gezeigt = x.weg, ms = case when x.weg is not null and x.dauer between -1000 and 300000 then greatest(x.dauer, 0)::integer end
    from (select distinct on (l.id) l.id, case when l.weg in ('direkt', 'alt') then l.weg end as weg,
                 extract(epoch from p_eingang - m.gesendet_am) * 1000 - greatest(l.vor, 0) as dauer
            from jsonb_to_recordset(p_liste) as l(id uuid, weg text, vor numeric)
            join public.kc_club_direkt_messung m on m.message_id = l.id and m.person_id = p_person) x
   where d.message_id = x.id and d.person_id = p_person and d.gemeldet_am is null;
  get diagnostics v_n = row_count;
  return v_n;
end $$;

-- Auswertung für den Admin: nur Summen, nie Personen oder Nachrichten. Zeiten erst ab 20 Messungen.
create or replace function public.kc_club_direkt_auswertung(p_tage integer) returns jsonb
language sql stable security definer set search_path = '' as $$
  with d as (select * from public.kc_club_direkt_messung
              where gesendet_am >= (date_trunc('day', now() at time zone 'Europe/Berlin') - make_interval(days => p_tage - 1)) at time zone 'Europe/Berlin'),
  zeiten as (select gezeigt, art, count(*) as n, percentile_cont(0.5) within group (order by ms) as mitte, round(100.0 * count(*) filter (where ms < 1000) / count(*)) as unter1
               from d where ms is not null and gezeigt is not null group by grouping sets ((gezeigt, art), (gezeigt)))
  select jsonb_build_object(
    'arten', (select coalesce(jsonb_object_agg(art, w), '{}'::jsonb) from (select art, jsonb_build_object('direkt', count(*) filter (where weg = 'direkt'),
                'gemeldet', count(*) filter (where weg = 'direkt' and gemeldet_am is not null), 'alt', count(*) filter (where weg = 'alt')) as w from d group by art) a),
    'gruende', (select coalesce(jsonb_object_agg(g, n), '{}'::jsonb) from (select coalesce(grund, 'fehler') as g, count(*) as n from d where weg = 'alt' group by 1) b),
    'zeiten', (select coalesce(jsonb_agg(jsonb_build_object('weg', gezeigt, 'art', art, 'n', n, 'mitte', case when n >= 20 then round(mitte) end, 'unter1', case when n >= 20 then unter1 end)), '[]'::jsonb) from zeiten),
    'seit', (select min(gesendet_am) from public.kc_club_direkt_messung));
$$;
revoke all on function public.kc_club_direkt_merken(uuid, uuid, text, timestamptz, text, text, text, text[], integer) from public, anon, authenticated;
revoke all on function public.kc_club_direkt_melden(text, jsonb, timestamptz) from public, anon, authenticated;
revoke all on function public.kc_club_direkt_auswertung(integer) from public, anon, authenticated;
grant execute on function public.kc_club_direkt_merken(uuid, uuid, text, timestamptz, text, text, text, text[], integer) to service_role;
grant execute on function public.kc_club_direkt_melden(text, jsonb, timestamptz) to service_role;
grant execute on function public.kc_club_direkt_auswertung(integer) to service_role;

insert into public.kc_db_mirror_table_rules (table_name, area, sensitivity, realtime_allowed, mirror_enabled, backup_enabled, note)
values ('kc_club_direkt_messung', 'Club-App', 'sensitive', false, false, false, 'KC-CLUB-DIREKT-MESSUNG: Technik-Messwerte (31 Tage) – nicht gespiegelt, wie kc_club_messwerte')
on conflict (table_name) do nothing;
