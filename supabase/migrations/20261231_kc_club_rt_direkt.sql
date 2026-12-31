-- KC-CLUB-DIREKT (4.215.0, 31.12.2026, Wunsch Hansi „Express beschleunigen – die Nachricht direkt in den Chat der anderen Person eintragen,
-- auch für normale Nachrichten vorbereiten“): EIN Aufruf für den Club-Server, bevor er eine Nachricht verschlüsselt über die direkte Leitung schickt.
-- Liefert die Kanäle der Empfänger, die gerade in der App sind, und die Bezeichnung des Chats; zählt die Signale im Monats-Kontingent mit.
-- Ist p_grenze erreicht, kommt nichts zurück – dann gilt der bisherige Weg (Signal + Abholen). Hier läuft nie Nachrichtentext durch.
-- Gesperrte und beendete Zugänge bekommen nie einen Kanal.
-- Rückweg: drop function public.kc_club_rt_direkt(text[], uuid, text, integer, bigint); der Server schickt dann nichts direkt.
create or replace function public.kc_club_rt_direkt(p_personen text[], p_thread uuid, p_ohne text, p_sek integer, p_grenze bigint) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_monat text := to_char(now() at time zone 'Europe/Berlin', 'YYYY-MM'); v_kanaele jsonb; v_anz int; v_chat text; v_gruppe boolean := false;
begin
  if coalesce((select anzahl from public.kc_club_rt_zaehler where monat = v_monat), 0) >= p_grenze then
    return jsonb_build_object('kanaele', '{}'::jsonb, 'gebremst', true);
  end if;
  select coalesce(jsonb_object_agg(z.person_id, public.kc_club_rt_kanal(z.person_id)), '{}'::jsonb), count(*)
    into v_kanaele, v_anz
    from public.kc_club_zugang z
   where z.aktiv and z.zuletzt_gesehen > now() - make_interval(secs => p_sek)
     and z.person_id is distinct from p_ohne
     and case when p_thread is null then z.person_id = any(coalesce(p_personen, '{}'))
              else exists (select 1 from public.kc_communication_thread_participants t where t.thread_id = p_thread and t.person_id = z.person_id) end
     and not exists (select 1 from public.kc_club_person_sperre s where s.person_id = z.person_id and s.aktiv);
  if v_anz = 0 then return jsonb_build_object('kanaele', '{}'::jsonb); end if;
  insert into public.kc_club_rt_zaehler (monat, anzahl) values (v_monat, v_anz)
    on conflict (monat) do update set anzahl = public.kc_club_rt_zaehler.anzahl + excluded.anzahl, geaendert_am = now();
  if p_thread is not null then
    select g.symbol || ' ' || g.name into v_chat from public.kc_club_gruppen g where g.thread_id = p_thread limit 1;
    v_gruppe := v_chat is not null;
    if v_chat is null then select t.subject into v_chat from public.kc_communication_threads t where t.id = p_thread; end if;
  end if;
  return jsonb_build_object('kanaele', v_kanaele, 'chat', coalesce(v_chat, ''), 'gruppe', v_gruppe);
end $$;
revoke all on function public.kc_club_rt_direkt(text[], uuid, text, integer, bigint) from public, anon, authenticated;
grant execute on function public.kc_club_rt_direkt(text[], uuid, text, integer, bigint) to service_role;
