-- KC-CLUB-ORDNER-EINFACH Etappe 2: Probe in einer leeren LOKALEN Datenbank (nie gegen Supabase – legt Tabellen an).
--   createdb ordner_probe2 && psql -v ON_ERROR_STOP=1 -d ordner_probe2 -f tools/db-test/ordner-zusammen-lokal.sql
\set ON_ERROR_STOP on
create table kc_club_archiv_ordner (id uuid primary key default gen_random_uuid(), besitzer text, art text default 'sonstiges', jahr smallint not null default 2026, titel text, farbe smallint default 1, kennung text,
  nur_vorstand bool default true, einreichen bool default false, register text[] not null default '{}', erstellt_von text default 'X', erstellt_am timestamptz default now(), geaendert_am timestamptz, geloescht_am timestamptz, geloescht_von text);
create unique index kc_club_archiv_ordner_kennung on kc_club_archiv_ordner (kennung, jahr) where kennung is not null and geloescht_am is null;
create table kc_club_archiv_dokumente (id uuid primary key default gen_random_uuid(), ordner_id uuid references kc_club_archiv_ordner(id) on delete cascade, register text, titel text, datum date default '2026-11-01',
  stichworte text[], attachment_id uuid default gen_random_uuid(), status text default 'ok', geaendert_am timestamptz, geloescht_am timestamptz);
create table kc_club_archiv_umzug (etappe text, art text, objekt_id uuid, vorher jsonb default '{}', am timestamptz default now(), primary key (etappe, art, objekt_id));
-- Stand wie in der echten Datenbank (01.01.2027), dazu 2027er-Ordner, die der alte Server noch angelegt haben könnte
insert into kc_club_archiv_ordner (titel, kennung, jahr, nur_vorstand, art, register) values
 ('Admin','admin',2026,true,'sonstiges','{Ausleihe,Sicherheitscheck,Sonstiges}'), ('Admin','admin',2027,true,'sonstiges','{Freud & Leid,Sonstiges}'),
 ('Anleitungen','anleitungen',2026,true,'sonstiges','{Push & E-Mail,Installieren,Link & Anmelden,Maschinen,Sonstiges}'),
 ('Besprechungen','besprechungen',2026,true,'sonstiges','{Entwürfe,Protokolle,Unterlagen,Sonstiges}'),
 ('Clubchronik',null,1991,false,'chronik','{Gründung,Presse,Rekorde & Höhepunkte,Feste & Jubiläen,Mitglieder im Wandel,In Gedenken,Ehrungen & Urkunden,Sonstiges}'),
 ('Personal','personal',2026,true,'sonstiges','{Meldungen,Sonstiges}'), ('Personal','personal',2027,true,'sonstiges','{Meldungen,Sonstiges}'), ('Dienstpläne','dienstplaene',2027,true,'sonstiges','{Wünsche,Gesamtplan,Sonstiges}'),
 ('Rezepte',null,2026,false,'sonstiges','{Plätzchen › Weihnachtsplätzchen}'), ('Schilder','schilder',2026,true,'sonstiges','{Preislisten,Hinweise,Öffnungszeiten,Sonstiges}'),
 ('Veranstaltungen & Fahrten',null,2026,true,'sonstiges','{2027 › Kreuzfahrt}'), ('Verträge','vertraege',2026,true,'sonstiges','{Vereinsverträge,Versicherungen,Miete & Räume,Lieferanten,Sonstiges}'),
 ('Weihnachtsmarkt','weihnachtsmarkt',2026,true,'sonstiges','{2026 › Checklisten,2026 › Verträge,2026 › Genehmigungen,2026 › Planung & Dienste,2026 › Einkauf & Kasse,2026 › Fotos & Presse,2026 › Sonstiges,2026 › Eigenes}'),
 ('Zeitungsartikel','zeitungsartikel',2026,false,'sonstiges','{Köcheclub in der Presse,Sonstiges}'), ('Selbst angelegt',null,2025,true,'sonstiges','{Dies,Sonstiges}');
insert into kc_club_archiv_ordner (titel, besitzer, register) values ('P','P','{Maschinen,Sonstiges}');
insert into kc_club_archiv_dokumente (ordner_id, register, titel) select o.id, x.r, x.t from (values
 ('Admin',2026,'Ausleihe','d-aus'),('Admin',2026,'Sicherheitscheck','d-sich'),('Admin',2027,'Freud & Leid','d-fl'),('Anleitungen',2026,'Maschinen','d-masch'),('Anleitungen',2026,'Installieren','d-inst'),
 ('Besprechungen',2026,'Entwürfe','d-entw'),('Personal',2026,'Meldungen','d-m26'),('Personal',2027,'Meldungen','d-m27'),('Dienstpläne',2027,'Gesamtplan','d-dp'),('Rezepte',2026,'Plätzchen › Weihnachtsplätzchen','Preisliste R'),
 ('Schilder',2026,'Preislisten','d-preis'),('Schilder',2026,'Hinweise','d-hin'),('Veranstaltungen & Fahrten',2026,'2027 › Kreuzfahrt','d-kreuz'),('Verträge',2026,'Vereinsverträge','d-ver'),
 ('Weihnachtsmarkt',2026,'2026 › Verträge','d-wv'),('Weihnachtsmarkt',2026,'2026 › Fotos & Presse','d-plakat'),('Weihnachtsmarkt',2026,'2026 › Sonstiges','Preisliste 2026'),('Weihnachtsmarkt',2026,'2026 › Eigenes','d-eig'),
 ('Zeitungsartikel',2026,'Köcheclub in der Presse','d-zeit'),('Selbst angelegt',2025,'Dies','d-selbst'),('P',2026,'Maschinen','p-privat')) x(o, j, r, t) join kc_club_archiv_ordner o on o.titel = x.o and o.jahr = x.j;
update kc_club_archiv_dokumente set geloescht_am = now() where titel = 'd-hin';
\i supabase/migrations/20270103_kc_club_archiv_jahr.sql
\i supabase/migrations/20270103_kc_club_archiv_jahr.sql
create table vorher_o as select id, titel, kennung, farbe, register, geloescht_am is null as lebt from kc_club_archiv_ordner;
create table vorher_d as select id, ordner_id, register, jahr, stichworte, attachment_id from kc_club_archiv_dokumente;
\i supabase/migrations/20270104_kc_club_ordner_zusammen.sql
do $$ declare ist text; begin
  select string_agg(kennung || '=' || titel, ',' order by kennung) into ist from kc_club_archiv_ordner where kennung is not null and geloescht_am is null;
  assert ist = 'anleitungen=Anleitungen & Vorlagen,besprechungen=Sitzungen,chronik=Chronik & Presse,fahrten=Feste & Fahrten,personal=Mitglieder,vertraege=Verträge & Finanzen,weihnachtsmarkt=Weihnachtsmarkt', ist;
  select string_agg(titel, ',' order by titel) into ist from kc_club_archiv_ordner where kennung is null and besitzer is null and geloescht_am is null; assert ist = 'Selbst angelegt', 'übrig: ' || ist;
  select string_agg(d.titel || '=' || coalesce(o.kennung, '-') || '/' || d.register || coalesce('/' || d.jahr, ''), ', ' order by d.titel collate "C") into ist from kc_club_archiv_dokumente d join kc_club_archiv_ordner o on o.id = d.ordner_id;
  assert ist = 'Preisliste 2026=weihnachtsmarkt/Preise & Werbung/2026, Preisliste R=weihnachtsmarkt/Preise & Werbung, d-aus=personal/Ausleihe, d-dp=weihnachtsmarkt/Planung & Dienste/2027, d-eig=weihnachtsmarkt/Eigenes/2026, '
    || 'd-entw=besprechungen/Unterlagen, d-fl=personal/Freud & Leid, d-hin=anleitungen/Schilder, d-inst=anleitungen/App & Anmelden, d-kreuz=fahrten/Planung/2027, d-m26=personal/Meldungen, d-m27=personal/Meldungen, '
    || 'd-masch=anleitungen/Geräte, d-plakat=weihnachtsmarkt/Preise & Werbung/2026, d-preis=weihnachtsmarkt/Preise & Werbung, d-selbst=-/Dies, d-sich=personal/Sicherheit, d-ver=vertraege/Verträge, '
    || 'd-wv=weihnachtsmarkt/Verträge & Genehmigungen/2026, d-zeit=chronik/Zeitungsartikel, p-privat=-/Maschinen', ist;
  assert (select register from kc_club_archiv_ordner where kennung = 'weihnachtsmarkt') = '{Planung & Dienste,Checklisten,Verträge & Genehmigungen,Einkauf & Kasse,Preise & Werbung,Eigenes,Sonstiges}', 'Register Weihnachtsmarkt';
  assert (select register from kc_club_archiv_ordner where kennung = 'anleitungen' and geloescht_am is null) = '{Geräte,App & Anmelden,Schilder,Sonstiges}', 'Register Anleitungen';
  assert (select stichworte from kc_club_archiv_dokumente where titel = 'd-kreuz') = '{Kreuzfahrt}', 'Kreuzfahrt bleibt als Stichwort';
  assert (select geloescht_am is not null from kc_club_archiv_dokumente where titel = 'd-hin'), 'Papierkorb bleibt Papierkorb';
  assert not exists (select 1 from kc_club_archiv_dokumente d join kc_club_archiv_ordner o on o.id = d.ordner_id where o.geloescht_am is not null), 'kein Dokument in einem gelöschten Ordner';
  begin insert into kc_club_archiv_ordner (titel, kennung, jahr) values ('x', 'personal', 2028); assert false, 'zweiter Ordner möglich'; exception when unique_violation then null; end;
end $$;
create table nach_eins as select id, ordner_id, register, jahr, stichworte from kc_club_archiv_dokumente;
create table nach_o as select id, titel, kennung, register, geloescht_am from kc_club_archiv_ordner;
\i supabase/migrations/20270104_kc_club_ordner_zusammen.sql
do $$ begin
  assert not exists (select * from nach_eins except select id, ordner_id, register, jahr, stichworte from kc_club_archiv_dokumente), 'zweiter Lauf ändert nichts';
  assert not exists (select * from nach_o except select id, titel, kennung, register, geloescht_am from kc_club_archiv_ordner), 'zweiter Lauf: Ordner unverändert';
end $$;
\i supabase/rueckweg/20270104_kc_club_ordner_zusammen.sql
do $$ begin
  assert not exists (select * from vorher_d except select id, ordner_id, register, jahr, stichworte, attachment_id from kc_club_archiv_dokumente), 'Rückweg: Dokumente';
  assert not exists (select * from vorher_o except select id, titel, kennung, farbe, register, geloescht_am is null from kc_club_archiv_ordner), 'Rückweg: Ordner';
end $$;
-- verschiedene Sichtbarkeit → Abbruch, nichts geändert
update kc_club_archiv_ordner set nur_vorstand = true where kennung = 'zeitungsartikel';
\set ON_ERROR_STOP off
\i supabase/migrations/20270104_kc_club_ordner_zusammen.sql
\set ON_ERROR_STOP on
do $$ begin assert not exists (select * from vorher_d except select id, ordner_id, register, jahr, stichworte, attachment_id from kc_club_archiv_dokumente), 'Abbruch lässt alles stehen'; end $$;
select 'ordner-zusammen: ok' as ergebnis;
