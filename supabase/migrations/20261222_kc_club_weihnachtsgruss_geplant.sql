-- KC-CLUB-WEIHNACHTSGRUSS-GEPLANT (Wunsch Hansi 22.12.2026: „Ist es möglich, die Weihnachtskarten zeitgesteuert zu versenden? Dann kann ich heute
-- vorbereiten und morgen versenden“ → „Ja bauen“): sichtbar_ab = ab wann der Empfänger die Karte sieht (leer = sofort); push_offen = die Mitteilung
-- steht noch aus. Der Minuten-Zeitplan „kc-club-geplant-minute“ (Club-Server, geplant_faellig → wgGeplantLauf) verschickt die Mitteilung zur Zeit;
-- seine Bedingung bekommt „or exists (… kc_club_weihnachtsgruss …)“ dazu (Muster 20261221_kc_club_abstimmung_zeitpunkt.sql: nur anhängen, wiederholbar).
-- Rückweg: Zeile „or exists (… kc_club_weihnachtsgruss …)“ per cron.alter_job entfernen bzw. select cron.unschedule('kc-club-wg-geplant');
--          update public.kc_club_weihnachtsgruss set sichtbar_ab = null, push_offen = false; drop index if exists public.kc_club_weihnachtsgruss_geplant;
--          alter table public.kc_club_weihnachtsgruss drop column if exists sichtbar_ab, drop column if exists push_offen;
alter table public.kc_club_weihnachtsgruss add column if not exists sichtbar_ab timestamptz;
alter table public.kc_club_weihnachtsgruss add column if not exists push_offen boolean not null default false;
create index if not exists kc_club_weihnachtsgruss_geplant on public.kc_club_weihnachtsgruss (sichtbar_ab) where push_offen;
-- Tabellenrechte unverändert (keine neue Tabelle); RLS bleibt an
alter table public.kc_club_weihnachtsgruss enable row level security;

do $$
declare
  j record;
  neu text;
  zusatz constant text := E'\n       or exists (select 1 from public.kc_club_weihnachtsgruss where push_offen and sichtbar_ab <= now());\n';
begin
  if to_regclass('cron.job') is null then raise notice 'pg_cron fehlt – Zeitplan nicht angepasst'; return; end if;
  select jobid, command into j from cron.job where jobname = 'kc-club-geplant-minute';
  if j.jobid is not null and position('kc_club_weihnachtsgruss' in j.command) > 0 then
    return; -- schon eingetragen (wiederholbar)
  end if;
  if j.jobid is not null
     and position('''geplant_faellig''' in j.command) > 0
     and position(') where exists (' in j.command) > 0
     and j.command ~ ';\s*$' then
    neu := regexp_replace(j.command, ';\s*$', zusatz);
    perform cron.alter_job(job_id := j.jobid, command := neu);
    raise notice 'kc-club-geplant-minute: Bedingung für geplante Weihnachtsgrüße angehängt';
    return;
  end if;
  if not exists (select 1 from cron.job where jobname = 'kc-club-wg-geplant') then
    perform cron.schedule('kc-club-wg-geplant', '* * * * *', $cron$
  select net.http_post(
    timeout_milliseconds := 30000,
    url => 'https://ptblnpiroqftcvlsrhac.supabase.co/functions/v1/kc-club',
    headers => '{"Content-Type":"application/json"}'::jsonb,
    body => jsonb_build_object('action', 'geplant_faellig', 'cronSecret', (select decrypted_secret from vault.decrypted_secrets where name = 'kc_club_cron_secret'))
  ) where exists (select 1 from public.kc_club_weihnachtsgruss where push_offen and sichtbar_ab <= now());
$cron$);
    raise notice 'kc-club-geplant-minute unerwartet – eigene Regel kc-club-wg-geplant (jede Minute) angelegt';
  end if;
end $$;
