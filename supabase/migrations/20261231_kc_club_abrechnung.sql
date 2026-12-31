-- KC-CLUB-AUFWAND-ABSCHLUSS (Hansi 31.12.2026: „bau Festschreiben, Ausgezahlt und Doppelt-Sperre“): Abrechnung der Aufwandsentschädigung festschreiben
-- (Nummer AE-<Jahr>-001, Zahlen eingefroren), als ausgezahlt eintragen, stornieren mit Grund. Konzept: KICC docs/club-app-aufwandsentschaedigung/KONZEPT.md.
-- Doppelt-Sperre in der Datenbank (gilt für jeden Weg): je Person und Weihnachtsmarkt nur EINE gültige Abrechnung; Anträge darin lassen sich nicht einzeln
-- erstatten, ablehnen, im Betrag ändern oder löschen; Vorschüsse der Person sind bis zu einem Storno gesperrt. Alles in einem Schritt oder gar nicht.
-- Ablehnungen kommen als {ok:false, grund} zurück bzw. mit Fehlerkennung KC010 (Sperre).
-- Nur der Club-Server (service_role); RLS an. Gespiegelt und gesichert. Nur additiv, wiederholbar.
-- Rückweg: drop trigger kc_club_abrechnung_sperre on public.kc_club_erstattung; drop trigger kc_club_abrechnung_sperre on public.kc_club_vorschuss;
--          drop table public.kc_club_abrechnung cascade; drop function public.kc_club_abrechnung_festschreiben(jsonb), public.kc_club_abrechnung_auszahlen(uuid, text, date, text),
--          public.kc_club_abrechnung_stornieren(uuid, text, text), public.kc_club_abrechnung_sperre_erstattung(), public.kc_club_abrechnung_sperre_vorschuss(), public.kc_club_abrechnung_fest();
--          delete from public.kc_db_mirror_table_rules where table_name = 'kc_club_abrechnung'; delete from public.kc_neon_resume_tables where table_name = 'kc_club_abrechnung';
create table if not exists public.kc_club_abrechnung (
  id uuid primary key,                  -- von der App vergeben: doppeltes Tippen legt nichts doppelt an
  event_id text not null check (event_id ~ '^KC-WM-[0-9]{4}$'),
  lfd integer not null check (lfd > 0),
  nummer text not null unique,
  person_id text not null references public.kc_core_people(person_id),
  satz numeric(6,2) not null check (satz > 0 and satz <= 100),
  blatt jsonb not null,                 -- das Blatt genau so, wie es festgeschrieben wurde
  auszahlung numeric(10,2) not null,    -- unter 0 = Rückzahlung an den Club
  antrag_ids uuid[] not null default '{}',
  vorschuss_ids uuid[] not null default '{}',
  erstellt_von text not null,
  erstellt_am timestamptz not null default now(),
  ausgezahlt_am date,
  ausgezahlt_art text check (ausgezahlt_art is null or ausgezahlt_art in ('bar', 'ueberweisung')),
  ausgezahlt_von text,
  ausgezahlt_erfasst_am timestamptz,
  antraege_gesetzt uuid[] not null default '{}', -- von dieser Auszahlung auf „erstattet“ gesetzt (ein Storno nimmt genau diese zurück)
  storno_am timestamptz,
  storno_von text,
  storno_grund text check (storno_grund is null or char_length(storno_grund) between 1 and 200),
  unique (event_id, lfd),
  check ((ausgezahlt_am is null) = (ausgezahlt_art is null) and (ausgezahlt_am is null) = (ausgezahlt_von is null)),
  check ((storno_am is null) = (storno_grund is null) and (storno_am is null) = (storno_von is null))
);
create unique index if not exists kc_club_abrechnung_eine_gueltige on public.kc_club_abrechnung (event_id, person_id) where storno_am is null;
alter table public.kc_club_abrechnung enable row level security;
revoke all on public.kc_club_abrechnung from public, anon, authenticated;
grant select, insert, update, delete on public.kc_club_abrechnung to service_role;
comment on table public.kc_club_abrechnung is 'KC-CLUB-AUFWAND-ABSCHLUSS: festgeschriebene Abrechnungen der Aufwandsentschädigung. Nur kc-club (service_role).';

-- Festgeschriebenes bleibt fest: nur Auszahlung und Storno dürfen sich noch ändern, ein Storno ist endgültig
create or replace function public.kc_club_abrechnung_fest() returns trigger language plpgsql set search_path to 'public' as $$
begin
  if (new.id, new.event_id, new.lfd, new.nummer, new.person_id, new.satz, new.blatt, new.auszahlung, new.antrag_ids, new.vorschuss_ids, new.erstellt_von, new.erstellt_am)
     is distinct from (old.id, old.event_id, old.lfd, old.nummer, old.person_id, old.satz, old.blatt, old.auszahlung, old.antrag_ids, old.vorschuss_ids, old.erstellt_von, old.erstellt_am)
     or old.storno_am is not null then
    raise exception 'Abrechnung % ist festgeschrieben', old.nummer using errcode = 'KC010';
  end if;
  return new;
end $$;
drop trigger if exists kc_club_abrechnung_fest on public.kc_club_abrechnung;
create trigger kc_club_abrechnung_fest before update on public.kc_club_abrechnung for each row execute function public.kc_club_abrechnung_fest();

create or replace function public.kc_club_abrechnung_sperre_erstattung() returns trigger language plpgsql set search_path to 'public' as $$
declare nr text;
begin
  if coalesce(current_setting('kc.abrechnung', true), '') <> '1'
     and (tg_op = 'DELETE' or (new.status, new.summe, new.vorschuss, new.person_id) is distinct from (old.status, old.summe, old.vorschuss, old.person_id)) then
    select nummer into nr from public.kc_club_abrechnung where storno_am is null and old.id = any (antrag_ids) limit 1;
    if found then raise exception 'Antrag steht in der Abrechnung %', nr using errcode = 'KC010'; end if;
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end $$;
drop trigger if exists kc_club_abrechnung_sperre on public.kc_club_erstattung;
create trigger kc_club_abrechnung_sperre before update or delete on public.kc_club_erstattung for each row execute function public.kc_club_abrechnung_sperre_erstattung();

create or replace function public.kc_club_abrechnung_sperre_vorschuss() returns trigger language plpgsql set search_path to 'public' as $$
declare nr text; z public.kc_club_vorschuss;
begin
  if tg_op = 'DELETE' then z := old; else z := new; end if;
  perform pg_advisory_xact_lock(hashtextextended('kc_club_abrechnung:' || z.event_id, 0)); -- nie gleichzeitig mit einem Festschreiben
  select nummer into nr from public.kc_club_abrechnung where storno_am is null and event_id = z.event_id and person_id = z.person_id;
  if found then raise exception 'Abrechnung % ist festgeschrieben', nr using errcode = 'KC010'; end if;
  return z;
end $$;
drop trigger if exists kc_club_abrechnung_sperre on public.kc_club_vorschuss;
create trigger kc_club_abrechnung_sperre before insert or update or delete on public.kc_club_vorschuss for each row execute function public.kc_club_abrechnung_sperre_vorschuss();

-- p: id, event_id, person_id, satz, blatt, auszahlung, von, antraege [{id,status,summe,vorschuss}], vorschuesse [{id,betrag}] – genau das, womit gerechnet wurde.
-- Hat sich seitdem etwas geändert, wird nichts festgeschrieben (grund 'geaendert').
create or replace function public.kc_club_abrechnung_festschreiben(p jsonb) returns jsonb language plpgsql set search_path to 'public' as $$
declare v_id uuid := (p->>'id')::uuid; v_ev text := p->>'event_id'; v_pers text := p->>'person_id'; a public.kc_club_abrechnung; v_lfd integer; v_satz numeric; v_ids uuid[]; v_vor uuid[]; n integer;
begin
  perform pg_advisory_xact_lock(hashtextextended('kc_club_abrechnung:' || v_ev, 0));
  select * into a from public.kc_club_abrechnung where id = v_id;
  if found then
    if a.person_id = v_pers and a.event_id = v_ev and a.storno_am is null then return jsonb_build_object('ok', true, 'schon', true, 'nummer', a.nummer); end if;
    return jsonb_build_object('ok', false, 'grund', 'geaendert');
  end if;
  select * into a from public.kc_club_abrechnung where event_id = v_ev and person_id = v_pers and storno_am is null;
  if found then return jsonb_build_object('ok', false, 'grund', 'vorhanden', 'nummer', a.nummer); end if;
  select satz into v_satz from public.kc_club_aufwand_satz where event_id = v_ev order by erstellt_am desc limit 1;
  if v_satz is distinct from (p->>'satz')::numeric or v_satz is null then return jsonb_build_object('ok', false, 'grund', 'geaendert'); end if;
  select coalesce(array_agg((x->>'id')::uuid), '{}') into v_ids from jsonb_array_elements(p->'antraege') x;
  perform 1 from public.kc_club_erstattung where id = any (v_ids) order by id for update;
  select count(*) into n from public.kc_club_erstattung e join jsonb_array_elements(p->'antraege') x on e.id = (x->>'id')::uuid
    where e.person_id = v_pers and e.status = x->>'status' and e.summe = (x->>'summe')::numeric and e.vorschuss = (x->>'vorschuss')::numeric;
  if n <> cardinality(v_ids) or exists (select 1 from public.kc_club_abrechnung where storno_am is null and antrag_ids && v_ids) then return jsonb_build_object('ok', false, 'grund', 'geaendert'); end if;
  select coalesce(array_agg((x->>'id')::uuid), '{}') into v_vor from jsonb_array_elements(p->'vorschuesse') x;
  select count(*) into n from public.kc_club_vorschuss v join jsonb_array_elements(p->'vorschuesse') x on v.id = (x->>'id')::uuid and v.betrag = (x->>'betrag')::numeric
    where v.person_id = v_pers and v.event_id = v_ev and v.storno_am is null;
  if n <> cardinality(v_vor) or n <> (select count(*) from public.kc_club_vorschuss where person_id = v_pers and event_id = v_ev and storno_am is null) then return jsonb_build_object('ok', false, 'grund', 'geaendert'); end if;
  select coalesce(max(lfd), 0) + 1 into v_lfd from public.kc_club_abrechnung where event_id = v_ev; -- auch Stornierte behalten ihre Nummer
  insert into public.kc_club_abrechnung (id, event_id, lfd, nummer, person_id, satz, blatt, auszahlung, antrag_ids, vorschuss_ids, erstellt_von)
    values (v_id, v_ev, v_lfd, 'AE-' || right(v_ev, 4) || '-' || case when v_lfd < 1000 then lpad(v_lfd::text, 3, '0') else v_lfd::text end, v_pers, v_satz, p->'blatt', (p->>'auszahlung')::numeric, v_ids, v_vor, p->>'von')
    returning * into a;
  return jsonb_build_object('ok', true, 'nummer', a.nummer);
end $$;

create or replace function public.kc_club_abrechnung_auszahlen(p_id uuid, p_art text, p_datum date, p_von text) returns jsonb language plpgsql set search_path to 'public' as $$
declare a public.kc_club_abrechnung; v_ids uuid[];
begin
  select * into a from public.kc_club_abrechnung where id = p_id for update;
  if not found or a.storno_am is not null then return jsonb_build_object('ok', false, 'grund', 'weg'); end if;
  if a.ausgezahlt_am is not null then
    return case when a.ausgezahlt_am = p_datum and a.ausgezahlt_art = p_art then jsonb_build_object('ok', true, 'schon', true, 'nummer', a.nummer) else jsonb_build_object('ok', false, 'grund', 'ausgezahlt', 'nummer', a.nummer) end;
  end if;
  perform set_config('kc.abrechnung', '1', true);
  with g as (update public.kc_club_erstattung set status = 'erstattet', ausgezahlt = p_art, erledigt_von = p_von, erledigt_am = (p_datum + time '12:00') at time zone 'Europe/Berlin', antwort = 'Ausgezahlt mit Abrechnung ' || a.nummer
    where id = any (a.antrag_ids) and status = 'eingereicht' returning id) select coalesce(array_agg(id), '{}') into v_ids from g;
  perform set_config('kc.abrechnung', '', true);
  update public.kc_club_abrechnung set ausgezahlt_am = p_datum, ausgezahlt_art = p_art, ausgezahlt_von = p_von, ausgezahlt_erfasst_am = now(), antraege_gesetzt = v_ids where id = p_id;
  return jsonb_build_object('ok', true, 'nummer', a.nummer, 'antraege', cardinality(v_ids));
end $$;

create or replace function public.kc_club_abrechnung_stornieren(p_id uuid, p_grund text, p_von text) returns jsonb language plpgsql set search_path to 'public' as $$
declare a public.kc_club_abrechnung;
begin
  select * into a from public.kc_club_abrechnung where id = p_id for update;
  if not found or a.storno_am is not null then return jsonb_build_object('ok', false, 'grund', 'weg'); end if;
  if cardinality(a.antraege_gesetzt) > 0 then
    perform set_config('kc.abrechnung', '1', true);
    update public.kc_club_erstattung set status = 'eingereicht', ausgezahlt = null, erledigt_von = null, erledigt_am = null, antwort = null where id = any (a.antraege_gesetzt) and status = 'erstattet';
    perform set_config('kc.abrechnung', '', true);
  end if;
  update public.kc_club_abrechnung set storno_am = now(), storno_von = p_von, storno_grund = p_grund where id = p_id;
  return jsonb_build_object('ok', true, 'nummer', a.nummer, 'war_ausgezahlt', a.ausgezahlt_am is not null);
end $$;
revoke all on function public.kc_club_abrechnung_festschreiben(jsonb) from public, anon, authenticated;
revoke all on function public.kc_club_abrechnung_auszahlen(uuid, text, date, text) from public, anon, authenticated;
revoke all on function public.kc_club_abrechnung_stornieren(uuid, text, text) from public, anon, authenticated;
revoke all on function public.kc_club_abrechnung_fest() from public, anon, authenticated;
revoke all on function public.kc_club_abrechnung_sperre_erstattung() from public, anon, authenticated;
revoke all on function public.kc_club_abrechnung_sperre_vorschuss() from public, anon, authenticated;
grant execute on function public.kc_club_abrechnung_festschreiben(jsonb) to service_role;
grant execute on function public.kc_club_abrechnung_auszahlen(uuid, text, date, text) to service_role;
grant execute on function public.kc_club_abrechnung_stornieren(uuid, text, text) to service_role;
insert into public.kc_db_mirror_table_rules (table_name, area, sensitivity, realtime_allowed, mirror_enabled, backup_enabled, note)
values ('kc_club_abrechnung', 'Club-App', 'sensitive', false, true, true, 'KC-CLUB-AUFWAND-ABSCHLUSS: festgeschriebene Abrechnungen (31.12.2026)')
on conflict (table_name) do nothing;
insert into public.kc_neon_resume_tables (table_name) values ('kc_club_abrechnung') on conflict (table_name) do nothing;
