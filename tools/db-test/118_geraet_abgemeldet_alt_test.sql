-- KC-CLUB-GERAET-ABGEMELDET-ALT (4.3.0): Probelauf in Supabase – nach der Migration 20261203_kc_club_zugang_geraete_alt.sql in derselben
-- Transaktion, bricht am Ende absichtlich ab (nichts bleibt). Eigene Testperson KC-P-ZZTEST118 mit ausgedachten Fingerabdrücken – keine Echtdaten, keine echten Schlüssel.
do $$
declare p text := 'KC-P-ZZTEST118'; h_haupt text := repeat('a', 64); h_g1 text := repeat('b', 64); h_g2 text := repeat('c', 64); h_g3 text := repeat('d', 64);
  g1 text; g2 text; g3 text; haupt_unberuehrt boolean; ohne_geraet_kein_eintrag boolean;
begin
  insert into public.kc_core_people (person_id, org_id, display_name, active) values (p, 'KC_WERNE', 'Test Probelauf 118', true);
  insert into public.kc_club_zugang (person_id, token_hash, aktiv, erstellt_von) values (p, h_haupt, true, p);
  insert into public.kc_club_zugang_geraete (token_hash, person_id, aktiv, erstellt_von) values (h_g1, p, true, p), (h_g2, p, true, p), (h_g3, p, true, p);
  -- 1. „nur dieses Gerät behalten“: Haupt-Zugang bleibt aktiv, Geräte werden gelöscht → 'ersetzt'
  delete from public.kc_club_zugang_geraete where token_hash = h_g1;
  select grund into g1 from public.kc_club_zugang_alt where token_hash = h_g1;
  -- 2. Gerät abgeschaltet (aktiv → false) → ebenfalls gemerkt
  update public.kc_club_zugang_geraete set aktiv = false where token_hash = h_g2;
  select grund into g2 from public.kc_club_zugang_alt where token_hash = h_g2;
  -- 3. zugang_abschalten: erst Haupt-Zugang aus, dann Geräte löschen → 'abgeschaltet'
  update public.kc_club_zugang set aktiv = false where person_id = p;
  delete from public.kc_club_zugang_geraete where token_hash = h_g3;
  select grund into g3 from public.kc_club_zugang_alt where token_hash = h_g3;
  haupt_unberuehrt := (select count(*) from public.kc_club_zugang_alt where token_hash = h_haupt and grund = 'abgeschaltet') = 1; -- alter Trigger arbeitet weiter
  -- 4. schon abgeschaltetes Gerät löschen → kein zweiter Eintrag nötig, bleibt beim ersten
  delete from public.kc_club_zugang_geraete where token_hash = h_g2;
  ohne_geraet_kein_eintrag := (select count(*) from public.kc_club_zugang_alt where person_id = p) = 4;
  raise exception 'TESTBERICHT geraet_geloescht=% | geraet_abgeschaltet=% | alles_abgeschaltet=% | haupt_trigger_unveraendert=% | keine_doppelten=%',
    g1, g2, g3, haupt_unberuehrt, ohne_geraet_kein_eintrag;
end $$;
