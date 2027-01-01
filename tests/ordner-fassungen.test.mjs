// KC-CLUB-FASSUNGEN (KC-CLUB-ORDNER-EINFACH Etappe 4, 01.01.2027, Wunsch Hansi): neue Fassung statt Dublette, gleiche Dateien erkennen, Aufräumen.
// Aufruf: node tests/ordner-fassungen.test.mjs (offline). Migration: tools/db-test/ordner-fassungen-lokal.sql, Ablauf im Browser: tests/inhaltsverzeichnis.browser.mjs.
import fs from "node:fs";
import assert from "node:assert/strict";
import { programmText } from "./programm.mjs";
import { FASSUNG_REGEL, fassungAktuell, fassungFruehere, fassungVerbinden } from "../supabase/functions/kc-club/fassungen.js";
const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const app = programmText(), srv = lies("supabase/functions/kc-club/index.ts"), sql = lies("supabase/migrations/20270105_kc_club_archiv_fassungen.sql");

// ----- Kette: A → B → C -----
const z = (id, ersetzt_durch = null, mehr = {}) => ({ id, ersetzt_durch, ordner_id: "o", status: "ok", geloescht_am: null, ...mehr });
const A = (id, alle) => fassungAktuell(alle.find((x) => x.id === id), new Map(alle.map((x) => [x.id, x])));
let k = [z("A", "B"), z("B", "C"), z("C")];
assert.deepEqual(["A", "B", "C"].map((i) => A(i, k)), ["C", "C", null]);
k[2].geloescht_am = "x"; assert.deepEqual(["A", "B"].map((i) => A(i, k)), ["B", null], "neueste im Papierkorb → die vorige gilt wieder");
k = [z("A", "B"), z("B", "C", { geloescht_am: "x" }), z("C")]; assert.equal(A("A", k), "C", "Zwischenstufe im Papierkorb: A taucht nicht wieder auf");
assert.equal(A("A", [z("A", "weg")]), null, "Verweis ins Leere → aktuell"); assert.equal(A("A", [z("A", "B"), z("B", "A")]), "B", "Kreis endet");
assert.equal(A("A", [z("A", "B"), z("B", null, { ordner_id: "p" })]), null, "nur im selben Ordner"); assert.equal(A("A", [z("A", "B"), z("B", null, { status: "pruefung" })]), null, "Ungeprüftes ersetzt nichts");
k = [z("A", "B"), z("B", "C"), z("C"), z("D")]; assert.deepEqual(fassungFruehere(k[2], k).map((x) => x.id).sort(), ["A", "B"]); assert.deepEqual(fassungFruehere(k[3], k), []);
assert.equal(fassungVerbinden(k[3], k[0], k).ziel, "C", "auf eine alte gezeigt → die aktuelle zählt"); assert.ok(fassungVerbinden(k[2], k[0], k).fehler, "kein Kreis"); assert.ok(fassungVerbinden(k[3], k[3], k).fehler);
assert.ok(fassungVerbinden(z("X", null, { ordner_id: "p" }), k[2], k).fehler, "nicht über Ordner hinweg"); assert.ok(fassungVerbinden(undefined, k[2], k).fehler);

// ----- Regel: gekürzt wird nur, wo es Hansi entschieden hat – nie bei Verträgen, Protokollen, Rechnungen -----
const feste = Function("return " + srv.match(/const FESTE_ORDNER[^=]*= (\{[\s\S]*?\n\});/)[1])();
assert.equal(FASSUNG_REGEL.max, 3);
for (const [o, regs] of [...Object.entries(FASSUNG_REGEL.register), ...Object.entries(FASSUNG_REGEL.einzeln)]) for (const r of regs) {
  if (o !== "persoenlich") assert.ok(feste[o].register.includes(r), `${o} › ${r} gibt es`);
}
for (const regs of Object.values(FASSUNG_REGEL.register)) for (const r of regs) assert.doesNotMatch(r, /Vertr|Genehm|Protokoll|Rechnung|Kasse|Satzung|Urkund|Meldung/);
for (const o of ["vertraege", "protokolle", "besprechungen", "personal", "chronik"]) assert.ok(!FASSUNG_REGEL.register[o], o);

// ----- App: gleicher Name -----
const a = app.indexOf("const arNeuere = "), b = app.indexOf("// „… (Stand TT.MM.JJJJ)“", a), c = app.indexOf("function arFassungVorschlaege("), e = app.indexOf("const arFassungHinweis", c);
const P = new Function(app.slice(a, b) + app.slice(c, e) + "\nreturn { arFassungKern, arVorigeFassung, arFassungVorschlaege, arNeuere };")();
const gleich = (x, y, kurz) => P.arFassungKern(x, kurz) === P.arFassungKern(y, kurz);
assert.ok(gleich("Dienstplan Weihnachtsmarkt 2026 (21.11.)", "Dienstplan_Weihnachtsmarkt 2026 25.11.2026.pdf", true)); assert.ok(gleich("Preisliste V2", "Preisliste neu", true)); assert.ok(gleich("Gesamtplan X (Stand 1.1., 14:05 Uhr)", "Gesamtplan X (Stand x)", false));
assert.ok(!gleich("Dienstplan 2026", "Dienstplan 2027", true), "anderes Jahr = anderes Dokument"); assert.ok(!gleich("Protokoll 12.03.2026", "Protokoll 14.04.2026", false), "anderes Datum = anderes Protokoll"); assert.ok(!gleich("Werbeplakat Einzelseite", "Werbeplakat Doppelseite", true));
const o = { id: "o", kennung: "weihnachtsmarkt" }, d = (id, titel, datum, mehr = {}) => ({ id, titel, datum, ordner_id: "o", register: "Preise & Werbung", status: "ok", aktuell: null, am: datum + "T10:00:00Z", ...mehr });
const daten = { fassungen: FASSUNG_REGEL, dokumente: [d("1", "Preisliste 30.10.", "2026-10-30", { aktuell: "3" }), d("2", "Preisliste 02.11.", "2026-11-02", { aktuell: "3" }), d("3", "Preisliste 25.11.", "2026-11-25"), d("0", "Preisliste", "2026-10-29", { aktuell: "3" }),
  d("4", "Vertrag", "2026-01-01", { register: "Verträge & Genehmigungen" }), d("5", "Vertrag", "2026-02-01", { register: "Verträge & Genehmigungen" }), d("6", "x", "2026-01-01", { ordner_id: "p" })] };
assert.equal(P.arVorigeFassung(daten, o, "Preise & Werbung", "Preisliste 01.12.2026").id, "3", "ersetzt wird die aktuelle"); assert.equal(P.arVorigeFassung(daten, o, "Preise & Werbung", "Etwas anderes"), null); assert.equal(P.arVorigeFassung(daten, o, "Preise & Werbung", ""), null);
let v = P.arFassungVorschlaege(daten, o); assert.deepEqual(v.reihen.map((r) => [r.x.id, r.frueher.map((x) => x.id)]), [["3", ["2", "1", "0"]]]); assert.deepEqual(v.paare.map((g) => g.map((x) => x.id)), [["5", "4"]]); assert.equal(v.zahl, 2, "eine Fassung zu viel + ein Paar");
v = P.arFassungVorschlaege({ fassungen: FASSUNG_REGEL, dokumente: [d("1", "Ausleihe", "2026-01-01", { register: "Ausleihe" }), d("2", "Ausleihe", "2026-02-01", { register: "Ausleihe" })] }, { id: "o", kennung: "personal" }); assert.equal(v.zahl, 0, "je Vorgang ein Beleg");

// ----- Server: Rechte und Sichtbarkeit -----
const teil = (von, bis) => { const i = srv.indexOf(von), j = srv.indexOf(bis, i); assert.ok(i >= 0 && j > i, von); return srv.slice(i, j); };
const fa = teil('case "archiv_fassung": {', 'case "archiv_gleiche": {'), gl = teil('case "archiv_gleiche": {', 'case "archiv_kopieren": {'), li = teil('case "archiv_liste": {', 'case "archiv_mein_ordner": {'), ho = teil('case "archiv_hochladen": {', 'case "archiv_eingang_verteilen": {'), ae = teil('case "archiv_aendern": {', 'case "archiv_fassung": {');
assert.match(fa, /archivDokHolen\(ich, p\.id, "pflegen"\)/); assert.doesNotMatch(fa + gl, /\.delete\(/, "löscht nichts");
assert.match(gl, /darfDokSehen\(ich, o, d, fr\)/); assert.match(gl, /archivOrdnerHolen\(ich, p\.ordner_id, false, "pflegen"\)/); assert.doesNotMatch(gl, /kc_communication_messages|file_name|besitzer:/);
assert.match(li, /sichtbar\.has\(a\)/, "Verweis nur auf Sichtbares"); assert.match(ho, /p\.ersetzt && !einreichung/, "Einreichungen ersetzen nichts");
assert.match(ae, /offener = !!quelle\.nur_vorstand && !ziel\.nur_vorstand/, "alte interne Stände werden beim Verschieben nicht öffentlich"); assert.match(ae, /if \(aktuell && !offener\)/);

// ----- Server wirklich ausgeführt (nachgebaute Datenbank im Speicher) -----
{
  const { stripTypeScriptTypes } = await import("node:module"); // Warnung „experimentell“ ist hier egal
  const fall = (name, bis) => { const s = teil(`case "${name}": {`, bis); return s.slice(0, s.lastIndexOf("\n      }") + 8); };
  const code = stripTypeScriptTypes(teil("async function fassungZeilen(", "async function archivEigenerOrdner(") + `\nasync function lauf(ich: any, action: string, p: any) { switch (action) { ${fall("archiv_aendern", 'case "archiv_fassung": {')}\n${fall("archiv_fassung", 'case "archiv_gleiche": {')}\n${fall("archiv_gleiche", 'case "archiv_kopieren": {')}\n${fall("archiv_hochladen", "\n      case ")} } }`);
  const T = {}; let nr = 0;
  const db = { from: (n) => { const f = []; let upd = null, neu = null, eins = false, max = 1e9; const q = {
    select: () => q, eq: (k, w) => (f.push((x) => x[k] === w), q), in: (k, w) => (f.push((x) => w.includes(x[k])), q), is: (k) => (f.push((x) => x[k] == null), q), limit: (m) => (max = m, q), maybeSingle: () => (eins = true, q), single: () => (eins = true, q),
    update: (u) => (upd = u, q), insert: (r) => (neu = { id: "neu" + ++nr, geloescht_am: null, ersetzt_durch: null, ...r }, T[n].push(neu), f.push((x) => x === neu), q),
    then: (ok) => { const r = T[n].filter((x) => f.every((g) => g(x))).slice(0, max); if (upd) r.forEach((x) => Object.assign(x, upd)); const kopie = r.map((x) => ({ ...x })); return Promise.resolve({ data: eins ? kopie[0] ?? null : kopie, error: null }).then(ok); } }; return q; } };
  class Fehler extends Error {}
  const sehen = (ich, x) => !x.nur_vorstand || ich.leitung;
  const ordnerHolen = async (ich, id, _g, recht) => { const x = T.kc_club_archiv_ordner.find((y) => y.id === id); if (!x || !sehen(ich, x) || (recht === "pflegen" && !ich.leitung)) throw new Fehler("Ordner nicht gefunden."); return { ...x, _freigaben: [], ...(ich.leitung ? {} : { _einreichung: true }) }; };
  const um = { db, Fehler, fassungAktuell, fassungFruehere, fassungVerbinden, archivOrdnerHolen: ordnerHolen, archivDokHolen: async (ich, id, r) => { const x = T.kc_club_archiv_dokumente.find((y) => y.id === id); if (!x) throw new Fehler("Dokument nicht gefunden."); return { d: { ...x }, o: await ordnerHolen(ich, x.ordner_id, true, r) }; },
    schreibOk: (r) => r, json: (x) => x, protokoll: async () => {}, jetzt: () => "jetzt", txt: (x) => x ?? null, archivDatum: (x) => x ?? null, archivStichworte: () => [], dokJahr: () => null, darfDokSehen: (ich, x, y) => sehen(ich, x) && (y.status === "ok" || ich.leitung), archivFreigabenFuer: async () => [],
    speicherStand: async () => ({ belegt: 0 }), SPEICHER_GRENZE: 1, ARCHIV_STOPP: 1, ARCHIV_DATEITYPEN: [], registerEinheitlich: (x) => x, persRegWahl: (r) => r[0], archivBelegtVon: async () => 0, PERSOENLICH_GRENZE: 1, dateiAblegen: async () => ({ id: "att", name: "n", groesse: 1 }), dateienEntfernen: async () => {}, APP_URL: "", archivPflegerIds: async () => [], nebenbei: () => {} };
  const lauf = new Function(...Object.keys(um), code + "\nreturn lauf;")(...Object.values(um));
  const L = { person_id: "L", leitung: true }, M = { person_id: "M" };
  const neu = () => { T.kc_club_archiv_ordner = [{ id: "intern", nur_vorstand: true, register: ["R", "S"] }, { id: "intern2", nur_vorstand: true, register: ["S"] }, { id: "offen", nur_vorstand: false, register: ["R"] }];
    T.kc_club_archiv_dokumente = [["A", "B"], ["B", "C"], ["C", null], ["D", null]].map(([id, e]) => z(id, e, { ordner_id: "intern", register: "R", titel: id, attachment_id: "a" + id })); T.kc_communication_attachments = ["A", "B", "C", "D"].map((i) => ({ id: "a" + i, sha256: (i === "D" || i === "C" ? "1" : "2").repeat(64) })); };
  const bild = () => T.kc_club_archiv_dokumente.map((x) => `${x.id}>${x.ersetzt_durch || "-"}@${x.ordner_id}`).join(" ");
  neu(); let r = await lauf(L, "archiv_aendern", { id: "C", ordner_id: "intern2" }); assert.equal(bild(), "A>B@intern2 B>C@intern2 C>-@intern2 D>-@intern", "aktuelle zieht mit ihren früheren um"); assert.equal(r.fassungenMit, 2); assert.ok(T.kc_club_archiv_dokumente.slice(0, 3).every((x) => x.register === "S"));
  neu(); r = await lauf(L, "archiv_aendern", { id: "C", ordner_id: "offen" }); assert.equal(bild(), "A>B@intern B>-@intern C>-@offen D>-@intern", "in den offenen Ordner geht nur die gewählte Fassung"); assert.equal(r.fassungenBleiben, 2);
  neu(); await lauf(L, "archiv_aendern", { id: "B", ordner_id: "intern2" }); assert.equal(bild(), "A>C@intern B>-@intern2 C>-@intern D>-@intern", "frühere allein verschoben löst sich"); await lauf(L, "archiv_aendern", { id: "C", register: "S" }); assert.match(bild(), /^A>C@intern/, "Registerwechsel ändert nichts");
  neu(); await lauf(L, "archiv_fassung", { id: "D", von: "A" }); assert.match(bild(), /D>C@intern$/); await assert.rejects(() => lauf(L, "archiv_fassung", { id: "C", von: "D" }), /schon die neuere/); await lauf(L, "archiv_fassung", { id: "B" }); assert.match(bild(), /^A>C@intern B>-@intern/);
  await lauf(L, "archiv_fassung", { id: "C" }); assert.match(bild(), /^A>C@intern/, "aktuelle lösen ändert nichts"); await assert.rejects(() => lauf(M, "archiv_fassung", { id: "A" }), /nicht gefunden/);
  neu(); r = await lauf(L, "archiv_hochladen", { ordner_id: "intern", register: "R", ersetzt: "A" }); assert.equal(r.fassung, true); assert.match(bild(), new RegExp(`^A>B@intern B>C@intern C>${r.id}@intern D>-@intern ${r.id}>-@intern$`), "ersetzt wird die aktuelle, auch wenn eine ältere genannt ist");
  neu(); T.kc_club_archiv_dokumente[2].geloescht_am = "x"; r = await lauf(L, "archiv_hochladen", { ordner_id: "intern", register: "R", ersetzt: "B" }); assert.ok(r.fassung); assert.match(bild(), new RegExp(`^A>B@intern B>${r.id}@intern`), "neuere im Papierkorb: die geltende wird ersetzt");
  neu(); r = await lauf(L, "archiv_hochladen", { ordner_id: "offen", register: "R", ersetzt: "A" }); assert.equal(r.fassung, false, "anderer Ordner: abgelegt, aber nicht verbunden"); assert.match(bild(), /^A>B@intern B>C@intern C>-@intern D>-@intern neu/);
  T.kc_club_archiv_dokumente.push(z("O", null, { ordner_id: "offen", attachment_id: "aO", register: "R" })); r = await lauf(M, "archiv_hochladen", { ordner_id: "offen", register: "R", ersetzt: "O" }); assert.equal(r.fassung, undefined); assert.match(bild(), /O>-@offen/, "Einreichung ersetzt nichts");
  neu(); assert.deepEqual((await lauf(L, "archiv_gleiche", { sha256: "1".repeat(64) })).ids, ["C", "D"]); assert.deepEqual((await lauf(M, "archiv_gleiche", { sha256: "1".repeat(64) })).ids, [], "Mitglied erfährt nichts über Ordner der Clubleitung");
  assert.deepEqual((await lauf(L, "archiv_gleiche", { ordner_id: "intern" })).gruppen, [["A", "B"], ["C", "D"]]); await assert.rejects(() => lauf(M, "archiv_gleiche", { ordner_id: "offen" }), /nicht gefunden/);
  const os = [...srv.matchAll(/^import .* from "\.\/fassungen\.js"/gm)]; assert.equal(os.length, 1); stripTypeScriptTypes(srv, { mode: "transform" }); // ganzer Server lässt sich übersetzen
}

// ----- Migration, App-Verhalten -----
const nackt = sql.replace(/--[^\n]*/g, ""); assert.ok(!/drop table|drop column|delete from|security definer/i.test(nackt)); assert.match(nackt, /add column if not exists ersetzt_durch uuid/); assert.match(nackt, /after delete on/); assert.match(nackt, /revoke all on function[^;]*from public, anon, authenticated/);
const t = lies("teile/fassungen.js"); assert.ok(!/type="checkbox"[^>]*checked/.test(t), "nichts vorab angehakt"); assert.ok(t.indexOf("await frage(`${ids.length") < t.indexOf('api("archiv_loeschen"'), "erst fragen, dann Papierkorb"); assert.ok(!/archiv_endgueltig/.test(t));
assert.ok(lies(".github/workflows/tests.yml").includes("node tests/ordner-fassungen.test.mjs"), "läuft in der CI");
console.log("ordner-fassungen: ok");
