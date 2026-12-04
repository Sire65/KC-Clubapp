// 4.7.0 KC-CLUB-DIENST-TAUSCH-TEIL (04.12.2026, Hansi „Christina kann nur einen Teil übernehmen – bauen und einspielen“, docs/KONZEPT_DIENST_TAUSCH_TEIL.md):
// Regeln (Viertelstunden, ≥ 2 Std., nicht das Ganze), Teilen (Rest = neue Angebote, Pause aufs längste Stück), Einrechnen in „Mein Dienst“ (Abgeber behält
// Reststücke, Übernehmer bekommt sein Stück mit der DP3-Kennung, nach dem DP3-Teilen nichts doppelt), Verdrahtung. Aufruf: node tests/dienst-tausch-teil.test.mjs (offline)
import fs from "node:fs";
import assert from "node:assert/strict";
import { stripTypeScriptTypes } from "node:module";
import { DT, dtTeilPruefen, dtTeilen, dtTeilZeiten } from "../supabase/functions/kc-club/dienst-tausch.js";
const lies = (f) => fs.readFileSync(new URL("../" + f, import.meta.url), "utf8");
const server = lies("supabase/functions/kc-club/index.ts"), app = lies("app.js");
const teil = (a, b) => { const i = server.indexOf(a); return server.slice(i, server.indexOf(b, i)); };
const Z = (hhmm) => Date.parse(`2026-12-09T${hhmm}:00+01:00`); // Mittwoch 09.12., Winterzeit
const winny = { startMs: Z("13:00"), endeMs: Z("18:00") };

// --- 1. Regeln ---
assert.equal(DT.teilMinStd, 2); assert.equal(DT.rasterMin, 15);
assert.equal(dtTeilPruefen(winny, Z("15:00"), Z("18:00")), null, "3 Std. am Ende");
assert.equal(dtTeilPruefen(winny, Z("14:15"), Z("16:15")), null, "2 Std. in der Mitte, Viertelstunden");
assert.match(dtTeilPruefen(winny, Z("13:00"), Z("18:00")), /ganze Dienst/);
assert.match(dtTeilPruefen(winny, Z("16:30"), Z("18:00")), /mindestens 2 Stunden/);
assert.match(dtTeilPruefen(winny, Z("14:10"), Z("16:30")), /15-Minuten/);
assert.match(dtTeilPruefen(winny, Z("12:00"), Z("15:00")), /innerhalb/);
assert.match(dtTeilPruefen(winny, Z("16:00"), Z("15:00")), /Beginn und Ende/);
// Teilen: Rest vorher/nachher, Pause aufs längste Stück (Gleichstand: das frühere)
{
  const t = dtTeilen(winny, Z("15:00"), Z("18:00"), 30);
  assert.deepEqual([t.teil.startMs, t.teil.endeMs, t.teil.pause], [Z("15:00"), Z("18:00"), 30]);
  assert.deepEqual(t.reste.map((x) => [x.startMs, x.endeMs, x.pause]), [[Z("13:00"), Z("15:00"), 0]]);
  const m = dtTeilen(winny, Z("14:00"), Z("16:00"), 30);
  assert.deepEqual(m.reste.map((x) => [x.startMs, x.endeMs, x.pause]), [[Z("13:00"), Z("14:00"), 0], [Z("16:00"), Z("18:00"), 0]], "zwei Reste");
  assert.equal(m.teil.pause, 30, "Gleichstand 2 Std. ↔ 2 Std.: das frühere Stück");
}
// Auswahlzeiten: Beginn 13:00–16:00, Ende 15:00–18:00 in Viertelstunden
{
  const z = dtTeilZeiten(winny);
  assert.equal(z.von[0], Z("13:00")); assert.equal(z.von.at(-1), Z("16:00")); assert.equal(z.von.length, 13);
  assert.equal(z.bis[0], Z("15:00")); assert.equal(z.bis.at(-1), Z("18:00"));
  assert.deepEqual(dtTeilZeiten({ startMs: Z("13:00"), endeMs: Z("15:00") }), { von: [], bis: [] }, "2-Std.-Dienst lässt sich nicht teilen");
}

// --- 2. Einrechnen (dtPlanZeilen) im Sandkasten ---
const dtUhr = (iso) => new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(iso));
const { dtPlanZeilen } = new Function("dtUhr", stripTypeScriptTypes(teil("const dtMin = ", "const dtPlaner =")) + "; return { dtPlanZeilen };")(dtUhr);
const iso = (hhmm) => new Date(Z(hhmm)).toISOString();
const X = "S-1795525878238-qen7", plan = [{ person_id: "KC-P-W", source_shift_id: X, work_date: "2026-12-09", start_time: "13:00:00", end_time: "18:00:00", break_minutes: 30, area: "Hinten" }];
const u1 = { id: "abcdef12-0000-4000-8000-000000000001", teil: true, dienst_ref: X, von_person: "KC-P-W", an_person: "KC-P-C", work_date: "2026-12-09", start_zeit: iso("15:00"), ende_zeit: iso("18:00"), pause_min: 30, bereich: "Hinten" };
const kurz = (rows) => rows.map((r) => [r.person_id, r.source_shift_id, String(r.start_time).slice(0, 5), String(r.end_time).slice(0, 5), r.break_minutes]);
{
  assert.deepEqual(kurz(dtPlanZeilen(plan, [u1])), [["KC-P-W", X, "13:00", "15:00", 0], ["KC-P-C", `${X}-Tabcdef12`, "15:00", "18:00", 30]],
    "Winny behält 13–15, Christina bekommt 15–18 (Pause beim längeren Stück, Kennung wie DP3)");
  assert.deepEqual(kurz(dtPlanZeilen([], [u1], "KC-P-C")), [["KC-P-C", `${X}-Tabcdef12`, "15:00", "18:00", 30]], "Christinas eigene Sicht");
  assert.deepEqual(kurz(dtPlanZeilen([{ ...plan[0], person_id: undefined }], [u1], "KC-P-W")), [[undefined, X, "13:00", "15:00", 0]], "Winnys eigene Sicht (Zeilen ohne person_id)");
  // DP3 hat geteilt: kein Doppel, nichts weiter abgezogen
  const geteilt = [{ ...plan[0], end_time: "15:00:00", break_minutes: 0 }, { ...plan[0], person_id: "KC-P-C", source_shift_id: `${X}-Tabcdef12`, start_time: "15:00:00", end_time: "18:00:00", break_minutes: 30 }];
  assert.deepEqual(kurz(dtPlanZeilen(geteilt, [u1])), [["KC-P-W", X, "13:00", "15:00", 0], ["KC-P-C", `${X}-Tabcdef12`, "15:00", "18:00", 30]], "nach DP3 genau einmal");
  // Rest 13–15 später von Bernd übernommen (auch Teil-Zeile) → Winny hat nichts mehr
  const u2 = { ...u1, id: "99887766-0000-4000-8000-000000000002", an_person: "KC-P-B", start_zeit: iso("13:00"), ende_zeit: iso("15:00"), pause_min: 0 };
  assert.deepEqual(kurz(dtPlanZeilen(plan, [u1, u2])).sort(), [["KC-P-B", `${X}-T99887766`, "13:00", "15:00", 0], ["KC-P-C", `${X}-Tabcdef12`, "15:00", "18:00", 30]].sort(), "ganz verteilt");
  assert.deepEqual(kurz(dtPlanZeilen(geteilt, [u1, u2])).sort(), [["KC-P-B", `${X}-T99887766`, "13:00", "15:00", 0], ["KC-P-C", `${X}-Tabcdef12`, "15:00", "18:00", 30]].sort(), "nach DP3 (erster Teil geteilt) ebenso");
  // Teil in der Mitte → Winny behält zwei Stücke
  const um = { ...u1, start_zeit: iso("14:00"), ende_zeit: iso("16:00"), pause_min: 30 };
  assert.deepEqual(kurz(dtPlanZeilen(plan, [um])).filter((r) => r[0] === "KC-P-W"), [["KC-P-W", X, "13:00", "14:00", 0], ["KC-P-W", X, "16:00", "18:00", 0]]);
  // ganze Übergabe unverändert wie bisher
  const ganz = { ...u1, teil: undefined, start_zeit: iso("13:00"), ende_zeit: iso("18:00") };
  assert.deepEqual(kurz(dtPlanZeilen(plan, [ganz])), [["KC-P-C", X, "13:00", "18:00", 30]]);
  // über Mitternacht
  const nacht = [{ ...plan[0], start_time: "20:00:00", end_time: "02:00:00", break_minutes: 0 }];
  const un = { ...u1, start_zeit: new Date(Date.parse("2026-12-09T23:00:00+01:00")).toISOString(), ende_zeit: new Date(Date.parse("2026-12-10T02:00:00+01:00")).toISOString(), pause_min: 0 };
  assert.deepEqual(kurz(dtPlanZeilen(nacht, [un])), [["KC-P-W", X, "20:00", "23:00", 0], ["KC-P-C", `${X}-Tabcdef12`, "23:00", "02:00", 0]]);
}

// --- 3. Verdrahtung ---
const akt = teil('case "dienst_tausch_aktion": {', 'case "dienst_heute": {');
assert.ok(akt.includes("const ft = dtTeilPruefen(a,") && akt.includes("teil = dtTeilen(a,"), "Server prüft und teilt");
assert.ok(/dtUebernehmenPruefen\(teil \? \{ \.\.\.a, startMs: teil\.teil!\.startMs, endeMs: teil\.teil!\.endeMs \} : a,/.test(akt), "Überschneidung nur für den Teil");
assert.ok(akt.includes('.insert(zeilen).select("*")') && akt.includes("teil: true, teil_von: r.teil_von ?? r.id"), "Reste als neue Angebote");
assert.ok(akt.includes("Der Rest des Dienstes konnte nicht angelegt werden") && akt.includes('.eq("status", w.nach);'), "kein halber Stand");
assert.ok(akt.includes("await dtRestMelden(rJetzt, reste, an!, ich.person_id);"), "Rest-Mitteilung an alle");
assert.ok(server.includes("teilVon: z.von.map(") && server.includes("teilBis: z.bis.map("), "Auswahlzeiten an die App");
assert.ok(server.includes("if (stuendlich) await dtOffenErinnernLauf()"), "Planer-Hinweis 24 Std. vorher");
assert.ok(/let \{ data, error \} = await holen\(grund \+ ",id,teil"\);[\s\S]{0,120}if \(error\) \(\{ data, error \} = await holen\(grund\)\);/.test(server), "ohne Spalte teil wie bisher");
assert.ok(app.includes("function dtTeilWaehlen(id)") && app.includes('api("dienst_tausch_aktion", { id, aktion: "uebernehmen", teil: { von: von.value, bis: bis.value } })'), "App: Von–Bis");
assert.ok(app.includes("✂️ Nur einen Teil</button>"), "App: Knopf");
const mig = lies("supabase/migrations/20261204_kc_dp_dienst_tausch_teil.sql");
assert.ok(mig.includes("(dienst_ref, von_person, start_zeit) where status in ('offen', 'uebernommen')") && mig.includes("drop index if exists public.kc_club_dienst_tausch_aktiv;"), "Eindeutigkeit je Stück");
assert.ok(mig.includes("'teil', t.teil, 'teil_von', t.teil_von"), "DP3-Liste mit Teil");
assert.ok(lies(".github/workflows/tests.yml").includes("node tests/dienst-tausch-teil.test.mjs"), "läuft in der CI");
console.log("dienst-tausch-teil: ok");
