#!/usr/bin/env bash
# KC-EINSPIELEN-SPERRE (Wunsch Hansi 04.11.2026 „Eigentlich hätte ja kein Update reingespielt werden dürfen. … Anne, Wilfried und ich
# waren drin“ – „Ja bauen oder ich sage es explizit: Einspielen“). Läuft in „Seite veröffentlichen“ und „Server hochladen“ direkt vor dem
# Wartungsfenster, also kurz bevor die neue Version bei den Mitgliedern ankommt (nicht schon beim Push – dazwischen liegen Minuten).
#
#   1. Termin: neue App-/Server-Version nur 11:45–13:00 oder 23:50–00:30 Uhr (deutsche Zeit) – sonst Abbruch, nichts geht raus.
#      KC-EINSPIELEN-ABENDTERMIN (Wunsch Hansi 19.11.2026 „abends um 20 Uhr waren viele drin – 23 Uhr oder eine passendere Zeit“): Abendtermin
#      von 20 auf 23:50 Uhr verlegt – App-Starts 14 Tage: 20 Uhr ≈ 2,1/Tag, 23 Uhr ≈ 0,3, 0 Uhr ≈ 0,1. Nicht 23:00: der Neon-Spiegel läuft
#      22:05–22:45 UTC (Winter 23:05–23:45 Uhr). Im Sommer (00:05–00:45 Uhr) wartet die Ruhe-Prüfung unten die Spiegelung ab.
#      Ausnahme: Hansi hat ausdrücklich „einspielen“ gesagt → im Commit-Text „[Hansi: einspielen]“ (oder Run workflow, art = hansi).
#   2. Ruhe: nicht während Spiegelung/Datensicherung und nicht, solange außer dem Admin jemand in der App ist – dann alle 5 Min. neu prüfen,
#      höchstens 60 Min.; danach Abbruch (Hansi fragen, dann „Run workflow“).
#      KC-EINSPIELEN-NUR-ADMIN (Wunsch Hansi 22.12.2026 „Beim Einspielen von Updates darf keiner drin sein außer ich als Admin“ – vorher: höchstens 2).
#      Der Server liefert dafür „ohneAdmin“; kennt er das noch nicht (alter Server), gilt übergangsweise die alte Grenze (höchstens 2 insgesamt).
#   Notfall (Sicherheit, App für Mitglieder unbenutzbar, Datensicherung kaputt): „[Notfall]“ im Commit-Text (art = notfall) – ohne Warten,
#   vorher kurze Rückmeldung an Hansi (AGENTS.md).
#   Ändert der Push weder version.json noch den Server (z. B. nur Werkzeuge/Doku), startet keine App neu → nichts abzuwarten.
#   3. KC-EINSPIELEN-ABSTAND (Wunsch Hansi 13.11.2026, nach 2.943.0 und 2.944.0 innerhalb von 7 Min. – Hansis Update lief mitten in die
#      zweite Version, Start 39 s): ist die letzte andere Version vor weniger als 15 Min. live gegangen, wartet dieser Ablauf den Rest ab.
#      Gilt auch bei [Hansi: einspielen]; nur [Notfall] wartet nicht. Klappt die Abfrage bei GitHub nicht, wird nicht gewartet.
#
# Aufruf: tools/einspielen-ruhe.sh <termin|hansi|notfall> <ja|nein>      (2. Wert: neue Version dabei?)
# Für Tests: EINSPIEL_UHR=HHMM (Berlin), EINSPIEL_UTC=HHMM, EINSPIEL_DRIN=<Zahl>, EINSPIEL_TAKT=<Sek.>, EINSPIEL_RUNDEN=<Anzahl>,
#            EINSPIEL_LETZTE_MIN=<Minuten seit der letzten anderen Version>, EINSPIEL_ABSTAND_SCHLAF=0 (nicht wirklich schlafen)
set -u
art="${1:-termin}"; neu="${2:-ja}"
takt="${EINSPIEL_TAKT:-300}"; runden="${EINSPIEL_RUNDEN:-12}"

if [ "$neu" != "ja" ]; then echo "Keine neue App- oder Server-Version – nichts abzuwarten."; exit 0; fi
if [ "$art" = "notfall" ]; then echo "NOTFALL – wird ohne Warten eingespielt (Hansi vorher Bescheid geben)."; exit 0; fi

if [ "$art" != "hansi" ]; then
  hm=$((10#${EINSPIEL_UHR:-$(TZ=Europe/Berlin date +%H%M)}))
  if ! { [ "$hm" -ge 1145 ] && [ "$hm" -le 1300 ]; } && ! { [ "$hm" -ge 2350 ] || [ "$hm" -le 30 ]; }; then
    echo "::error::Außerhalb der Einspiel-Termine (12 Uhr und 23:50 Uhr) – nichts wird eingespielt. Nur wenn Hansi ausdrücklich „einspielen“ sagt: [Hansi: einspielen] in den Commit-Text, sonst zum Termin per „Run workflow“."
    exit 1
  fi
fi

# 4. KC-EINSPIELEN-EINE-VERSION (Wunsch Hansi 19.11.2026 „ja bündeln, EINE Version“ – Anlass: Abendtermin 19.11. mit 2.984.0 und 2.985.0
#    aus zwei Sitzungen innerhalb von 4 Min.): je Einspiel-Termin (12 bzw. 23:50 Uhr) geht höchstens EINE neue Version raus. Ist im laufenden
#    Termin schon eine andere Version live gegangen, bricht dieser Ablauf ab (rot, nichts geht raus) → Änderungen zur nächsten Version bündeln
#    und zum nächsten Termin per „Run workflow“ (beide Abläufe). [Hansi: einspielen] und [Notfall] sind ausgenommen.
#    Erkennung: erfolgreiche „Seite veröffentlichen“-Läufe auf main seit Terminbeginn, deren version.json sich von der Version vor dem Termin
#    und von der eigenen unterscheidet (Pushes ohne neue Version zählen nicht). Klappt die Abfrage bei GitHub nicht, wird nicht gesperrt.
gh_api() { curl -sS -m 20 -H "Authorization: Bearer $GH_TOKEN" -H "Accept: application/vnd.github+json" "https://api.github.com/repos/$GITHUB_REPOSITORY/$1"; }
version_bei() { gh_api "contents/version.json?ref=$1" | jq -r '.content // empty' 2>/dev/null | base64 -d 2>/dev/null | jq -r '.version // empty' 2>/dev/null; }
termin_belegt() { # gibt die andere Version aus, die in diesem Termin schon live ging; leer = frei oder unbekannt
  if [ -n "${EINSPIEL_TERMIN_BELEGT+x}" ]; then echo "$EINSPIEL_TERMIN_BELEGT"; return; fi
  [ -z "${GH_TOKEN:-}" ] || [ -z "${GITHUB_REPOSITORY:-}" ] && return
  local hm start runs vor meine sha v
  hm=$((10#$(TZ=Europe/Berlin date +%H%M)))
  if [ "$hm" -ge 2350 ]; then start=$(TZ=Europe/Berlin date -d "today 23:50" +%s)
  elif [ "$hm" -le 30 ]; then start=$(TZ=Europe/Berlin date -d "yesterday 23:50" +%s)
  else start=$(TZ=Europe/Berlin date -d "today 11:45" +%s); fi
  runs=$(gh_api "actions/workflows/seite-veroeffentlichen.yml/runs?branch=main&status=success&per_page=30") || return
  meine=$(jq -r '.version // empty' "$(dirname "$0")/../version.json" 2>/dev/null)
  vor=$(echo "$runs" | jq -r --argjson s "$start" '[.workflow_runs[] | select((.updated_at | fromdateiso8601) < $s)][0].head_sha // empty' 2>/dev/null)
  [ -z "$vor" ] || [ -z "$meine" ] && return
  vor=$(version_bei "$vor"); [ -z "$vor" ] && return
  for sha in $(echo "$runs" | jq -r --argjson s "$start" --arg eigen "${GITHUB_SHA:-}" \
      '.workflow_runs[] | select((.updated_at | fromdateiso8601) >= $s and .head_sha != $eigen) | .head_sha' 2>/dev/null | sort -u); do
    v=$(version_bei "$sha")
    if [ -n "$v" ] && [ "$v" != "$vor" ] && [ "$v" != "$meine" ]; then echo "$v"; return; fi
  done
}
if [ "$art" = "termin" ]; then
  belegt=$(termin_belegt)
  if [ -n "$belegt" ]; then
    echo "::error::In diesem Einspiel-Termin ist schon Version $belegt live gegangen – je Termin nur EINE Version (KC-EINSPIELEN-EINE-VERSION). Änderungen zur nächsten Version bündeln und zum nächsten Termin per „Run workflow“ (beide Abläufe) einspielen."
    exit 1
  fi
  echo "Einspiel-Termin noch frei – diese Version ist die einzige in diesem Termin."
fi

ABSTAND_MIN=15
letzte_min() { # Minuten seit die letzte ANDERE Version live ging (Ablauf „Seite veröffentlichen“ auf main); leer = unbekannt
  if [ -n "${EINSPIEL_LETZTE_MIN:-}" ]; then echo "$EINSPIEL_LETZTE_MIN"; return; fi
  [ -z "${GH_TOKEN:-}" ] || [ -z "${GITHUB_REPOSITORY:-}" ] && return
  local zeit
  zeit=$(curl -sS -m 20 -H "Authorization: Bearer $GH_TOKEN" -H "Accept: application/vnd.github+json" \
    "https://api.github.com/repos/$GITHUB_REPOSITORY/actions/workflows/seite-veroeffentlichen.yml/runs?branch=main&status=success&per_page=10" \
    | jq -r --arg sha "${GITHUB_SHA:-}" '[.workflow_runs[] | select(.head_sha != $sha)][0].updated_at // empty' 2>/dev/null)
  [ -z "$zeit" ] && return
  echo $(( ($(date -u +%s) - $(date -u -d "$zeit" +%s)) / 60 ))
}
m=$(letzte_min)
if [ -n "$m" ] && [ "$m" -ge 0 ] && [ "$m" -lt "$ABSTAND_MIN" ]; then
  rest=$((ABSTAND_MIN - m))
  echo "Die letzte Version ging vor $m Min. live – warte noch $rest Min. (KC-EINSPIELEN-ABSTAND: höchstens eine Version je $ABSTAND_MIN Min.)."
  [ "${EINSPIEL_ABSTAND_SCHLAF:-1}" != "0" ] && sleep $((rest * 60))
elif [ -z "$m" ]; then
  echo "::warning::Zeitpunkt der letzten Version nicht abrufbar – Abstand wird nicht geprüft."
else
  echo "Letzte andere Version vor $m Min. – Abstand eingehalten."
fi

im_fenster() { # Spiegel :05–:45 um 4/13/22 UTC (seit 15.11.2026), Neon-Nachtsicherung 0:35–1:00, FRA-Sicherung 1:00–3:00
  local u=$((10#${EINSPIEL_UTC:-$(date -u +%H%M)})) h m
  h=$((u / 100)); m=$((u % 100))
  case "$h" in 4|13|22) [ "$m" -ge 5 ] && [ "$m" -le 45 ] && return 0;; esac # KC-SPIEGEL-SCHONEND (15.11.2026): Spiegel 04/13/22 UTC, Welle :11–:40
  [ "$u" -ge 35 ] && [ "$u" -lt 300 ] && return 0
  return 1
}

wie_viele() { # „<Zahl> <Grenze>“: Personen in der App ohne Admin (Grenze 0) – alter Server: alle (Grenze 2); leer = Server antwortet nicht
  if [ -n "${EINSPIEL_DRIN:-}" ]; then echo "$EINSPIEL_DRIN 0"; return; fi
  [ -z "${ACTIONS_ID_TOKEN_REQUEST_URL:-}" ] && return
  local token antwort
  token=$(curl -sS -m 15 -H "Authorization: bearer $ACTIONS_ID_TOKEN_REQUEST_TOKEN" "$ACTIONS_ID_TOKEN_REQUEST_URL&audience=kc-einspielen" | jq -r .value)
  antwort=$(curl -sS -m 20 -X POST "https://ptblnpiroqftcvlsrhac.supabase.co/functions/v1/kc-club" -H "content-type: application/json" \
    -H "Authorization: Bearer $token" -d '{"action":"einspielen_ruhe"}')
  echo "$antwort" | jq -r 'if .ohneAdmin != null then "\(.ohneAdmin) 0" elif .drin != null then "\(.drin) 2" else empty end' 2>/dev/null
}

for ((i = 1; i <= runden; i++)); do
  if im_fenster; then
    echo "Runde $i: Spiegelung/Datensicherung läuft gerade – warte $takt s."
  else
    read -r n grenze <<< "$(wie_viele)"
    if [ -z "${n:-}" ]; then
      echo "::warning::Anzahl in der App nicht abrufbar (Server antwortet nicht oder kennt die Frage noch nicht) – es wird eingespielt."
      exit 0
    fi
    if [ "$grenze" = 0 ]; then
      if [ "$n" -le 0 ]; then echo "Runde $i: außer dem Admin niemand in der App – es wird eingespielt."; exit 0; fi
      echo "Runde $i: $n in der App (ohne Admin) – warte $takt s."
    else
      if [ "$n" -le "$grenze" ]; then echo "Runde $i: $n in der App (alter Server, Grenze $grenze) – ruhig genug, es wird eingespielt."; exit 0; fi
      echo "Runde $i: $n in der App (mehr als $grenze) – warte $takt s."
    fi
  fi
  [ "$i" -lt "$runden" ] && sleep "$takt"
done
echo "::error::Nach $((runden * takt / 60)) Min. immer noch nicht ruhig – nichts wird eingespielt. Hansi fragen, dann „Run workflow“."
exit 1
