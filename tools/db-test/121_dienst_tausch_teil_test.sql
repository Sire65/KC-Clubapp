-- KC-CLUB-DIENST-TAUSCH-TEIL (4.7.0): Probelauf in Supabase – nach der Migration 20261204_kc_dp_dienst_tausch_teil.sql in derselben Transaktion,
-- bricht am Ende absichtlich ab (nichts bleibt). Ausgedachte Testkonten/-personen KC-P-ZZTEST121*, Tage im Jahr 2099 – keine Echtdaten.
do $$
declare u_planer uuid := '00000000-0000-4121-8000-000000000001'; t0 timestamptz := '2099-01-10 12:00:00+00'; i_teil uuid;
  v_zwei text; v_doppelt text; v_liste jsonb; v_alt boolean; v_neu boolean;
begin
  insert into auth.users (id, aud, role, email) values (u_planer, 'authenticated', 'authenticated', 'zztest121-planer@example.invalid');
  insert into public.kc_dp_memberships (org_id, user_id, role, active, person_id) values ('KC_WERNE', u_planer, 'planner', true, 'KC-P-ZZTEST121P');
  -- 1. ein Dienst in Teile: übernommener Teil + zwei offene Reste desselben Dienstes gleichzeitig aktiv
  insert into public.kc_club_dienst_tausch (dienst_ref, work_date, start_zeit, ende_zeit, bereich, von_person, status, an_person, teil) values
    ('ZZTEST121-S1', '2099-01-10', t0 + interval '1 hour', t0 + interval '3 hours', 'Hinten', 'KC-P-ZZTEST121A', 'uebernommen', 'KC-P-ZZTEST121B', true) returning id into i_teil;
  begin
    insert into public.kc_club_dienst_tausch (dienst_ref, work_date, start_zeit, ende_zeit, bereich, von_person, status, teil, teil_von) values
      ('ZZTEST121-S1', '2099-01-10', t0, t0 + interval '1 hour', 'Hinten', 'KC-P-ZZTEST121A', 'offen', true, i_teil),
      ('ZZTEST121-S1', '2099-01-10', t0 + interval '3 hours', t0 + interval '5 hours', 'Hinten', 'KC-P-ZZTEST121A', 'offen', true, i_teil);
    v_zwei := 'erlaubt';
  exception when others then v_zwei := 'abgewiesen'; end;
  -- 2. dasselbe Stück doppelt aktiv → abgewiesen
  begin
    insert into public.kc_club_dienst_tausch (dienst_ref, work_date, start_zeit, ende_zeit, von_person, status) values
      ('ZZTEST121-S1', '2099-01-10', t0, t0 + interval '1 hour', 'KC-P-ZZTEST121A', 'offen');
    v_doppelt := 'durch';
  exception when others then v_doppelt := 'abgewiesen'; end;
  -- 3. DP3-Liste liefert teil/teil_von
  perform set_config('request.jwt.claims', json_build_object('sub', u_planer, 'role', 'authenticated')::text, true); perform set_config('request.jwt.claim.sub', u_planer::text, true);
  v_liste := public.kc_dp_dienst_tausch_liste('KC_WERNE', '2099-01-01', '2099-01-31');
  v_alt := to_regclass('public.kc_club_dienst_tausch_aktiv') is not null; v_neu := to_regclass('public.kc_club_dienst_tausch_aktiv_zeit') is not null;
  raise exception 'TESTBERICHT zwei_reste=% | doppelt=% | liste=% | teil_von=% | alter_index=% | neuer_index=% | spalte_erinnert=%',
    v_zwei, v_doppelt,
    (select string_agg(to_char((x->>'start_zeit')::timestamptz at time zone 'UTC', 'HH24:MI') || ':' || (x->>'status') || ':' || (x->>'teil'), ',' order by x->>'start_zeit') from jsonb_array_elements(v_liste) x),
    (select count(*) from jsonb_array_elements(v_liste) x where x->>'teil_von' = i_teil::text), v_alt, v_neu,
    exists (select 1 from information_schema.columns where table_name = 'kc_club_dienst_tausch' and column_name = 'erinnert_am');
end $$;
