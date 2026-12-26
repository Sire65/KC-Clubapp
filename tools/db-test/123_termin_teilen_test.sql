-- KC-CLUB-TERMIN-TEILEN: Probelauf – nach der Migration in derselben Transaktion, bricht am Ende absichtlich ab (nichts bleibt).
-- Nutzt nur Personen-Kennungen und eine Gruppen-Kennung, liest keine Inhalte und legt eigene Test-Termine an.
do $$
declare a text; b text; c text; g uuid; t uuid; r uuid; n int; j jsonb; erg text := '';
  ok_fremd boolean := false; ok_doppelt boolean := false; ok_pruef boolean := false;
begin
  -- Besitzer a und Gruppenmitglied b (beide in Gruppe g), c nicht in der Gruppe
  select tp.thread_id, min(tp.person_id), max(tp.person_id) into g, a, b from public.kc_communication_thread_participants tp
    join public.kc_club_gruppen x on x.thread_id = tp.thread_id join public.kc_core_people p on p.person_id = tp.person_id and p.active
    group by tp.thread_id having count(distinct tp.person_id) >= 2 limit 1;
  select p.person_id into c from public.kc_core_people p where p.active and p.person_id not in (a, b)
    and not exists (select 1 from public.kc_communication_thread_participants tp where tp.thread_id = g and tp.person_id = p.person_id) limit 1;
  insert into public.kc_club_rollen (person_id, zugang) values (c, 'mitglied') on conflict (person_id) do update set zugang = 'mitglied', ist_admin = false;
  insert into public.kc_club_privattermine (person_id, titel, beginn, ende, erinnerung_min, startseite) values (a, 'Test', '2031-01-28 10:00Z', '2031-02-05 10:00Z', 60, true) returning id into t;
  insert into public.kc_club_privattermine (person_id, titel, beginn, wiederholung) values (a, 'Reihe', '2030-01-01 10:00Z', 'woechentlich') returning id into r;

  select count(*) into n from public.kc_club_privattermin_sicht(t); erg := erg || format('anfangs_privat=%s', n = 0);
  perform public.kc_club_privattermin_teilen(t, a, jsonb_build_array(jsonb_build_object('ziel', 'gruppe', 'id', g, 'recht', 'lesen')));
  erg := erg || format(' | gruppe_sieht=%s', exists (select 1 from public.kc_club_privattermin_sicht(t, b) where recht = 'lesen'));
  erg := erg || format(' | fremde_nicht=%s', not exists (select 1 from public.kc_club_privattermin_sicht(t, c)) and public.kc_club_privattermine_geteilt(c, null, null, t) = '[]'::jsonb);
  -- Gruppe lesen + einzeln schreiben = eine Zeile mit „schreiben“
  perform public.kc_club_privattermin_teilen(t, a, jsonb_build_array(jsonb_build_object('ziel', 'gruppe', 'id', g, 'recht', 'lesen'), jsonb_build_object('ziel', 'person', 'id', b, 'recht', 'schreiben')));
  select count(*) into n from public.kc_club_privattermin_sicht(t, b) where recht = 'schreiben';
  erg := erg || format(' | hoechstes_recht=%s', n = 1 and jsonb_array_length(public.kc_club_privattermine_geteilt(b, null, null, t)) = 1);
  j := public.kc_club_privattermine_geteilt(b, null, null, t) -> 0;
  erg := erg || format(' | ohne_erinnerung=%s', not (j ? 'erinnerung_min') and not (j ? 'startseite'));
  -- mehrtägig über den Monatswechsel: im Februar sichtbar, im März nicht
  erg := erg || format(' | monatswechsel=%s', jsonb_array_length(public.kc_club_privattermine_geteilt(b, '2031-02-01', '2031-02-28', t)) = 1
    and jsonb_array_length(public.kc_club_privattermine_geteilt(b, '2031-03-01', '2031-03-31', t)) = 0);
  perform public.kc_club_privattermin_teilen(r, a, jsonb_build_array(jsonb_build_object('ziel', 'person', 'id', b, 'recht', 'lesen')));
  erg := erg || format(' | reihe=%s', jsonb_array_length(public.kc_club_privattermine_geteilt(b, '2031-02-01', '2031-02-28', r)) = 1);
  erg := erg || format(' | besitzer_uebersicht=%s', jsonb_array_length(public.kc_club_privattermin_freigaben(a, t) -> t::text -> 'frei') = 2 and public.kc_club_privattermin_freigaben(b, t) = '{}'::jsonb);
  -- Gruppe verlassen → weg (nur noch über die Einzel-Freigabe), Freigabe entfernt → ganz weg
  perform public.kc_club_privattermin_teilen(t, a, jsonb_build_array(jsonb_build_object('ziel', 'gruppe', 'id', g, 'recht', 'lesen')));
  delete from public.kc_communication_thread_participants where thread_id = g and person_id = b;
  erg := erg || format(' | gruppe_verlassen=%s', not exists (select 1 from public.kc_club_privattermin_sicht(t, b)));
  -- alle: Mitglied ja, Aushilfe nein, nicht „gezielt“
  perform public.kc_club_privattermin_teilen(t, a, '[{"ziel":"alle","recht":"lesen"}]');
  erg := erg || format(' | alle_mitglied=%s', exists (select 1 from public.kc_club_privattermin_sicht(t, c) where not gezielt));
  update public.kc_club_rollen set zugang = 'aushilfe' where person_id = c;
  erg := erg || format(' | alle_ohne_aushilfe=%s', not exists (select 1 from public.kc_club_privattermin_sicht(t, c)));
  update public.kc_club_rollen set zugang = 'mitglied' where person_id = c;
  update public.kc_core_people set active = false where person_id = a;
  erg := erg || format(' | besitzer_weg=%s', not exists (select 1 from public.kc_club_privattermin_sicht(t)));
  update public.kc_core_people set active = true where person_id = a;
  begin perform public.kc_club_privattermin_teilen(t, b, '[]'); exception when raise_exception then ok_fremd := true; end;
  begin insert into public.kc_club_privattermin_freigabe (termin_id, ziel) values (t, 'alle'); exception when unique_violation then ok_doppelt := true; end;
  begin insert into public.kc_club_privattermin_freigabe (termin_id, ziel) values (t, 'person'); exception when check_violation then ok_pruef := true; end;
  erg := erg || format(' | nur_besitzer_teilt=%s | doppelt_verhindert=%s | ziel_geprueft=%s', ok_fremd, ok_doppelt, ok_pruef);
  perform public.kc_club_privattermin_teilen(t, a, '[]');
  erg := erg || format(' | wieder_privat=%s', not exists (select 1 from public.kc_club_privattermin_sicht(t)));
  delete from public.kc_club_privattermine where id = r;
  erg := erg || format(' | loeschen_raeumt_auf=%s', not exists (select 1 from public.kc_club_privattermin_freigabe where termin_id = r));
  erg := erg || format(' | rechte_nur_server=%s', not has_table_privilege('anon', 'public.kc_club_privattermin_freigabe', 'select') and not has_table_privilege('authenticated', 'public.kc_club_privattermin_freigabe', 'select')
    and has_table_privilege('service_role', 'public.kc_club_privattermin_freigabe', 'insert') and not has_function_privilege('authenticated', 'public.kc_club_privattermin_sicht(uuid, text)', 'execute')
    and not has_function_privilege('anon', 'public.kc_club_privattermine_geteilt(text, timestamptz, timestamptz, uuid)', 'execute')
    and (select relrowsecurity from pg_class where oid = 'public.kc_club_privattermin_freigabe'::regclass));
  raise exception 'TESTBERICHT %', erg;
end $$;
