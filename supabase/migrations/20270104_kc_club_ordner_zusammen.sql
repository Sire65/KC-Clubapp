-- KC-CLUB-ORDNER-EINFACH Etappe 2, Teil B (01.01.2027, Freigabe Hansi): Club-Ordner zusammenlegen – je Thema ein Ordner für alle Jahre.
-- Reihenfolge: 20270103_kc_club_archiv_jahr.sql → neuer Club-Server und App → diese Datei. Wiederholbar. Nur Zuordnung, keine Datei wird angefasst.
-- 1. Sicherung des alten Stands in kc_club_archiv_umzug (Etappe club-2).
-- 2. Jeder feste Ordner (Kennung wie FESTE_ORDNER im Server) bekommt Titel, Farbe und Register; aufgelöste Ordner (FRUEHERE_ORDNER) gehen darin auf.
--    Register nach der Liste unten. Unbekannte (selbst angelegte) Register behalten ihren Namen. „2026 › Checklisten“ → Register „Checklisten“, Jahr 2026.
-- 3. Zusammengelegt werden nur Ordner, die dieselben Leute sehen; sonst Abbruch. Ausnahme wie besprochen: die Preisliste aus „Rezepte“ (bisher alle) liegt
--    danach im Weihnachtsmarkt (nur Clubleitung). Mehr sichtbar wird nichts.
-- 4. Leere alte Ordner kommen in den Papierkorb (30 Tage), Dokumente nie.
-- 5. Index „Kennung + Jahr“ → „Kennung“ (nur lebende Ordner).
-- Persönliche Ordner (besitzer gesetzt) werden nicht berührt. Rückweg: supabase/rueckweg/20270104_kc_club_ordner_zusammen.sql

do $m$
declare
  e constant text := 'club-2';
  frueher constant jsonb := '{"admin":"personal","dienstplaene":"weihnachtsmarkt","schilder":"anleitungen","zeitungsartikel":"chronik"}';
  feste constant jsonb := '{
    "weihnachtsmarkt":{"titel":"Weihnachtsmarkt","farbe":2,"vorstand":true,"register":["Planung & Dienste","Checklisten","Verträge & Genehmigungen","Einkauf & Kasse","Preise & Werbung","Sonstiges"]},
    "fahrten":{"titel":"Feste & Fahrten","farbe":5,"vorstand":true,"register":["Planung","Buchungen","Teilnehmer","Sonstiges"]},
    "besprechungen":{"titel":"Sitzungen","farbe":7,"vorstand":true,"register":["Einladungen","Unterlagen","Protokolle","Sonstiges"]},
    "vertraege":{"titel":"Verträge & Finanzen","farbe":6,"vorstand":true,"register":["Satzung & Recht","Verträge","Versicherungen","Kasse","Sonstiges"]},
    "personal":{"titel":"Mitglieder","farbe":3,"vorstand":true,"register":["Meldungen","Ausleihe","Freud & Leid","Sicherheit","Sonstiges"]},
    "anleitungen":{"titel":"Anleitungen & Vorlagen","farbe":8,"vorstand":true,"register":["Geräte","App & Anmelden","Schilder","Sonstiges"]},
    "chronik":{"titel":"Chronik & Presse","farbe":4,"vorstand":false,"register":["Geschichte","Feste & Ehrungen","In Gedenken","Zeitungsartikel","Sonstiges"]},
    "protokolle":{"titel":"Protokolle","farbe":2,"vorstand":false,"register":["Protokolle","Vorschläge","Sonstiges"]}}';
  -- alte Kennung → altes Register (ohne Jahr) → neues Register
  neue_namen constant jsonb := '{
    "weihnachtsmarkt":{"Verträge":"Verträge & Genehmigungen","Genehmigungen":"Verträge & Genehmigungen","Fotos & Presse":"Preise & Werbung"},
    "dienstplaene":{"Wünsche":"Planung & Dienste","Gesamtplan":"Planung & Dienste","Sonstiges":"Planung & Dienste"},
    "fahrten":{"Kreuzfahrt":"Planung"},
    "besprechungen":{"Entwürfe":"Unterlagen"},
    "vertraege":{"Vereinsverträge":"Verträge","Miete & Räume":"Verträge","Lieferanten":"Verträge"},
    "admin":{"Sicherheitscheck":"Sicherheit"},
    "anleitungen":{"Maschinen":"Geräte","Push & E-Mail":"App & Anmelden","Installieren":"App & Anmelden","Link & Anmelden":"App & Anmelden"},
    "schilder":{"Preislisten":"Preise & Werbung","Hinweise":"Schilder","Öffnungszeiten":"Schilder","Sonstiges":"Schilder"},
    "chronik":{"Gründung":"Geschichte","Rekorde & Höhepunkte":"Geschichte","Mitglieder im Wandel":"Geschichte","Presse":"Zeitungsartikel","Feste & Jubiläen":"Feste & Ehrungen","Ehrungen & Urkunden":"Feste & Ehrungen"},
    "zeitungsartikel":{"Köcheclub in der Presse":"Zeitungsartikel","Sonstiges":"Zeitungsartikel"}}';
  n_vor bigint; n_nach bigint; p_vor text; p_nach text; k text; f jsonb; markt uuid;
begin
  lock table public.kc_club_archiv_ordner, public.kc_club_archiv_dokumente in share row exclusive mode;
  select count(*), md5(string_agg(id::text || ':' || coalesce(attachment_id::text, ''), ',' order by id)) into n_vor, p_vor from public.kc_club_archiv_dokumente;

  -- alte Kennung je lebendem Club-Ordner (Chronik, „Veranstaltungen & Fahrten“ und „Rezepte“ hatten noch keine)
  create temp table zus_ordner on commit drop as
    select o.id, o.nur_vorstand, o.jahr, o.erstellt_am, a.alt, coalesce(frueher ->> a.alt, a.alt) as neu, null::uuid as ziel
      from public.kc_club_archiv_ordner o
      cross join lateral (select case when o.kennung is not null then o.kennung when o.art = 'chronik' then 'chronik'
        when o.titel = 'Veranstaltungen & Fahrten' then 'fahrten' when o.titel = 'Rezepte' then 'rezepte' end as alt) a
     where o.besitzer is null and o.geloescht_am is null and a.alt is not null and (a.alt = 'rezepte' or feste ? coalesce(frueher ->> a.alt, a.alt));
  update zus_ordner z set ziel = (select y.id from zus_ordner y where y.neu = z.neu order by (y.alt = y.neu) desc, y.jahr, y.erstellt_am, y.id limit 1) where z.alt <> 'rezepte';
  select ziel into markt from zus_ordner where neu = 'weihnachtsmarkt' limit 1;
  if exists (select 1 from zus_ordner a join zus_ordner b on b.id = a.ziel where a.nur_vorstand <> b.nur_vorstand) then raise exception 'Umzug abgebrochen: Ordner mit verschiedener Sichtbarkeit'; end if;

  create temp table zus_dok on commit drop as
    select d.id, d.ordner_id, d.register, z.alt, t.reg as ohne_jahr, t.j as jahr_neu,
           coalesce(neue_namen -> z.alt ->> t.reg, t.reg) as register_neu, z.ziel
      from public.kc_club_archiv_dokumente d join zus_ordner z on z.id = d.ordner_id
      cross join lateral (select case when d.register ~ '^[0-9]{4} › ' then substr(d.register, 8) else coalesce(d.register, 'Sonstiges') end as reg,
        case when d.register ~ '^[0-9]{4} › ' then left(d.register, 4)::smallint when z.alt = 'dienstplaene' then z.jahr end as j) t;
  -- Preislisten gehören alle in den Weihnachtsmarkt (auch aus „Schilder“ und „Rezepte“); der Rest von „Rezepte“ bleibt, wo er ist
  update zus_dok x set ziel = markt, register_neu = 'Preise & Werbung' from public.kc_club_archiv_dokumente d
   where d.id = x.id and markt is not null and ((x.alt = 'schilder' and x.ohne_jahr = 'Preislisten') or (x.alt in ('rezepte', 'weihnachtsmarkt') and d.titel ~* 'preisliste'));
  delete from zus_dok where ziel is null;

  -- 1. Sicherung (ein zweiter Lauf überschreibt den ersten Stand nicht)
  insert into public.kc_club_archiv_umzug (etappe, art, objekt_id, vorher)
    select e, 'ordner', o.id, jsonb_build_object('kennung', o.kennung, 'titel', o.titel, 'farbe', o.farbe, 'register', to_jsonb(o.register), 'geloescht_am', o.geloescht_am, 'geloescht_von', o.geloescht_von)
      from public.kc_club_archiv_ordner o join zus_ordner z on z.id = o.id on conflict do nothing;
  insert into public.kc_club_archiv_umzug (etappe, art, objekt_id, vorher)
    select e, 'dokument', d.id, jsonb_build_object('ordner_id', d.ordner_id, 'register', d.register, 'jahr', d.jahr, 'stichworte', to_jsonb(d.stichworte))
      from public.kc_club_archiv_dokumente d join zus_dok x on x.id = d.id
     where x.ziel <> d.ordner_id or d.register is distinct from x.register_neu or (x.jahr_neu is not null and d.jahr is null) on conflict do nothing;

  -- 2. Ordner: erst die Kennungen der aufgelösten freigeben, dann die festen einrichten
  update public.kc_club_archiv_dokumente d set ordner_id = x.ziel, register = x.register_neu, jahr = coalesce(d.jahr, x.jahr_neu), geaendert_am = now(),
         stichworte = case when x.alt = 'fahrten' and x.ohne_jahr = 'Kreuzfahrt' and not ('Kreuzfahrt' = any(coalesce(d.stichworte, '{}'))) then coalesce(d.stichworte, '{}') || 'Kreuzfahrt'::text else d.stichworte end
    from zus_dok x where x.id = d.id and (x.ziel <> d.ordner_id or d.register is distinct from x.register_neu or (x.jahr_neu is not null and d.jahr is null));
  -- 4. aufgelöste Ordner in den Papierkorb – nur, wenn nichts mehr darin liegt
  update public.kc_club_archiv_ordner o set geloescht_am = now(), geloescht_von = o.erstellt_von
    from zus_ordner z where z.id = o.id and z.id is distinct from z.ziel and not exists (select 1 from public.kc_club_archiv_dokumente d where d.ordner_id = o.id);
  for k, f in select * from jsonb_each(feste) loop
    update public.kc_club_archiv_ordner o set kennung = k, titel = f ->> 'titel', farbe = (f ->> 'farbe')::smallint, geaendert_am = now(), register =
        array(select r from jsonb_array_elements_text(f -> 'register') with ordinality t(r, i) where r <> 'Sonstiges' order by i)
        || coalesce((select array_agg(r order by r) from (
             select distinct coalesce(neue_namen -> z.alt ->> r0, r0) as r
               from zus_ordner z join public.kc_club_archiv_ordner y on y.id = z.id cross join lateral unnest(y.register) as u(r1)
               cross join lateral (select case when r1 ~ '^[0-9]{4} › ' then substr(r1, 8) else r1 end as r0) t where z.ziel = o.id
             union select d.register from public.kc_club_archiv_dokumente d where d.ordner_id = o.id and d.register is not null) a
            where not (f -> 'register' ? r) and r <> 'Preise & Werbung' and r <> 'Sonstiges'), '{}')
        || array['Sonstiges']
     where o.id = (select ziel from zus_ordner where neu = k and ziel is not null limit 1);
  end loop;

  -- Nachprüfung: gleiche Dokumente, gleiche Dateien, nichts mehr sichtbar als vorher, jedes Register gibt es, je Kennung ein Ordner – sonst wird alles zurückgerollt
  select count(*), md5(string_agg(id::text || ':' || coalesce(attachment_id::text, ''), ',' order by id)) into n_nach, p_nach from public.kc_club_archiv_dokumente;
  if n_vor <> n_nach or p_vor is distinct from p_nach then raise exception 'Umzug abgebrochen: Dokumente vorher % / nachher %', n_vor, n_nach; end if;
  if exists (select 1 from zus_dok x join public.kc_club_archiv_dokumente d on d.id = x.id join public.kc_club_archiv_ordner a on a.id = x.ordner_id join public.kc_club_archiv_ordner b on b.id = d.ordner_id
              where b.besitzer is not null or b.geloescht_am is not null or (a.nur_vorstand and not b.nur_vorstand) or (b.nur_vorstand and not a.nur_vorstand and x.alt <> 'rezepte')) then
    raise exception 'Umzug abgebrochen: Dokument am falschen Platz oder anders sichtbar'; end if;
  if exists (select 1 from public.kc_club_archiv_dokumente d join public.kc_club_archiv_ordner o on o.id = d.ordner_id join zus_ordner z on z.ziel = o.id where not (d.register = any(o.register))) then
    raise exception 'Umzug abgebrochen: Register fehlt im Ordner'; end if;
  if exists (select 1 from public.kc_club_archiv_ordner where kennung is not null and geloescht_am is null group by kennung having count(*) > 1) then raise exception 'Umzug abgebrochen: Kennung doppelt'; end if;
end $m$;

-- 5.
drop index if exists public.kc_club_archiv_ordner_kennung;
create unique index if not exists kc_club_archiv_ordner_kennung_eins on public.kc_club_archiv_ordner (kennung) where kennung is not null and geloescht_am is null;
