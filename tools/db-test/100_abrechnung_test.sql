-- KC-CLUB-AUFWAND-ABSCHLUSS: Festschreiben, Auszahlen, Storno, Doppelt-Sperre. Nur auf einer leeren lokalen Datenbank mit Nachbau der Tabellen (nie echte Daten).
-- Läuft als service_role; jede Abweichung bricht ab. Ende: „ERGEBNIS: GRÜN“.
insert into kc_core_people(person_id) values ('T1'), ('T2') on conflict do nothing;
insert into kc_club_aufwand_satz(event_id, satz, erstellt_von) values ('KC-WM-2026', 8, 'A');
insert into kc_club_erstattung(id, person_id, positionen, summe, status, vorschuss) values
 ('a0000000-0000-4000-8000-000000000001', 'T1', '[]', 50, 'eingereicht', 0), ('a0000000-0000-4000-8000-000000000002', 'T1', '[]', 15.5, 'erstattet', 0), ('a0000000-0000-4000-8000-000000000003', 'T1', '[]', 9, 'eingereicht', 0);
insert into kc_club_vorschuss(id, person_id, event_id, betrag, datum, art, erstellt_von) values ('b0000000-0000-4000-8000-000000000001', 'T1', 'KC-WM-2026', 20, '2026-12-04', 'bar', 'A');
set role service_role;
do $$
declare p jsonb := '{"id":"c0000000-0000-4000-8000-000000000001","event_id":"KC-WM-2026","person_id":"T1","satz":8,"blatt":{"x":1},"auszahlung":100,"von":"A",
  "antraege":[{"id":"a0000000-0000-4000-8000-000000000001","status":"eingereicht","summe":50,"vorschuss":0},{"id":"a0000000-0000-4000-8000-000000000002","status":"erstattet","summe":15.5,"vorschuss":0}],"vorschuesse":[{"id":"b0000000-0000-4000-8000-000000000001","betrag":20}]}';
  r jsonb; c uuid := 'c0000000-0000-4000-8000-000000000001'; s text; f text;
  bef text[] := array['update kc_club_erstattung set status=case status when ''eingereicht'' then ''erstattet'' else ''eingereicht'' end where id=''a0000000-0000-4000-8000-000000000001''', 'update kc_club_erstattung set status=''abgelehnt'' where id=''a0000000-0000-4000-8000-000000000001''',
    'update kc_club_erstattung set summe=99 where id=''a0000000-0000-4000-8000-000000000001''', 'delete from kc_club_erstattung where id=''a0000000-0000-4000-8000-000000000001''',
    'update kc_club_vorschuss set storno_am=now(), storno_von=''A'', storno_grund=''x''', 'insert into kc_club_vorschuss(id,person_id,event_id,betrag,datum,art,erstellt_von) values (gen_random_uuid(),''T1'',''KC-WM-2026'',5,''2026-12-05'',''bar'',''A'')',
    'update kc_club_abrechnung set auszahlung=1', 'update kc_club_abrechnung set blatt=''{}'''];
begin
  -- veraltete Zahlen werden abgelehnt
  r := kc_club_abrechnung_festschreiben(jsonb_set(p, '{satz}', '9')); assert r->>'grund' = 'geaendert', 'Satz veraltet';
  r := kc_club_abrechnung_festschreiben(jsonb_set(p, '{antraege,0,summe}', '51')); assert r->>'grund' = 'geaendert', 'Summe veraltet';
  r := kc_club_abrechnung_festschreiben(jsonb_set(p, '{antraege,0,status}', '"erstattet"')); assert r->>'grund' = 'geaendert', 'Stand veraltet';
  r := kc_club_abrechnung_festschreiben(jsonb_set(p, '{vorschuesse}', '[]')); assert r->>'grund' = 'geaendert', 'Vorschuss fehlt';
  assert (select count(*) from kc_club_abrechnung) = 0;
  r := kc_club_abrechnung_festschreiben(p); assert r->>'nummer' = 'AE-2026-001', r::text;
  r := kc_club_abrechnung_festschreiben(p); assert (r->>'schon')::boolean, 'doppelt getippt';
  r := kc_club_abrechnung_festschreiben(jsonb_set(p, '{id}', '"c0000000-0000-4000-8000-000000000009"')); assert r->>'grund' = 'vorhanden', 'zweite Abrechnung derselben Person';
  -- Doppelt-Sperre, vor und nach der Auszahlung
  for i in 1..2 loop
    foreach s in array bef loop
      f := null; begin execute s; exception when sqlstate 'KC010' then f := 'gesperrt'; end;
      assert f = 'gesperrt', 'nicht gesperrt: ' || s;
    end loop;
    update kc_club_erstattung set positionen = '[{"beleg_status":"erhalten"}]', versand = '{}' where id = 'a0000000-0000-4000-8000-000000000001'; -- Beleg vermerken bleibt möglich
    update kc_club_erstattung set status = status where id = 'a0000000-0000-4000-8000-000000000003'; -- Antrag außerhalb bleibt frei
    if i = 1 then
      r := kc_club_abrechnung_auszahlen(c, 'bar', '2026-12-31', 'A'); assert (r->>'ok')::boolean and (r->>'antraege')::int = 1, r::text;
      assert (select status || ausgezahlt || antwort || (erledigt_am at time zone 'Europe/Berlin')::date from kc_club_erstattung where id = 'a0000000-0000-4000-8000-000000000001') = 'erstattetbarAusgezahlt mit Abrechnung AE-2026-0012026-12-31', 'Antrag erstattet';
      r := kc_club_abrechnung_auszahlen(c, 'bar', '2026-12-31', 'A'); assert (r->>'schon')::boolean, 'zweimal getippt';
      r := kc_club_abrechnung_auszahlen(c, 'ueberweisung', '2026-12-31', 'A'); assert r->>'grund' = 'ausgezahlt', 'nicht zweimal auszahlen';
    end if;
  end loop;
  -- Storno nimmt nur die von der Auszahlung gesetzten Anträge zurück, die Nummer bleibt vergeben
  r := kc_club_abrechnung_stornieren(c, 'Irrtum', 'A'); assert (r->>'war_ausgezahlt')::boolean, r::text;
  assert (select string_agg(status, ',' order by id) from kc_club_erstattung) = 'eingereicht,erstattet,eingereicht', 'Storno';
  assert (kc_club_abrechnung_stornieren(c, 'x', 'A'))->>'grund' = 'weg'; assert (kc_club_abrechnung_auszahlen(c, 'bar', '2026-12-31', 'A'))->>'grund' = 'weg';
  update kc_club_vorschuss set storno_am = now(), storno_von = 'A', storno_grund = 'x'; -- wieder frei
  r := kc_club_abrechnung_festschreiben(p || '{"id":"c0000000-0000-4000-8000-000000000002","vorschuesse":[]}'); assert r->>'nummer' = 'AE-2026-002', r::text;
  r := kc_club_abrechnung_festschreiben(p || '{"id":"c0000000-0000-4000-8000-000000000003","person_id":"T2","antraege":[],"vorschuesse":[]}'); assert r->>'nummer' = 'AE-2026-003', r::text;
  raise notice 'ERGEBNIS: GRÜN';
end $$;
reset role;
