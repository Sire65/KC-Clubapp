-- KC-CLUB-WEIHNACHTSGRUSS-FOTO (4.148.0, Hansi 24.12.2026): Weihnachtskarte mit eigenem Foto.
-- Das fertige Kartenbild hängt als Anlage an der Sendung (art = 'weihnachtsgruss', objekt_id = sendung).
-- ohne_wand: Foto-Karten „an alle“ hängen nur mit Haken an der Weihnachtswand.
alter table public.kc_club_objekt_anlagen drop constraint if exists kc_club_objekt_anlagen_art_check;
alter table public.kc_club_objekt_anlagen add constraint kc_club_objekt_anlagen_art_check
  check (art = any (array['vorschlag','terminumfrage','terminanfrage','treffen','wunsch','aktentasche','weihnachtsgruss']));
alter table public.kc_club_weihnachtsgruss add column if not exists ohne_wand boolean not null default false;
