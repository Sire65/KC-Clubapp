# Konzept: Teil-Übernahme in der Tauschbörse (KC-CLUB-DIENST-TAUSCH-TEIL)

Stand: 04.12.2026 · **Entwurf – noch nicht gebaut, noch nicht eingespielt.**
Anlass: Ein Mitglied gibt einen Dienst ganz ab (kommt gar nicht). Ein anderes Mitglied kann nur einen Teil der Zeit übernehmen, die genaue Zeit steht noch nicht fest.
Bisher tauscht die Tauschbörse immer den **ganzen** Dienst (Club-App `dienst_tausch_anbieten`/`dienst_tausch_aktion`, DP3 `club-dienst-tausch.js` `applyOne`).

## Entscheidungen Hansi (04.12.2026)

| Frage | Entscheidung |
|---|---|
| Was passiert mit der Restzeit? | **Neues Angebot** „Rest sucht Ersatz“ – automatisch, Mitteilung an alle, jemand anderes kann übernehmen (auch wieder teilweise). |
| Kleinster übernehmbarer Teil | **2 Stunden** (in Viertelstunden). |
| Einspielen | **Erst, wenn das Konzept genau feststeht** – weitere Änderungen von Wilfried möglich. Bis dahin nur dieses Papier. |

## Ablauf (Entwurf)

1. **Anbieten unverändert:** Das Mitglied stellt den ganzen Dienst ein („sucht Ersatz“, Mitteilung an alle).
2. **Teil übernehmen:** Neben „Ich übernehme“ gibt es „Ich übernehme nur einen Teil“ mit Von–Bis (Viertelstunden, innerhalb des Dienstes, mindestens 2 Std.).
3. **Rest wird neues Angebot:** Das Angebot wird geteilt – der übernommene Teil wartet auf die Bestätigung des Planers, für die übrige Zeit entsteht ein neues offenes Angebot (vor und/oder nach dem Teil, also höchstens zwei Reste), Mitteilung „🔁 Rest sucht Ersatz“ an alle.
4. **Planer bestätigt jeden Teil einzeln** (Club-App oder DP3). Mitteilungen wie bisher (beide Beteiligten + alle anderen).
5. **DP3 teilt die Schicht:** Beim Umschreiben eines bestätigten Teils wird die Schicht geteilt – der Teil wird eine eigene Schicht für das übernehmende Mitglied; die übrige Zeit bleibt beim abgebenden Mitglied, bis auch sie übernommen ist (Prüfprotokoll, genau einmal je Teil).
6. **Club-App rechnet Teile ein** (`dtPlanZeilen`: Mein Dienst, Dienst-Anmeldung, Dienstwunsch-Sollplan), bis DP3 umgeschrieben hat – danach wie heute nicht doppelt.
7. **Unbesetzter Rest:** Hinweis an die Planer rechtzeitig vor Dienstbeginn (z. B. 24 Std. und 2 Std. vorher).

## Offene Punkte (vor dem Bauen klären)

- **Rest kürzer als 2 Std.?** Darf ein Teil so gewählt werden, dass ein Rest unter 2 Std. übrig bleibt (der dann niemand übernehmen kann), oder muss jeder Rest auch mindestens 2 Std. haben bzw. 0 sein?
- **Pause:** Wer bekommt die Pause eines geteilten Dienstes (anteilig, beim längeren Teil, nach DP3-Pausenregel neu berechnet)?
- **Zeit noch unbekannt:** Soll ein Mitglied schon „kann teilweise, Zeit folgt“ vormerken können (für den Planer sichtbar), bevor es Von–Bis angibt?
- **Abgebendes Mitglied kommt gar nicht:** Bleibt der unbesetzte Rest im Sollplan beim abgebenden Mitglied stehen (wie heute) oder als „offen/unbesetzt“ markiert?
- **Weitere Wünsche von Wilfried** – hier ergänzen.

## Bis dahin (Übergang)

- Das abgebende Mitglied stellt den ganzen Dienst schon ein (funktioniert heute).
- Wer nur einen Teil kann, tippt **nicht** „Ich übernehme“ – das übernimmt heute den **ganzen** Dienst. Stattdessen dem Planer Bescheid geben; der Planer teilt die Schicht in DP3 und trägt den Teil direkt ein (oder bietet ihn nach dem Veröffentlichen einzeln an).

## Umfang beim Bauen (Feature-ID KC-CLUB-DIENST-TAUSCH-TEIL)

- Datenbank: `kc_club_dienst_tausch` + Verweis auf das Ursprungsangebot (`teil_von`), Teilzeiten in `start_zeit`/`ende_zeit`; `kc_dp_dienst_tausch_liste`/`_entscheiden` liefern/prüfen Teile; Migration + DB-Test.
- Club-Server: Aktion „teil_uebernehmen“ (Regeln in `dienst-tausch.js`, rein testbar), Rest-Angebote, Mitteilungen, `dtPlanZeilen` mit Teilzeiten.
- Club-App: Von–Bis-Auswahl (Auswahl statt Freitext), Anzeige der Teile und Reste.
- DP3: `applyOne` teilt die Schicht (neue Schicht-ID, Version, Sync), Anzeige im Dialog; Test.
- Tests, CHANGELOG, eine Version.
