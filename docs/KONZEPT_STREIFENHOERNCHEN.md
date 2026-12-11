# Konzept: Streifenhörnchen füttern („🐿️ Streifenhörnchen“)

Stand 11.12.2026 · Kennzeichen **KC-CLUB-HOERNCHEN** · Status: **gebaut in 4.48.0, erst nur für Hansi im Test** (Freigabe `hoernchen`, Standard nur Admin).
Vorschau und Konzeptseite: https://claude.ai/artifact/CGtce54cDjCrmmTvhrQCa6 · Bild: Hansis Vorlage, verkleinert auf `bilder/streifenhoernchen.webp` (418 × 440, 41 KB).

Wunsch Hansi (11.12.2026): „Bei 30 Besuchen oder als Belohnung bekommt man 3 Walnüsse geschenkt. Dann bekommt man die Frage, ob man damit ein
Streifenhörnchen füttern möchte. Wenn ja, dann kommt irgendwann ein ganz süßes Hörnchen fürs Bild und dreht sich nach vorne und sagt: Hast du was zu
essen für mich? Und dann kann man es anklicken und das Hörnchen bekommt die 3 Nüsse.“

## 1. Idee in einem Satz

Wer die Club-App regelmäßig nutzt, bekommt ab und zu 3 Walnüsse und kann damit ein Streifenhörnchen füttern. Das ist ein kleines Dankeschön, kein Wettbewerb.

## 2. Entscheidungen (Hansi, 11.12.2026)

| Frage | Antwort |
|---|---|
| 1. Was zählt als Besuch? | **Tage dabei**: jeder Tag mit App-Öffnung zählt einmal, auch mit Pausen dazwischen (gleiche Zählung wie „Mein Garten“). |
| 2. Wo erscheint das Hörnchen? | **Beides**: Es läuft durchs Kopfbild der Startseite und bleibt stehen. Tippt man es an, öffnet sich die eigene Bühne zum Füttern. |
| 3. Nüsse auch als Belohnung? | **Ja**: für besondere Taten (dieselben wie im Garten: erstes eigenes Rezept, erster Beitrag für die Club-Küche), und die Clubleitung kann Nüsse verschenken. |
| 4. Wie lange bis „irgendwann“? | **5 bis 20 Sekunden** nach dem Ja. |
| 5. Knabber-Geräusch? | **Ja, nur wenn der Ton in der App an ist.** Das Geräusch wird im Browser erzeugt, ohne Tondatei. |

- **Effekte (Nachtrag 11.12.):** Unter ⚙️ → ✨ Effekte → „🐿️ Das Streifenhörnchen“ gibt es eine Vorschau (Spiel-Nüsse, nichts wird verbraucht) und ein Häkchen zum Abschalten. Aus = es kommt nicht mehr von selbst; die Nüsse bleiben im Vorrat (Kachel).

## 3. Wann gibt es Nüsse?

| Anlass | Nüsse |
|---|---|
| je 30 Tage dabei (30, 60, 90 …) | 3 Walnüsse |
| je besondere Tat (wie im Garten) | 3 Walnüsse |
| Geschenk der Clubleitung (Bühne → „🎁 Nüsse verschenken“) | 3 Walnüsse |

Wer schon lange dabei ist, bekommt zum Start **einmal** 3 Walnüsse, nicht alle verpassten (Zähler `nuss_basis`).
Gefüttert wird immer zu dritt. Mehr Nüsse bleiben im Vorrat.

## 4. Ablauf (was das Mitglied sieht)

1. Beim Öffnen der App, wenn neue Nüsse da sind: eine kleine Karte unten: „🎁 Für dich gibt es 3 Walnüsse 🌰, als Dankeschön fürs Dabeisein. Möchtest du damit ein Streifenhörnchen füttern?“ mit den Knöpfen [🐿️ Ja, gerne] und [Später].
2. **Ja:** Nach 5 bis 20 Sekunden läuft das Hörnchen von rechts ins Kopfbild, bleibt in der Mitte stehen, dreht sich zum Mitglied um und fragt „Hast du was zu essen für mich?“.
   Geht inzwischen ein anderes Fenster auf, verschwindet es und kommt danach wieder. Tippt niemand, läuft es nach 45 Sekunden weiter, und ein Hinweis zeigt, wo die Kachel ist.
3. **Antippen** öffnet die Bühne mit Waldlichtung, Baumstumpf, Busch und den 3 Nüssen. Es fragt noch einmal. Antippen oder [🌰 Nüsse geben]: Die Nüsse fliegen nacheinander in seine Hand, es führt sie zum Mund und knabbert (Krümel, mit Ton ein Knabbern).
   Dann steigen Herzchen auf, es sagt „Mmmh, danke! Bis bald!“ und hüpft davon.
4. **Später:** Die Nüsse bleiben im Vorrat. Die Kachel **🐿️ Streifenhörnchen** unter Meins zeigt „🌰 3 Walnüsse im Vorrat, füttern?“. Antippen: Im Busch raschelt es, das Hörnchen hüpft auf den Baumstumpf und dreht sich um.
5. Ohne Nüsse sitzt es auf dem Baumstumpf, sagt „Bis bald!“ und zeigt, in wie vielen Tagen es wieder Nüsse gibt.

Bei „Bewegung reduzieren“ oder ausgeschalteten Animationen gibt es keinen Lauf durchs Kopfbild, die Bühne öffnet sich gleich.

## 5. Grundsätze

- **Freude, kein Druck.** Das Hörnchen ist nie traurig oder hungrig. Wer nicht füttert, verliert nichts.
- **Ruhig.** Eine Karte nur bei neuen Nüssen, keine Push-Nachricht.
- **Privat.** Nüsse und Fütterungen sieht nur die Person selbst.
- **Kostenlos, nichts aus dem Netz.** Das Bild wird mit der App ausgeliefert, Bühne und Nüsse sind SVG, der Ton kommt aus dem Browser.
- Das **Herbst-Eichhörnchen** im Kopfbild bleibt unverändert. Das Streifenhörnchen ist ein eigenes Tier.

## 6. Technik

- **Datenbank** (`supabase/migrations/20261211_kc_club_hoernchen.sql`): **keine neue Tabelle**. Drei Zähler an `kc_club_garten` (`nuss_basis`, `nuss_geschenkt`, `nuss_gefuettert`), nur additive Spalten. RLS, Rechte, Spiegel und Sicherung bleiben unverändert.
  Eingespielt wird mit „Datenbank einspielen“ (Run workflow), erst nach Hansis „einspielen“. Ohne Migration liefert der Server `hoernchen: null`, dann gibt es einfach kein Hörnchen.
- **Server** (`kc-club`): Freigabe `hoernchen`. `garten_tag` zählt die Tage für Garten und Hörnchen (eine Zählung, auch nur mit Hörnchen-Freigabe) und liefert `hoernchen` mit.
  Neu sind `hoernchen_fuettern` (nur mit 3 Nüssen im Vorrat, auch für Aushilfen) und `hoernchen_schenken` (nur Clubleitung, nur aktive Mitglieder, nicht an sich selbst).
  Nüsse = 3 × (⌊Tage/30⌋ + Taten + Geschenke − nuss_basis) − nuss_gefuettert.
- **App:** `teile/hoernchen.js` (Karte, Lauf durchs Kopfbild, Bühne, Knabbern, Verschenken). Zwischenspeicher je Gerät `kc_club_hoernchen` `{ tag, h, gemeldet }`.
  Das Teil wird nur geladen, wenn heute noch nichts geholt wurde, neue Nüsse da sind oder man die Kachel öffnet. Kachel `hoernchen` (Meins, auch Aushilfen), Hilfe-Eintrag, Fensternamen.
- **Tests:** `tests/hoernchen.test.mjs`.

## 7. Später möglich

Einen Namen geben, Freundschaft (winkt, bringt eine Eichel), Jahreszeiten-Kleidung (Schal im Winter), weitere Bilder im gleichen Stil („sitzt mit dicken Backen“, „winkt zum Abschied“).
