-- KC Club-App – Version 4.3.0 · DB-Migration
-- KC-CLUB-GERAET-ABGEMELDET-ALT (Fund 03.12.2026, Fall Dieter: Hansi „Dieter hat zig Anmeldeversuche – was ist bei ihm los?“ – „ja, bau das zum nächsten Termin“):
--   Ein zusätzlicher Geräte-Zugang (kc_club_zugang_geraete, 3.77.0) wird bei „nur dieses Gerät behalten“ (andere_geraete_abmelden),
--   „ganz neuer Link“ (link_erzeugen) und zugang_abschalten GELÖSCHT. Der Trigger kc_club_zugang_alt_merken (2.579.0) beobachtet aber nur
--   kc_club_zugang – der Schlüssel des abgemeldeten Geräts landete deshalb nicht in kc_club_zugang_alt. Folge: Das Gerät meldete sich danach
--   immer wieder mit „unbekannt“ (21 Versuche am 02./03.12.), die Zugangs-Hilfe zeigte keinen freundlichen Hinweis und keinen Knopf
--   „Neuen Link per Mail“, und das Fremdzugriff-Protokoll konnte nur raten („vielleicht Dieter …“).
-- Neu: Trigger auf kc_club_zugang_geraete merkt den Fingerabdruck jedes gelöschten oder abgeschalteten Geräte-Zugangs in kc_club_zugang_alt:
--   - Haupt-Zugang der Person noch aktiv  → grund 'ersetzt'     (App: „alter Link“ mit Mail-Knopf und 6-stelligem Code – das Mitglied hat ja weiter Zugang)
--   - Haupt-Zugang aus oder nicht da      → grund 'abgeschaltet' (App: „pausiert“ – wie beim Haupt-Zugang)
--   Club-Server, App und der Anmelde-Pfad (RPC kc_club_anmeldung) bleiben unverändert; sie lesen kc_club_zugang_alt schon heute.
-- Wie bisher nur der SHA-256-Fingerabdruck, nie der Schlüssel. Ein Fehler beim Merken verhindert nie das Abmelden (exception when others).
-- Keine neue Tabelle; Funktion nur für den Trigger (keine Ausführungsrechte für public/anon/authenticated). Wiederholbar.
-- Rückweg: drop trigger if exists kc_club_zugang_geraete_alt_merken on public.kc_club_zugang_geraete;
--          drop function if exists public.kc_club_zugang_geraete_alt_merken();
create or replace function public.kc_club_zugang_geraete_alt_merken() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_grund text;
begin
  begin
    if old.token_hash is not null and old.aktiv and (tg_op = 'DELETE' or (tg_op = 'UPDATE' and not new.aktiv)) then
      v_grund := case when exists (select 1 from public.kc_club_zugang z where z.person_id = old.person_id and z.aktiv) then 'ersetzt' else 'abgeschaltet' end;
      insert into public.kc_club_zugang_alt (token_hash, person_id, grund) values (old.token_hash, old.person_id, v_grund)
        on conflict (token_hash) do update set ersetzt_am = now(), person_id = excluded.person_id, grund = excluded.grund;
    end if;
  exception when others then null; -- das Merken darf das Abmelden eines Geräts nie verhindern
  end;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end $$;
revoke all on function public.kc_club_zugang_geraete_alt_merken() from public, anon, authenticated;
drop trigger if exists kc_club_zugang_geraete_alt_merken on public.kc_club_zugang_geraete;
create trigger kc_club_zugang_geraete_alt_merken after delete or update of aktiv on public.kc_club_zugang_geraete
  for each row execute function public.kc_club_zugang_geraete_alt_merken();
