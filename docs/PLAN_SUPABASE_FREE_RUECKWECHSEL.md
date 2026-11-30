# Plan: Supabase zurück in den Free-Tarif (KC-SUPABASE-FREE-ZURUECK)

Stand 30.11.2026. Hansi hat am 30.11. gesagt: „Ab Mitte Dezember will ich wieder in den Supabase Free wechseln … Plan ausarbeiten, zum Monatsanfang wechseln.“
Nichts davon ist schon umgesetzt. Jeder Schritt mit ✋ braucht vorher Hansis Freigabe.

**Entscheidungen von Hansi (30.11.):**
- Neon-Spiegel im Free-Tarif **2× täglich**.
- Der Weihnachtsmarkt ist **am 14.12. vorbei**. Danach fällt alles weg, was nur für den Markt läuft, und es bleiben nur die täglichen Dinge mit weniger Datenverkehr. Erst danach messen und schauen, was sich noch einsparen lässt.

## 1. Was sich beim Wechsel ändert

| | Pro (jetzt) | Free |
|---|---|---|
| Rechenleistung | mindestens „Micro“ (im Pro-Preis enthalten) | **„Nano“**, wird automatisch zurückgesetzt: halber Arbeitsspeicher, geteilte CPU. Die App startet etwas langsamer. |
| Ausgehender Datenverkehr (Egress) | 250 GB | **5 GB je Abrechnungszeitraum**, darüber wird gedrosselt |
| Datenbank | 8 GB | 500 MB, jetzt belegt: **204 MB** ✅ |
| Dateien | 100 GB | 1 GB, jetzt belegt: **149 MB** ✅ |
| Tägliche Sicherung durch Supabase | 7 Tage | **keine**: dann zählen nur noch unsere eigenen Sicherungen (Neon-Spiegel, Nachtsicherung, FRA, Zweitkopie Cloudflare/B2) |
| Realtime (direkte Leitung, seit 3.62.0 auch die Augen im Chat) | 5 Mio. Nachrichten, 500 Verbindungen | 2 Mio. Nachrichten, 200 Verbindungen: im Dashboard unter Usage → Realtime prüfen |
| Edge-Function-Aufrufe | 2 Mio. | 500.000: im Dashboard prüfen |

## 2. Zeitpunkt: am Anfang des Abrechnungszeitraums, nicht am Kalendermonat

- Das Egress-Kontingent zählt je **Abrechnungszeitraum**. Bisher lief er vom 26. bis zum 26.; die Sparmaßnahmen im November sollten deshalb am 26.11. um 03:00 UTC enden.
- Mit dem Pro-Wechsel am 24.11. kann sich der Zeitraum verschoben haben. **✋ Vorher im Dashboard nachsehen:** Organization → Billing → „Current billing cycle“.
- Wechseln **am ersten Tag des neuen Zeitraums ab Mitte Dezember**. Bleibt es beim 26., ist das der **26.12.2026**. Dann steht der Zähler bei 0, und der ganze Monat hat die vollen 5 GB.
- Pro wird monatlich abgerechnet. Was mit der Restzeit nach dem Wechsel passiert, im Dashboard beim Downgrade nachlesen.

## 3. Nach dem Weihnachtsmarkt (ab 15.12.): Markt-Teile abschalten, dann messen und einsparen

1. **Ab 15.12. abschalten bzw. ruhen lassen,** was nur für den Weihnachtsmarkt läuft. Zum Beispiel `kc-wm-push-5min` (Weihnachtsmarkt-Push) und weitere `wm`-/Markt-Jobs in `cron.job`. **✋ Liste vorher mit Hansi durchgehen.**
2. **15.–22.12. messen** (Schritte unten). Das ist der „normale Alltag“ ohne Markt. Erst diese Zahlen sagen, wie viel Free wirklich verbraucht.
3. **Einsparen:** Die größten Verbraucher suchen, mit `pg_stat_statements`, `kc_club_messwerte` und den Server-Aufrufen je Aktion. Nur eigene Tabellen nutzen, keine Supabase-Protokolle (KC-SPARSAM-PROTOKOLLE). Daraus eine Liste mit Vorschlägen für Hansi machen.

### Verbrauch messen

1. Im Dashboard unter Usage → Egress den Verbrauch pro Tag aufschreiben, mindestens 3 Tage.
2. Hochrechnen: **unter 130 MB pro Tag** ergibt unter 4 GB im Monat. Das passt, mit 1 GB Luft.
3. Liegt es darüber, bleiben die Sparmaßnahmen aus Abschnitt 4 dauerhaft an. Das ist ohnehin der Plan.
4. Realtime-Nachrichten und Edge-Aufrufe ebenso ansehen (Grenzen siehe Abschnitt 1).

## 4. Am Wechseltag: die Sparmaßnahmen vom November wieder einschalten (✋ Freigabe Hansi)

So waren sie vom 17. bis 24.11. eingestellt. Die Quelle ist `kc_db_mirror_audit` (Aktionen `mirror_spartakt_egress`, `notpaket_spartakt_egress`, `betriebswaechter_spartakt_egress`, `hintergrund_spartakt_egress`, `mirror_pause_egress`).
Damals waren sie nur vorübergehend gedacht, mit automatischer Rückstellung. Jetzt sollen sie **dauerhaft** gelten, also ohne Rückstell-Jobs.

| Job (pg_cron) | normal (jetzt) | im Free-Tarif |
|---|---|---|
| `kc-db-mirror-welle` | `11-40 4,13,22 * * *` (3× täglich) | **`11-40 4,22 * * *` (2× täglich, entschieden von Hansi am 30.11.)**. Im schlimmsten Fall gehen bis 18 h verloren, weil es im Free-Tarif keine Supabase-Sicherung gibt. |
| `kc-neon-low-compute-cycle` | `10 4,13,22 * * *` | `10 4,22 * * *` |
| `kc-club-notpaket-15min` | `9,24,39,54 * * * *` | `9 * * * *` (stündlich) |
| `kc-live-operations-watch-minute` | `2-59/5 * * * *` | `2-59/15 * * * *` |
| Hintergrundjobs: `kc-wm-push-5min`, `kc-traffic-guard-15m`, `kc-club-wartung-15min`, `kc-club-geplant-minute`, `kc-dp-wish-phase-v01952`, `kc-system-check-auto-15m`, `kc-termine-wartung-10min`, `kc-dp-nightly-push-v01936` | siehe `cron.job` | Die gedrosselten Werte vom 22.11. sind im Prüfprotokoll **nicht vollständig** gespeichert, dort steht nur „vorher“. **✋ Vor dem Wechsel je Job festlegen.** Faustregel: alle 5 Min. → 15 Min., alle 15 Min. → 60 Min., jede Minute → alle 5 Min. Ausnahme: `kc-club-geplant-minute` (später senden) höchstens auf 5 Min., sonst kommen geplante Nachrichten zu spät. System-Check und Traffic-Wächter stündlich, wie am 23.11. |

Umsetzung:
- Eine Migration `supabase/migrations/2026122x_kc_supabase_free_takte.sql` mit `cron.alter_job(...)` je Job.
- Ein Eintrag in `kc_db_mirror_audit` (Aktion `spartakt_free_dauerhaft`, vorher/nachher als JSON).
- Ein Rückweg in der Datei: die Werte aus der Spalte „normal“.
- Danach die Ruhe prüfen. Dann Supabase-Dashboard → Billing → Plan → **Free**.

## 5. Nach dem Wechsel (erste Woche)

- **Täglich:** den Egress im Dashboard ansehen. Liegt er über 70 % (3,5 GB) vor dem 20. des Zeitraums, Hansi Bescheid geben. Dann entweder weiter sparen oder zurück zu Pro.
- **Starttempo:** `kc_club_messwerte` bzw. die Startmessungen (`start_melden`) mit November vergleichen. Wird der App-Start spürbar langsamer (Nano), Hansi melden.
- **Sicherungen:** Spiegel-Läufe in `kc_db_mirror_runs` und die Nacht-/FRA-Sicherung prüfen. Sie sind jetzt die einzige Absicherung.
- **Realtime:** Die Augen im Chat (3.62.0) laufen über die direkte Leitung und kosten keine Datenbank-Abfrage, aber Realtime-Nachrichten. Bei Engpass gibt es zwei Möglichkeiten: Augen nur im Einzelchat zeigen oder die Anmeldung verzögern.
- **Pausieren:** Free-Projekte pausieren nach 7 Tagen ohne Nutzung. Bei täglicher Nutzung und den Hintergrundjobs ist das kein Thema.

## 6. Notfall-Rückweg

- Wird der Egress im Free-Tarif knapp oder die App zu langsam: Dashboard → Billing → **Pro** (geht sofort, ohne Ausfall).
- Danach die Takte mit der Rückweg-Datei wieder auf „normal“ stellen und einen Audit-Eintrag `spartakt_egress_aufgehoben` anlegen, wie am 24.11.

## Erledigt / offen

- [ ] Abrechnungszeitraum im Dashboard prüfen → Wechseltag festlegen
- [x] Spiegel-Takt: 2× täglich (Hansi 30.11.)
- [ ] ✋ Ab 15.12.: Weihnachtsmarkt-Jobs abschalten (Liste mit Hansi)
- [ ] 15.–22.12.: Alltag ohne Markt messen, Einsparvorschläge an Hansi
- [ ] ✋ Hintergrund-Takte festlegen
- [ ] Migration mit Takten und Rückweg vorbereiten, Tests
- [ ] Am Wechseltag: Takte setzen → auf Free umstellen → Audit
- [ ] Erste Woche beobachten
