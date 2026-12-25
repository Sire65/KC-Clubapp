// KC-CLUB-EIN-WEG (Hansi 14.12.2026): „🧾 Stunden, km & Auslagen“ – ein Weg, Schritt für Schritt, eine Auszahlung am Ende.
// 1. Server: Auslagen gehen mit der Sammel-Abrechnung am Ende (auch ohne Fahrt), nie vor dem letzten Tag, Fahrten baut weiter nur der Server.
// 2. App: Reihenfolge und Sperren der fünf Schritte, Vorbelegung, Summen, Prüfung der Schnelleingabe.  3. Einbindung (Kachel, Freigabe, Teil, Fenstername).
// Aufruf: node tests/ein-weg.test.mjs (offline)
import { seiteText } from "./seite.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
import { stripTypeScriptTypes } from "node:module";
import { programmText } from "./programm.mjs";
process.removeAllListeners("warning"); process.on("warning", (w) => { if (w.name !== "ExperimentalWarning") console.warn(w); });
const lies = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8");
const server = lies("../supabase/functions/kc-club/index.ts"), teil = lies("../teile/einweg.js"), ci = lies("../.github/workflows/tests.yml"), sw = lies("../sw.js"), seite = seiteText(), app = programmText();

// ---------- 1. Server ----------
const block = server.slice(server.indexOf("// ---------- KICC-F-113 / KC-CLUB-STUNDENKONTO"), server.indexOf("async function sonderstundenLaden(pid: string) {"));
const ev = { org_id: "KC_WERNE", event_id: "KC-WM-2026", status: "published" };
const T = {
  kc_club_fahrtprofil: [{ person_id: "P1", art: "auto", km: 24, geaendert_am: "2026-11-20T10:00:00Z" }, { person_id: "P2", art: "keine", km: null, geaendert_am: "2026-11-20T10:00:00Z" }],
  // letzter Tag zuerst: die nachgebildete Datenbank sortiert nicht (der Server fragt absteigend, limit 1)
  kc_dp_days_published: ["20", "05", "04"].map((t) => ({ ...ev, work_date: `2026-12-${t}`, day_type: "market" })),
  kc_dp_konto_published: [{ ...ev, person_id: "P1", entry_key: "A-1", work_date: "2026-12-04", start_h: 11, end_h: 17, minutes: 360, art: "stand", anlass: "Dienst am Stand" },
    { ...ev, person_id: "P2", entry_key: "B-1", work_date: "2026-12-04", start_h: 11, end_h: 17, minutes: 360, art: "stand", anlass: "Dienst am Stand" }],
  kc_dp_timeclock_actuals: [], kc_club_erstattung: [], kc_dp_carpools: [],
};
const db = { from: (name) => { const f = []; let one = false; const p = { select: () => p, eq: (k, v) => (f.push((r) => r[k] === v), p), neq: (k, v) => (f.push((r) => r[k] !== v), p), not: (k, _op, v) => (f.push((r) => (v === null ? r[k] != null : r[k] !== v)), p),
  in: (k, v) => (f.push((r) => v.includes(r[k])), p), gte: (k, v) => (f.push((r) => String(r[k]) >= v), p), limit: () => p, order: () => p, maybeSingle: () => (one = true, p),
  then: (ok) => { const rows = (T[name] || []).filter((r) => f.every((g) => g(r))); ok(one ? { data: rows[0] ?? null, error: null } : { data: rows, error: null }); } }; return p; } };
class Fehler extends Error { constructor(m, status = 400) { super(m); this.status = status; } }
let HEUTE = "2026-12-22";
let FREI = "admin";
const S = Function("db", "ORG", "DW", "berlinTag", "berlinStunde", "txt", "dtPlaner", "Fehler", "kmSaetze", "satzFuer", "senden", "APP_URL", "jetzt", "freigaben",
  `${stripTypeScriptTypes(block)}\nreturn { fsVorschlag, fsSammelVorbereiten, fsDoppeltPruefen, FS_SAMMEL };`)(
  db, "KC_WERNE", { veranstaltung: "KC-WM-2026", name: "Weihnachtsmarkt Werne 2026" }, () => HEUTE, () => 10, (v, max) => String(v ?? "").trim().slice(0, max), () => false, Fehler,
  async () => [{ satz: 0.3, ab: "2000-01-01" }], (saetze, datum) => saetze.filter((x) => x.ab <= datum).at(-1)?.satz ?? 0.3, async () => null, "https://x", () => "2026-12-22T10:00:00Z", async () => ({ abrechnung: FREI }));
const bon = { art: "einkauf", datum: "2026-11-28", betrag: 42.8, was: "Großmarkt", belege: ["a1"], beleg_status: "foto" };

assert.equal((await S.fsVorschlag("P1", "")).vorbei, true, "Vorschlag sagt, ob die Veranstaltung vorbei ist");
// Fahrt + Auslagen in EINER Abrechnung; Stunden und untergeschobene Fahrten aus der App werden nie übernommen
let p = { veranstaltung: "KC-WM-2026", auszahlung: "bar", vorschuss: 20, auslagen: [bon, { art: "fahrt", datum: "2026-12-01", km: 999, grund: "x" }, { ...bon, art: "parken", betrag: 3, stunden: { von: 1, bis: 9 } }] };
await S.fsSammelVorbereiten({ person_id: "P1" }, p);
assert.deepEqual(p.positionen.map((x) => x.art), ["fahrt", "einkauf", "parken"], "erst die Fahrten des Servers, dann die Auslagen");
assert.equal(p.positionen[0].km, 24); assert.ok(!p.positionen.some((x) => x.km === 999), "Fahrten kommen nur aus dem Vorschlag des Servers");
assert.ok(!p.positionen.some((x) => x.stunden), "keine Stunden über die Auslagen"); assert.equal(p.vorschuss, 20); assert.equal(p.auszahlung, "bar");
assert.match(p.bemerkung, /1 Fahrt, 2 Auslagen/); assert.equal(S.FS_SAMMEL.get(p).event, "KC-WM-2026");
// ohne Fahrtkosten (Fahrrad): nur Auslagen – geht jetzt; ganz ohne alles weiter nicht
p = { auslagen: [bon] }; await S.fsSammelVorbereiten({ person_id: "P2" }, p);
assert.deepEqual(p.positionen.map((x) => x.art), ["einkauf"]); assert.match(p.bemerkung, /0 Fahrten, 1 Auslage\b/);
await assert.rejects(() => S.fsSammelVorbereiten({ person_id: "P2" }, {}), /keine Fahrtkosten/, "alter Weg unverändert");
// ohne Auslagen bleibt der Vorschuss 0 (wie bisher)
p = { vorschuss: 50 }; await S.fsSammelVorbereiten({ person_id: "P1" }, p); assert.equal(p.vorschuss, 0);
// vor dem letzten Tag: nichts geht raus – auch nicht nur Auslagen („komplette Auszahlung erst am Ende“)
HEUTE = "2026-12-15";
await assert.rejects(() => S.fsSammelVorbereiten({ person_id: "P1" }, { auslagen: [bon] }), /ab 21\.12\.2026/);
await assert.rejects(() => S.fsSammelVorbereiten({ person_id: "P2" }, { auslagen: [bon] }), /ab 21\.12\.2026/);
HEUTE = "2026-12-22";
// schon eingereicht: keine zweite Abrechnung
T.kc_club_erstattung.push({ id: "S1", person_id: "P1", status: "eingereicht", sammel: "KC-WM-2026", summe: 50, erstellt_am: "2026-12-22T10:00:00Z", positionen: [] });
await assert.rejects(() => S.fsSammelVorbereiten({ person_id: "P1" }, { auslagen: [bon] }), /schon eingereicht/);
T.kc_club_erstattung.length = 0;
// Stufe 4 – der Merker „gesammelt“ (für den Blick des Kassenwarts) geht nicht in den Antrag
p = { auslagen: [{ ...bon, gesammelt: true }] }; await S.fsSammelVorbereiten({ person_id: "P1" }, p); assert.ok(!p.positionen.some((x) => "gesammelt" in x));
// Stufe 4 – Doppelt-Sperre: nach der Sammel-Abrechnung keine Einzel-Fahrt für denselben Tag; erst wenn der neue Weg für alle gilt
T.kc_club_erstattung.push({ id: "S1", person_id: "P1", status: "eingereicht", sammel: "KC-WM-2026", summe: 7.2, erstellt_am: "2026-12-22T10:00:00Z", positionen: [{ art: "fahrt", datum: "2026-12-04", km: 24 }] },
  { id: "S0", person_id: "P1", status: "abgelehnt", sammel: "KC-WM-2025", summe: 1, positionen: [{ art: "fahrt", datum: "2026-12-05", km: 24 }] });
const einzel = (datum, mehr = {}) => [{ art: "fahrt", datum, km: 24, ...mehr }];
await S.fsDoppeltPruefen({ person_id: "P1" }, einzel("2026-12-04"), false); // Freigabe „nur Admin“: alter Weg unverändert
FREI = "alle";
await assert.rejects(() => S.fsDoppeltPruefen({ person_id: "P1" }, einzel("2026-12-04"), false), /04\.12\.2026 steht schon in deiner Abrechnung/);
await S.fsDoppeltPruefen({ person_id: "P1" }, einzel("2026-12-06"), false); await S.fsDoppeltPruefen({ person_id: "P1" }, einzel("2026-12-05"), false); // anderer Tag · abgelehnte Abrechnung zählt nicht
await S.fsDoppeltPruefen({ person_id: "P2" }, einzel("2026-12-04"), false); await S.fsDoppeltPruefen({ person_id: "P1" }, einzel("2026-12-04"), true); // andere Person · die Sammel-Abrechnung selbst
await S.fsDoppeltPruefen({ person_id: "P1" }, [{ art: "einkauf", datum: "2026-12-04", betrag: 5 }], false); // Auslagen (Nachtrag) gehen immer
FREI = "admin"; T.kc_club_erstattung.length = 0;
assert.match(server, /pos = erstattungPruefen\(p\.positionen[^\n]*\n\s*await fsDoppeltPruefen\(ich, pos, !!sammelKz\);/, "Sperre hängt am Einreichen");
// Stufe 4 – „Meine Strecken“: nur Ziel-Name und km, begrenzt
const strecken = Function("txt", `return ${stripTypeScriptTypes("const x = " + /fahrt_strecken: (\(w\) => \{[\s\S]*?\.slice\(0, 30\) \}; \}),/.exec(server)[1]).slice(10)}`)((v, max) => String(v ?? "").trim().slice(0, max));
assert.deepEqual(strecken({ liste: [{ ziel: " Kochen in Dortmund ", km: "60.04", adresse: "x" }, { ziel: "Kochen in Dortmund", km: 5 }, { ziel: "", km: 5 }, { ziel: "Mond", km: 9999 }, { ziel: "Nah", km: 0.2 }] }), { liste: [{ ziel: "Kochen in Dortmund", km: 60 }] });
assert.equal(strecken({ liste: Array.from({ length: 50 }, (_, i) => ({ ziel: "Z" + i, km: 10 })) }).liste.length, 30); assert.deepEqual(strecken(null), { liste: [] });
// Stufe 4 – Kassenwart sieht den Stand: nur Leitung, nur „gesammelt“, keine Bon-Bilder, nur lesen (Blick wird protokolliert)
const standAktion = server.slice(server.indexOf('case "abrechnung_auslagen_stand"'), server.indexOf("// KICC-F-113 KC-CLUB-STUNDENKONTO: eigenes Konto"));
assert.match(standAktion, /^case "abrechnung_auslagen_stand": \{\s*nurFahrtLeitung\(ich\);/); assert.match(standAktion, /x\.gesammelt === true && x\.art !== "fahrt"/);
assert.ok(!/belege|belegNamen|\.(insert|update|upsert|delete)\(/.test(standAktion), "keine Belege, kein Schreiben"); assert.match(standAktion, /protokoll\(ich\.person_id, "abrechnung_stand_gesehen", \{ personen: zeilen\.length \}\)/);
assert.match(server, /ERS_ENTWURF_FELDER = \[[^\]]*"gesammelt"\]/); assert.match(server, /auslagen: \(a\.positionen \|\| \[\]\)\.filter\(\(x: any\) => x && x\.art !== "fahrt"\)\.length/, "Sammel-Freigabe zeigt die Auslagen");
assert.match(server, /url: APP_URL \+ \(einWeg \? "#abrechnung" : "#fahrten"\)/, "Erinnerung führt auf die neue Seite, sobald sie für alle gilt");
assert.match(server, /case "abrechnung_laden": \{\s*await nurWennFrei\("abrechnung", ich, /, "Lade-Aktion nur mit Freigabe");
assert.match(server, /abrechnung: \{ t: "🧾 Stunden, km & Auslagen[^}]*standard: "admin" \}/, "Freigabe startet als „nur Admin (Test)“");
assert.ok(!/\.(insert|update|upsert|delete)\(/.test(server.slice(server.indexOf('case "abrechnung_laden"'), server.indexOf('case "fahrt_sammel_vorschlag"'))), "abrechnung_laden liest nur");

// ---------- 2. App: Rechnen ----------
const rechnen = teil.slice(teil.indexOf("const AW_TAET"), teil.indexOf("// ---------- Laden ----------"));
const A = Function(`${rechnen}\nreturn { awSchritte, awIstOffen, awVorgesehen, awFahrten, awAendFuerServer, awStunden, awFormFehler, awSummeAuslagen };`)();
const lage = (mehr = {}) => ({ vorschlag: { heute: "2026-12-10", vorbei: false, abWann: "2026-12-21", sammel: null, profil: { art: "auto", km: 24, geaendert: "2026-11-20" },
  zeilen: [{ key: "A-1", datum: "2026-12-04", art: "stand", min: 360, geprueft: true, zaehlt: true, km: 24, satz: 0.3 }, { key: "K-1", datum: "2026-12-09", art: "stand", min: 300, geprueft: false, zaehlt: false, km: 0, satz: 0.3 }], ...mehr.vorschlag },
  ist: { dienste: mehr.dienste || [] }, sonder: { sondereinsaetze: mehr.einsaetze || [], stunden: mehr.stunden || [], mitglieder: [] } });
// noch kein Fahrtprofil gewählt: Schritte 2–5 gesperrt, jeder mit Grund
let s = A.awSchritte(lage({ vorschlag: { profil: { art: "keine", geaendert: null } } }), [], "P1");
assert.deepEqual(s.map((x) => !!x.gesperrt), [false, true, true, true, true], "ohne Schritt 1 ist alles Weitere ausgegraut"); assert.ok(s.slice(1).every((x) => /Schritt 1/.test(x.gesperrt)));
// Fahrtprofil da, Veranstaltung läuft: 2–4 offen, 5 gesperrt bis nach dem letzten Tag
s = A.awSchritte(lage(), [], "P1");
assert.deepEqual(s.map((x) => !!x.gesperrt), [false, false, false, false, true]); assert.match(s[4].gesperrt, /ab 21\.12\.2026/); assert.equal(s[0].fertig, true); assert.equal(s[1].fertig, true);
// vorbei, aber ein Dienst noch nicht bestätigt: Schritt 5 wartet auf Schritt 2
const offen = [{ ref: "D1", datum: "2026-12-19", zustand: "offen" }, { ref: "D2", datum: "2026-12-18", zustand: "erfasst" }, { ref: "D3", datum: "2026-12-17", zustand: "halb", kasseGehen: { zeit: "x" } }];
s = A.awSchritte(lage({ vorschlag: { vorbei: true }, dienste: offen }), [], "P1");
assert.equal(A.awIstOffen(lage({ dienste: offen })).length, 1, "nur wirklich offene Dienste (nicht erfasst, nicht Gehen an der Kasse unterwegs)");
assert.match(s[4].gesperrt, /Schritt 2: noch 1 Dienst /); assert.equal(s[1].fertig, false);
s = A.awSchritte(lage({ vorschlag: { vorbei: true } }), [{ art: "einkauf", betrag: 10 }], "P1"); assert.equal(s[4].gesperrt, null); assert.match(s[3].kurz, /1 gesammelt · 10,00 €/);
s = A.awSchritte(lage({ vorschlag: { vorbei: true, sammel: { summe: 17.2 } } }), [], "P1"); assert.equal(s[4].fertig, true); assert.equal(s[4].gesperrt, null);
// Vorbelegung Sondereinsätze: nur für mich vorgesehen, fester vergangener Tag, noch nicht gemeldet
const einsaetze = [{ source_id: "SE-A", titel: "Aufbau", termin_status: "FEST", datum_von: "2026-12-02", vorgesehen: ["P1", "P7"] }, { source_id: "SE-B", titel: "Abbau", termin_status: "FEST", datum_von: "2026-12-21", vorgesehen: ["P1"] },
  { source_id: "SE-C", titel: "Kochen", termin_status: "FEST", datum_von: "2026-11-10", vorgesehen: ["P7"] }, { source_id: "SE-D", titel: "Einkauf", termin_status: "OFFEN", datum_von: null, vorgesehen: ["P1"] }];
assert.deepEqual(A.awVorgesehen(lage({ einsaetze }), "P1").map((e) => e.source_id), ["SE-A"]);
assert.equal(A.awVorgesehen(lage({ einsaetze, stunden: [{ person_id: "P1", special_event_id: "SE-A", work_date: "2026-12-02", status: "gemeldet", start_h: 10, end_h: 13 }] }), "P1").length, 0, "gemeldet → nicht mehr vorbelegt");
// Summen
assert.deepEqual(A.awStunden(lage({ stunden: [{ person_id: "P1", status: "gemeldet", start_h: 10, end_h: 12.5 }, { person_id: "P7", status: "gemeldet", start_h: 1, end_h: 9 }] }), "P1"), { fest: 6, offen: 7.5 }, "geprüft zählt, Stechuhr und Planer-Meldungen sind offen");
let f = A.awFahrten(lage(), {}); assert.equal(f.km, 24); assert.equal(f.euro, 7.2);
f = A.awFahrten(lage(), { "A-1": { km: 80 } }); assert.equal(f.euro, 24, "km je Tag änderbar"); f = A.awFahrten(lage(), { "A-1": { aus: true } }); assert.equal(f.km, 0); assert.equal(f.euro, 0);
assert.equal(A.awSummeAuslagen([{ art: "einkauf", betrag: 42.8 }, { art: "kaution", betrag: 100 }, { art: "parken", betrag: 3 }]), 45.8, "Kaution zählt nicht zur Summe");
// Stufe 4 – „Meine Strecken“: Sondereinsatz mit gemerktem Ziel bekommt dessen km; der Stand nie; von Hand geändert gewinnt
const mitSonder = lage({ vorschlag: { zeilen: [{ key: "A-1", datum: "2026-12-04", art: "stand", anlass: "Dienst am Stand", min: 360, geprueft: true, zaehlt: true, km: 24, satz: 0.3 },
  { key: "S-1", datum: "2026-12-06", art: "sonder", anlass: "Kochen in Dortmund", min: 300, geprueft: true, zaehlt: true, km: 24, satz: 0.3 }] } }), meine = [{ ziel: "Kochen in Dortmund", km: 60 }, { ziel: "Dienst am Stand", km: 99 }];
f = A.awFahrten(mitSonder, {}, meine); assert.deepEqual(f.zeilen.map((z) => [z.kmJetzt, !!z.strecke]), [[24, false], [60, true]]); assert.equal(f.km, 84); assert.equal(f.euro, 25.2);
assert.deepEqual(A.awAendFuerServer(mitSonder, {}, meine), { "S-1": { km: 60 } }, "der Server bekommt die km der Strecke");
assert.deepEqual(A.awAendFuerServer(mitSonder, { "S-1": { km: 70 }, "A-1": { aus: true } }, meine), { "S-1": { km: 70 }, "A-1": { aus: true } }); assert.equal(A.awFahrten(mitSonder, {}).km, 48, "ohne Strecken wie bisher");
// Schnelleingabe
const gut = { datum: "2026-12-02", einsatz: "SE-A", taet: "vorbereitung", von: 10, bis: 13, pause: 0 };
assert.equal(A.awFormFehler(gut, "2026-12-10"), ""); assert.match(A.awFormFehler({ ...gut, datum: "2026-12-11" }, "2026-12-10"), /erst nach dem Einsatz/);
assert.match(A.awFormFehler({ ...gut, einsatz: "" }, "2026-12-10"), /wofür/); assert.match(A.awFormFehler({ ...gut, bis: 10 }, "2026-12-10"), /nach „Von“/);
assert.match(A.awFormFehler({ ...gut, bis: 27 }, "2026-12-10"), /16 Stunden/); assert.match(A.awFormFehler({ ...gut, bis: 10.5, pause: 30 }, "2026-12-10"), /Pause/);

// ---------- 3. Einbindung ----------
assert.match(app, /einweg: \{ einstieg: \["awStart"\], sri: "sha384-[A-Za-z0-9+/]{64}" \}/, "Teil in TEILE_LISTE mit Fingerabdruck"); assert.match(sw, /einweg: "[A-Za-z0-9_-]{16}"/, "Teil im Service Worker");
assert.match(app, /\{ id: "abrechnung", sym: "🧾", t: "Stunden, km & Auslagen",[^\n]*aktion: "awStart\(\)", nur: \(\) => frei\("abrechnung"\) \}/, "neue Kachel unter Meins – nur mit Freigabe");
for (const id of ["erstattung", "stundenkonto", "fahrten"]) assert.match(app, new RegExp(`\\{ id: "${id}", sym: [^\\n]*nur: \\(\\) => !einWegFuerAlle\\(\\) \\}`), `alte Kachel „${id}“ verschwindet, sobald der neue Weg für alle gilt`);
assert.match(app, /const einWegFuerAlle = \(\) => INIT\?\.freigaben\?\.abrechnung === "alle" && zugang\(\) === "mitglied";/, "Aushilfe/Gast behalten ihr Paket"); assert.match(app, /awBlatt: "🧾 Stunden, km & Auslagen"/, "Fenstername für die Wege der Mitglieder");
assert.match(teil, /if \(!frei\("abrechnung"\)\) return melde\(/, "Seite öffnet nur mit Freigabe");
assert.match(teil, /if \(s\.gesperrt\) return melde\(s\.gesperrt\);/, "ausgegrauter Schritt sagt beim Antippen, warum");
for (const a of ["abrechnung_laden", "fahrtprofil", "ist_antworten", "stunden_melden", "fahrt_sammel_einreichen"]) assert.ok(teil.includes(`api("${a}"`), `nutzt die vorhandene Aktion ${a}`);
assert.equal(teil.split('api("erstattung_senden"').length, 2, "Einzelantrag nur als Nachtrag"); assert.match(teil, /async function awNachtrag\(\) \{\s*if \(!AWS\.d\.vorschlag\.sammel \|\| !AWS\.pos\.length\) return;/, "Nachtrag erst nach der eingereichten Abrechnung");
assert.match(teil, /eintraege: \[\.\.\.\(AWS\.ohneMich \? \[\] : \[eintrag\(ICH\.person_id, f\.fahrt\)\]\), \.\.\.\[\.\.\.AWS\.mit\]\.map/, "für andere mit eintragen bleibt – auch nur für andere");
assert.match(teil, /zeilen: awAendFuerServer\(d, AWS\.aend, AWS\.strecken\)/); assert.match(teil, /einstSpeichern\("fahrt_strecken", \{ liste \}\)/); assert.match(teil, /gesammelt: true \};/);
// Stufe 4 – die alten Nebenwege führen auf die neue Seite, sobald sie für alle gilt
assert.match(app, /if \(v === "erstattung" && einWegFuerAlle\(\) && !einWegLeitung\(\) && !EIN_WEG\.antraege\) return awStart\(undefined, \{ schritt: 4 \}\);/, "💶 Erstattung → neue Seite (Clubleitung behält ihre Werkzeuge)");
assert.match(app, /async function erstattungVorbelegen\(v\) \{\s*if \(einWegFuerAlle\(\)\) \{/); assert.match(app, /function sonderstundenDirekt\([^)]*\) \{[^\n]*\n\s*if \(einWegFuerAlle\(\)\) return einWegSonder\(einsatz, datum\);/);
assert.match(app, /typeof erstattungVorbelegen !== "function" \|\| einWegFuerAlle\(\)\) return null;/, "keine km-Karte mehr auf der Startseite");
assert.match(lies("../teile/istzeit.js"), /if \(typeof einWegFuerAlle === "function" && einWegFuerAlle\(\)\) return;/, "keine km-Frage nach der Dienstbestätigung");
assert.match(app, /if \(einWegFuerAlle\(\) && !VT\.fuer\) f\.querySelector\("iframe"\)\?\.addEventListener\("load", \(e\) => dwEinWeg\(e\.currentTarget\)\);/); assert.match(app, /closest\?\.\('\[data-tw-task="hours"\]'\)\) return;\s*e\.preventDefault\(\); e\.stopPropagation\(\); dwZurueck\(\); einWegSonder\(\);/);
assert.match(app, /else if \(h === "#abrechnung"\) awStart\(\);/); assert.match(app, /h === "#fahrten"\) \(einWegFuerAlle\(\) \? awStart\(undefined, \{ schritt: 5 \}\) : fsStart\(\)\);/);
assert.match(lies("../teile/fahrten.js"), /einWegFuerAlle\(\)\) \{ \$\("fsInhalt"\)\.innerHTML = [^\n]*\+ fsParkHtml\(\); return; \}/, "alte Fahrten-Seite zeigt dann nur noch den Parkausweis");
assert.match(app, /\{ id: "abrechnung", thema: "club", sym: "🧾", nur: \(\) => frei\("abrechnung"\), t: "Stunden, km & Auslagen/, "Hilfe-Eintrag zur neuen Seite");
assert.match(app, /const HILFE_ALTER_WEG = \["erstattung", "fahrten", "erstattung_zeit", "erstattung_entwurf", "sonderstunden", "sonderstunden_ohne_einsatz"\];\nfor \(const h of HILFE\) if \(HILFE_ALTER_WEG\.includes\(h\.id\)\) h\.nur = \(\) => !einWegFuerAlle\(\);/, "Hilfe zum alten Weg nur, solange er gilt");
assert.match(teil, /onclick="einWegAntraege\(\)">📋 Meine Anträge/, "frühere Anträge bleiben erreichbar");
assert.match(seite, /\.aw-zu \{ opacity: \.55; \}/, "gesperrte Schritte sind ausgegraut"); assert.match(seite, /\.aw-zeile \{ display: grid; grid-template-columns:/, "Zeilen in festen Spalten");
assert.ok(ci.includes("node tests/ein-weg.test.mjs"), "Test läuft vor jedem Hochladen");
console.log("ein-weg: alle Prüfungen bestanden");
