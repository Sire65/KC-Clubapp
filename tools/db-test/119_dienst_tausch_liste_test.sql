-- KC-CLUB-DIENST-TAUSCH-DP (4.5.0): Probelauf in Supabase – nach der Migration 20261204_kc_dp_dienst_tausch_liste.sql in derselben
-- Transaktion, bricht am Ende absichtlich ab (nichts bleibt). Ausgedachte Testkonten/-personen KC-P-ZZTEST119*, Tage im Jahr 2099 – keine Echtdaten.
do $$
declare u_planer uuid := '00000000-0000-4119-8000-000000000001'; u_mitglied uuid := '00000000-0000-4119-8000-000000000002';
  u_fremd uuid := '00000000-0000-4119-8000-000000000003'; t0 timestamptz := '2099-01-10 15:00:00+00';
  v_ohne text; v_fremd text; v_lang text; v_planer jsonb; v_mitglied jsonb; v_anon boolean;
begin
  insert into auth.users (id, aud, role, email) values (u_planer, 'authenticated', 'authenticated', 'zztest119-planer@example.invalid'),
    (u_mitglied, 'authenticated', 'authenticated', 'zztest119-mitglied@example.invalid'), (u_fremd, 'authenticated', 'authenticated', 'zztest119-fremd@example.invalid');
  insert into public.kc_dp_memberships (org_id, user_id, role, active, person_id) values ('KC_WERNE', u_planer, 'planner', true, 'KC-P-ZZTEST119P'),
    ('KC_WERNE', u_mitglied, 'member', true, 'KC-P-ZZTEST119B');
  insert into public.kc_club_dienst_tausch (dienst_ref, work_date, start_zeit, ende_zeit, bereich, von_person, status, an_person, probe) values
    ('ZZTEST119-S1', '2099-01-10', t0, t0 + interval '4 hours', 'Küche', 'KC-P-ZZTEST119A', 'bestaetigt', 'KC-P-ZZTEST119B', false),
    ('ZZTEST119-S2', '2099-01-11', t0 + interval '1 day', t0 + interval '1 day 4 hours', 'Verkauf', 'KC-P-ZZTEST119A', 'offen', null, false),
    ('ZZTEST119-S3', '2099-01-12', t0 + interval '2 days', t0 + interval '2 days 4 hours', 'Probe', 'KC-P-ZZTEST119P', 'offen', null, true);
  -- 1. ohne Anmeldung → Fehler
  perform set_config('request.jwt.claims', '', true); perform set_config('request.jwt.claim.sub', '', true);
  begin perform public.kc_dp_dienst_tausch_liste('KC_WERNE', '2099-01-01', '2099-01-31'); v_ohne := 'durch'; exception when others then v_ohne := 'abgewiesen'; end;
  -- 2. angemeldet, aber ohne DP-Mitgliedschaft → Fehler
  perform set_config('request.jwt.claims', json_build_object('sub', u_fremd, 'role', 'authenticated')::text, true); perform set_config('request.jwt.claim.sub', u_fremd::text, true);
  begin perform public.kc_dp_dienst_tausch_liste('KC_WERNE', '2099-01-01', '2099-01-31'); v_fremd := 'durch'; exception when others then v_fremd := 'abgewiesen'; end;
  -- 3. Planer: beide echten Angebote, kein Probe-Angebot; Zeitraum über 400 Tage → Fehler
  perform set_config('request.jwt.claims', json_build_object('sub', u_planer, 'role', 'authenticated')::text, true); perform set_config('request.jwt.claim.sub', u_planer::text, true);
  v_planer := public.kc_dp_dienst_tausch_liste('KC_WERNE', '2099-01-01', '2099-01-31');
  begin perform public.kc_dp_dienst_tausch_liste('KC_WERNE', '2099-01-01', '2100-12-31'); v_lang := 'durch'; exception when others then v_lang := 'abgewiesen'; end;
  -- 4. Mitglied: nur Angebote, an denen es beteiligt ist (hier die Übernahme S1)
  perform set_config('request.jwt.claims', json_build_object('sub', u_mitglied, 'role', 'authenticated')::text, true); perform set_config('request.jwt.claim.sub', u_mitglied::text, true);
  v_mitglied := public.kc_dp_dienst_tausch_liste('KC_WERNE', '2099-01-01', '2099-01-31');
  -- 5. anon darf die Funktion nicht ausführen
  v_anon := has_function_privilege('anon', 'public.kc_dp_dienst_tausch_liste(text, date, date)', 'execute');
  raise exception 'TESTBERICHT ohne_anmeldung=% | ohne_mitgliedschaft=% | zeitraum_zu_lang=% | planer=% | planer_ohne_probe=% | mitglied=% | anon_darf=% | im_register=%',
    v_ohne, v_fremd, v_lang, (select string_agg(x->>'dienst_ref' || ':' || (x->>'status'), ',' order by x->>'dienst_ref') from jsonb_array_elements(v_planer) x),
    not exists (select 1 from jsonb_array_elements(v_planer) x where x->>'dienst_ref' = 'ZZTEST119-S3'),
    (select string_agg(x->>'dienst_ref' || '>' || coalesce(x->>'an_person', '-'), ',') from jsonb_array_elements(v_mitglied) x), v_anon,
    exists (select 1 from public.kc_security_reviewed_exceptions r where r.object_name = 'kc_dp_dienst_tausch_liste' and r.active);
end $$;
