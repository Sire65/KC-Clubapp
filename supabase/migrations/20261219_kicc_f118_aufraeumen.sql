-- KC-CLUB-AUFRAEUM-KACHEL (4.90.0) · KICC-F-118. Kopie der Quelle im KICC: KC-Infrastructure-Control-Center database/sql/kicc-aufraeumen.sql.
-- Am 19.12.2026 in KC Core eingespielt (Migration kicc_f118_aufraeumen). Aenderungen zuerst dort, dann hier nachziehen.
-- KICC-F-118 · Aufraeum-Kachel (Supabase KC Core, ptblnpiroqftcvlsrhac)
-- Wunsch Hansi 19.12.2026: „Kachel Aufraeumen: Listen, Protokolle, Sicherungen auflisten, Ampel dahinter, anhaken, leeren –
-- wichtige Sachen duerfen nicht geleert werden. Danach immer Auswertung: geloescht, vorher/jetzt MB, gesamte DB vorher/jetzt.“
-- Ein Kern fuer KICC und Club App (Regel 3): Register + Lagebild + Ausfuehren + Abschluss + Zurueckholen.
-- Daten liegen in kc_internal (nicht per API erreichbar, RLS an). Von aussen gibt es genau EINE Funktion: public.kc_aufraeumen(aktion, daten).
--
-- Regeln:
--  * Geleert wird nur, was im Register steht (gruen/gelb). Alles andere ist gesperrt – auch neue, noch nicht eingestufte Tabellen (Regel 11).
--  * Mitglieder-Nachrichten, Chats und Anlagen stehen nie im Register (Regel 19). Das Lagebild zeigt nur Namen, Zeilenzahlen und Groessen.
--  * Jeder Posten behaelt die letzten „behalten_tage“. Gelb braucht eine eigene Bestätigung und bekommt vorher eine Sicherung (30 Tage, Regel 10).
--  * Jeder Lauf steht in kc_internal.kc_aufraeum_lauf (nicht loeschbar ueber die Kachel) und in kc_db_mirror_audit (action aufraeumen_kachel).
-- Wiederholbar (create if not exists / create or replace / on conflict).
-- Rueckweg: select cron.unschedule('kicc-aufraeum-sicherungen'); drop function public.kc_aufraeumen(text, jsonb);
--           drop function kc_internal.kc_aufraeum_lage(), kc_internal.kc_aufraeum_ausfuehren(text[], boolean, text, text), kc_internal.kc_aufraeum_abschluss(bigint),
--           kc_internal.kc_aufraeum_zurueckholen(text, text), kc_internal.kc_aufraeum_sicherungen_ablauf();
--           drop table kc_internal.kc_aufraeum_register, kc_internal.kc_aufraeum_sicherung, kc_internal.kc_aufraeum_lauf;
--           delete from public.kc_security_reviewed_exceptions where object_name = 'kc_aufraeumen';

-- ---------- Tabellen ----------
create table if not exists kc_internal.kc_aufraeum_register (
  id text primary key,
  titel text not null,
  gruppe text not null check (gruppe in ('messwerte', 'protokoll', 'sicherheit')),
  schema_name text not null,
  tabelle text not null,
  zeit_spalte text not null,
  bedingung text,                                   -- zusaetzlicher Filter (SQL); nur per Migration gepflegt, nie aus der Kachel
  ampel text not null check (ampel in ('gruen', 'gelb')),
  behalten_tage integer not null check (behalten_tage >= 0),
  hinweis text not null default '',
  reihenfolge integer not null default 100,
  aktiv boolean not null default true
);
create table if not exists kc_internal.kc_aufraeum_lauf (
  id bigint generated always as identity primary key,
  zeit timestamptz not null default now(),
  wer text,
  quelle text,
  db_vorher bigint,
  db_nachher bigint,
  abgeschlossen_am timestamptz,
  bericht jsonb not null default '{}'::jsonb
);
create table if not exists kc_internal.kc_aufraeum_sicherung (
  schema_name text not null default 'kc_internal',
  tabelle text not null,
  register_id text,
  quelle_schema text not null,
  quelle_tabelle text not null,
  eintraege bigint not null default 0,
  angelegt timestamptz not null default now(),
  ablauf timestamptz,
  lauf_id bigint,
  primary key (schema_name, tabelle)
);
alter table kc_internal.kc_aufraeum_register enable row level security;
alter table kc_internal.kc_aufraeum_lauf enable row level security;
alter table kc_internal.kc_aufraeum_sicherung enable row level security;
revoke all on kc_internal.kc_aufraeum_register, kc_internal.kc_aufraeum_lauf, kc_internal.kc_aufraeum_sicherung from public, anon, authenticated;

-- ---------- Register: was geleert werden darf ----------
-- behalten_tage richtet sich danach, was die Waechter und Auswertungen noch brauchen (z. B. System-Check-Auswertung 31 Tage, Spiegel-Waechter 8 Tage).
insert into kc_internal.kc_aufraeum_register (id, titel, gruppe, schema_name, tabelle, zeit_spalte, bedingung, ampel, behalten_tage, hinweis, reihenfolge) values
  ('technik-messwerte', 'Club App · Technik-Messwerte', 'messwerte', 'public', 'kc_club_technik_messwerte', 'zeit', null, 'gruen', 7, 'Reine Messwerte, entstehen laufend neu.', 10),
  ('club-messwerte', 'Club App · Verbindungs-Messwerte', 'messwerte', 'public', 'kc_club_messwerte', 'zeit', null, 'gruen', 7, 'Reine Messwerte, entstehen laufend neu.', 20),
  ('db-last', 'Datenbank-Last · Messungen', 'messwerte', 'public', 'kc_club_db_last', 'zeit', null, 'gruen', 7, 'Reine Messwerte, entstehen laufend neu.', 30),
  ('komm-zustand', 'Kommunikation · Zustandsbilder', 'messwerte', 'public', 'kc_communication_health_snapshots', 'created_at', null, 'gruen', 7, 'Reine Messwerte, entstehen laufend neu.', 40),
  ('datenfluss', 'KICC · Datenfluss-Messwerte', 'messwerte', 'public', 'kicc_program_flow_events', 'received_at', null, 'gruen', 7, 'Reine Messwerte, entstehen laufend neu.', 50),
  ('zeitplan', 'Zeitplan · Lauf-Protokoll', 'messwerte', 'cron', 'job_run_details', 'start_time', null, 'gruen', 3, 'Der Wächter braucht nur die letzten 26 Stunden.', 60),
  ('lastwaechter', 'Lastwächter · Proben', 'messwerte', 'public', 'kc_traffic_guard_samples', 'measured_at', null, 'gruen', 14, 'Der Lastwächter braucht einige Tage als Vergleich.', 70),
  ('lastwaechter-zeilen', 'Lastwächter · Zeilen-Proben', 'messwerte', 'public', 'kc_traffic_guard_row_samples', 'measured_at', null, 'gruen', 14, 'Der Lastwächter braucht einige Tage als Vergleich.', 80),
  ('systemcheck-verlauf', 'System-Check · Verlauf', 'messwerte', 'public', 'kc_system_check_history', 'checked_at', null, 'gruen', 31, 'Die Monats-Auswertung braucht 31 Tage.', 90),
  ('club-wege', 'Club App · Bedienwege', 'protokoll', 'public', 'kc_club_protokoll', 'zeit', $b$aktion = 'spur'$b$, 'gruen', 7, 'Nur die Wege durch die App – keine Nachweise.', 110),
  ('club-laerm', 'Club App · Ansehen und Diagnose', 'protokoll', 'public', 'kc_club_protokoll', 'zeit',
     $b$(aktion in ('mitglied_details','aenderungen_angesehen','meine_daten_angesehen','fehler_alte_version','fehler_umgebung','fehler_startzeit','leitung_messung','egress_messung','sos_geoeffnet','buero_mail_versuch') or aktion like 'diagnose\_%' or aktion like 'fehler\_update\_%')$b$,
     'gruen', 7, 'Nur Ansehen- und Diagnose-Zeilen – keine Nachweise.', 120),
  ('club-starts', 'Club App · Start-Statistik', 'protokoll', 'public', 'kc_club_protokoll', 'zeit', $b$aktion = 'app_start'$b$, 'gelb', 30, 'Die Start-Statistik zeigt danach nur noch 30 Tage.', 130),
  ('zustellung', 'Kommunikation · Zustell-Ereignisse', 'protokoll', 'public', 'kc_communication_delivery_events', 'created_at', null, 'gelb', 60, 'Nachweis, wann eine Nachricht zugestellt wurde (ohne Inhalt).', 140),
  ('spiegel-laeufe', 'Spiegelung · Läufe', 'protokoll', 'public', 'kc_db_mirror_runs', 'started_at', null, 'gelb', 8, 'Der Spiegel-Wächter braucht 8 Tage; ältere Fehler-Läufe gehen verloren.', 150),
  ('spiegel-audit', 'Spiegelung und Sicherung · Audit', 'sicherheit', 'public', 'kc_db_mirror_audit', 'happened_at', null, 'gelb', 90, 'Nachweise zu Spiegelung, Sicherung und Aufräumen.', 210),
  ('fremdzugriff', 'Club App · Fremde Anmeldeversuche', 'sicherheit', 'public', 'kc_club_fremdzugriff', 'zeit', null, 'gelb', 1, 'Der letzte Tag bleibt, damit ein laufender Angriff sichtbar bleibt.', 220),
  ('zugriffswaechter', 'Zugriffs-Wächter · Ereignisse', 'sicherheit', 'kc_internal', 'kc_access_events', 'happened_at', null, 'gelb', 90, 'Meldungen über neue Geräte und Konten.', 230)
on conflict (id) do update set titel = excluded.titel, gruppe = excluded.gruppe, schema_name = excluded.schema_name, tabelle = excluded.tabelle,
  zeit_spalte = excluded.zeit_spalte, bedingung = excluded.bedingung, ampel = excluded.ampel, behalten_tage = excluded.behalten_tage,
  hinweis = excluded.hinweis, reihenfolge = excluded.reihenfolge;

-- ---------- Lagebild: Register + Sicherungen + Gesperrtes (nur Namen, Zahlen, Groessen) ----------
create or replace function kc_internal.kc_aufraeum_lage()
returns jsonb language plpgsql security definer set search_path = pg_catalog, public, kc_internal as $$
declare
  r record; s record;
  v_rel regclass; v_bed text; v_n bigint; v_weg bigint; v_alle bigint; v_alt timestamptz; v_tb bigint;
  v_posten jsonb := '[]'::jsonb; v_sich jsonb := '[]'::jsonb; v_gesperrt jsonb; v_datum date; v_letzter jsonb;
begin
  for r in select * from kc_internal.kc_aufraeum_register where aktiv order by reihenfolge, id loop
    v_rel := to_regclass(format('%I.%I', r.schema_name, r.tabelle));
    if v_rel is null or not exists (select 1 from pg_attribute a where a.attrelid = v_rel and a.attname = r.zeit_spalte and not a.attisdropped) then
      v_posten := v_posten || jsonb_build_object('id', r.id, 'titel', r.titel, 'gruppe', r.gruppe, 'ampel', 'grau', 'grund', 'Tabelle oder Zeitspalte nicht gefunden – gesperrt.');
      continue;
    end if;
    v_bed := coalesce('(' || r.bedingung || ')', 'true');
    begin
      execute format('select count(*) filter (where %1$s), count(*) filter (where %1$s and %2$I < now() - make_interval(days => $1)), min(%2$I) filter (where %1$s), count(*) from %3$s',
                     v_bed, r.zeit_spalte, v_rel) into v_n, v_weg, v_alt, v_alle using r.behalten_tage;
    exception when others then
      v_posten := v_posten || jsonb_build_object('id', r.id, 'titel', r.titel, 'gruppe', r.gruppe, 'ampel', 'grau', 'grund', 'Nicht lesbar – gesperrt.');
      continue;
    end;
    v_tb := pg_total_relation_size(v_rel);
    v_posten := v_posten || jsonb_build_object('id', r.id, 'titel', r.titel, 'gruppe', r.gruppe, 'ampel', r.ampel, 'hinweis', r.hinweis,
      'behalten_tage', r.behalten_tage, 'eintraege', v_n, 'loeschbar', v_weg, 'aeltester', v_alt,
      'bytes', case when r.bedingung is null then v_tb when v_alle > 0 then round(v_tb::numeric * v_n / v_alle) else 0 end,
      'tabelle_bytes', v_tb, 'teil', r.bedingung is not null);
  end loop;

  for s in select n.nspname, c.relname, c.oid from pg_class c join pg_namespace n on n.oid = c.relnamespace
            where c.relkind = 'r' and n.nspname in ('public', 'kc_internal') and c.relname ~ '_sicherung_[0-9]{8}(_[0-9_]+)?$' order by c.relname loop
    begin v_datum := to_date(substring(s.relname from '_sicherung_([0-9]{8})'), 'YYYYMMDD'); exception when others then v_datum := null; end;
    begin execute format('select count(*) from %s', s.oid::regclass) into v_n; exception when others then v_n := null; end;
    v_sich := v_sich || (select jsonb_build_object('id', 's:' || s.nspname || '.' || s.relname, 'titel', s.relname, 'gruppe', 'sicherung',
      'ampel', case when v_datum is null or v_n is null then 'grau' when v_datum < current_date - 30 then 'gruen' else 'gelb' end,
      'hinweis', case when x.tabelle is not null then 'Sicherung vom Aufräumen – verfällt am ' || to_char(x.ablauf at time zone 'Europe/Berlin', 'DD.MM.YYYY') || '.'
                      when v_datum < current_date - 30 then 'Sicherungskopie, älter als 30 Tage.' else 'Sicherungskopie, jünger als 30 Tage.' end,
      'eintraege', v_n, 'loeschbar', v_n, 'aeltester', v_datum, 'bytes', pg_total_relation_size(s.oid), 'entfernen', true,
      'zurueckholbar', x.tabelle is not null)
      from (select 1) e left join kc_internal.kc_aufraeum_sicherung x on x.schema_name = s.nspname and x.tabelle = s.relname);
  end loop;

  with gesperrt as (
    select n.nspname || '.' || c.relname as name, pg_total_relation_size(c.oid) as b
      from pg_class c join pg_namespace n on n.oid = c.relnamespace
     where c.relkind in ('r', 'p') and n.nspname in ('public', 'kc_internal', 'kc_private')
       and c.relname !~ '_sicherung_[0-9]{8}(_[0-9_]+)?$'
       and not exists (select 1 from kc_internal.kc_aufraeum_register g where g.aktiv and g.schema_name = n.nspname and g.tabelle = c.relname))
  select jsonb_build_object('anzahl', (select count(*) from gesperrt), 'bytes', (select coalesce(sum(b), 0) from gesperrt),
           'groesste', coalesce((select jsonb_agg(jsonb_build_object('name', y.name, 'bytes', y.b) order by y.b desc) from (select * from gesperrt order by b desc limit 12) y), '[]'::jsonb))
    into v_gesperrt;

  select l.bericht || jsonb_build_object('lauf', l.id, 'zeit', l.zeit, 'db_vorher', l.db_vorher, 'db_nachher', l.db_nachher)
    into v_letzter from kc_internal.kc_aufraeum_lauf l order by l.id desc limit 1;

  return jsonb_build_object('jetzt', now(), 'db_bytes', pg_database_size(current_database()), 'posten', v_posten, 'sicherungen', v_sich,
                            'gesperrt', v_gesperrt, 'letzter_lauf', v_letzter);
end $$;

-- ---------- Ausfuehren: je Posten eigene Teil-Transaktion; Gelb nur mit Bestätigung und Sicherung ----------
-- Platz wird nur frei, wenn die Tabelle neu geschrieben wird (behalten → leeren → zurueck). Das geht nur ohne Trigger, Fremdschluessel,
-- berechnete Spalten und Veroeffentlichung; sonst wird normal geloescht und der Platz von der Datenbank spaeter wiederverwendet (steht im Bericht).
create or replace function kc_internal.kc_aufraeum_ausfuehren(p_ids text[], p_gelb_ok boolean, p_wer text, p_quelle text)
returns jsonb language plpgsql security definer set search_path = pg_catalog, public, kc_internal as $$
declare
  v_id text; r kc_internal.kc_aufraeum_register%rowtype;
  v_rel regclass; v_bed text; v_cond text; v_n bigint; v_vor bigint; v_nach bigint; v_db bigint := pg_database_size(current_database());
  v_lauf bigint; v_posten jsonb := '[]'::jsonb; v_neu boolean; v_sname text; v_sschema text; v_stab text; v_datum date; v_nr int := 0;
  v_summe bigint := 0; v_frei bigint := 0; v_sbytes bigint := 0; v_bericht jsonb; v_titel text;
begin
  if p_ids is null or cardinality(p_ids) = 0 then raise exception 'Nichts ausgewählt.' using errcode = '22023'; end if;
  if cardinality(p_ids) > 200 then raise exception 'Zu viele Posten.' using errcode = '22023'; end if;
  perform pg_advisory_xact_lock(hashtext('kc_aufraeumen'));
  perform set_config('lock_timeout', '4000', true);
  insert into kc_internal.kc_aufraeum_lauf (wer, quelle, db_vorher) values (left(coalesce(p_wer, '?'), 80), left(coalesce(p_quelle, '?'), 20), v_db) returning id into v_lauf;

  for v_id in select distinct x from unnest(p_ids) x order by x loop
    v_nr := v_nr + 1;
    -- ---- Sicherungskopie entfernen ----
    if v_id like 's:%' then
      v_sschema := split_part(substring(v_id from 3), '.', 1); v_stab := split_part(substring(v_id from 3), '.', 2);
      v_rel := case when v_sschema in ('public', 'kc_internal') and v_stab ~ '^[a-z0-9_]+_sicherung_[0-9]{8}(_[0-9_]+)?$' then to_regclass(format('%I.%I', v_sschema, v_stab)) end;
      if v_rel is null then
        v_posten := v_posten || jsonb_build_object('id', v_id, 'titel', coalesce(v_stab, v_id), 'status', 'gesperrt', 'grund', 'Keine Sicherungskopie – nichts verändert.'); continue;
      end if;
      begin v_datum := to_date(substring(v_stab from '_sicherung_([0-9]{8})'), 'YYYYMMDD'); exception when others then v_datum := null; end;
      if v_datum is null then
        v_posten := v_posten || jsonb_build_object('id', v_id, 'titel', v_stab, 'status', 'gesperrt', 'grund', 'Datum unklar – nichts verändert.'); continue;
      end if;
      if v_datum >= current_date - 30 and not coalesce(p_gelb_ok, false) then
        v_posten := v_posten || jsonb_build_object('id', v_id, 'titel', v_stab, 'ampel', 'gelb', 'status', 'nicht_bestaetigt', 'grund', 'Gelb braucht die Bestätigung.'); continue;
      end if;
      begin
        v_vor := pg_total_relation_size(v_rel);
        execute format('select count(*) from %s', v_rel) into v_n;
        execute format('drop table %s', v_rel);
        delete from kc_internal.kc_aufraeum_sicherung where schema_name = v_sschema and tabelle = v_stab;
        v_posten := v_posten || jsonb_build_object('id', v_id, 'titel', v_stab, 'ampel', case when v_datum < current_date - 30 then 'gruen' else 'gelb' end,
          'status', 'ok', 'weg', 'entfernt', 'geloescht', v_n, 'bytes_vorher', v_vor, 'bytes_nachher', 0);
        v_summe := v_summe + v_n; v_frei := v_frei + v_vor;
      exception when others then
        v_posten := v_posten || jsonb_build_object('id', v_id, 'titel', v_stab, 'status', 'fehler', 'grund', left(sqlerrm, 200));
      end;
      continue;
    end if;

    -- ---- Register-Posten ----
    select * into r from kc_internal.kc_aufraeum_register where id = v_id and aktiv;
    if not found then
      v_posten := v_posten || jsonb_build_object('id', v_id, 'titel', v_id, 'status', 'gesperrt', 'grund', 'Steht nicht im Register – nichts verändert.'); continue;
    end if;
    v_titel := r.titel;
    if r.ampel = 'gelb' and not coalesce(p_gelb_ok, false) then
      v_posten := v_posten || jsonb_build_object('id', v_id, 'titel', v_titel, 'ampel', 'gelb', 'status', 'nicht_bestaetigt', 'grund', 'Gelb braucht die Bestätigung.'); continue;
    end if;
    v_rel := to_regclass(format('%I.%I', r.schema_name, r.tabelle));
    if v_rel is null or not exists (select 1 from pg_attribute a where a.attrelid = v_rel and a.attname = r.zeit_spalte and not a.attisdropped) then
      v_posten := v_posten || jsonb_build_object('id', v_id, 'titel', v_titel, 'ampel', 'grau', 'status', 'gesperrt', 'grund', 'Tabelle oder Zeitspalte nicht gefunden.'); continue;
    end if;
    v_bed := coalesce('(' || r.bedingung || ')', 'true');
    v_cond := format('(%s and %I < now() - make_interval(days => %s))', v_bed, r.zeit_spalte, r.behalten_tage);
    begin
      v_vor := pg_total_relation_size(v_rel);
      select c.relkind = 'r' and pg_get_userbyid(c.relowner) = current_user
             and not exists (select 1 from pg_trigger t where t.tgrelid = c.oid and not t.tgisinternal)
             and not exists (select 1 from pg_constraint f where f.confrelid = c.oid and f.contype = 'f')
             and not exists (select 1 from pg_attribute a where a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped and a.attgenerated::text <> '')
             and not exists (select 1 from pg_publication_rel p where p.prrelid = c.oid)
             and not exists (select 1 from pg_publication p where p.puballtables)
        into v_neu from pg_class c where c.oid = v_rel;
      if v_neu then execute format('lock table %s in access exclusive mode', v_rel); end if;
      execute format('select count(*) from %s where %s', v_rel, v_cond) into v_n;
      if v_n = 0 then
        v_posten := v_posten || jsonb_build_object('id', v_id, 'titel', v_titel, 'ampel', r.ampel, 'status', 'nichts', 'geloescht', 0, 'bytes_vorher', v_vor, 'bytes_nachher', v_vor,
                                                   'grund', 'Nichts älter als ' || r.behalten_tage || ' Tage.');
      else
        v_sname := null;
        if r.ampel = 'gelb' then
          v_sname := left(r.tabelle, 30) || '_sicherung_' || to_char(now() at time zone 'Europe/Berlin', 'YYYYMMDD') || '_' || v_lauf || '_' || v_nr;
          execute format('create table kc_internal.%I as select * from %s where %s', v_sname, v_rel, v_cond);
          execute format('alter table kc_internal.%I enable row level security', v_sname);
          execute format('revoke all on kc_internal.%I from public, anon, authenticated', v_sname);
          insert into kc_internal.kc_aufraeum_sicherung (schema_name, tabelle, register_id, quelle_schema, quelle_tabelle, eintraege, ablauf, lauf_id)
          values ('kc_internal', v_sname, r.id, r.schema_name, r.tabelle, v_n, now() + interval '30 days', v_lauf);
          v_sbytes := v_sbytes + pg_total_relation_size(format('kc_internal.%I', v_sname)::regclass);
        end if;
        if v_neu then
          execute format('create temp table kc_aufraeum_behalten on commit drop as select * from %s where %s is not true', v_rel, v_cond);
          execute format('truncate table %s', v_rel);
          execute format('insert into %s overriding system value select * from pg_temp.kc_aufraeum_behalten', v_rel);
          drop table pg_temp.kc_aufraeum_behalten;
        else
          execute format('delete from %s where %s', v_rel, v_cond);
          get diagnostics v_n = row_count;
        end if;
        v_nach := pg_total_relation_size(v_rel);
        v_posten := v_posten || jsonb_build_object('id', v_id, 'titel', v_titel, 'ampel', r.ampel, 'status', 'ok', 'weg', case when v_neu then 'neu_geschrieben' else 'geloescht' end,
          'geloescht', v_n, 'bytes_vorher', v_vor, 'bytes_nachher', v_nach, 'sicherung', v_sname, 'behalten_tage', r.behalten_tage);
        v_summe := v_summe + v_n; v_frei := v_frei + greatest(v_vor - v_nach, 0);
      end if;
    exception when others then
      v_posten := v_posten || jsonb_build_object('id', v_id, 'titel', v_titel, 'ampel', r.ampel, 'status', 'fehler',
        'grund', case when sqlstate = '55P03' then 'Gerade in Benutzung – nichts verändert, bitte später noch einmal.' else left(sqlerrm, 200) end);
    end;
  end loop;

  v_bericht := jsonb_build_object('posten', v_posten, 'geloescht', v_summe, 'frei_bytes', v_frei, 'sicherung_bytes', v_sbytes, 'wer', p_wer, 'quelle', p_quelle);
  update kc_internal.kc_aufraeum_lauf set bericht = v_bericht where id = v_lauf;
  insert into public.kc_db_mirror_audit (severity, action, detail, metadata)
  values ('info', 'aufraeumen_kachel',
          format('Aufraeum-Kachel (%s): %s Eintraege geloescht, ca. %s MB frei, %s Posten.', coalesce(p_quelle, '?'), v_summe, round(v_frei / 1048576.0, 1), jsonb_array_length(v_posten)),
          jsonb_build_object('lauf', v_lauf, 'geloescht', v_summe, 'frei_bytes', v_frei,
            'posten', (select coalesce(jsonb_agg(jsonb_build_object('id', p -> 'id', 'status', p -> 'status', 'geloescht', p -> 'geloescht')), '[]'::jsonb) from jsonb_array_elements(v_posten) p)));
  return v_bericht || jsonb_build_object('lauf', v_lauf, 'db_vorher', v_db);
end $$;

-- ---------- Abschluss: Gesamtgroesse NACH dem Lauf (erst nach dem Ende der Transaktion messbar) ----------
create or replace function kc_internal.kc_aufraeum_abschluss(p_lauf bigint)
returns jsonb language plpgsql security definer set search_path = pg_catalog, public, kc_internal as $$
declare v jsonb;
begin
  update kc_internal.kc_aufraeum_lauf set db_nachher = pg_database_size(current_database()), abgeschlossen_am = now()
   where id = p_lauf and abgeschlossen_am is null;
  select l.bericht || jsonb_build_object('lauf', l.id, 'zeit', l.zeit, 'db_vorher', l.db_vorher, 'db_nachher', l.db_nachher) into v
    from kc_internal.kc_aufraeum_lauf l where l.id = p_lauf;
  if v is null then raise exception 'Lauf nicht gefunden.' using errcode = '22023'; end if;
  return v;
end $$;

-- ---------- Zurueckholen: Sicherung eines gelben Postens wieder einspielen ----------
create or replace function kc_internal.kc_aufraeum_zurueckholen(p_tabelle text, p_wer text)
returns jsonb language plpgsql security definer set search_path = pg_catalog, public, kc_internal as $$
declare x kc_internal.kc_aufraeum_sicherung%rowtype; v_quelle regclass; v_ziel regclass; v_n bigint;
begin
  select * into x from kc_internal.kc_aufraeum_sicherung where schema_name = 'kc_internal' and tabelle = p_tabelle;
  if not found then raise exception 'Diese Sicherung stammt nicht vom Aufräumen.' using errcode = '22023'; end if;
  v_quelle := to_regclass(format('kc_internal.%I', x.tabelle));
  v_ziel := to_regclass(format('%I.%I', x.quelle_schema, x.quelle_tabelle));
  if v_quelle is null or v_ziel is null then raise exception 'Sicherung oder Ziel fehlt.' using errcode = '22023'; end if;
  perform set_config('lock_timeout', '4000', true);
  execute format('insert into %s overriding system value select * from %s on conflict do nothing', v_ziel, v_quelle);
  get diagnostics v_n = row_count;
  execute format('drop table %s', v_quelle);
  delete from kc_internal.kc_aufraeum_sicherung where schema_name = 'kc_internal' and tabelle = x.tabelle;
  insert into public.kc_db_mirror_audit (severity, action, detail, metadata)
  values ('info', 'aufraeumen_zurueckgeholt', format('Aufraeum-Kachel: %s Eintraege aus %s zurueckgeholt.', v_n, x.tabelle),
          jsonb_build_object('sicherung', x.tabelle, 'ziel', x.quelle_schema || '.' || x.quelle_tabelle, 'eintraege', v_n, 'wer', p_wer));
  return jsonb_build_object('ok', true, 'eintraege', v_n, 'gesichert', x.eintraege, 'ziel', x.quelle_tabelle);
end $$;

-- ---------- Sicherungen des Aufraeumens verfallen nach 30 Tagen ----------
create or replace function kc_internal.kc_aufraeum_sicherungen_ablauf()
returns integer language plpgsql security definer set search_path = pg_catalog, public, kc_internal as $$
declare x record; v_rel regclass; v_n integer := 0;
begin
  for x in select * from kc_internal.kc_aufraeum_sicherung where ablauf is not null and ablauf < now() loop
    v_rel := to_regclass(format('%I.%I', x.schema_name, x.tabelle));
    if v_rel is not null and x.tabelle ~ '_sicherung_[0-9]{8}(_[0-9_]+)?$' then execute format('drop table %s', v_rel); end if;
    delete from kc_internal.kc_aufraeum_sicherung where schema_name = x.schema_name and tabelle = x.tabelle;
    v_n := v_n + 1;
  end loop;
  return v_n;
end $$;

-- ---------- Einzige Funktion nach aussen: prueft die Berechtigung, dann verteilt sie ----------
-- Erlaubt: der Club-Server (service_role, prueft selbst „nur Admin“) und angemeldete KC-System-Check-Operatoren mit Rolle superadmin/admin (KICC).
create or replace function public.kc_aufraeumen(p_aktion text, p_daten jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path = pg_catalog, public, kc_internal as $$
declare v_rolle text := coalesce(auth.role(), ''); v_uid uuid := auth.uid(); v_wer text; v_quelle text; v_ids text[];
begin
  if v_rolle = 'service_role' then
    v_wer := coalesce(nullif(p_daten ->> 'wer', ''), 'club-server'); v_quelle := 'club';
  elsif v_uid is not null and exists (select 1 from public.kc_system_check_operators o where o.user_id = v_uid and o.active and o.role in ('superadmin', 'admin')) then
    v_wer := v_uid::text; v_quelle := 'kicc';
  else
    raise exception 'Nicht berechtigt.' using errcode = '42501';
  end if;
  case p_aktion
    when 'lage' then return kc_internal.kc_aufraeum_lage();
    when 'ausfuehren' then
      select array_agg(x) into v_ids from jsonb_array_elements_text(coalesce(p_daten -> 'ids', '[]'::jsonb)) x;
      return kc_internal.kc_aufraeum_ausfuehren(v_ids, coalesce((p_daten ->> 'gelb_ok')::boolean, false), v_wer, v_quelle);
    when 'abschluss' then return kc_internal.kc_aufraeum_abschluss((p_daten ->> 'lauf')::bigint);
    when 'zurueckholen' then return kc_internal.kc_aufraeum_zurueckholen(p_daten ->> 'tabelle', v_wer);
    else raise exception 'Unbekannte Aktion.' using errcode = '22023';
  end case;
end $$;

revoke all on function kc_internal.kc_aufraeum_lage() from public, anon, authenticated;
revoke all on function kc_internal.kc_aufraeum_ausfuehren(text[], boolean, text, text) from public, anon, authenticated;
revoke all on function kc_internal.kc_aufraeum_abschluss(bigint) from public, anon, authenticated;
revoke all on function kc_internal.kc_aufraeum_zurueckholen(text, text) from public, anon, authenticated;
revoke all on function kc_internal.kc_aufraeum_sicherungen_ablauf() from public, anon, authenticated;
revoke all on function public.kc_aufraeumen(text, jsonb) from public, anon;
grant execute on function public.kc_aufraeumen(text, jsonb) to authenticated, service_role;

-- Pruefregister (KC-SECURITY-DEFINER-REGISTER): die Funktion ist fuer angemeldete Programme aufrufbar und prueft selbst.
insert into public.kc_security_reviewed_exceptions (object_schema, object_name, object_type, finding_code, decision, reason, reviewed_at, review_after, active)
select 'public', 'kc_aufraeumen', 'function', 'security_definer_authenticated_execute', 'accepted_required',
       'KICC-F-118 19.12.2026: verlangt service_role (Club-Server, prueft nur Admin) oder auth.uid() als aktiver KC-System-Check-Operator mit Rolle superadmin/admin; leert nur Posten aus kc_internal.kc_aufraeum_register, Gelb nur mit Bestätigung und Sicherung. Kein anon.',
       now(), now() + interval '6 months', true
 where not exists (select 1 from public.kc_security_reviewed_exceptions r
                    where r.object_schema = 'public' and r.object_name = 'kc_aufraeumen' and r.finding_code = 'security_definer_authenticated_execute' and r.active);

-- Taeglich 03:55 UTC (nach den anderen Aufraeum-Jobs, vor dem Neon-Spiegel 04:05 UTC).
select cron.schedule('kicc-aufraeum-sicherungen', '55 3 * * *', 'select kc_internal.kc_aufraeum_sicherungen_ablauf()');
