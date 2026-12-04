-- KC-CLUB-DIENST-TAUSCH-DP3-ENTSCHEIDEN (4.5.0, 04.12.2026, Hansi „alle drei bauen und heute einspielen“): Der Planer bestätigt oder lehnt einen
-- Dienst-Tausch auch direkt in DP3 ab (Tauschbörse der Club App → ✅ Bestätigen / ✖ Ablehnen). Bisher ging das nur in der Club-App.
-- Gleiche Regeln wie der Club-Server (dienst-tausch.js, dtWechsel): bestätigen nur „uebernommen“ → „bestaetigt“, ablehnen „offen“/„uebernommen“ → „abgelehnt“,
-- bestätigen nicht mehr 12 Std. nach Dienstbeginn; nur echte Angebote (nie probe); nur ändern, wenn noch derselbe Stand (zwei Planer gleichzeitig → einer gewinnt).
-- Wer: auth.uid() + aktive DP-Mitgliedschaft mit Planerrolle (admin/planner/duty_manager) für p_org_id. entschieden_von = Person der Mitgliedschaft.
-- Mitteilungen: Die Datenbank schickt keine Push. Sie markiert die Zeile (entschieden_quelle = 'dp3', gemeldet_am = null); der Club-Server
-- sendet beim nächsten Minuten-Lauf dieselben Mitteilungen wie bei einer Entscheidung in der Club-App und setzt gemeldet_am (dtDp3MeldenLauf).
-- Der Minuten-Zeitplan „kc-club-geplant-minute“ ruft geplant_faellig nur, wenn etwas fällig ist: seine Bedingung bekommt
--   or exists (select 1 from public.kc_club_dienst_tausch where entschieden_quelle = 'dp3' and gemeldet_am is null)
-- dazu (Muster 20261123_kc_club_mail_zusage_erinnern.sql: nur anhängen, wiederholbar; sieht der Befehl unerwartet aus → eigene kleine Regel alle 2 Min.).
-- Rückweg: drop function public.kc_dp_dienst_tausch_entscheiden(text, uuid, text, text);
--          delete from public.kc_security_reviewed_exceptions where object_schema = 'public' and object_name = 'kc_dp_dienst_tausch_entscheiden';
--          Zeile „or exists (… kc_club_dienst_tausch …)“ per cron.alter_job entfernen bzw. select cron.unschedule('kc-club-dienst-tausch-melden');
--          drop index if exists public.kc_club_dienst_tausch_melden;
--          alter table public.kc_club_dienst_tausch drop column if exists entschieden_quelle, drop column if exists gemeldet_am;
alter table public.kc_club_dienst_tausch add column if not exists entschieden_quelle text;
alter table public.kc_club_dienst_tausch add column if not exists gemeldet_am timestamptz;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'kc_club_dienst_tausch_quelle_check') then
    alter table public.kc_club_dienst_tausch add constraint kc_club_dienst_tausch_quelle_check check (entschieden_quelle is null or entschieden_quelle in ('club', 'dp3'));
  end if;
end $$;
create index if not exists kc_club_dienst_tausch_melden on public.kc_club_dienst_tausch (entschieden_am) where entschieden_quelle = 'dp3' and gemeldet_am is null;
-- Tabellenrechte unverändert: nur Club-Server (service_role), RLS an
alter table public.kc_club_dienst_tausch enable row level security;
revoke all on public.kc_club_dienst_tausch from public, anon, authenticated;
grant select, insert, update, delete on public.kc_club_dienst_tausch to service_role;

create or replace function public.kc_dp_dienst_tausch_entscheiden(p_org_id text, p_id uuid, p_aktion text, p_grund text default null)
returns jsonb language plpgsql volatile security definer set search_path to 'pg_catalog', 'public', 'pg_temp' as $$
declare v_person text; v_r public.kc_club_dienst_tausch%rowtype; v_nach text; v_grund text; v_n integer;
begin
  if (select auth.uid()) is null then raise exception 'Anmeldung erforderlich'; end if;
  if p_aktion is null or p_aktion not in ('bestaetigen', 'ablehnen') then raise exception 'Unbekannte Aktion.'; end if;
  select max(m.person_id) into v_person from public.kc_dp_memberships m
   where m.user_id = (select auth.uid()) and m.org_id = p_org_id and m.active is true and m.role in ('admin', 'planner', 'duty_manager');
  if v_person is null then raise exception 'Nur Planer dürfen einen Dienst-Tausch entscheiden.'; end if;
  select * into v_r from public.kc_club_dienst_tausch t where t.id = p_id and t.org_id = p_org_id and t.probe is false;
  if not found then raise exception 'Angebot nicht gefunden.'; end if;
  if p_aktion = 'bestaetigen' and v_r.status <> 'uebernommen' then
    raise exception '%', case v_r.status when 'bestaetigt' then 'Die Übergabe ist schon bestätigt.' when 'offen' then 'Noch hat niemand übernommen.' else 'Das geht in diesem Stand nicht mehr.' end;
  end if;
  if p_aktion = 'ablehnen' and v_r.status not in ('offen', 'uebernommen') then raise exception 'Das geht in diesem Stand nicht mehr.'; end if;
  if p_aktion = 'bestaetigen' and v_r.start_zeit <= now() - interval '12 hours' then raise exception 'Der Dienst ist schon vorbei.'; end if;
  v_nach := case p_aktion when 'bestaetigen' then 'bestaetigt' else 'abgelehnt' end;
  v_grund := nullif(left(btrim(coalesce(p_grund, '')), 200), '');
  update public.kc_club_dienst_tausch set status = v_nach, entschieden_von = v_person, entschieden_am = now(), grund = v_grund,
         entschieden_quelle = 'dp3', gemeldet_am = null, geaendert_am = now()
   where id = v_r.id and status = v_r.status;
  get diagnostics v_n = row_count;
  if v_n = 0 then raise exception 'Jemand anderes war schneller – bitte neu abholen.'; end if;
  return jsonb_build_object('id', v_r.id, 'status', v_nach, 'von_person', v_r.von_person, 'an_person', v_r.an_person, 'dienst_ref', v_r.dienst_ref,
    'entschieden_von', v_person, 'entschieden_am', now(), 'grund', v_grund);
end $$;
revoke all on function public.kc_dp_dienst_tausch_entscheiden(text, uuid, text, text) from public, anon;
grant execute on function public.kc_dp_dienst_tausch_entscheiden(text, uuid, text, text) to authenticated, service_role;
comment on function public.kc_dp_dienst_tausch_entscheiden(text, uuid, text, text) is 'KC-CLUB-DIENST-TAUSCH-DP3-ENTSCHEIDEN: Planer bestätigt/lehnt einen Dienst-Tausch in DP3 ab (Club-Server meldet danach).';

-- KC-SECURITY-DEFINER-REGISTER: DP3 ruft die Funktion direkt auf (authenticated) – geprüft, eingetragen (wiederholbar).
insert into public.kc_security_reviewed_exceptions (object_schema, object_name, object_type, finding_code, decision, reason, reviewed_at, review_after, active)
select 'public', 'kc_dp_dienst_tausch_entscheiden', 'function', 'security_definer_authenticated_execute', 'accepted_required',
       'KC-CLUB-DIENST-TAUSCH-DP3-ENTSCHEIDEN 04.12.2026: verlangt auth.uid() und aktive DP-Mitgliedschaft mit Planerrolle (admin/planner/duty_manager) für p_org_id; nur bestätigen/ablehnen nach den Regeln der Club-App (Status-Wechsel, nicht nach Dienstende, nie Probe), nur bei unverändertem Stand. Kein anon.',
       now(), now() + interval '6 months', true
 where not exists (select 1 from public.kc_security_reviewed_exceptions r
                    where r.object_schema = 'public' and r.object_name = 'kc_dp_dienst_tausch_entscheiden' and r.finding_code = 'security_definer_authenticated_execute' and r.active);

-- Zeitplan: Mitteilungen nach einer Entscheidung in DP3 (Club-Server, geplant_faellig → dtDp3MeldenLauf)
do $$
declare
  j record;
  neu text;
  zusatz constant text := E'\n       or exists (select 1 from public.kc_club_dienst_tausch where entschieden_quelle = ''dp3'' and gemeldet_am is null);\n';
begin
  if to_regclass('cron.job') is null then raise notice 'pg_cron fehlt – Zeitplan nicht angepasst'; return; end if;
  select jobid, command into j from cron.job where jobname = 'kc-club-geplant-minute';
  if j.jobid is not null and position('kc_club_dienst_tausch' in j.command) > 0 then
    return; -- schon eingetragen (wiederholbar)
  end if;
  if j.jobid is not null
     and position('''geplant_faellig''' in j.command) > 0
     and position(') where exists (' in j.command) > 0
     and j.command ~ ';\s*$' then
    neu := regexp_replace(j.command, ';\s*$', zusatz);
    perform cron.alter_job(job_id := j.jobid, command := neu);
    raise notice 'kc-club-geplant-minute: Bedingung für Dienst-Tausch-Mitteilungen aus DP3 angehängt';
    return;
  end if;
  if not exists (select 1 from cron.job where jobname = 'kc-club-dienst-tausch-melden') then
    perform cron.schedule('kc-club-dienst-tausch-melden', '*/2 * * * *', $cron$
  select net.http_post(
    timeout_milliseconds := 30000,
    url => 'https://ptblnpiroqftcvlsrhac.supabase.co/functions/v1/kc-club',
    headers => '{"Content-Type":"application/json"}'::jsonb,
    body => jsonb_build_object('action', 'geplant_faellig', 'cronSecret', (select decrypted_secret from vault.decrypted_secrets where name = 'kc_club_cron_secret'))
  ) where exists (select 1 from public.kc_club_dienst_tausch where entschieden_quelle = 'dp3' and gemeldet_am is null);
$cron$);
    raise notice 'kc-club-geplant-minute unerwartet – eigene Regel kc-club-dienst-tausch-melden (alle 2 Min.) angelegt';
  end if;
end $$;
