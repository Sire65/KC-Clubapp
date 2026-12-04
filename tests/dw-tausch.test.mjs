// 4.5.0 KC-CLUB-DW-TAUSCH (04.12.2026, Fund Hansi „prüfe, ob das wirklich gebaut ist, auch in Zusammenarbeit mit DP2“):
// „Mein Dienstplan“ im DP2-Twinkey (Dienstwunsch) rechnet bestätigte Tausche aus der Tauschbörse ein – wie „Mein Dienst“ (KC-CLUB-DP2-EIN-STAND).
// Aufruf: node tests/dw-tausch.test.mjs (offline)
import fs from "node:fs";
import assert from "node:assert/strict";
import { stripTypeScriptTypes } from "node:module";
const lies = (f) => fs.readFileSync(new URL("../" + f, import.meta.url), "utf8");
const server = lies("supabase/functions/kc-club/index.ts");
const teil = (a, b) => server.slice(server.indexOf(a), server.indexOf(b));

// Rechnung im Sandkasten: dtPlanZeilen + dwSchichtenMitTausch (Typen weg, dtUhr fest auf Berlin)
// 4.7.0: Hilfen für Teil-Übergaben stehen vor dtPlanZeilen; Typen entfernt Node selbst (stripTypeScriptTypes)
const code = stripTypeScriptTypes(teil("const dtMin = ", "const dtPlaner =") + teil("function dwSchichtenMitTausch(", "// eigene kommende Dienste"));
const dtUhr = (iso) => new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(iso));
const { dwSchichtenMitTausch } = new Function("dtUhr", code + "; return { dwSchichtenMitTausch };")(dtUhr);

const P = "2026-11-20T10:00:00Z";
const plan = [
  { source_shift_id: "s1", work_date: "2026-12-09", start_time: "16:00:00", end_time: "20:00:00", break_minutes: 0, zone: "back", area: "Küche", published_at: P },
  { source_shift_id: "s2", work_date: "2026-12-12", start_time: "12:00:00", end_time: "16:00:00", break_minutes: 0, zone: "front", area: "Verkauf", published_at: P },
];
const ueb = [
  { dienst_ref: "s1", von_person: "KC-P-A", an_person: "KC-P-B", event_id: "E", work_date: "2026-12-09", start_zeit: "2026-12-09T15:00:00Z", ende_zeit: "2026-12-09T19:00:00Z", pause_min: 0, bereich: "Küche", zone: "back" },
  { dienst_ref: "s9", von_person: "KC-P-C", an_person: "KC-P-A", event_id: "E", work_date: "2026-12-05", start_zeit: "2026-12-05T09:00:00Z", ende_zeit: "2026-12-05T13:00:00Z", pause_min: 15, bereich: "Getränke", zone: "front" },
];

// Abgeber: abgegebener Dienst weg, übernommener dazu – sortiert, mit Planstand
const a = dwSchichtenMitTausch(plan, ueb, "KC-P-A");
assert.deepEqual(a.map((r) => r.source_shift_id), ["s9", "s2"], "s1 abgegeben, s9 übernommen, nach Tag sortiert");
assert.equal(a[0].start_time, "10:00"); assert.equal(a[0].end_time, "14:00"); assert.equal(a[0].break_minutes, 15);
assert.equal(a[0].published_at, P, "übernommener Dienst trägt den Planstand (DP2 liest planVersions[0].publishedAt)");
assert.equal(a[0].getauscht, true);
// Übernehmer: Dienst erscheint bei ihm (eigener Plan leer)
const b = dwSchichtenMitTausch([], ueb.filter((u) => u.an_person === "KC-P-B" || u.von_person === "KC-P-B"), "KC-P-B");
assert.deepEqual(b.map((r) => [r.source_shift_id, r.work_date, r.start_time, r.end_time]), [["s1", "2026-12-09", "16:00", "20:00"]]);
assert.equal(b[0].published_at, null, "ohne eigenen Plan kein Stand – wie bisher");
// ohne Tausch unverändert
assert.deepEqual(dwSchichtenMitTausch(plan, [], "KC-P-A").map((r) => r.source_shift_id), ["s1", "s2"]);

// Verdrahtung im Dienstwunsch-Laden
const dw = teil('case "dienstwunsch_laden": {', 'case "stunden_melden": {');
assert.ok(/\{ data: schichtenRoh \}/.test(dw), "Sollplan roh laden");
assert.ok(/dtDarf\(ich\)\.then\(\(ok\) => \(ok \? dtUebergaben\(\{ ab: "2000-01-01" \}, ich\.person_id\) : \[\]\)\)\.catch\(\(\) => \[\]\)/.test(dw), "Übergaben wie bei „Mein Dienst“, Fehler blockieren nie");
assert.ok(/const schichten = dwSchichtenMitTausch\(schichtenRoh \?\? \[\], tausch\.filter\(\(u: any\) => !u\.event_id \|\| u\.event_id === DW\.veranstaltung\), ich\.person_id\)/.test(dw), "nur Übergaben dieser Veranstaltung");
assert.ok(/schichten: schichten \?\? \[\]/.test(dw), "Antwort liefert die Schichten mit Tausch");
assert.ok(lies(".github/workflows/tests.yml").includes("node tests/dw-tausch.test.mjs"), "läuft in der CI");
console.log("dw-tausch: ok");

// 4.5.0 KC-CLUB-DIENST-TAUSCH-DP: DP3 hat die Übergabe in den Plan geschrieben (Schicht s1 steht jetzt bei KC-P-B) → genau einmal, nicht doppelt
{
  const umgeschrieben = [{ ...plan[0], person_id: "KC-P-B" }];
  const b2 = dwSchichtenMitTausch(umgeschrieben, ueb.filter((u) => u.an_person === "KC-P-B"), "KC-P-B");
  assert.deepEqual(b2.map((r) => r.source_shift_id), ["s1"], "übernommener Dienst genau einmal");
  assert.equal(b2[0].getauscht, undefined, "Zeile kommt aus dem Plan (DP3), nicht aus der Club-Rechnung");
  const a2 = dwSchichtenMitTausch([plan[1]], ueb, "KC-P-A");
  assert.deepEqual(a2.map((r) => r.source_shift_id), ["s9", "s2"], "Abgeber hat s1 nicht mehr");
  console.log("dw-tausch (DP3 umgeschrieben): ok");
}

// 4.5.0: Hinweis im Einzelplan nennt den echten Weg (eine Kachel „Dienst-Tausch-Börse“ gibt es nicht – Fund Hansi 04.12.2026)
{
  const app = lies("app.js");
  assert.ok(!/oder Kachel „Dienst-Tausch-Börse“/.test(app), "keine erfundene Kachel");
  assert.ok(app.includes("Zu finden unter <b>🗓️ Mein Dienst</b> (einfache Ansicht: „Mein Dienstplan“) → Kasten „Sollplan“ → <b>🔁 Tauschbörse</b>"), "richtiger Weg");
  assert.ok(/frei\("dienst_tausch"\) \? `<button class="knopf klein" onclick="\$\('mdBlatt'\)\.remove\(\);dtOeffnen\(\)">🔁 Tauschbörse/.test(app), "Knopf steht im Blatt „Mein Dienst“");
  console.log("dw-tausch (Hinweis Einzelplan): ok");
}
