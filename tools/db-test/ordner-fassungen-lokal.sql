-- KC-CLUB-FASSUNGEN: Probe in einer leeren LOKALEN Datenbank (nie gegen Supabase – legt Tabellen an).
--   createdb ordner_probe3 && psql -v ON_ERROR_STOP=1 -d ordner_probe3 -f tools/db-test/ordner-fassungen-lokal.sql
\set ON_ERROR_STOP on
do $$ declare r text; begin foreach r in array array['anon','authenticated','service_role'] loop if not exists (select 1 from pg_roles where rolname = r) then execute 'create role ' || r; end if; end loop; end $$;
create table kc_club_archiv_ordner (id int primary key);
create table kc_club_archiv_dokumente (id uuid primary key default gen_random_uuid(), ordner_id int references kc_club_archiv_ordner(id) on delete cascade, titel text, geloescht_am timestamptz);
alter table kc_club_archiv_dokumente enable row level security;
grant select, insert, update, delete on kc_club_archiv_dokumente, kc_club_archiv_ordner to service_role;
create policy s on kc_club_archiv_dokumente to service_role using (true) with check (true);
insert into kc_club_archiv_ordner values (1), (2);
insert into kc_club_archiv_dokumente (ordner_id, titel) select 1, unnest('{A,B,C,D,X}'::text[]); insert into kc_club_archiv_dokumente (ordner_id, titel) values (2, 'P'), (2, 'Q');
\i supabase/migrations/20270105_kc_club_archiv_fassungen.sql
\i supabase/migrations/20270105_kc_club_archiv_fassungen.sql
create function kette() returns text language sql as $$ select string_agg(d.titel || '>' || coalesce(z.titel, case when d.ersetzt_durch is null then '-' else '?' end), ' ' order by d.titel) from kc_club_archiv_dokumente d left join kc_club_archiv_dokumente z on z.id = d.ersetzt_durch $$;
update kc_club_archiv_dokumente d set ersetzt_durch = z.id from kc_club_archiv_dokumente z where (d.titel, z.titel) in (('A','B'),('B','C'),('C','D'),('P','Q'));
do $$ begin assert kette() = 'A>B B>C C>D D>- P>Q Q>- X>-', kette(); end $$;
set role service_role;
delete from kc_club_archiv_dokumente where titel = 'B';
do $$ begin assert kette() = 'A>C C>D D>- P>Q Q>- X>-', 'Mitte weg: ' || kette(); end $$;
delete from kc_club_archiv_dokumente where titel = 'D';
do $$ begin assert kette() = 'A>C C>- P>Q Q>- X>-', 'neueste weg: ' || kette(); end $$;
delete from kc_club_archiv_dokumente where ordner_id = 2; -- mehrere auf einmal
reset role;
delete from kc_club_archiv_ordner where id = 1; -- Ordner samt Inhalt
do $$ begin assert (select count(*) from kc_club_archiv_dokumente) = 0; end $$;
insert into kc_club_archiv_ordner values (1); insert into kc_club_archiv_dokumente (ordner_id, titel) values (1, 'bleibt');
\i supabase/rueckweg/20270105_kc_club_archiv_fassungen.sql
do $$ begin assert (select count(*) from kc_club_archiv_dokumente) = 1; assert not exists (select 1 from information_schema.columns where table_name = 'kc_club_archiv_dokumente' and column_name = 'ersetzt_durch'); end $$;
select 'ordner-fassungen-lokal: ok' as ergebnis;
