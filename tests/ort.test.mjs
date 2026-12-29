// KC-CLUB-ORT (4.180.0, Wunsch Hansi 26.12.2026): Hinweise am Ort. Rechenregeln (Server = App), gleichzeitige Tipps, Protokoll, Datenschutz. Offline.
// Aufruf: node tests/ort.test.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
import { stripTypeScriptTypes } from "node:module";
import { ORT, ortNah, ortSchluessel, ortPunkteSetzen, ortAnwesendMischen, ortPosOk, ortZeile, ortZeilen, ortWirksam, ortFuerTreffen } from "../supabase/functions/kc-club/ort.js";
const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const app = lies("app.js"), srv = lies("supabase/functions/kc-club/index.ts");
const schnitt = (t, a, b) => { const i = t.indexOf(a), j = t.indexOf(b, i); assert.ok(i >= 0 && j > i, a); return t.slice(i, j); };

// --- Entfernung (erfundene Punkte): 0,001° Breite ≈ 111 m
const punkt = { lat: 52, lon: 7 }, weg = (m, genau = 10) => ({ lat: 52 + m / 111195, lon: 7, genau });
assert.equal(ortNah(weg(0), punkt), "ja"); assert.equal(ortNah(weg(155), punkt), "ja", "Ungenauigkeit zählt zugunsten"); assert.equal(ortNah(weg(170), punkt), "nein");
assert.equal(ortNah(weg(240, 250), punkt), "ja"); assert.equal(ortNah(weg(260, 250), punkt), "nein", "höchstens 100 m Zugabe");
assert.equal(ortNah(weg(0, 301), punkt), "ungenau"); assert.equal(ortNah({ lat: 52, lon: 7 }, punkt), "ungenau", "ohne Genauigkeit nicht vertrauen");
assert.equal(ortNah(weg(0), null), null); assert.equal(ortNah({}, punkt), null);
for (const x of [null, {}, { lat: null, lon: null }, { lat: "52", lon: 7 }, { lat: 0, lon: 0 }, { lat: 91, lon: 7 }, { lat: NaN, lon: 7 }]) assert.ok(!ortPosOk(x), JSON.stringify(x));
// App rechnet gleich
const C = new Function(schnitt(app, "const ORT_TAKT_MS", "const ORTL") + schnitt(app, "function ortMeterC", "function ortDienstDran") + "return { ortNahC, ortWegC };")();
for (let m = 0; m < 500; m += 7) for (const g of [0, 20, 99, 101, 300, 301]) assert.equal(C.ortNahC(weg(m, g), { ...punkt, radius: ORT.radiusM }), ortNah(weg(m, g), punkt) === "ja", `${m} m ±${g}`);
assert.ok(!C.ortWegC(weg(255, 10), { ...punkt, radius: 150 }) && C.ortWegC(weg(270, 10), { ...punkt, radius: 150 }), "„weg“ erst mit Abstand – kein Flackern am Rand");

// --- Treffpunkt merken
assert.equal(ortSchluessel({ id: "T", ort: " Musterweg 1,  Werne ", gastgeber_person_id: "A" }), "o:musterweg 1 werne");
assert.equal(ortSchluessel({ id: "T", ort: "", gastgeber_person_id: "A" }), "p:A"); assert.equal(ortSchluessel({ id: "T" }), "t:T");
let p = {}; for (let i = 0; i < 35; i++) p = ortPunkteSetzen(p, "k" + i, { ...punkt, am: `2026-01-01T00:00:${String(i).padStart(2, "0")}Z` });
assert.equal(Object.keys(p).length, 30); assert.ok(!p.k0 && p.k34); assert.ok(!ortPunkteSetzen(p, "k34", null).k34, "vergessen");

// --- Protokoll-Formular offen, während jemand eincheckt
assert.deepEqual(ortAnwesendMischen(["A"], ["A", "B"], ["A", "B", "C"]), ["A", "C"], "B abgewählt, C neu dazu");
assert.deepEqual(ortAnwesendMischen(["A"], undefined, ["A", "C"]), ["A"], "alte App wie bisher");

// --- echte Server-Funktionen gegen eine nachgebaute Datenbank: viele tippen zugleich
const js = stripTypeScriptTypes(schnitt(srv, "async function caAendern(", "async function clubabendStand(").replace(/^\/\/.*$/gm, ""));
let uhr = 0; const jetzt = () => "t" + ++uhr;
const tab = { kc_club_clubabend: [], kc_club_sitzungsprotokolle: [{ id: "P", treffen_id: "T", status: "entwurf", anwesend: ["B0"], entschuldigt: ["P3"], geaendert_am: "t0" }], kc_club_buero_sitzung: [] };
const db = { from: (n) => { const wo = []; let tun = "lesen", w = null; const lauf = async () => { await new Promise((r) => setTimeout(r, Math.random() * 4));
    if (tun === "insert") { if (tab[n].some((z) => z.treffen_id === w.treffen_id)) return { data: null, error: { code: "23505" } }; tab[n].push(structuredClone(w)); return { data: [w], error: null }; }
    const z = tab[n].filter((x) => wo.every(([k, v]) => x[k] === v)); if (tun === "update") z.forEach((x) => Object.assign(x, structuredClone(w))); return { data: structuredClone(z), error: null }; };
  const q = { select: () => q, limit: () => q, eq: (k, v) => (wo.push([k, v]), q), update: (x) => (tun = "update", w = x, q), insert: (x) => (tun = "insert", w = x, q), maybeSingle: async () => { const r = await lauf(); return { data: r.data[0] ?? null, error: null }; }, then: (a, b) => lauf().then(a, b) }; return q; } };
class Fehler extends Error {}
const F = new Function("db", "jetzt", "Fehler", "ORT", "ortPosOk", "ortSchluessel", "konfigZeile", "freigaben", "clubabendTreffenListe", "CA_DAUER_STD", "CA_VORHER_MIN", js + "\nreturn { caAendern, ortInsProtokoll, caLaeuft };")(db, jetzt, Fehler, ORT, ortPosOk, ortSchluessel, null, null, null, 6, 120);
await Promise.all(["P1", "P2", "P3"].map(async (id) => { await F.caAendern("T", id, (x) => x.anwesend.add(id)); await F.ortInsProtokoll("T", id); }));
assert.deepEqual([...tab.kc_club_clubabend[0].anwesend].sort(), ["B0", "P1", "P2", "P3"], "keiner geht verloren, Büro-Liste bleibt");
assert.deepEqual([...tab.kc_club_sitzungsprotokolle[0].anwesend].sort(), ["B0", "P1", "P2", "P3"]); assert.deepEqual(tab.kc_club_sitzungsprotokolle[0].entschuldigt, [], "wer da ist, ist nicht entschuldigt");
tab.kc_club_sitzungsprotokolle[0].status = "veroeffentlicht"; await F.ortInsProtokoll("T", "P9"); assert.ok(!tab.kc_club_sitzungsprotokolle[0].anwesend.includes("P9"), "veröffentlichtes Protokoll bleibt unverändert");
const j = Date.parse("2026-12-29T18:00:00Z"), am = (h) => new Date(j + h * 3600000).toISOString();
assert.ok(F.caLaeuft({ beginn: am(2) }, j) && !F.caLaeuft({ beginn: am(2.1) }, j) && F.caLaeuft({ beginn: am(-5) }, j) && !F.caLaeuft({ beginn: am(-7) }, j) && !F.caLaeuft({ beginn: am(-3), ende: am(-1.5) }, j));

// --- Rechte und Datenschutz im Server
const an = schnitt(srv, 'case "ort_anwesend"', 'case "ort_treffpunkt"'), tr = schnitt(srv, 'case "ort_treffpunkt"', 'case "protokoll_vorlage"'), la = schnitt(srv, 'case "ort_lage"', 'case "ort_anwesend"');
assert.ok(/zugang !== "mitglied" \|\| !\(await ortFrei\(ich\)\)/.test(an) && !/p\.person/.test(an) && /anwesend\.add\(ich\.person_id\)/.test(an), "nur sich selbst, nur Mitglieder");
assert.ok(an.indexOf('nah === "nein"') < an.indexOf("caAendern(") && an.indexOf("nah === null") < an.indexOf("caAendern("), "erst prüfen, dann eintragen");
for (const t of [an, tr]) assert.ok(!/protokoll\([^;]*\b(lat|lon|punkt\.)/.test(t), "Standort nie im Protokoll");
assert.ok(/ortDarfSetzen\(ich, t\)/.test(tr) && !/\bp\.(lat|lon)/.test(la) && /if \(ich\.zugang === "mitglied"\) for/.test(la), "Lage nimmt keinen Standort an; Treffpunkte nur für Mitglieder");
assert.ok(/ort_hinweis: \{[^\n]*standard: "admin" \}/.test(srv), "startet nur für den Admin");
assert.ok(/const ortAn = \(\) => einst\("ort_hinweis", false\)/.test(app), "Standard aus");

// --- 4.181.0 KC-CLUB-ORTE-TABELLE
const alt = ortZeilen([{ name: "Stand", lat: 52, lon: 7, radius: 300 }, null, { name: "Laden", art: "einkauf" }, { name: "Bei A", art: "treffen", wort: "Anne", lat: 52, lon: 7.1, radius: 150 }, { name: "Aus", art: "dienst", lat: 52, lon: 7, aktiv: false }]);
assert.equal(alt.length, 4); assert.equal(alt[0].art, "dienst", "alte Zeilen bleiben Dienst-Orte"); assert.ok(new Set(alt.map((o) => o.id)).size === 4 && alt[0].id === ortZeilen([{ name: "Stand" }])[0].id, "Kennung bleibt stabil");
assert.deepEqual(ortWirksam(alt, "dienst", "kochen").map((o) => o.name), ["Stand"], "aus, ohne Koordinaten, Einkauf und Treffen zählen nicht als vor Ort");
assert.ok(!("lat" in alt[1]) && !("lat" in ortZeile({ name: "X", lat: "abc", lon: 7 }, null, "x")) && !("lat" in ortZeile({ name: "X", lat: null, lon: null }, null, "x")), "nie erfundene Koordinaten");
const g = ortZeile({ aktiv: false }, alt[2]); assert.deepEqual([g.id, g.name, g.lat, g.wort, g.aktiv], [alt[2].id, "Bei A", 52, "Anne", false], "Rest bleibt beim Ändern");
assert.equal(ortZeile({ name: "X", art: "__proto__", radius: 9e9 }, null, "x").radius, 1000); assert.equal(ortZeile({ name: "X", art: "constructor" }, null, "x").art, "dienst");
for (const [ort, ja] of [["Hütte Anne", 1], ["Hütte bei Anne", 1], ["bei ANNE, Werne", 1], ["Hannes Hof", 0], ["bei Annette", 0], ["", 0], [null, 0]]) assert.equal(!!ortFuerTreffen(alt, { ort }), !!ja, String(ort));
const tab2 = schnitt(srv, 'case "dienst_orte": {', "// KICC-F-114 KC-CLUB-FAHRTKOSTEN-SAMMEL: eigenes");
assert.ok(/^case "dienst_orte": \{\s*nurAdmin\(ich\);/.test(tab2) && !/protokoll\([^;]*\b(lat|lon|q)\b/.test(tab2) && !/display_name|vorname/.test(tab2), "nur Admin, keine Anschrift im Protokoll, kein Name an den Kartendienst");
assert.ok(/const orte = ich\.zugang === "mitglied" \? ortWirksam\(await ortTabelle\(\), "einkauf", "kochen"\)/.test(la), "private Treffpunkte nie in der offenen Liste");
const L = new Function(schnitt(app, "function ortKoordLesen", "async function dsOrtBlatt") + "return ortKoordLesen;")();
for (const t of ["52.5, 7.25", "52,5 7,25", "(52.5, 7.25)", "52,5; 7,25", "https://www.google.com/maps/place/X/@50.1,6.1,17z/data=!3d52.5!4d7.25", "https://maps.google.com/?q=52.5,7.25", "https://www.google.com/maps/@52.5,7.25,17z"]) assert.deepEqual(L(t), { lat: 52.5, lon: 7.25 }, t);
for (const t of ["", "abc", "52.5", "95.1, 7.2", "https://maps.app.goo.gl/abc", "0.0, 0.0"]) assert.equal(L(t), null, t);

// --- 4.183.0 KC-CLUB-ANGEKOMMEN: Zuhause bleibt auf dem Gerät
const ank = schnitt(app, "const ORT_HEIM =", "function ortZeichnen()");
assert.ok(!/\bapi\(/.test(ank) && !/einstellung\(/.test(ank) && /localStorage\.setItem\(ORT_HEIM/.test(ank), "Zuhause geht nie an den Server und nicht in die Einstellungen");
assert.ok(/else if \(ortWegC\(pos, o\)\) delete da\[o\.k\]/.test(ank) && /if \(!da\[o\.k\]\) neu\.push\(o\)/.test(ank), "einmal je Ankunft, neu erst nach eindeutigem Weggehen");
assert.ok(!/ort_zuhause|ORT_HEIM/.test(srv) && !/zuhause/i.test(la + an + tr), "der Server kennt kein Zuhause");
// --- 4.185.0 KC-CLUB-ANGEKOMMEN-KOMMEN: der Knopf bucht nur beim Antippen und nur über die normale Buchung
const kk = schnitt(app, "function ortKommenZeit(o)", "function ortZeichnen()");
assert.ok(/await dsBuchen\(\);/.test(kk) && !/\bapi\(/.test(kk) && /if \(dsGrundNoetigC\("in", zeit, d, false\)\) return dsOeffnen\(\);/.test(kk), "keine eigene Buchung, bei Grund-Pflicht das Dienst-Blatt");
assert.ok(/k\.onclick = \(e\) => \{ e\.stopPropagation\(\); m\.remove\(\); tun\(\); \};/.test(kk) && (kk.match(/ortKommenJetzt/g) || []).length === 1 && /!frei\("dienst_stempel"\)/.test(kk), "nur der Knopf löst aus");
// --- KC-CLUB-ORT-GENAU: Roggenmarkt (101 m vom Stand) liegt bei 50 m Umkreis draußen – auch mit ungenauem GPS; am Stand selbst bleibt man drin
const stand50 = { ...punkt, radius: 50 };
for (const g of [5, 20, 60, 150, 300]) { assert.equal(C.ortNahC(weg(101, g), stand50), false, "Roggenmarkt ±" + g); assert.equal(ortNah(weg(101, g), stand50), "nein"); }
for (const [m, g] of [[0, 30], [40, 10], [70, 30], [74, 200]]) { assert.equal(C.ortNahC(weg(m, g), stand50), true, m + " m"); assert.equal(ortNah(weg(m, g), stand50), "ja"); }
assert.equal(C.ortNahC(weg(60, 5), stand50), false, "ohne Ungenauigkeit gilt der Umkreis");
assert.ok(!C.ortWegC(weg(101, 10), stand50) && C.ortWegC(weg(115, 10), stand50), "eindeutig weg bei kleinem Umkreis früher");
assert.equal(ortZeile({ name: "X", radius: 50 }, null, "x").radius, 50); assert.equal(ortZeile({ name: "X", radius: 5 }, null, "x").radius, 30);
{ const { dsVorOrt } = await import("../supabase/functions/kc-club/dienst-stempel.js"); const o = [{ lat: punkt.lat, lon: punkt.lon, radius: 50 }];
  assert.equal(dsVorOrt(weg(101, 60), o), false, "Stempeln: Roggenmarkt ist nicht vor Ort"); assert.equal(dsVorOrt(weg(60, 60), o), true);
  assert.equal(dsVorOrt(weg(380, 100), [{ ...o[0], radius: 300 }]), true, "große Umkreise wie bisher"); }
console.log("ort: alles grün");
