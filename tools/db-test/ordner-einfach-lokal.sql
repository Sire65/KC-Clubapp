-- KC-CLUB-ORDNER-EINFACH Etappe 1: Probe in einer leeren LOKALEN Datenbank (nie gegen Supabase – legt Tabellen an).
--   createdb ordner_probe && psql -v ON_ERROR_STOP=1 -d ordner_probe -f tools/db-test/ordner-einfach-lokal.sql
\set ON_ERROR_STOP on
do $$ begin create role anon; exception when duplicate_object then null; end $$;
do $$ begin create role authenticated; exception when duplicate_object then null; end $$;
do $$ begin create role service_role; exception when duplicate_object then null; end $$;
create table kc_db_mirror_table_rules (table_name text primary key, area text, sensitivity text, realtime_allowed bool, mirror_enabled bool, backup_enabled bool, note text);
create table kc_club_archiv_ordner (id uuid primary key default gen_random_uuid(), besitzer text, jahr smallint not null, titel text, register text[] not null default '{}',
  erstellt_am timestamptz default now(), geaendert_am timestamptz, geloescht_am timestamptz, geloescht_von text);
create unique index kc_club_archiv_ordner_besitzer_jahr on kc_club_archiv_ordner (besitzer, jahr) where besitzer is not null;
create table kc_club_archiv_dokumente (id uuid primary key default gen_random_uuid(), ordner_id uuid references kc_club_archiv_ordner(id) on delete cascade, register text, titel text,
  attachment_id uuid default gen_random_uuid(), status text default 'ok', geaendert_am timestamptz, geloescht_am timestamptz, geloescht_von text);
create table kc_club_archiv_freigaben (id uuid primary key default gen_random_uuid(), ordner_id uuid references kc_club_archiv_ordner(id), register text, dokument_id uuid, an_person text, an_gruppe uuid,
  hochladen bool default false, bis timestamptz default now() + interval '7 days', erstellt_von text, erstellt_am timestamptz default now(), beendet_am timestamptz);
-- A: zwei Ordner + eigenes Register + Freigaben · B: nur Papierkorb · C: 2026 im Papierkorb, 2027 lebt · D: ein Ordner, Freigabe ganzer Ordner · V: Vereinsordner
insert into kc_club_archiv_ordner (id, besitzer, jahr, titel, register, geloescht_am) values
 ('00000000-0000-0000-0000-0000000000a1','A',2026,'A','{Urkunden,Schulungen,Rechnungen,Fotos,Sonstiges,Dienstplan,Wunschplan 2026,Kochkurse}',null),
 ('00000000-0000-0000-0000-0000000000a2','A',2027,'A','{Urkunden,Schulungen,Rechnungen,Fotos,Sonstiges,Reisen}',null),
 ('00000000-0000-0000-0000-0000000000b1','B',2026,'B','{Urkunden,Sonstiges}',now()),
 ('00000000-0000-0000-0000-0000000000c1','C',2026,'C','{Urkunden,Sonstiges}',now()),
 ('00000000-0000-0000-0000-0000000000c2','C',2027,'C','{Urkunden,Sonstiges}',null),
 ('00000000-0000-0000-0000-0000000000d1','D',2026,'D','{Rechnungen,Sonstiges}',null),
 ('00000000-0000-0000-0000-0000000000f1',null,2026,'Verein','{Dienstplan,Sonstiges}',null);
insert into kc_club_archiv_dokumente (ordner_id, register, titel) values
 ('00000000-0000-0000-0000-0000000000a1','Dienstplan','a-dp'),('00000000-0000-0000-0000-0000000000a1','Wunschplan 2026','a-wp'),('00000000-0000-0000-0000-0000000000a1','Kochkurse','a-kk'),
 ('00000000-0000-0000-0000-0000000000a1','Schulung','a-s'),('00000000-0000-0000-0000-0000000000a2','Rechnungen','a-r27'),('00000000-0000-0000-0000-0000000000b1','Urkunden','b-u'),
 ('00000000-0000-0000-0000-0000000000c1','Urkunden','c-alt'),('00000000-0000-0000-0000-0000000000c2','Sonstiges','c-neu'),('00000000-0000-0000-0000-0000000000d1','Rechnungen','d-r'),
 ('00000000-0000-0000-0000-0000000000f1','Dienstplan','v');
insert into kc_club_archiv_freigaben (ordner_id, register, an_person, hochladen) values ('00000000-0000-0000-0000-0000000000a1','Dienstplan','X',true),
 ('00000000-0000-0000-0000-0000000000a2',null,'Y',false),('00000000-0000-0000-0000-0000000000d1',null,'Z',true);
create view sieht as select f.an_person, d.titel from kc_club_archiv_freigaben f join kc_club_archiv_dokumente d on d.ordner_id = f.ordner_id and d.geloescht_am is null
  and (f.dokument_id is null or f.dokument_id = d.id) and (f.register is null or f.register = d.register) where f.beendet_am is null;
create table vorher_sieht as select * from sieht;
create table vorher_dok as select id, ordner_id, register, geloescht_am, attachment_id from kc_club_archiv_dokumente;
\i supabase/migrations/20270102_kc_club_ordner_einfach_privat.sql
do $$ declare r text[]; begin
  assert (select count(*) from kc_club_archiv_ordner where besitzer = 'A' and geloescht_am is null) = 1, 'A hat einen Ordner';
  select register into r from kc_club_archiv_ordner where id = '00000000-0000-0000-0000-0000000000a1';
  assert r = '{Urkunden & Schulungen,Rechnungen,Dienste,Meldungen,Fotos,Kochkurse,Reisen,Sonstiges}', 'Register: ' || r::text;
  assert (select string_agg(titel || '=' || register, ',' order by titel) from kc_club_archiv_dokumente where ordner_id = '00000000-0000-0000-0000-0000000000a1')
    = 'a-dp=Dienste,a-kk=Kochkurse,a-r27=Rechnungen,a-s=Urkunden & Schulungen,a-wp=Dienste', 'Dokumente von A';
  assert (select geloescht_am is not null from kc_club_archiv_ordner where id = '00000000-0000-0000-0000-0000000000b1'), 'B bleibt im Papierkorb';
  assert (select geloescht_am is null from kc_club_archiv_dokumente where titel = 'b-u'), 'B: Inhalt unverändert';
  assert (select ordner_id = '00000000-0000-0000-0000-0000000000c2' and geloescht_am is not null from kc_club_archiv_dokumente where titel = 'c-alt'), 'C: altes Dokument im Papierkorb des neuen Ordners';
  assert (select register = 'Dienstplan' from kc_club_archiv_dokumente where titel = 'v'), 'Vereinsordner unberührt';
  assert not exists (select * from sieht except select * from vorher_sieht), 'niemand sieht mehr als vorher';
  assert not exists (select * from vorher_sieht except select * from sieht), 'niemand sieht weniger als vorher';
  assert (select hochladen from kc_club_archiv_freigaben where an_person = 'Z' and beendet_am is null), 'D: Freigabe unverändert';
  assert (select relrowsecurity from pg_class where relname = 'kc_club_archiv_umzug'), 'RLS an';
  begin insert into kc_club_archiv_ordner (besitzer, jahr) values ('A', 2028); assert false, 'zweiter Ordner möglich'; exception when unique_violation then null; end;
end $$;
create table nach_eins as select id, ordner_id, register, geloescht_am from kc_club_archiv_dokumente;
create table fr_eins as select id, beendet_am from kc_club_archiv_freigaben;
\i supabase/migrations/20270102_kc_club_ordner_einfach_privat.sql
do $$ begin
  assert not exists (select * from nach_eins except select id, ordner_id, register, geloescht_am from kc_club_archiv_dokumente), 'zweiter Lauf ändert nichts';
  assert not exists (select id, beendet_am from kc_club_archiv_freigaben except select * from fr_eins), 'zweiter Lauf: Freigaben unverändert';
end $$;
\i supabase/rueckweg/20270102_kc_club_ordner_einfach_privat.sql
do $$ begin
  assert not exists (select * from vorher_dok except select id, ordner_id, register, geloescht_am, attachment_id from kc_club_archiv_dokumente), 'Rückweg: alles am alten Platz';
  assert not exists ((select * from sieht except select * from vorher_sieht) union (select * from vorher_sieht except select * from sieht)), 'Rückweg: Freigaben wie vorher';
end $$;
select 'ordner-einfach-lokal: ok' as ergebnis;
