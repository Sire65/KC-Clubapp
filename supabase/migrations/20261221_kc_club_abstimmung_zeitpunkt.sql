-- KC-CLUB-ABSTIMMUNG-ZEITPUNKT (Wunsch Hansi 21.12.2026 „Bau das ein: eine Abstimmung zu einem Zeitpunkt freischalten“):
-- Eine Abstimmung mit „Freischalten ab“ wird mit status = 'geplant' und sichtbar_ab gespeichert. Bis dahin sehen sie nur Ersteller und Clubleitung;
-- alle Abfragen auf status = 'offen' lassen sie von selbst weg. freigabe_push = beim Freischalten benachrichtigen (Push/Mail wie bei einer neuen Abstimmung).
-- Der Minuten-Zeitplan „kc-club-geplant-minute“ ruft geplant_faellig nur, wenn etwas fällig ist: seine Bedingung bekommt
--   or exists (select 1 from public.kc_club_vorschlaege where status = 'geplant' and sichtbar_ab <= now())
-- dazu (Muster 20261204_kc_dp_dienst_tausch_entscheiden.sql: nur anhängen, wiederholbar; sieht der Befehl unerwartet aus → eigene kleine Regel jede Minute).
-- Rückweg: Zeile „or exists (… kc_club_vorschlaege …)“ per cron.alter_job entfernen bzw. select cron.unschedule('kc-club-abstimmung-freigabe');
--          update public.kc_club_vorschlaege set status = 'offen' where status = 'geplant'; dann Status-Regel ohne 'geplant' (s. u.)
--          drop index if exists public.kc_club_vorschlaege_geplant;
--          alter table public.kc_club_vorschlaege drop column if exists sichtbar_ab, drop column if exists freigabe_push;
alter table public.kc_club_vorschlaege add column if not exists sichtbar_ab timestamptz;
alter table public.kc_club_vorschlaege add column if not exists freigabe_push boolean not null default false;
-- Status „geplant“ erlauben – nur für Abstimmungen mit Zeitpunkt (Rückweg: Regel ohne 'geplant' wieder anlegen, kc_club_vorschlaege_geplant_check löschen)
alter table public.kc_club_vorschlaege drop constraint if exists kc_club_vorschlaege_status_check;
alter table public.kc_club_vorschlaege add constraint kc_club_vorschlaege_status_check check (status in ('offen', 'abgeschlossen', 'zurueckgezogen', 'geplant'));
alter table public.kc_club_vorschlaege drop constraint if exists kc_club_vorschlaege_geplant_check;
alter table public.kc_club_vorschlaege add constraint kc_club_vorschlaege_geplant_check check (status <> 'geplant' or (art = 'abstimmung' and sichtbar_ab is not null));
create index if not exists kc_club_vorschlaege_geplant on public.kc_club_vorschlaege (sichtbar_ab) where status = 'geplant';
-- Tabellenrechte unverändert (keine neue Tabelle); RLS bleibt an
alter table public.kc_club_vorschlaege enable row level security;

-- Zeitplan: geplante Abstimmungen freischalten (Club-Server, geplant_faellig → abstimmungFreigabeLauf)
do $$
declare
  j record;
  neu text;
  zusatz constant text := E'\n       or exists (select 1 from public.kc_club_vorschlaege where status = ''geplant'' and sichtbar_ab <= now());\n';
begin
  if to_regclass('cron.job') is null then raise notice 'pg_cron fehlt – Zeitplan nicht angepasst'; return; end if;
  select jobid, command into j from cron.job where jobname = 'kc-club-geplant-minute';
  if j.jobid is not null and position('kc_club_vorschlaege' in j.command) > 0 then
    return; -- schon eingetragen (wiederholbar)
  end if;
  if j.jobid is not null
     and position('''geplant_faellig''' in j.command) > 0
     and position(') where exists (' in j.command) > 0
     and j.command ~ ';\s*$' then
    neu := regexp_replace(j.command, ';\s*$', zusatz);
    perform cron.alter_job(job_id := j.jobid, command := neu);
    raise notice 'kc-club-geplant-minute: Bedingung für geplante Abstimmungen angehängt';
    return;
  end if;
  if not exists (select 1 from cron.job where jobname = 'kc-club-abstimmung-freigabe') then
    perform cron.schedule('kc-club-abstimmung-freigabe', '* * * * *', $cron$
  select net.http_post(
    timeout_milliseconds := 30000,
    url => 'https://ptblnpiroqftcvlsrhac.supabase.co/functions/v1/kc-club',
    headers => '{"Content-Type":"application/json"}'::jsonb,
    body => jsonb_build_object('action', 'geplant_faellig', 'cronSecret', (select decrypted_secret from vault.decrypted_secrets where name = 'kc_club_cron_secret'))
  ) where exists (select 1 from public.kc_club_vorschlaege where status = 'geplant' and sichtbar_ab <= now());
$cron$);
    raise notice 'kc-club-geplant-minute unerwartet – eigene Regel kc-club-abstimmung-freigabe (jede Minute) angelegt';
  end if;
end $$;
