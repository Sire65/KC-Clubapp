-- KC-CLUB-ORDNER-EINFACH Etappe 1 (01.01.2027, Freigabe Hansi): EIN persönlicher Ordner je Mitglied für alle Jahre, 6 feste Register.
-- Reihenfolge: ERST den neuen Club-Server hochladen, DANN diese Migration (der alte Server legt je Jahr einen Ordner an und scheitert am neuen Index).
-- Nur Zuordnung (Ordner, Registername) – es werden keine Inhalte gelesen und keine Dateien angefasst. Wiederholbar.
-- 1. Sicherung: alter Stand jedes betroffenen Ordners, Dokuments und jeder Freigabe in kc_club_archiv_umzug (RLS an, nur service_role).
-- 2. Freigaben, die durch das Zusammenlegen mehr zeigen würden als vorher, werden auf genau die bisherigen Dokumente eingegrenzt.
-- 3. Mehrere Ordner eines Mitglieds → der älteste lebende bleibt (wie persOrdnerFinden im Server), die leeren übrigen kommen in den Papierkorb.
--    Dokumente aus einem Ordner im Papierkorb bleiben im Papierkorb. Liegt nur ein Ordner im Papierkorb, bleibt er unverändert dort.
-- 4. Alte Registernamen → neue (gleiche Liste wie PERSOENLICH_ALT im Server). Selbst angelegte Register bleiben, „Sonstiges“ steht hinten.
-- 5. Index „Besitzer + Jahr“ → „Besitzer“ (nur lebende Ordner).
-- Rückweg: supabase/rueckweg/20270102_kc_club_ordner_einfach_privat.sql

create table if not exists public.kc_club_archiv_umzug (
  etappe text not null,
  art text not null check (art in ('ordner', 'dokument', 'freigabe', 'freigabe_neu')),
  objekt_id uuid not null,
  vorher jsonb not null default '{}'::jsonb,
  am timestamptz not null default now(),
  primary key (etappe, art, objekt_id)
);
alter table public.kc_club_archiv_umzug enable row level security;
revoke all on public.kc_club_archiv_umzug from public, anon, authenticated;
grant select, insert, update, delete on public.kc_club_archiv_umzug to service_role;
insert into public.kc_db_mirror_table_rules (table_name, area, sensitivity, realtime_allowed, mirror_enabled, backup_enabled, note)
values ('kc_club_archiv_umzug', 'Club-App', 'sensitive', false, false, false, 'KC-CLUB-ORDNER-EINFACH: alter Platz der Dokumente für den Rückweg – nicht gespiegelt')
on conflict (table_name) do nothing;

do $m$
declare
  alt_namen constant jsonb := '{"Urkunden":"Urkunden & Schulungen","Schulungen":"Urkunden & Schulungen","Schulung":"Urkunden & Schulungen","Dienstplan":"Dienste","Dienstpläne":"Dienste","Stundenkonto":"Dienste"}';
  fest constant text[] := array['Urkunden & Schulungen', 'Rechnungen', 'Dienste', 'Meldungen', 'Fotos', 'Sonstiges'];
  e constant text := 'privat-1';
  n_vor bigint; n_nach bigint; p_vor text; p_nach text; f record; g record; neu uuid;
begin
  lock table public.kc_club_archiv_ordner, public.kc_club_archiv_dokumente, public.kc_club_archiv_freigaben in share row exclusive mode;
  select count(*), md5(string_agg(id::text || ':' || coalesce(attachment_id::text, ''), ',' order by id)) into n_vor, p_vor from public.kc_club_archiv_dokumente;

  create temp table umz_ordner on commit drop as
    select o.id, o.geloescht_am,
           first_value(o.id) over (partition by o.besitzer order by (o.geloescht_am is not null), o.jahr, o.erstellt_am, o.id) as ziel
      from public.kc_club_archiv_ordner o where o.besitzer is not null;
  create temp table umz_dok on commit drop as
    select d.id, d.ordner_id, d.register, d.geloescht_am, d.geloescht_von, u.ziel, u.geloescht_am as ordner_geloescht,
           case when d.register ~ '^Wunschplan [0-9]{4}$' then 'Dienste' else coalesce(alt_namen ->> d.register, d.register) end as register_neu
      from public.kc_club_archiv_dokumente d join umz_ordner u on u.id = d.ordner_id;

  -- 1. Sicherung (ein zweiter Lauf überschreibt den ersten Stand nicht)
  insert into public.kc_club_archiv_umzug (etappe, art, objekt_id, vorher)
    select e, 'ordner', o.id, jsonb_build_object('jahr', o.jahr, 'register', to_jsonb(o.register), 'geloescht_am', o.geloescht_am, 'geloescht_von', o.geloescht_von)
      from public.kc_club_archiv_ordner o join umz_ordner u on u.id = o.id on conflict do nothing;
  insert into public.kc_club_archiv_umzug (etappe, art, objekt_id, vorher)
    select e, 'dokument', id, jsonb_build_object('ordner_id', ordner_id, 'register', register, 'geloescht_am', geloescht_am, 'geloescht_von', geloescht_von)
      from umz_dok where ziel <> ordner_id or register is distinct from register_neu on conflict do nothing;

  -- 2. aktive Freigaben, die weiter würden: ganzer Ordner bei mehreren Ordnern, oder ein Register, das mit anderen zusammengelegt wird
  for f in select fr.*, u.ziel from public.kc_club_archiv_freigaben fr join umz_ordner u on u.id = fr.ordner_id
            where fr.beendet_am is null and fr.bis > now() and fr.dokument_id is null and u.geloescht_am is null
              and ((fr.register is null and exists (select 1 from umz_ordner y where y.ziel = u.ziel and y.id <> u.id))
                or fr.register ~ '^Wunschplan [0-9]{4}$' or alt_namen ? fr.register
                or exists (select 1 from umz_dok x where x.ziel = u.ziel and x.register_neu = fr.register and (x.ordner_id <> fr.ordner_id or x.register <> fr.register))) loop
    insert into public.kc_club_archiv_umzug (etappe, art, objekt_id, vorher) values (e, 'freigabe', f.id, jsonb_build_object('ordner_id', f.ordner_id, 'register', f.register)) on conflict do nothing;
    for g in select d.id from umz_dok x join public.kc_club_archiv_dokumente d on d.id = x.id
              where x.ordner_id = f.ordner_id and d.status = 'ok' and d.geloescht_am is null and (f.register is null or x.register = f.register) loop
      insert into public.kc_club_archiv_freigaben (ordner_id, dokument_id, an_person, an_gruppe, hochladen, bis, erstellt_von, erstellt_am)
        values (f.ziel, g.id, f.an_person, f.an_gruppe, false, f.bis, f.erstellt_von, f.erstellt_am) returning id into neu;
      insert into public.kc_club_archiv_umzug (etappe, art, objekt_id) values (e, 'freigabe_neu', neu);
    end loop;
    update public.kc_club_archiv_freigaben set beendet_am = now() where id = f.id;
  end loop;
  -- Freigaben einzelner Dokumente ziehen mit ihrem Dokument um
  insert into public.kc_club_archiv_umzug (etappe, art, objekt_id, vorher)
    select e, 'freigabe', fr.id, jsonb_build_object('ordner_id', fr.ordner_id, 'register', fr.register)
      from public.kc_club_archiv_freigaben fr join umz_ordner u on u.id = fr.ordner_id where u.ziel <> u.id and fr.dokument_id is not null and fr.beendet_am is null on conflict do nothing;
  update public.kc_club_archiv_freigaben fr set ordner_id = u.ziel from umz_ordner u where u.id = fr.ordner_id and u.ziel <> u.id and fr.dokument_id is not null and fr.beendet_am is null;

  -- 3. + 4. Register des Ziel-Ordners: die 6 festen, eigene Register (auch aus den übrigen Ordnern) vor „Sonstiges“
  update public.kc_club_archiv_ordner z set geaendert_am = now(), register =
      array_remove(fest, 'Sonstiges')
      || coalesce((select array_agg(r order by erst) from (
           select r, min(nr) as erst from (
             select x.r, row_number() over (order by o.jahr, o.id, x.i) as nr
               from umz_ordner u join public.kc_club_archiv_ordner o on o.id = u.id cross join lateral unnest(o.register) with ordinality as x(r, i) where u.ziel = z.id
             union all select d.register_neu, 1000000 from umz_dok d where d.ziel = z.id and d.register_neu is not null) a
            where not (r = any(fest)) and not (alt_namen ? r) and r !~ '^Wunschplan [0-9]{4}$' group by r) b), '{}')
      || array['Sonstiges']
   where z.id in (select ziel from umz_ordner);
  update public.kc_club_archiv_dokumente d
     set ordner_id = x.ziel, register = x.register_neu, geaendert_am = now(),
         -- lag der ganze alte Ordner im Papierkorb, der neue aber nicht: das Dokument bleibt im Papierkorb
         geloescht_am = case when x.ziel <> x.ordner_id then coalesce(x.geloescht_am, x.ordner_geloescht) else d.geloescht_am end
    from umz_dok x where x.id = d.id and (x.ziel <> x.ordner_id or x.register is distinct from x.register_neu);
  update public.kc_club_archiv_ordner o set geloescht_am = coalesce(o.geloescht_am, now()), geloescht_von = coalesce(o.geloescht_von, o.besitzer)
    from umz_ordner u where u.id = o.id and u.ziel <> u.id;

  -- Nachprüfung: gleiche Dokumente, gleiche Dateien, nichts im falschen Ordner – sonst wird alles zurückgerollt
  select count(*), md5(string_agg(id::text || ':' || coalesce(attachment_id::text, ''), ',' order by id)) into n_nach, p_nach from public.kc_club_archiv_dokumente;
  if n_vor <> n_nach or p_vor is distinct from p_nach then raise exception 'Umzug abgebrochen: Dokumente vorher % / nachher %', n_vor, n_nach; end if;
  if exists (select 1 from public.kc_club_archiv_dokumente d join umz_dok x on x.id = d.id join public.kc_club_archiv_ordner a on a.id = x.ordner_id
              join public.kc_club_archiv_ordner b on b.id = d.ordner_id where a.besitzer is distinct from b.besitzer) then raise exception 'Umzug abgebrochen: Dokument beim falschen Mitglied'; end if;
  if exists (select 1 from public.kc_club_archiv_ordner where besitzer is not null and geloescht_am is null group by besitzer having count(*) > 1) then raise exception 'Umzug abgebrochen: noch zwei Ordner'; end if;
end $m$;

-- 5.
drop index if exists public.kc_club_archiv_ordner_besitzer_jahr;
create unique index if not exists kc_club_archiv_ordner_besitzer on public.kc_club_archiv_ordner (besitzer) where besitzer is not null and geloescht_am is null;
