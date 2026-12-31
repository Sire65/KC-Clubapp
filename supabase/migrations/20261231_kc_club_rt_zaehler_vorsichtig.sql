-- KC-CLUB-RT-ZAEHLER-VORSICHTIG (4.217.0, 31.12.2026, Freigabe Hansi „Ja, Zähler berichtigen“): Supabase zählt bei Realtime das Senden UND jedes
-- Empfangen einzeln (Doku „Realtime Messages“). Der gemeinsame Monatszähler zählte bisher nur das Senden – die Bremsen bei 70/95 % kämen zu spät.
-- Wie viele Geräte wirklich zuhören, weiß die Datenbank nicht. Darum vorsichtig: jedes Signal zählt doppelt (einmal gesendet, einmal empfangen). Hört
-- niemand zu, ist das zu viel – für eine Bremse die richtige Seite. Genau zeigt es nur Supabase selbst (Usage → Realtime Messages).
-- Eine Stelle für alle: Club-App, KC Manager, Stand und Datenfluss schreiben alle in kc_club_rt_zaehler („insert … on conflict do update“) – ihre
-- Funktionen und Grenzen (1,4 / 1,9 Mio.) bleiben unverändert. Nur BEFORE UPDATE: ein Insert-Trigger würde über „excluded“ doppelt wirken; dafür zählt
-- das allererste Signal eines Monats einfach (ohne Bedeutung). Änderungen ohne neuen Zählerstand (Merker „gewarnt“) bleiben, wie sie sind.
-- Rückweg: drop trigger kc_club_rt_zaehler_vorsichtig on public.kc_club_rt_zaehler; update public.kc_club_rt_zaehler set anzahl = anzahl / 2;
create or replace function public.kc_club_rt_zaehler_vorsichtig() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.anzahl > old.anzahl then new.anzahl := old.anzahl + 2 * (new.anzahl - old.anzahl); end if;
  return new;
end $$;
revoke all on function public.kc_club_rt_zaehler_vorsichtig() from public, anon, authenticated;

-- Bisherige Monate einmal umrechnen – nur, solange der Trigger noch nicht da ist (erneutes Einspielen verdoppelt nichts)
do $$ begin
  if not exists (select 1 from pg_catalog.pg_trigger where tgrelid = 'public.kc_club_rt_zaehler'::regclass and tgname = 'kc_club_rt_zaehler_vorsichtig') then
    lock table public.kc_club_rt_zaehler in share row exclusive mode;
    update public.kc_club_rt_zaehler set anzahl = anzahl * 2;
    create trigger kc_club_rt_zaehler_vorsichtig before update on public.kc_club_rt_zaehler for each row execute function public.kc_club_rt_zaehler_vorsichtig();
  end if;
end $$;
