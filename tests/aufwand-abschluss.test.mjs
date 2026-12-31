// KC-CLUB-AUFWAND-ABSCHLUSS (Hansi 31.12.2026): Abrechnung festschreiben, ausgezahlt, stornieren, Doppelt-Sperre. Vorerst nur Admin.
// Die Datenbank-Funktionen selbst prüft tools/db-test/100_abrechnung_test.sql auf einer leeren lokalen Datenbank.
// Nur erfundene Beispieldaten. Aufruf: node tests/aufwand-abschluss.test.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
import { stripTypeScriptTypes } from "node:module";
const lies = (f) => fs.readFileSync(new URL("../" + f, import.meta.url), "utf8");
const server = lies("supabase/functions/kc-club/index.ts"), teil = lies("teile/aufwand.js"), mig = lies("supabase/migrations/20261231_kc_club_abrechnung.sql");
const ab = (a, b) => { const i = server.indexOf(a); assert.ok(i > 0, a); return server.slice(i, server.indexOf(b, i)); };
const fall = (n) => ab(`      case "${n}": {`, "\n      }\n") + "\n      }\n";
class Fehler extends Error { constructor(m, status = 400) { super(m); this.status = status; } }

// ---- nachgebaute Datenbank ----
let T = {}, kaputt = "", rpc = [], antwort = { data: { ok: true, nummer: "AE-2026-001" }, error: null }, schreibFehler = null; const protokolliert = [], gesendet = [];
const db = { rpc: async (n, p) => { rpc.push([n, p]); return antwort; }, from: (t) => { const f = []; let neu = null, setzen = null, von = 0, bis = 999;
  const lauf = () => { if (kaputt === t) return { data: null, error: { message: "weg" } }; if ((neu || setzen) && schreibFehler) return { data: null, error: schreibFehler };
    if (neu) { (T[t] ??= []).push(neu); return { data: null, error: null }; }
    const l = (T[t] || []).filter((z) => f.every((g) => g(z))); if (setzen) l.forEach((z) => Object.assign(z, setzen)); return { data: l.slice(von, bis + 1), error: null }; };
  const q = { select: () => q, eq: (k, v) => (f.push((z) => z[k] === v), q), neq: (k, v) => (f.push((z) => z[k] !== v), q), is: (k, v) => (f.push((z) => (z[k] ?? null) === v), q), contains: (k, v) => (f.push((z) => v.every((x) => z[k].includes(x))), q),
    order: () => q, limit: (n) => (bis = n - 1, q), range: (a, b) => (von = a, bis = b, q), insert: (w) => (neu = w, q), update: (w) => (setzen = w, q),
    maybeSingle: async () => { const r = lauf(); return { ...r, data: r.data?.[0] ?? null }; }, then: (ok, nein) => Promise.resolve(lauf()).then(ok, nein) };
  return q; } };
const LEUTE = [{ person_id: "P1", display_name: "Max Muster" }, { person_id: "P2", display_name: "Anna Probe" }];
const AKT = ["aufwand_laden", "aufwand_festschreiben", "aufwand_auszahlen", "aufwand_stornieren", "erstattung_erledigen", "vorschuss_speichern", "vorschuss_stornieren"];
const quelle = stripTypeScriptTypes(`${ab("const ERS_NAME", "\n")}\n${ab("const ersZaehlt =", "\n")}\n${ab("const VORSCHUSS_ID", "const nurAdmin = (ich: Ich)")}\n${/const nurAdmin = .*/.exec(server)[0]}
  async function laufen(aktion: any, p: any, ich: any) { switch (aktion) { ${AKT.map(fall).join("\n")} } }`);
const S = new Function("Fehler", "db", "json", "aktiveMitglieder", "personen", "protokoll", "berlinTag", "txt", "euroText", "ORG", "jetzt", "nurLeitung", "ersStundenZuruecknehmen", "sendenGewaehlt", "APP_URL", quelle + "\nreturn laufen;")(
  Fehler, db, (x) => x, async () => LEUTE, async (ids) => new Map(LEUTE.filter((m) => ids.includes(m.person_id)).map((m) => [m.person_id, m])), async (...a) => { protokolliert.push(a); }, (d) => d.toISOString().slice(0, 10),
  (v, n) => String(v ?? "").trim().slice(0, n), (n) => Number(n).toFixed(2).replace(".", ",") + " €", "O", () => "2026-12-31T10:00:00Z", () => {}, async () => 0, async (...a) => { gesendet.push(a); }, "x");
const ADM = { person_id: "ADM", admin: true }, ID = "11111111-2222-4333-8444-555555555555", A1 = "aaaaaaaa-2222-4333-8444-555555555555", ev = "KC-WM-2026";
const nein = (a, p, status, text, ich = ADM) => assert.rejects(S(a, p, ich), (e) => e.status === status && (!text || text.test(e.message)), `${a} ${JSON.stringify(p)}`);
const neu = () => { rpc = []; T = { kc_club_aufwand_satz: [{ event_id: ev, satz: 8, erstellt_am: "1" }], kc_dp_konto_published: [{ id: "k1", org_id: "O", event_id: ev, status: "published", person_id: "P1", work_date: "2026-12-05", start_h: 10, end_h: 14, minutes: 240, art: "stand" }],
  kc_dp_hour_reports: [], kc_dp_timeclock_actuals: [], kc_club_abrechnung: [], kc_club_erstattung: [{ id: A1, person_id: "P1", status: "eingereicht", summe: "15.50", vorschuss: "0", erstellt_am: "2026-12-07", positionen: [{ art: "einkauf", datum: "2026-12-06", was: "Zwiebeln", betrag: 15.5 }] }],
  kc_club_vorschuss: [{ id: "v1", person_id: "P1", event_id: ev, betrag: "5.00", datum: "2026-12-04", art: "bar", storno_am: null }], kc_core_people: [{ person_id: "P1", given_name: "Max", street: "Musterstraße 1", postal_code: "12345", city: "Musterstadt" }], kc_besuche_anrede: [{ person_id: "P1", anrede: "Lieber" }] }; };

// ---- Rechte: nur Admin, ohne Recht wird nichts aufgerufen ----
neu();
for (const a of AKT.slice(0, 4)) for (const ich of [{ person_id: "P1" }, { person_id: "P1", vorstand: true, aemter: ["Kassenwart"] }]) await nein(a, { id: ID, jahr: 2026, person: "P1", erwartet: 42.5, art: "bar", datum: "2026-12-31", grund: "x" }, 403, null, ich);
assert.equal(rpc.length, 0);

// ---- Festschreiben: genau das, was gerechnet und gesehen wurde ----
const F = { id: ID, jahr: 2026, person: "P1", erwartet: 42.5 };
await nein("aufwand_festschreiben", { ...F, erwartet: 42 }, 409, /geändert/); await nein("aufwand_festschreiben", { ...F, erwartet: undefined }, 409, /geändert/); await nein("aufwand_festschreiben", { ...F, id: "x" }, 400); await nein("aufwand_festschreiben", { ...F, person: "P2", erwartet: 0 }, 409, /nichts abzurechnen/);
T.kc_club_aufwand_satz = []; await nein("aufwand_festschreiben", { ...F, erwartet: null }, 409, /Betrag je Stunde/); neu();
T.kc_club_erstattung[0].summe = 99; await nein("aufwand_festschreiben", { ...F, erwartet: 126 }, 409, /Summe passt nicht/); neu();
for (const t of ["kc_club_abrechnung", "kc_club_erstattung", "kc_core_people"]) { kaputt = t; await nein("aufwand_festschreiben", F, 503); } kaputt = ""; assert.equal(rpc.length, 0, "bei jeder Ablehnung wird nichts geschrieben");
assert.equal((await S("aufwand_festschreiben", F, ADM)).nummer, "AE-2026-001");
const g = rpc[0][1].p; assert.equal(rpc[0][0], "kc_club_abrechnung_festschreiben");
assert.deepEqual([g.id, g.event_id, g.person_id, g.satz, g.auszahlung, g.von, g.antraege, g.vorschuesse], [ID, ev, "P1", 8, 42.5, "ADM", [{ id: A1, status: "eingereicht", summe: 15.5, vorschuss: 0 }], [{ id: "v1", betrag: 5 }]]);
assert.deepEqual([g.blatt.name, g.blatt.anrede, g.blatt.vorname, g.blatt.anschrift, g.blatt.gesamt, g.blatt.zeiten.length], ["Max Muster", "Lieber", "Max", ["Musterstraße 1", "12345 Musterstadt"], 47.5, 1]); assert.ok(!("quelle" in g.blatt) && !("hinweise" in g.blatt));
antwort = { data: { ok: false, grund: "geaendert" } }; await nein("aufwand_festschreiben", F, 409, /geändert/); antwort = { data: { ok: false, grund: "vorhanden", nummer: "AE-2026-007" } }; await nein("aufwand_festschreiben", F, 409, /AE-2026-007/); antwort = { data: null, error: { message: "weg" } }; await nein("aufwand_festschreiben", F, 500);

// ---- danach gilt das gespeicherte Blatt, spätere Änderungen stehen als Hinweis da ----
antwort = { data: { ok: true, nummer: "AE-2026-001" } };
T.kc_club_abrechnung = [{ id: ID, event_id: ev, person_id: "P1", nummer: "AE-2026-001", satz: "8.00", blatt: g.blatt, auszahlung: "42.50", antrag_ids: [A1], erstellt_am: "2026-12-31T10:00:00Z", ausgezahlt_am: null, ausgezahlt_art: null, storno_am: null }];
T.kc_core_people[0].street = "Neue Straße 9"; T.kc_club_aufwand_satz[0].satz = 9;
let u = await S("aufwand_laden", { jahr: 2026 }, ADM), x = u.personen.find((q) => q.id === "P1"); assert.deepEqual([x.auszahlung, x.abr.nummer, x.abr.ausgezahlt, x.hinweise.length], [42.5, "AE-2026-001", null, 0]);
assert.ok(!/Musterstraße|zeiten|quelle/.test(JSON.stringify(u)), "Übersicht ohne Anschriften");
let b = await S("aufwand_laden", { jahr: 2026, person: "P1" }, ADM); assert.deepEqual([b.satz, b.blatt.gesamt, b.blatt.anschrift[0]], [8, 47.5, "Musterstraße 1"], "Blatt bleibt, wie es festgeschrieben wurde");
T.kc_dp_konto_published[0].end_h = 15; T.kc_dp_konto_published[0].minutes = 300; x = (await S("aufwand_laden", { jahr: 2026 }, ADM)).personen.find((q) => q.id === "P1"); assert.equal(x.auszahlung, 42.5); assert.match(x.hinweise[0].text, /55,50 € statt 47,50 €/);
rpc = []; assert.ok((await S("aufwand_festschreiben", F, ADM)).schon, "doppelt getippt"); await nein("aufwand_festschreiben", { ...F, id: A1 }, 409, /schon die Abrechnung AE-2026-001/); assert.equal(rpc.length, 0);

// ---- Doppelt-Sperre: Antrag nicht einzeln erledigen, Vorschuss nicht ändern ----
for (const status of ["erstattet", "abgelehnt"]) await nein("erstattung_erledigen", { id: A1, status, antwort: "x" }, 409, /AE-2026-001/);
kaputt = "kc_club_abrechnung"; await nein("erstattung_erledigen", { id: A1, status: "erstattet" }, 503); kaputt = ""; assert.equal(T.kc_club_erstattung[0].status, "eingereicht"); assert.equal(gesendet.length, 0, "keine Nachricht über eine Auszahlung, die es nicht gab");
T.kc_club_abrechnung[0].storno_am = "x"; await S("erstattung_erledigen", { id: A1, status: "erstattet", ausgezahlt: "bar" }, ADM); assert.equal(T.kc_club_erstattung[0].status, "erstattet", "nach Storno wieder einzeln möglich");
assert.ok(/summe \* 100\) !== Math\.round\(Number\(a\.summe\) \* 100\)\) await abrechnungSperre/.test(fall("erstattung_position_setzen")), "Kaution verfallen ändert den Betrag → gesperrt");
schreibFehler = { code: "KC010", message: "x" };
await nein("vorschuss_speichern", { id: ID, jahr: 2026, person: "P1", betrag: 5, datum: "2026-12-04", art: "bar" }, 409, /festgeschrieben/); T.kc_club_vorschuss[0].id = ID; await nein("vorschuss_stornieren", { id: ID, grund: "x" }, 409, /festgeschrieben/); schreibFehler = null;

// ---- Auszahlen und Storno ----
const heute = new Date().toISOString().slice(0, 10), Z = { id: ID, art: "bar", datum: heute }; rpc = [];
for (const p of [{ datum: "2999-01-01" }, { datum: "2026-02-31" }, { datum: "" }, { art: "scheck" }]) await nein("aufwand_auszahlen", { ...Z, ...p }, 400); await nein("aufwand_auszahlen", { ...Z, id: "x" }, 404); await nein("aufwand_stornieren", { id: ID, grund: " " }, 400); assert.equal(rpc.length, 0);
await S("aufwand_auszahlen", Z, ADM); assert.deepEqual(rpc[0], ["kc_club_abrechnung_auszahlen", { p_id: ID, p_art: "bar", p_datum: heute, p_von: "ADM" }]);
antwort = { data: { ok: false, grund: "ausgezahlt", nummer: "AE-2026-001" } }; await nein("aufwand_auszahlen", Z, 409, /schon ausgezahlt/); antwort = { data: { ok: false, grund: "weg" } }; await nein("aufwand_auszahlen", Z, 409); await nein("aufwand_stornieren", { id: ID, grund: "x" }, 409);
antwort = { data: { ok: true, nummer: "AE-2026-001", war_ausgezahlt: true } }; await S("aufwand_stornieren", { id: ID, grund: "Irrtum" }, ADM);
assert.ok(protokolliert.filter((q) => /^aufwand_/.test(q[1])).every((q) => !/42[.,]5|47[.,]5/.test(JSON.stringify(q))), "Protokoll ohne Beträge");

// ---- App ----
const esc = (t) => String(t ?? ""), A = new Function("window", "$", "esc", "eur", "heuteIso", "sqNeueId", "KC_CD", teil + "\nreturn { AEV, aevPersonenHtml, aevStandHtml, aevBlattHtml };")({}, () => null, esc, (n) => n.toFixed(2).replace(".", ",") + " €", () => "2026-12-31", () => "x", { weinrot: "#741521", beige: "#eee", schrift: "x" });
const p1 = { id: "P1", name: "Max Muster", auszahlung: 42.5, sperrt: false }, abr = { id: ID, nummer: "AE-2026-001", am: "2026-12-31", ausgezahlt: null, art: null }, hat = (h, ...w) => ["blatt", "fest", "zahlt", "zahlen", "abrstorno"].filter((k) => h.includes(`data-aev="${k}"`)).join() === w.join();
assert.ok(hat(A.aevStandHtml(p1), "blatt", "fest")); assert.ok(hat(A.aevStandHtml({ ...p1, sperrt: true }), "blatt")); assert.ok(hat(A.aevStandHtml({ ...p1, auszahlung: null }), "blatt"), "Betrag offen → nicht festschreiben");
assert.ok(hat(A.aevStandHtml({ ...p1, abr }), "blatt", "zahlt", "abrstorno")); assert.ok(hat(A.aevStandHtml({ ...p1, abr: { ...abr, ausgezahlt: "2026-12-31", art: "bar" } }), "blatt", "abrstorno"), "ausgezahlt → kein zweites Mal");
A.AEV.zahlt = { id: ID, datum: "2026-12-31", art: "bar" }; assert.ok(hat(A.aevStandHtml({ ...p1, abr }), "blatt", "zahlen", "abrstorno")); assert.match(A.aevStandHtml({ ...p1, auszahlung: -5, abr }), /5,00 € erhalten/);
assert.match(teil, /unter: b\.abr \? `Nr\. \$\{b\.abr\.nummer\}` : "ENTWURF – noch nicht zur Auszahlung"/); assert.match(A.aevBlattHtml({ ...b.blatt, abr: { ...abr, art: "bar" } }, 2026, 8), /☒ bar/);

const voll = { ...p1, stunden: 4, fahrten: [], auslagen: [], auslagenSumme: 0, vorschuesse: [], erstattet: [], hinweise: [], abr: { ...abr, satz: 8 } };
assert.match(A.aevPersonenHtml({ satz: 9, personen: [voll] }), /Anderer Betrag je Stunde.*Max Muster \(8,00 €\)/); assert.ok(!/Anderer Betrag/.test(A.aevPersonenHtml({ satz: 8, personen: [voll] })), "alle mit gleichem Betrag → keine Warnung");

// ---- Migration ----
assert.ok(/unique index[^;]*\(event_id, person_id\) where storno_am is null/.test(mig), "nur eine gültige Abrechnung je Person");
assert.ok(/before update or delete on public\.kc_club_erstattung/.test(mig) && /before insert or update or delete on public\.kc_club_vorschuss/.test(mig) && !/security definer|create policy/i.test(mig));
for (const f of mig.matchAll(/create or replace function public\.(\w+)/g)) assert.ok(new RegExp(`revoke all on function public\\.${f[1]}\\([^)]*\\) from public, anon, authenticated`).test(mig), f[1]);
console.log("✅ aufwand-abschluss: Festschreiben, Auszahlen, Storno, Doppelt-Sperre, Rechte, Anzeige");
