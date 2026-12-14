// KICC-F-114 / KC-CLUB-FAHRTKOSTEN-SAMMEL (Hansi 25./26.11.2026): Fahrtprofil (Vorgabe „keine Fahrtkosten“) und Sammel-Abrechnung je Veranstaltung.
// Führt Vorschlag und Vorbereitung des Servers mit nachgebildeter Datenbank aus: nur geprüfte Dienste, je Tag eine Fahrt, Mitfahrer 0 km, schon abgerechnete
// Tage nie doppelt, erst nach der Veranstaltung, Änderungen nur innerhalb des Vorschlags; dazu die Plausibilität der App und die Einbindung.
// Aufruf: node tests/fahrten.test.mjs (offline)
import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
import { stripTypeScriptTypes } from "node:module";
import { programmText } from "./programm.mjs";
process.removeAllListeners("warning"); process.on("warning", (w) => { if (w.name !== "ExperimentalWarning") console.warn(w); });
const server = fs.readFileSync(new URL("../supabase/functions/kc-club/index.ts", import.meta.url), "utf8");
const teil = fs.readFileSync(new URL("../teile/fahrten.js", import.meta.url), "utf8");
const sql = fs.readFileSync(new URL("../supabase/migrations/20261126_kc_club_fahrtprofil.sql", import.meta.url), "utf8");
const ci = fs.readFileSync(new URL("../.github/workflows/tests.yml", import.meta.url), "utf8");
const app = programmText();

// ---------- 1. Server ausführen ----------
const block = server.slice(server.indexOf("// ---------- KICC-F-113 / KC-CLUB-STUNDENKONTO"), server.indexOf("async function sonderstundenLaden(pid: string) {"));
assert.ok(block.includes("// ---------- KICC-F-114 / KC-CLUB-FAHRTKOSTEN-SAMMEL"), "Block KC-CLUB-FAHRTKOSTEN-SAMMEL fehlt");
const T = {
  kc_club_fahrtprofil: [{ person_id: "P1", art: "auto", km: 24, geaendert_am: "2026-11-20T10:00:00Z" }, { person_id: "P2", art: "keine", km: null }],
  kc_dp_days_published: [{ org_id: "KC_WERNE", event_id: "KC-WM-2026", status: "published", work_date: "2026-12-02", day_type: "setup" },
    ...["04", "05", "06", "07", "08", "09", "10", "11", "12", "20"].map((t) => ({ org_id: "KC_WERNE", event_id: "KC-WM-2026", status: "published", work_date: `2026-12-${t}`, day_type: "market" }))],
  kc_dp_konto_published: [
    { org_id: "KC_WERNE", person_id: "P1", event_id: "KC-WM-2026", status: "published", entry_key: "A-SE-1", work_date: "2026-11-10", start_h: 7, end_h: 15.5, minutes: 510, art: "sonder", anlass: "Grünkohl kochen", special_event_id: "SE-GK" },
    { org_id: "KC_WERNE", person_id: "P1", event_id: "KC-WM-2026", status: "published", entry_key: "A-SE-2", work_date: "2026-11-20", start_h: 14, end_h: 15.5, minutes: 90, art: "erstattung", anlass: "Besorgungen & Fahrten", special_event_id: "SE-BF" },
    { org_id: "KC_WERNE", person_id: "P1", event_id: "KC-WM-2026", status: "published", entry_key: "A-1", work_date: "2026-12-04", start_h: 11, end_h: 17.5, minutes: 390, art: "stand", anlass: "Dienst am Stand" },
    { org_id: "KC_WERNE", person_id: "P1", event_id: "KC-WM-2026", status: "published", entry_key: "A-2", work_date: "2026-12-04", start_h: 19, end_h: 22, minutes: 180, art: "stand", anlass: "Dienst am Stand" },
    { org_id: "KC_WERNE", person_id: "P1", event_id: "KC-WM-2026", status: "published", entry_key: "A-3", work_date: "2026-12-05", start_h: 15, end_h: 23, minutes: 480, art: "stand", anlass: "Dienst am Stand" },
    { org_id: "KC_WERNE", person_id: "P1", event_id: "KC-WM-2026", status: "published", entry_key: "A-SE-3", work_date: "2026-12-08", start_h: 9, end_h: 12, minutes: 180, art: "sonder", anlass: "Getränke mischen", special_event_id: "SE-GM" },
    { org_id: "KC_WERNE", person_id: "P1", event_id: "KC-WM-2026", status: "published", entry_key: "A-4", work_date: "2026-12-11", start_h: 11, end_h: 20, minutes: 540, art: "stand", anlass: "Dienst am Stand" },
    { org_id: "KC_WERNE", person_id: "P1", event_id: "KC-WM-2026", status: "removed", entry_key: "A-weg", work_date: "2026-12-12", minutes: 60, art: "stand" },
    { org_id: "KC_WERNE", person_id: "P2", event_id: "KC-WM-2026", status: "published", entry_key: "B-1", work_date: "2026-12-04", start_h: 11, end_h: 17, minutes: 360, art: "stand", anlass: "Dienst am Stand" }],
  kc_dp_timeclock_actuals: [
    { id: "tc111111", org_id: "KC_WERNE", person_id: "P1", event_id: "KC-WM-2026", work_date: "2026-12-19", start_time: "11:00:00", end_time: "18:00:00", break_minutes: 0, status: "complete" },
    { id: "tc222222", org_id: "KC_WERNE", person_id: "P1", event_id: "KC-WM-2026", work_date: "2026-12-04", start_time: "11:00:00", end_time: "17:30:00", break_minutes: 0, status: "complete" }],
  kc_club_erstattung: [{ id: "E1", person_id: "P1", status: "eingereicht", sammel: null, summe: 7.2, erstellt_am: "2026-12-12T10:00:00Z", positionen: [{ art: "fahrt", datum: "2026-12-11", km: 24 }] }],
  kc_dp_carpools: [{ org_id: "KC_WERNE", event_id: "KC-WM-2026", status: "published", special_event_id: "SE-GM", fahrer_id: "P9", mitfahrer: ["P1"] }],
};
const db = { from: (name) => { const f = []; let one = false, ord = null; const p = { select: () => p, eq: (k, v) => (f.push((r) => r[k] === v), p), neq: (k, v) => (f.push((r) => r[k] !== v), p),
  in: (k, v) => (f.push((r) => v.includes(r[k])), p), gte: (k, v) => (f.push((r) => String(r[k]) >= v), p), limit: () => p, order: (k, o) => ((ord = [k, o?.ascending !== false]), p), maybeSingle: () => (one = true, p),
  then: (ok) => { const rows = (T[name] || []).filter((r) => f.every((g) => g(r)));
    if (ord) rows.sort((a, b) => (String(a[ord[0]]) < String(b[ord[0]]) ? -1 : String(a[ord[0]]) > String(b[ord[0]]) ? 1 : 0) * (ord[1] ? 1 : -1));
    ok(one ? { data: rows[0] ?? null, error: null } : { data: rows, error: null }); } }; return p; } };
class Fehler extends Error { constructor(m, status = 400) { super(m); this.status = status; } }
let HEUTE = "2026-12-22";
const S = Function("db", "ORG", "DW", "berlinTag", "berlinStunde", "txt", "dtPlaner", "Fehler", "kmSaetze", "satzFuer", "senden", "APP_URL", "jetzt",
  `${stripTypeScriptTypes(block)}\nreturn { fsVorschlag, fsSammelVorbereiten, FS_SAMMEL, FS, fsProfil };`)(
  db, "KC_WERNE", { veranstaltung: "KC-WM-2026", name: "Weihnachtsmarkt Werne 2026" }, () => HEUTE, () => 10, (v, max) => String(v ?? "").trim().slice(0, max), () => false, Fehler,
  async () => [{ satz: 0.3, ab: "2000-01-01" }], (saetze, datum) => saetze.filter((x) => x.ab <= datum).at(-1)?.satz ?? 0.3, async () => null, "https://x", () => "2026-12-22T10:00:00Z");

let v = await S.fsVorschlag("P1", "");
const z = (k) => v.zeilen.find((x) => x.key === k);
assert.equal(v.veranstaltung.id, "KC-WM-2026"); assert.equal(v.veranstaltung.ende, "2026-12-20"); assert.equal(v.abrechenbar, true, "nach dem letzten Tag abrechenbar");
assert.equal(JSON.stringify(v.zeilen.map((x) => x.datum)), JSON.stringify([...v.zeilen.map((x) => x.datum)].sort()), "chronologisch");
assert.equal(z("A-SE-1").zaehlt, true); assert.equal(z("A-SE-1").km, 24, "Sondereinsatz: km aus dem Fahrtprofil");
assert.match(z("A-SE-2").grund, /schon mit der Erstattung/, "Zeit aus der Erstattung hat ihre km schon");
assert.equal(z("A-1").zaehlt, true); assert.match(z("A-2").grund, /gleicher Tag/, "je Tag nur eine Fahrt");
assert.match(z("A-SE-3").grund, /Mitfahrer/, "Mitfahrer: der Fahrer rechnet ab"); assert.equal(z("A-SE-3").km, 0);
assert.match(z("A-4").grund, /schon abgerechnet \(Antrag vom 12\.12\.2026\)/, "nie doppelt mit einer Einzel-Erstattung");
assert.ok(!v.zeilen.some((x) => x.key === "A-weg"), "entfernte DP2-Zeile fehlt");
assert.ok(!v.zeilen.some((x) => x.key === "K-TC2222"), "Kasse-Tag mit DP2-Zeile nicht doppelt");
assert.equal(z("K-TC1111").geprueft, false); assert.match(z("K-TC1111").grund, /noch nicht vom Planer geprüft/, "nur geprüfte Dienste zählen");
assert.equal(z("A-1").satz, 0.3, "km-Satz am Tag der Fahrt");
assert.equal(v.zeilen.filter((x) => x.zaehlt).length, 3);

// Fahrtprofil „keine“ (Vorgabe) → nichts abzurechnen
let v2 = await S.fsVorschlag("P2", ""); assert.equal(v2.profil.art, "keine"); assert.equal(v2.abrechenbar, false); assert.ok(v2.zeilen.every((x) => !x.zaehlt && x.km === 0));
assert.match(v2.hinweis, /keine Fahrtkosten/);
let v3 = await S.fsVorschlag("P3", ""); assert.equal(v3.profil.art, "keine", "ohne Eintrag: keine Fahrtkosten");
// vor dem Ende nicht abrechenbar
HEUTE = "2026-12-15"; v = await S.fsVorschlag("P1", ""); assert.equal(v.abrechenbar, false); assert.match(v.hinweis, /ab 21\.12\.2026/); HEUTE = "2026-12-22";

// Vorbereiten: Positionen nur aus dem Vorschlag, km je Zeile änderbar, abwählbar; fremde Schlüssel wirkungslos
const p = { veranstaltung: "KC-WM-2026", zeilen: { "A-3": { km: 30 }, "A-1": { aus: true }, "A-4": { km: 99 }, "FREMD": { km: 999 } }, auszahlung: "bar" };
await S.fsSammelVorbereiten({ person_id: "P1" }, p);
assert.equal(p.positionen.length, 2, "A-1 abgewählt, A-4 (schon abgerechnet) und fremde Schlüssel wirkungslos");
assert.deepEqual(p.positionen.map((x) => [x.datum, x.km, x.grund]), [["2026-11-10", 24, "Sondereinsatz: Grünkohl kochen"], ["2026-12-05", 30, "Budendienst Weihnachtsmarkt Werne 2026"]]);
assert.equal(p.positionen[0].special_event_id, "SE-GK"); assert.equal(p.auszahlung, "bar"); assert.equal(p.vorschuss, 0); assert.match(p.bemerkung, /Sammel-Abrechnung Weihnachtsmarkt Werne 2026: 2 Fahrten/);
assert.deepEqual(S.FS_SAMMEL.get(p), { event: "KC-WM-2026", name: "Weihnachtsmarkt Werne 2026" }, "Kennzeichen nur vom Server");
await assert.rejects(() => S.fsSammelVorbereiten({ person_id: "P1" }, { veranstaltung: "KC-WM-2026", zeilen: { "A-3": { km: 501 } } }), /zwischen 0 und 500/);
await assert.rejects(() => S.fsSammelVorbereiten({ person_id: "P1" }, { zeilen: { "A-SE-1": { aus: true }, "A-1": { aus: true }, "A-3": { aus: true } } }), /keine Fahrt ausgewählt/);
await assert.rejects(() => S.fsSammelVorbereiten({ person_id: "P2" }, {}), /keine Fahrtkosten/);
T.kc_club_erstattung.push({ id: "E2", person_id: "P1", status: "eingereicht", sammel: "KC-WM-2026", summe: 16.2, erstellt_am: "2026-12-22T10:00:00Z", positionen: p.positionen });
v = await S.fsVorschlag("P1", ""); assert.ok(v.sammel); assert.equal(v.abrechenbar, false);
await assert.rejects(() => S.fsSammelVorbereiten({ person_id: "P1" }, { veranstaltung: "KC-WM-2026" }), /schon eingereicht/, "nur eine Sammel-Abrechnung je Veranstaltung");
const ohne = { positionen: [] }; assert.equal(S.FS_SAMMEL.has(ohne), false, "ein normaler Antrag kann sich nicht selbst als Sammel-Abrechnung ausgeben");

// ---------- 2. Einbindung Server ----------
assert.match(server, /case "fahrt_sammel_einreichen": \{\s*await fsSammelVorbereiten\(ich, p\);\s*\} \/\/ fällt bewusst durch in erstattung_senden\s*\/\/ falls through\s*case "erstattung_senden": \{/, "Sammel läuft durch den normalen Erstattungsweg");
assert.match(server, /sammelKz = FS_SAMMEL\.get\(p\) \|\| null, pos = erstattungPruefen\(p\.positionen, ich, saetze, sammelKz \? FS\.maxPos : 20\)/);
assert.match(server, /\.\.\.\(sammelKz \? \{ sammel: sammelKz\.event \} : \{\}\)/);
assert.match(server, /case "fahrtprofil_liste": \{\s*nurFahrtLeitung\(ich\);/); assert.match(server, /case "erstattung_sammel_liste": \{\s*nurFahrtLeitung\(ich\);/);
assert.match(server, /await fsErinnern\(\)\.catch/, "Erinnerung nach der Veranstaltung in der Wartung");
assert.match(sql, /create unique index if not exists kc_club_erstattung_sammel_einmal on public\.kc_club_erstattung \(person_id, sammel\) where sammel is not null and status <> 'abgelehnt'/);
assert.match(sql, /check \(art in \('keine', 'auto'\)\)/); assert.match(sql, /km > 0 and km <= 500/);

// ---------- 3. App: Plausibilität und Summen ----------
const ctx = { console, esc: (s) => String(s), $: () => null, Number, Math, String, Object, JSON, Set };
vm.createContext(ctx); vm.runInContext(teil + "\nthis.FSS = FSS; this.fsSummen = fsSummen; this.fsZeileStand = fsZeileStand; this.fsKmLesen = fsKmLesen;", ctx);
v = await (async () => { T.kc_club_erstattung.pop(); return S.fsVorschlag("P1", ""); })();
Object.assign(ctx.FSS, { v, profil: v.profil, aend: {} });
let s = ctx.fsSummen(); assert.equal(s.fahrten, 3); assert.equal(s.km, 72); assert.equal(Math.round(s.euro * 100), 2160); assert.equal(s.fehler, false);
assert.equal(ctx.fsKmLesen("12,5"), 12.5); assert.ok(Number.isNaN(ctx.fsKmLesen("abc")));
ctx.FSS.aend = { "A-3": { km: 400 } }; assert.match(ctx.fsZeileStand(v.zeilen.find((x) => x.key === "A-3")).warn, /über 300 km/);
ctx.FSS.aend = { "A-3": { km: 600 } }; assert.equal(ctx.fsSummen().fehler, true, "über 500 km sperrt das Einreichen");
ctx.FSS.aend = { "A-3": { km: 40 } }; assert.match(ctx.fsZeileStand(v.zeilen.find((x) => x.key === "A-3")).warn, /weicht vom Fahrtprofil ab/);
ctx.FSS.aend = { "A-1": { aus: true } }; s = ctx.fsSummen(); assert.equal(s.fahrten, 2); assert.equal(s.km, 48);

// ---------- 4. Einbindung App ----------
assert.match(app, /\{ id: "fahrten", sym: "🚗", t: "Fahrten & Abrechnung", u: "Fahrtprofil · km nach der Veranstaltung abrechnen", aktion: "fsStart\(\)"(, nur: \(\) => !einWegFuerAlle\(\))? \}/, "Kachel unter Meins");
assert.ok(app.indexOf('{ id: "fahrten", sym: "🚗"') > app.indexOf("  mein: ["));
assert.match(app, /\n  fahrten: \{ einstieg: \["fsStart", "fsLeitung"\], sri: "sha384-/);
assert.match(app, /onclick="fsLeitung\(\\'freigabe\\'\)">🚗 Sammel-Freigabe<\/button>/, "Clubleitung: Knopf auf der Erstattungsseite");
assert.match(app, /else if \(h === "#fahrten"\) \(einWegFuerAlle\(\) \? awStart\(undefined, \{ schritt: 5 \}\) : fsStart\(\)\);/, "Link aus der Erinnerung (KC-CLUB-EIN-WEG: neue Seite, sobald sie für alle gilt)");
assert.match(app, /\{ id: "fahrten", thema: "club", sym: "🚗", t: "Fahrtkosten einfach abrechnen"/, "Hilfe-Eintrag");
assert.match(teil, /api\("erstattung_erledigen", \{ id: a\.id, status: "erstattet", ausgezahlt: a\.auszahlung === "bar" \? "bar" : "ueberweisung" \}\)/, "Freigabe über die vorhandene Aktion");
assert.ok(!/https?:\/\//.test(teil), "kein fremder Dienst");
assert.match(ci, /node tests\/fahrten\.test\.mjs/, "Test läuft in den GitHub-Tests");
// ---------- 5. KC-CLUB-PARKAUSWEIS ----------
const S2 = Function("db", "ORG", "DW", "berlinTag", "berlinStunde", "txt", "dtPlaner", "Fehler", "kmSaetze", "satzFuer", "senden", "APP_URL", "jetzt",
  `${stripTypeScriptTypes(block)}\nreturn { fsKennzeichen, fsZeitraum, fsPark };`)(
  db, "KC_WERNE", { veranstaltung: "KC-WM-2026", name: "Weihnachtsmarkt Werne 2026" }, () => HEUTE, () => 10, (v, max) => String(v ?? "").trim().slice(0, max), () => false, Fehler,
  async () => [], () => 0.3, async () => null, "https://x", () => "x");
for (const [roh, soll] of [["UN-AB 123", "UN-AB 123"], ["un ab 123", "UN-AB 123"], ["UNAB123", null], ["UN AB123", "UN-AB 123"], ["d-x 1", "D-X 1"], ["HAM-K 77E", "HAM-K 77E"], ["MÜ-A 12", "MÜ-A 12"],
  ["UN-AB 0123", null], ["UN 123", null], ["UNNA-AB 1", null], ["UN-ABC 1", null], ["HAM-XY 1234", null], ["", null]]) {
  assert.equal(S2.fsKennzeichen(roh), soll, `Kennzeichen „${roh}“`);
  assert.equal(ctx2KZ(roh), soll, `App gleiche Regel „${roh}“`);
}
function ctx2KZ(roh) { const c = { console }; vm.createContext(c); vm.runInContext(teil.slice(teil.indexOf("const fsKz ="), teil.indexOf("function fsParkHtml")) + "\nthis.f = fsKz;", c); return c.f(roh); }
const zr = await S2.fsZeitraum("KC-WM-2026"); assert.equal(zr.von, "2026-12-02", "mit Aufbau"); assert.equal(zr.bis, "2026-12-20"); assert.equal(zr.markt.length, 10); assert.equal(zr.markt[0], "2026-12-04");
// App: Zeitraum der Tage-Wahl (10 = ganze Marktzeit, 5 = zusammenhängend ab „von“)
{ const c = { console, Math, FSS: { parkEv: zr, parkKonfig: { preisTag: 2, tage: [5, 10] } } }; vm.createContext(c);
  vm.runInContext(teil.slice(teil.indexOf("function fsParkZeitraum"), teil.indexOf("function fsParkHtml")) + "\nthis.f = fsParkZeitraum;", c);
  assert.equal(JSON.stringify(c.f(10, null)), JSON.stringify({ von: "2026-12-04", bis: "2026-12-20", tage: 10 }), "10 Tage = ganze Marktzeit");
  assert.equal(JSON.stringify(c.f(5, "2026-12-06")), JSON.stringify({ von: "2026-12-06", bis: "2026-12-10", tage: 5 }));
  assert.equal(c.f(0, null), null); }
assert.match(sql + fs.readFileSync(new URL("../supabase/migrations/20261126_kc_club_parkausweis.sql", import.meta.url), "utf8"), /kennzeichen ~ '\^\[A-ZÄÖÜ\]\{1,3\}-\[A-Z\]\{1,2\} \[1-9\]\[0-9\]\{0,3\}\[EH\]\?\$'/, "Datenbank prüft das Format");
const pk = server.slice(server.indexOf('case "parkausweis": {'), server.indexOf('case "fahrt_sammel_vorschlag": {'));
assert.match(pk, /if \(kzRoh && !kz\) throw new Fehler/, "eingetragenes Kennzeichen wird geprüft (seit 3.84.0 freiwillig)"); assert.match(pk, /if \(!k\.tage\.includes\(tage\)\) throw new Fehler/, "nur Tage laut Einstellung");
assert.match(pk, /keine \$\{tage\} Markttage mehr/, "5 Tage nur, wenn noch 5 Markttage folgen"); assert.match(pk, /betrag: Math\.round\(\(x\.park_tage \|\| 0\) \* k\.preisTag \* 100\) \/ 100/, "Betrag = Tage × Preis je Tag");
assert.match(pk, /case "parkausweis_konfig": \{\s*nurFahrtLeitung\(ich\);/, "Preis nur Kassenwart/Clubsprecher/Admin");
const pkSql = fs.readFileSync(new URL("../supabase/migrations/20261126_kc_club_parkausweis.sql", import.meta.url), "utf8");
assert.match(pkSql, /'preisTag', 2, 'tage', jsonb_build_array\(5, 10\)/, "2 € je Tag, 5 oder 10 Tage – als Einstellung, nicht im Programmcode");
assert.match(pkSql, /Tourist-Info, Markt 19/);
assert.match(pk, /case "parkausweis_liste": \{\s*nurFahrtLeitung\(ich\);/, "Liste nur Kassenwart/Clubsprecher/Admin");
assert.match(pk, /kc_core_personen"\)\.select\("person_id,mitgliedsnummer,vorname,nachname"\)/, "ID, Name, Vorname aus der Mitgliederverwaltung");
assert.match(teil, /\["park", "🅿️ Parkausweise"\]/); assert.match(teil, /druckStarten\("parkausweise"\)/);
assert.match(teil, /<th style="width:20mm">ID<\/th><th>Name<\/th><th>Vorname<\/th><th style="width:27mm">Kennzeichen<\/th>/, "Druckliste mit ID, Name, Vorname, Kennzeichen");
assert.match(teil, /1\. Park-Ausnahmegenehmigung Auf- und Abbau/); assert.match(teil, /2\. Parkausweis Marktzeit – alle öffentlichen Parkplätze/);
console.log("fahrten: alle Prüfungen bestanden");

// KC-CLUB-BUERO-FAHRTEN (3.36.0): im Büro-Ordner Erstattung, Zugang nur Kassenwart, Clubsprecher, Admin – App und Server gleich
{
  const { readFileSync: rf } = await import("node:fs");
  const lies = (f) => rf(new URL("../" + f, import.meta.url), "utf8");
  const app = lies("app.js"), buero = lies("teile/buero.js"), srv = lies("supabase/functions/kc-club/index.ts");
  const fn = app.match(/function fsDarfLeitung\(\) \{ return ([^}]+); \}/);
  assert.ok(fn, "fsDarfLeitung in app.js");
  const darf = new Function("ICH", "return " + fn[1]);
  assert.equal(darf({ admin: true, aemter: [] }), true);
  assert.equal(darf({ aemter: ["Kassenwart"] }), true);
  assert.equal(darf({ aemter: ["Clubsprecher"] }), true);
  assert.equal(darf({ vorstand: true, aemter: ["Schriftführer"] }), false, "übrige Clubleitung nicht");
  assert.equal(darf(null), false);
  assert.ok(!/id: "fahrten", sym: "🅿️"/.test(buero) && !buero.includes("fsDarfLeitung"), "kein eigener Büro-Ordner (Hansi: nicht schon wieder ein weiterer Ordner)");
  assert.ok(/\{ id: "erstattung", sym: "💶", t: "Erstattung", [^}]*fn: "zeige\('erstattung'\)"/.test(buero) && /erstattung: \["erstattung", "kasse", "kosten", "parkausweis"/.test(buero), "Büro-Ordner Erstattung, Sprachbefehl Parkausweis");
  assert.ok(app.includes(`(fsDarfLeitung() ? '<button type="button" class="knopf" style="width:auto" onclick="fsLeitung(\\'park\\')">🅿️ Parkausweise</button>`), "Erstattungsseite: Knopf Parkausweise nur für die drei");
  assert.ok(/const fahrtLeitung = \(ich: Ich\) => !!ich\.admin \|\| \(ich\.aemter \|\| \[\]\)\.some\(\(a: string\) => \/\^\(kassenwart\|clubsprecher\)\/i\.test\(a\)\);/.test(srv), "Server-Regel gleich");
  for (const c of ["parkausweis_liste", "parkausweis_konfig", "fahrtprofil_liste", "erstattung_sammel_liste"])
    assert.ok(srv.includes(`case "${c}": {\n        nurFahrtLeitung(ich);`), "Server prüft " + c);
  console.log("fahrten (Büro-Zugang 3.36.0): ok");
}

// ---------- 6. KC-CLUB-PARKAUSWEIS-KZ-FREIWILLIG (Hansi 01.12.2026): Kennzeichen kein Pflichtfeld mehr ----------
{
  const t = fs.readFileSync(new URL("../teile/fahrten.js", import.meta.url), "utf8"), sv = fs.readFileSync(new URL("../supabase/functions/kc-club/index.ts", import.meta.url), "utf8");
  const mig = fs.readFileSync(new URL("../supabase/migrations/20261201_kc_club_parkausweis_kz_freiwillig.sql", import.meta.url), "utf8");
  assert.match(t, /Kennzeichen \(freiwillig\)/, "Feld als freiwillig beschriftet");
  assert.match(t, /schreibt jeder selbst auf seinen Parkausweis/, "Hinweis: jeder schreibt es selbst auf den Ausweis");
  assert.ok(!/if \(irgendwas && !kz\) return melde/.test(t), "App verlangt kein Kennzeichen mehr");
  assert.match(t, /if \(roh && !kz\) return melde/, "eingetragenes Kennzeichen wird weiter geprüft");
  assert.ok(!/if \(!kz\) throw new Fehler\("Bitte das Kennzeichen so eingeben/.test(sv), "Server verlangt kein Kennzeichen mehr");
  assert.match(sv, /if \(kzRoh && !kz\) throw new Fehler/, "Server prüft ein eingetragenes Kennzeichen");
  assert.match(mig, /check \(park_event is null or park_aufbau or park_von is not null\)/, "Datenbank: Wunsch ohne Kennzeichen erlaubt");
  assert.ok(!/kennzeichen is not null/.test(mig.split("\n").filter((z) => !z.startsWith("--")).join("\n")), "keine Kennzeichen-Pflicht mehr in der Prüfregel");
}
