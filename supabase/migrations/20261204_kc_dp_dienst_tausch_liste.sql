-- KC-CLUB-DIENST-TAUSCH-DP (4.5.0, 04.12.2026, Hansi „beide Lücken beheben“): DP2/DP3 liest die Tauschbörse der Club-App (Auftrag B2,
-- docs/CODEX_AUFTRAG_DIENST_TAUSCH.md). Bestätigte Übergaben schreibt DP3 in den Sollplan um; offene und übernommene Angebote zeigt es dem
-- Planer („wartet auf Bestätigung“). Nur lesen – die Tabelle kc_club_dienst_tausch schreibt weiter nur der Club-Server.
-- Wie kc_dp_rueckmeldungen_liste: auth.uid() + aktive DP-Mitgliedschaft; Planer (admin/planner/duty_manager) sehen alle Angebote der Organisation,
-- sonst nur eigene (von_person/an_person). Probe-Angebote (probe = true) nie. Zeitraum höchstens 400 Tage.
-- Rückweg: drop function public.kc_dp_dienst_tausch_liste(text, date, date);
--          delete from public.kc_security_reviewed_exceptions where object_schema = 'public' and object_name = 'kc_dp_dienst_tausch_liste';
create or replace function public.kc_dp_dienst_tausch_liste(p_org_id text, p_von date, p_bis date)
returns jsonb language plpgsql stable security definer set search_path to 'pg_catalog', 'public', 'pg_temp' as $$
declare v_planer boolean; v_person text;
begin
  if (select auth.uid()) is null then raise exception 'Anmeldung erforderlich'; end if;
  if p_von is null or p_bis is null or p_bis < p_von or p_bis - p_von > 400 then raise exception 'Zeitraum ungültig'; end if;
  select bool_or(m.role in ('admin', 'planner', 'duty_manager')), max(m.person_id) into v_planer, v_person
    from public.kc_dp_memberships m where m.user_id = (select auth.uid()) and m.org_id = p_org_id and m.active is true;
  if v_planer is null then raise exception 'Keine aktive dp2-Mitgliedschaft'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'event_id', t.event_id, 'dienst_ref', t.dienst_ref, 'von_person', t.von_person,
      'an_person', t.an_person, 'status', t.status, 'work_date', t.work_date, 'start_zeit', t.start_zeit, 'ende_zeit', t.ende_zeit, 'pause_min', t.pause_min,
      'bereich', t.bereich, 'zone', t.zone, 'nachricht', t.nachricht, 'grund', t.grund, 'an_am', t.an_am, 'entschieden_am', t.entschieden_am,
      'erstellt_am', t.erstellt_am, 'geaendert_am', t.geaendert_am) order by t.start_zeit, t.erstellt_am)
    from public.kc_club_dienst_tausch t
    where t.org_id = p_org_id and t.probe is false and t.work_date between p_von and p_bis
      and (v_planer or t.von_person = v_person or t.an_person = v_person)), '[]'::jsonb);
end $$;
revoke all on function public.kc_dp_dienst_tausch_liste(text, date, date) from public, anon;
grant execute on function public.kc_dp_dienst_tausch_liste(text, date, date) to authenticated, service_role;
comment on function public.kc_dp_dienst_tausch_liste(text, date, date) is 'KC-CLUB-DIENST-TAUSCH-DP: DP2/DP3 liest die Tauschbörse (nur lesen, ohne Probe-Angebote) – Planer alle, sonst eigene.';

-- KC-SECURITY-DEFINER-REGISTER: DP3 ruft die Funktion direkt auf (authenticated) – geprüft, eingetragen (wiederholbar).
insert into public.kc_security_reviewed_exceptions (object_schema, object_name, object_type, finding_code, decision, reason, reviewed_at, review_after, active)
select 'public', 'kc_dp_dienst_tausch_liste', 'function', 'security_definer_authenticated_execute', 'accepted_required',
       'KC-CLUB-DIENST-TAUSCH-DP 04.12.2026: verlangt auth.uid() und aktive DP-Mitgliedschaft für p_org_id; Planer sehen alle Angebote, sonst nur eigene (von_person/an_person); nur lesen, ohne Probe-Angebote; Zeitraum höchstens 400 Tage. Kein anon.',
       now(), now() + interval '6 months', true
 where not exists (select 1 from public.kc_security_reviewed_exceptions r
                    where r.object_schema = 'public' and r.object_name = 'kc_dp_dienst_tausch_liste' and r.finding_code = 'security_definer_authenticated_execute' and r.active);
