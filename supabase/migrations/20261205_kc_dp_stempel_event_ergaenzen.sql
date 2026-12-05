-- KC-DP-STEMPEL-EVENT (05.12.2026, Befund Hansi): KC-0013 hat am 05.12. früh in der App das Gehen für den 04.12. 22:00 nachgetragen.
-- Die App setzt event_id nur aus dem gerade laufenden Dienst (dienst_buchen: event_id = dienst?.event) – am nächsten Morgen gibt es
-- keinen laufenden Dienst mehr, also blieb event_id leer. Ebenso beim Admin-Nachtrag (dienst_nachtragen) und bei Korrekturen einer
-- solchen Zeile. Die Sicht kc_dp_stempel_paare trennt nach event_id, DP2 liest nur eine Veranstaltung: das Gehen fehlte im Istplan.
-- JETZT: vor jedem Einfügen ergänzt die Datenbank fehlende event_id (und member_no) – für alle Schreiber (App, Admin, Kasse).
-- Reihenfolge: korrigierte Vorgänger-Zeile → beim Gehen das offene Kommen (bis 24 Std. davor) → Dienst der Person im Plan
-- an diesem Tag → die eine Veranstaltung, die an diesem Tag im Plan steht (jeder Status: vergangene Tage stehen dort als 'removed'). Gibt es keine eindeutige, bleibt es leer wie bisher.
-- Rückweg: drop trigger kc_dp_stempel_event_ergaenzen on public.kc_dp_stempel; drop function public.kc_dp_stempel_event_ergaenzen();
create or replace function public.kc_dp_stempel_event_ergaenzen()
returns trigger
language plpgsql
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_tag date := timezone('Europe/Berlin', new.zeit)::date;
  v_event text;
begin
  if new.member_no is null and new.person_id is not null then
    select p.mitgliedsnummer into new.member_no from public.kc_core_personen p
     where p.person_id = new.person_id and p.mitgliedsnummer ~ '^KC-\d{3,5}$' limit 1;
  end if;
  if new.event_id is not null or new.person_id is null then return new; end if;
  if new.korrektur_von is not null then
    select s.event_id into v_event from public.kc_dp_stempel s where s.id = new.korrektur_von;
  end if;
  if v_event is null and new.art = 'out' then
    select s.event_id into v_event from public.kc_dp_stempel s
     where s.person_id = new.person_id and s.org_id = new.org_id and s.art = 'in' and s.storniert_am is null and s.event_id is not null
       and s.zeit <= new.zeit and s.zeit > new.zeit - interval '24 hours'
     order by s.zeit desc limit 1;
  end if;
  if v_event is null then
    select case when count(distinct p.event_id) = 1 then min(p.event_id) end into v_event from public.kc_dp_plan_published p
     where p.org_id = new.org_id and p.person_id = new.person_id and p.work_date = v_tag;
  end if;
  if v_event is null then
    select case when count(distinct p.event_id) = 1 then min(p.event_id) end into v_event from public.kc_dp_plan_published p
     where p.org_id = new.org_id and p.work_date = v_tag;
  end if;
  new.event_id := v_event;
  return new;
end
$$;
revoke all on function public.kc_dp_stempel_event_ergaenzen() from public, anon, authenticated;
comment on function public.kc_dp_stempel_event_ergaenzen() is 'KC-DP-STEMPEL-EVENT: ergänzt fehlende event_id/member_no vor dem Einfügen ins Stempelbuch (05.12.2026).';
drop trigger if exists kc_dp_stempel_event_ergaenzen on public.kc_dp_stempel;
create trigger kc_dp_stempel_event_ergaenzen before insert on public.kc_dp_stempel
  for each row execute function public.kc_dp_stempel_event_ergaenzen();
