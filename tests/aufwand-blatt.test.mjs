// KC-CLUB-AUFWAND-BLATT (Hansi 30.12.2026): Abrechnungsblatt der Aufwandsentschädigung je Person, Betrag je Stunde änderbar, vorerst nur Admin.
// Nur erfundene Beispieldaten. Aufruf: node tests/aufwand-blatt.test.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
import { stripTypeScriptTypes } from "node:module";
const lies = (f) => fs.readFileSync(new URL("../" + f, import.meta.url), "utf8");
const server = lies("supabase/functions/kc-club/index.ts"), teil = lies("teile/aufwand.js"), mig = lies("supabase/migrations/20261230_kc_club_aufwand_satz.sql");
const ab = (a, b) => { const i = server.indexOf(a); assert.ok(i > 0, a); return server.slice(i, server.indexOf(b, i)); };
const fall = (n) => ab(`      case "${n}": {`, "\n      }\n") + "\n      }\n";
class Fehler extends Error { constructor(m, status = 400) { super(m); this.status = status; } }

// ---- nachgebaute Datenbank ----
let T = {}, kaputt = "", abfragen = 0; const protokolliert = [];
const db = { from: (t) => { const f = []; let neu = null, von = 0, bis = 999, sort = null;
  const lauf = () => { abfragen++; if (kaputt === t) return { data: null, error: { message: "weg" } };
    if (neu) { (T[t] ??= []).push({ erstellt_am: String(T[t].length).padStart(4, "0"), ...neu }); return { data: null, error: null }; }
    let l = (T[t] || []).filter((z) => f.every((g) => g(z))); if (sort) l = [...l].sort((a, b) => (String(a[sort[0]]) < String(b[sort[0]]) ? -1 : 1) * (sort[1] ? -1 : 1)); return { data: l.slice(von, bis + 1), error: null }; };
  const q = { select: () => q, eq: (k, v) => (f.push((z) => z[k] === v), q), neq: (k, v) => (f.push((z) => z[k] !== v), q), is: (k, v) => (f.push((z) => (z[k] ?? null) === v), q), order: (k, o) => (sort ??= [k, o?.ascending === false], q),
    limit: (n) => (bis = n - 1, q), range: (a, b) => (von = a, bis = b, q), insert: (w) => (neu = w, q), maybeSingle: async () => { const r = lauf(); return { ...r, data: r.data?.[0] ?? null }; }, then: (ok, nein) => Promise.resolve(lauf()).then(ok, nein) };
  return q; } };
const LEUTE = [{ person_id: "P1", display_name: "Max Muster" }, { person_id: "P2", display_name: "Anna Probe" }];
const quelle = stripTypeScriptTypes(`${ab("const ERS_NAME", "\n")}\n${ab("const ersZaehlt =", "\n")}\n${ab("const VORSCHUSS_ID", "const nurAdmin = (ich: Ich)")}\n${/const nurAdmin = .*/.exec(server)[0]}
  async function laufen(aktion: any, p: any, ich: any) { switch (aktion) { ${fall("aufwand_laden")} ${fall("aufwand_satz_speichern")} } }`);
const S = new Function("Fehler", "db", "json", "aktiveMitglieder", "personen", "protokoll", "berlinTag", "txt", "euroText", "ORG", quelle + "\nreturn { aufwandStunden, aufwandRechnen, laufen };")(
  Fehler, db, (x) => x, async () => LEUTE, async (ids) => new Map(LEUTE.filter((m) => ids.includes(m.person_id)).map((m) => [m.person_id, m])), async (...a) => { protokolliert.push(a); }, (d) => d.toISOString().slice(0, 10),
  (v, n) => String(v ?? "").trim().slice(0, n), (n) => n.toFixed(2).replace(".", ",") + " €", "O");

// ---- Stunden: jede Minute nur einmal ----
const D = (x) => ({ work_date: "2026-12-05", start_h: 10, end_h: 14, minutes: 240, art: "stand", ...x }), M = (x) => ({ id: "m1", work_date: "2026-12-05", start_h: 10, end_h: 14, status: "bestaetigt", source: "club_app", ...x });
const std = (k, m = [], t = []) => S.aufwandStunden(k, m, t);
assert.equal(std([D(), D({ work_date: "2026-12-06", art: "sonder" })]).stunden, 8, "Sondereinsatz zählt wie Stand");
assert.equal(std([D()], [M({ work_date: "2026-12-07", source: "erstattung", end_h: 11.5 })]).stunden, 5.5, "Zeit aus Erstattung zählt mit");
assert.equal(std([D({ art: "erstattung", hour_report_id: "m1", minutes: 210 })], [M({ source: "erstattung" })]).stunden, 3.5, "DP2-Zeile ersetzt ihre Meldung");
let r = std([D()], [M({ source: "erstattung", start_h: 13, end_h: 15 })]); assert.equal(r.stunden, 5, "Überschneidung 13–14 zählt einmal"); assert.match(r.hinweise[0].text, /überschneidet .* 1 Std\./);
assert.equal(std([D()], [M({ start_h: 9, end_h: 16 })]).stunden, 7, "Stand liegt mitten in der Meldung");
assert.equal(std([D(), D({ art: "sonder" }), D({ art: "erstattung" })]).stunden, 4, "dreimal dieselbe Zeit");
assert.equal(std([D(), D({ start_h: 14, end_h: 16, minutes: 120 })]).hinweise.length, 0, "direkt anschließend ist keine Überschneidung");
assert.equal(std([D({ start_h: 20, end_h: 26, minutes: 360 }), D({ work_date: "2026-12-06", start_h: 1, end_h: 3, minutes: 120 })]).stunden, 7, "über Mitternacht");
r = std([D(), D({ start_h: null, end_h: null, art: "sonder", minutes: 60 })]); assert.ok(r.hinweise.some((h) => h.sperrt), "ohne Von/Bis am selben Tag → klären");
assert.equal(std([D({ start_h: null, end_h: null, minutes: 60 })]).hinweise.length, 0, "allein am Tag ist es eindeutig");
r = std([D({ hour_report_id: "m1" })], [M({ status: "zurueckgezogen" })]); assert.equal(r.stunden, 0, "abgelehnter Antrag");
r = std([], [M({ status: "gemeldet" })], [{ work_date: "2026-12-08" }]); assert.equal(r.stunden, 0); assert.match(r.hinweise[0].text, /^2 Zeiten sind noch nicht/);

// ---- Rechnung: das Musterblatt aus dem Konzept ----
const fahrt = (km, satz = 0.3) => ({ art: "fahrt", datum: "2026-12-05", km, satz, betrag: Math.round(km * satz * 100) / 100 });
const antraege = [{ status: "eingereicht", erstellt_am: "2026-12-13", vorschuss: 0, summe: 98.3, positionen: [fahrt(228), { art: "parken", datum: "2026-12-09", was: "Markt", betrag: 6 }, { art: "einkauf", datum: "2026-12-12", was: "Servietten", betrag: 23.9, beleg_status: "papier" }, { art: "kaution", datum: "2026-12-01", betrag: 50, kaution_status: "offen" }] },
  { status: "erstattet", erstellt_am: "2026-12-07", erledigt_am: "2026-12-10T10:00:00Z", vorschuss: 0, summe: 15.5, positionen: [{ art: "einkauf", datum: "2026-12-06", was: "Zwiebeln", betrag: 15.5 }] }];
const VOR = [{ datum: "2026-12-04", betrag: 60, art: "bar" }, { datum: "2026-12-11", betrag: 40, art: "bar" }], Z63 = { stunden: 63, hinweise: [] };
r = S.aufwandRechnen(8, Z63, antraege, VOR);
assert.deepEqual([r.stundenBetrag, r.fahrten[0].km, r.fahrten[0].betrag, r.auslagenSumme, r.gesamt, r.auszahlung, r.sperrt], [504, 228, 68.4, 45.4, 617.8, 502.3, false]);
assert.deepEqual(r.auslagen.map((x) => x.datum), ["2026-12-06", "2026-12-09", "2026-12-12"], "Auslagen nach Datum, offene Kaution nicht dabei");
assert.ok(["noch nicht erledigt", "Papier", "Kaution"].every((t) => r.hinweise.some((h) => h.text.includes(t))));
const offen = S.aufwandRechnen(null, Z63, antraege, VOR); assert.deepEqual([offen.stundenBetrag, offen.gesamt, offen.auszahlung], [null, null, null], "ohne Betrag je Stunde unbekannt, nie 0"); assert.equal(offen.auslagenSumme, 45.4);
assert.equal(S.aufwandRechnen(7.35, { stunden: 3.33, hinweise: [] }, [], []).stundenBetrag, 24.48, "3,33 × 7,35 mit der gedruckten Stundenzahl");
assert.equal(S.aufwandRechnen(8, { stunden: 1, hinweise: [] }, [], VOR).auszahlung, -92, "Vorschuss höher als Gesamt → Rückzahlung");
r = S.aufwandRechnen(8, { stunden: 0, hinweise: [] }, [{ status: "eingereicht", erstellt_am: "2026-12-13", vorschuss: 0, summe: 6.5, positionen: [fahrt(10), fahrt(10, 0.35)] }], []); assert.deepEqual(r.fahrten.map((f) => [f.satz, f.km, f.betrag]), [[0.3, 10, 3], [0.35, 10, 3.5]], "zwei km-Sätze");
r = S.aufwandRechnen(8, Z63, [{ status: "erstattet", erstellt_am: "2026-12-07", vorschuss: 20, summe: 50, positionen: [{ art: "einkauf", datum: "2026-12-06", was: "x", betrag: 50 }] }], [{ datum: "2026-12-04", betrag: 20 }]);
assert.equal(r.auszahlung, 504, "Vorschuss im erstatteten Antrag wird nicht zweimal abgezogen");
assert.ok(S.aufwandRechnen(8, Z63, [{ ...antraege[1], summe: 99 }], []).sperrt, "Summe passt nicht → erst prüfen");

// ---- Server-Aktionen ----
const ADM = { person_id: "ADM", admin: true };
for (const a of ["aufwand_laden", "aufwand_satz_speichern"]) for (const ich of [{ person_id: "P1" }, { person_id: "P1", vorstand: true, aemter: ["Kassenwart"] }]) await assert.rejects(S.laufen(a, { jahr: 2026, satz: 8 }, ich), (e) => e.status === 403);
assert.equal(abfragen, 0, "ohne Recht keine Abfrage");
const ev = "KC-WM-2026", k = (i, x) => ({ id: "k" + String(i).padStart(5, "0"), org_id: "O", event_id: ev, status: "published", person_id: "P1", ...D(x) });
T = { kc_club_aufwand_satz: [], kc_dp_konto_published: [k(1), k(2, { work_date: "2026-12-06", status: "removed" }), k(3, { event_id: "KC-WM-2027" })], kc_dp_hour_reports: [], kc_dp_timeclock_actuals: [],
  kc_club_erstattung: [{ id: "a1", person_id: "P1", ...antraege[1] }, { id: "a2", person_id: "P1", ...antraege[1], status: "abgelehnt" }, { id: "a3", person_id: "P1", ...antraege[1], positionen: [{ art: "einkauf", datum: "2025-12-06", betrag: 15.5 }] }, { id: "a4", person_id: "P1", ...antraege[1], sammel: "KC-WM-2025" }],
  kc_club_vorschuss: [{ id: "v1", person_id: "P1", event_id: ev, betrag: 5, datum: "2026-12-04", storno_am: null }, { id: "v2", person_id: "P1", event_id: ev, betrag: 9, datum: "2026-12-04", storno_am: "x" }],
  kc_core_people: [{ person_id: "P1", given_name: "Max", street: "Musterstraße 1", postal_code: "12345", city: "Musterstadt" }], kc_besuche_anrede: [{ person_id: "P1", anrede: "Lieber" }] };
let u = await S.laufen("aufwand_laden", { jahr: 2026 }, ADM); assert.equal(u.satz, null); assert.deepEqual(u.personen.map((x) => [x.name, x.stunden, x.auszahlung]), [["Anna Probe", 0, null], ["Max Muster", 4, null]]);
assert.ok(!JSON.stringify(u).includes("Musterstraße"), "Übersicht ohne Anschriften");
for (const satz of [0, -1, 100.01, 8.005, "8", undefined, NaN]) await assert.rejects(S.laufen("aufwand_satz_speichern", { jahr: 2026, satz }, ADM), Fehler, String(satz));
await S.laufen("aufwand_satz_speichern", { jahr: 2026, satz: 8 }, ADM); await S.laufen("aufwand_satz_speichern", { jahr: 2026, satz: 9.5 }, ADM);
let b = await S.laufen("aufwand_laden", { jahr: 2026, person: "P1" }, ADM);
assert.equal(T.kc_club_aufwand_satz.length, 2, "Änderung überschreibt nichts"); assert.equal(b.satz, 9.5, "der neueste gilt");
assert.deepEqual([b.blatt.gesamt, b.blatt.auszahlung, b.blatt.anrede, b.blatt.vorname, b.blatt.anschrift], [53.5, 33, "Lieber", "Max", ["Musterstraße 1", "12345 Musterstadt"]], "nur gültige Anträge und Vorschüsse dieses Jahres");
await S.laufen("aufwand_satz_speichern", { jahr: 2026, satz: null }, ADM); assert.equal((await S.laufen("aufwand_laden", { jahr: 2026 }, ADM)).satz, null, "wieder offen");
await assert.rejects(S.laufen("aufwand_laden", { jahr: 2026, person: "P9" }, ADM), (e) => e.status === 404);
T.kc_dp_konto_published = Array.from({ length: 1500 }, (_, i) => k(i, { work_date: new Date(Date.UTC(2026, 0, 1) + i * 86400000).toISOString().slice(0, 10), minutes: 60, end_h: 11 }));
assert.equal((await S.laufen("aufwand_laden", { jahr: 2026, person: "P1" }, ADM)).blatt.stunden, 1500, "mehr als 1000 Zeilen werden ganz gelesen");
for (const t of ["kc_club_aufwand_satz", "kc_dp_konto_published", "kc_dp_hour_reports", "kc_dp_timeclock_actuals", "kc_club_erstattung", "kc_club_vorschuss", "kc_club_abrechnung", "kc_core_people", "kc_besuche_anrede"]) { kaputt = t; await assert.rejects(S.laufen("aufwand_laden", { jahr: 2026, person: "P1" }, ADM), (e) => e.status === 503, t + ": Ladefehler → kein Blatt"); }
kaputt = "";

// ---- Blatt ----
const esc = (x) => String(x ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const A = new Function("window", "$", "esc", "eur", "heuteIso", "sqNeueId", "KC_CD", teil + "\nreturn { AEV, aevBlattHtml, aevBetrag };")({}, () => null, esc, (n) => n.toFixed(2).replace(".", ",") + " €", () => "2026-12-30", () => "x", { weinrot: "#741521", beige: "#f3e9dc", schrift: "Georgia" });
const person = { name: "Max Muster", vorname: "Max", anrede: "Lieber", anschrift: ["Musterstraße 1", "12345 Musterstadt"] };
let h = A.aevBlattHtml({ ...person, ...S.aufwandRechnen(8, Z63, antraege, VOR) }, 2026, 8);
for (const t of ["Lieber Max,", "Aufwandsentschädigung – Weihnachtsmarkt 2026", "63 Stunden × 8,00 €", "504,00 €", "228 km × 0,30 €", "68,40 €", "617,80 €", "Vorschuss vom 04.12.2026", "bereits erstattet am 10.12.2026", "502,30 €", "Betrag erhalten", "Datum", "Unterschrift Max Muster"]) assert.ok(h.includes(t), t);
assert.ok(!/steuerfrei|Ehrenamt|Stundenlohn/i.test(h), "keine Steuer-Aussage auf dem Blatt");
h = A.aevBlattHtml({ ...person, anrede: null, ...offen }, 2026, null); assert.ok(h.includes("Hallo Max,") && h.includes("noch nicht festgelegt") && h.includes("________ €") && !/Auszahlungsbetrag<\/b><\/td><td[^>]*><b>0,00/.test(h));
h = A.aevBlattHtml({ ...person, ...S.aufwandRechnen(8, { stunden: 1, hinweise: [] }, [], VOR) }, 2026, 8); assert.ok(h.includes("Rückzahlung an den Club") && h.includes("Betrag zurückgezahlt") && h.includes("92,00 €"));
assert.equal(A.aevBetrag("100,01", 100), null); assert.equal(A.aevBetrag("8,5", 100), 8.5); assert.ok(teil.includes("ENTWURF – noch nicht zur Auszahlung"));
assert.ok(/enable row level security/.test(mig) && /revoke all on public\.kc_club_aufwand_satz from public, anon, authenticated/.test(mig) && /kc_db_mirror_table_rules/.test(mig) && !/create policy/i.test(mig));
console.log("✅ aufwand-blatt: Stunden ohne Doppelzählung, Rechnung, Rechte, Betrag je Stunde, Ladefehler, Blatt");
