-- KC-CLUB-ABSTIMMUNG-ZEITPUNKT: Probelauf in Supabase – nach der Migration 20261221_kc_club_abstimmung_zeitpunkt.sql in derselben
-- Transaktion, bricht am Ende absichtlich ab (nichts bleibt). Ersteller: erste aktive Person aus kc_core_people (nur gelesen).
do $$
declare p text; a uuid; offen_sieht boolean; faellig_vorher boolean; faellig_nachher boolean; frei int; bedingung boolean; falsch text := 'nein';
begin
  select person_id into p from public.kc_core_people where active order by person_id limit 1;
  insert into public.kc_club_vorschlaege (art, titel, optionen, erstellt_von, status, sichtbar_ab, freigabe_push)
  values ('abstimmung', 'Test geplant', array['Ja', 'Nein'], p, 'geplant', now() + interval '1 hour', true) returning id into a;
  -- wie die Startseite/Zähler: nur status = 'offen'
  select exists (select 1 from public.kc_club_vorschlaege where status = 'offen' and id = a) into offen_sieht;
  -- Bedingung des Minuten-Zeitplans
  select exists (select 1 from public.kc_club_vorschlaege where status = 'geplant' and sichtbar_ab <= now()) into faellig_vorher;
  update public.kc_club_vorschlaege set sichtbar_ab = now() - interval '1 minute' where id = a;
  select exists (select 1 from public.kc_club_vorschlaege where status = 'geplant' and sichtbar_ab <= now()) into faellig_nachher;
  -- Freischalten wie der Server (nur aus „geplant“, nur einmal)
  update public.kc_club_vorschlaege set status = 'offen', sichtbar_ab = now(), freigabe_push = false where id = a and status = 'geplant';
  get diagnostics frei = row_count;
  update public.kc_club_vorschlaege set status = 'offen' where id = a and status = 'geplant';
  select position('kc_club_vorschlaege' in coalesce((select string_agg(command, ' ') from cron.job where jobname in ('kc-club-geplant-minute', 'kc-club-abstimmung-freigabe')), '')) > 0 into bedingung;
  -- „geplant“ nur für Abstimmungen mit Zeitpunkt
  begin insert into public.kc_club_vorschlaege (art, titel, erstellt_von, status) values ('thema', 'Test falsch', p, 'geplant'); exception when check_violation then falsch := 'abgewiesen'; end;
  raise exception 'TESTBERICHT offen_sieht_geplant=% | faellig_vorher=% | faellig_nachher=% | freigeschaltet=% | zeitplan=% | thema_geplant=%',
    offen_sieht, faellig_vorher, faellig_nachher, frei, bedingung, falsch;
end $$;
