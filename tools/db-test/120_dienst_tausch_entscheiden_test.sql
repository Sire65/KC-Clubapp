-- KC-CLUB-DIENST-TAUSCH-DP3-ENTSCHEIDEN (4.5.0): Probelauf in Supabase – nach der Migration 20261204_kc_dp_dienst_tausch_entscheiden.sql in derselben
-- Transaktion, bricht am Ende absichtlich ab (nichts bleibt). Ausgedachte Testkonten/-personen KC-P-ZZTEST120*, Tage im Jahr 2099 – keine Echtdaten.
do $$
declare u_planer uuid := '00000000-0000-4120-8000-000000000001'; u_mitglied uuid := '00000000-0000-4120-8000-000000000002';
  t0 timestamptz := '2099-01-10 15:00:00+00'; i_ueb uuid; i_offen uuid; i_probe uuid; i_alt uuid;
  v_ohne text; v_mitglied text; v_offen_best text; v_probe text; v_alt text; v_doppelt text; v_falsch text; r jsonb; r2 jsonb; v_anon boolean;
begin
  insert into auth.users (id, aud, role, email) values (u_planer, 'authenticated', 'authenticated', 'zztest120-planer@example.invalid'),
    (u_mitglied, 'authenticated', 'authenticated', 'zztest120-mitglied@example.invalid');
  insert into public.kc_dp_memberships (org_id, user_id, role, active, person_id) values ('KC_WERNE', u_planer, 'planner', true, 'KC-P-ZZTEST120P'),
    ('KC_WERNE', u_mitglied, 'member', true, 'KC-P-ZZTEST120B');
  insert into public.kc_club_dienst_tausch (dienst_ref, work_date, start_zeit, ende_zeit, bereich, von_person, status, an_person, probe) values
    ('ZZTEST120-S1', '2099-01-10', t0, t0 + interval '4 hours', 'Küche', 'KC-P-ZZTEST120A', 'uebernommen', 'KC-P-ZZTEST120B', false) returning id into i_ueb;
  insert into public.kc_club_dienst_tausch (dienst_ref, work_date, start_zeit, ende_zeit, bereich, von_person, status, probe) values
    ('ZZTEST120-S2', '2099-01-11', t0 + interval '1 day', t0 + interval '1 day 4 hours', 'Verkauf', 'KC-P-ZZTEST120A', 'offen', false) returning id into i_offen;
  insert into public.kc_club_dienst_tausch (dienst_ref, work_date, start_zeit, ende_zeit, bereich, von_person, status, an_person, probe) values
    ('ZZTEST120-S3', '2099-01-12', t0 + interval '2 days', t0 + interval '2 days 4 hours', 'Probe', 'KC-P-ZZTEST120A', 'uebernommen', 'KC-P-ZZTEST120B', true) returning id into i_probe;
  insert into public.kc_club_dienst_tausch (dienst_ref, work_date, start_zeit, ende_zeit, bereich, von_person, status, an_person, probe) values
    ('ZZTEST120-S4', '2000-01-10', '2000-01-10 15:00+00', '2000-01-10 19:00+00', 'Küche', 'KC-P-ZZTEST120A', 'uebernommen', 'KC-P-ZZTEST120B', false) returning id into i_alt;
  -- 1. ohne Anmeldung → Fehler
  perform set_config('request.jwt.claims', '', true); perform set_config('request.jwt.claim.sub', '', true);
  begin perform public.kc_dp_dienst_tausch_entscheiden('KC_WERNE', i_ueb, 'bestaetigen'); v_ohne := 'durch'; exception when others then v_ohne := 'abgewiesen'; end;
  -- 2. Mitglied ohne Planerrolle → Fehler
  perform set_config('request.jwt.claims', json_build_object('sub', u_mitglied, 'role', 'authenticated')::text, true); perform set_config('request.jwt.claim.sub', u_mitglied::text, true);
  begin perform public.kc_dp_dienst_tausch_entscheiden('KC_WERNE', i_ueb, 'bestaetigen'); v_mitglied := 'durch'; exception when others then v_mitglied := 'abgewiesen'; end;
  -- 3. Planer: offenes Angebot bestätigen → Fehler; Probe → nicht gefunden; vorbei → Fehler; falsche Aktion → Fehler
  perform set_config('request.jwt.claims', json_build_object('sub', u_planer, 'role', 'authenticated')::text, true); perform set_config('request.jwt.claim.sub', u_planer::text, true);
  begin perform public.kc_dp_dienst_tausch_entscheiden('KC_WERNE', i_offen, 'bestaetigen'); v_offen_best := 'durch'; exception when others then v_offen_best := 'abgewiesen'; end;
  begin perform public.kc_dp_dienst_tausch_entscheiden('KC_WERNE', i_probe, 'bestaetigen'); v_probe := 'durch'; exception when others then v_probe := 'abgewiesen'; end;
  begin perform public.kc_dp_dienst_tausch_entscheiden('KC_WERNE', i_alt, 'bestaetigen'); v_alt := 'durch'; exception when others then v_alt := 'abgewiesen'; end;
  begin perform public.kc_dp_dienst_tausch_entscheiden('KC_WERNE', i_ueb, 'loeschen'); v_falsch := 'durch'; exception when others then v_falsch := 'abgewiesen'; end;
  -- 4. Planer bestätigt die Übernahme; zweites Bestätigen → Fehler; offenes Angebot ablehnen mit Grund
  r := public.kc_dp_dienst_tausch_entscheiden('KC_WERNE', i_ueb, 'bestaetigen');
  begin perform public.kc_dp_dienst_tausch_entscheiden('KC_WERNE', i_ueb, 'bestaetigen'); v_doppelt := 'durch'; exception when others then v_doppelt := 'abgewiesen'; end;
  r2 := public.kc_dp_dienst_tausch_entscheiden('KC_WERNE', i_offen, 'ablehnen', '  Bereich voll  ');
  v_anon := has_function_privilege('anon', 'public.kc_dp_dienst_tausch_entscheiden(text, uuid, text, text)', 'execute');
  raise exception 'TESTBERICHT ohne_anmeldung=% | ohne_planerrolle=% | offen_bestaetigen=% | probe=% | vorbei=% | falsche_aktion=% | bestaetigt=% | zeile=% | doppelt=% | abgelehnt=% | zu_melden=% | anon_darf=% | im_register=%',
    v_ohne, v_mitglied, v_offen_best, v_probe, v_alt, v_falsch, r->>'status',
    (select t.status || '/' || t.entschieden_von || '/' || t.entschieden_quelle || '/' || coalesce(t.gemeldet_am::text, 'offen') from public.kc_club_dienst_tausch t where t.id = i_ueb),
    v_doppelt, (select t.status || '/' || t.grund from public.kc_club_dienst_tausch t where t.id = i_offen),
    (select count(*) from public.kc_club_dienst_tausch t where t.entschieden_quelle = 'dp3' and t.gemeldet_am is null and t.dienst_ref like 'ZZTEST120-%'), v_anon,
    exists (select 1 from public.kc_security_reviewed_exceptions x where x.object_name = 'kc_dp_dienst_tausch_entscheiden' and x.active);
end $$;
