// 4.195.0 KC-CLUB-FAHRT-STAMM (Hansi 28.12.2026): Die Fahrtkosten-Abrechnung rechnet mit den km aus den Stammdaten (echte Strecke × 2), wenn dort eine steht.
// Führt fsProfil, fsVorschlag und fsSammelVorbereiten des Servers mit nachgebildeter Datenbank aus. Aufruf: node tests/fahrt-stamm.test.mjs (offline)
import fs from "node:fs";
import assert from "node:assert/strict";
import { stripTypeScriptTypes } from "node:module";
import { programmText } from "./programm.mjs";
process.removeAllListeners("warning"); process.on("warning", (w) => { if (w.name !== "ExperimentalWarning") console.warn(w); });
const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const server = lies("supabase/functions/kc-club/index.ts"), app = programmText(), ci = lies(".github/workflows/tests.yml");
const block = server.slice(server.indexOf("// ---------- KICC-F-113 / KC-CLUB-STUNDENKONTO"), server.indexOf("async function sonderstundenLaden(pid: string) {"));
const tag = (t) => ({ org_id: "KC_WERNE", event_id: "KC-WM-2026", status: "published", work_date: `2026-12-${t}`, day_type: "market" });
const dienst = (pid, key, t, art = "stand") => ({ org_id: "KC_WERNE", person_id: pid, event_id: "KC-WM-2026", status: "published", entry_key: key, work_date: `2026-12-${t}`, start_h: 11, end_h: 15, minutes: 240, art, anlass: art === "stand" ? "Dienst am Stand" : "Kochen", ...(art === "sonder" ? { special_event_id: "SE-1" } : {}) });
const T = {
  kc_club_fahrtprofil: [{ person_id: "P1", art: "auto", km: 40, geaendert_am: "2026-11-20T10:00:00Z" }, { person_id: "P2", art: "auto", km: 18 }, { person_id: "P3", art: "keine", km: null }],
  kc_club_person_einstellung: [{ person_id: "P1", schluessel: "anfahrt_km", wert: { km: 12.4 } }, { person_id: "P3", schluessel: "anfahrt_km", wert: { km: 7 } }, { person_id: "P2", schluessel: "anfahrt_km", wert: { km: 0 } }],
  kc_dp_days_published: ["04", "05", "20"].map(tag),
  kc_dp_konto_published: [dienst("P1", "A-1", "04"), dienst("P1", "A-2", "05", "sonder"), dienst("P2", "B-1", "04")],
  kc_dp_timeclock_actuals: [], kc_club_erstattung: [], kc_dp_carpools: [] };
const db = { from: (name) => { const f = []; let one = false; const p = { select: () => p, eq: (k, v) => (f.push((r) => r[k] === v), p), neq: (k, v) => (f.push((r) => r[k] !== v), p), in: (k, v) => (f.push((r) => v.includes(r[k])), p),
  gte: () => p, limit: () => p, order: () => p, maybeSingle: () => (one = true, p), then: (ok) => { const rows = (T[name] || []).filter((r) => f.every((g) => g(r))); ok(one ? { data: rows[0] ?? null, error: null } : { data: rows, error: null }); } }; return p; } };
class Fehler extends Error { constructor(m, status = 400) { super(m); this.status = status; } }
const S = Function("db", "ORG", "DW", "berlinTag", "berlinStunde", "txt", "dtPlaner", "Fehler", "kmSaetze", "satzFuer", "senden", "APP_URL", "jetzt",
  `${stripTypeScriptTypes(block)}\nreturn { fsVorschlag, fsSammelVorbereiten, fsProfil };`)(
  db, "KC_WERNE", { veranstaltung: "KC-WM-2026", name: "Weihnachtsmarkt Werne 2026" }, () => "2026-12-22", () => 10, (v, max) => String(v ?? "").trim().slice(0, max), () => false, Fehler,
  async () => [{ satz: 0.3, ab: "2000-01-01" }], () => 0.3, async () => null, "https://x", () => "2026-12-22T10:00:00Z");

// Stammdaten gehen vor der eigenen Angabe (40 km selbst eingetragen, 12,4 km ein Weg hinterlegt → 24,8 km)
let p = await S.fsProfil("P1"); assert.deepEqual([p.art, p.km, p.kmQuelle, p.kmStamm, p.kmEin], ["auto", 24.8, "stamm", 24.8, 12.4]);
p = await S.fsProfil("P2"); assert.deepEqual([p.art, p.km, p.kmQuelle, p.kmStamm], ["auto", 18, "selbst", null], "ohne gültige Strecke gilt die eigene Angabe");
p = await S.fsProfil("P3"); assert.deepEqual([p.art, p.km, p.kmStamm], ["keine", null, 14], "„keine Fahrtkosten“ bleibt die Entscheidung des Mitglieds");
p = await S.fsProfil("P9"); assert.deepEqual([p.art, p.km, p.kmQuelle, p.geaendert], ["keine", null, "selbst", null]);
let v = await S.fsVorschlag("P1", ""); assert.deepEqual(v.zeilen.filter((z) => z.zaehlt).map((z) => z.km), [24.8, 24.8], "der Vorschlag rechnet mit den Stammdaten");
// Einreichen: Stand höchstens Stammdaten, weniger geht, Sondereinsatz bleibt frei
const ich = { person_id: "P1" };
await assert.rejects(() => S.fsSammelVorbereiten(ich, { zeilen: { "A-1": { km: 40 } } }), /höchstens 24,8 km \(laut Stammdaten\)/);
let q = { zeilen: { "A-1": { km: 10 }, "A-2": { km: 90 } } }; await S.fsSammelVorbereiten(ich, q);
assert.deepEqual(q.positionen.map((x) => x.km), [10, 90]); assert.match(q.bemerkung, /km zum Stand laut Stammdaten \(2 × 12,4 km\)\./);
q = {}; await S.fsSammelVorbereiten(ich, q); assert.deepEqual(q.positionen.map((x) => x.km), [24.8, 24.8]);
q = { zeilen: { "B-1": { km: 60 } } }; await S.fsSammelVorbereiten({ person_id: "P2" }, q); assert.deepEqual(q.positionen.map((x) => x.km), [60]); assert.match(q.bemerkung, /km zum Stand selbst angegeben \(keine Strecke in den Stammdaten\)\./);
// Vertrag: Fahrtprofil speichern nimmt die Stammdaten; App sperrt das Feld und erklärt es
const fp = server.slice(server.indexOf('case "fahrtprofil": {'), server.indexOf('case "parkausweis": {'));
assert.ok(/const stamm = art === "auto" \? \(await fsProfil\(ich\.person_id\)\)\.kmStamm : null;/.test(fp) && /if \(art === "auto" && stamm != null\) km = stamm;/.test(fp), "eine eigene Zahl überschreibt die Stammdaten nicht");
for (const t of ["teile/fahrten.js", "teile/einweg.js"]) { const x = lies(t); assert.ok(x.includes('${p.kmStamm != null ? "readonly" : ""}') && x.includes("${fahrtStammHtml(p)}"), t); }
assert.ok(/function fahrtStammHtml\(p\)/.test(app) && /laut Stammdaten \(2 × /.test(app) && /noch keine Strecke hinterlegt/.test(app));
assert.ok(ci.includes("tests/fahrt-stamm.test.mjs"), "Test läuft bei GitHub");
console.log("fahrt-stamm: alles grün");
