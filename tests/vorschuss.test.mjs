// KC-CLUB-VORSCHUSS (Wunsch Hansi 29.12.2026): Vorschüsse je Person im Büro → Weihnachtsmarkt → „<Jahr> › Aufwandsentschädigungen“, vorerst nur Admin.
// Nur erfundene Beispieldaten. Aufruf: node tests/vorschuss.test.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
const lies = (f) => fs.readFileSync(new URL("../" + f, import.meta.url), "utf8");
const server = lies("supabase/functions/kc-club/index.ts"), teil = lies("teile/aufwand.js"), app = lies("app.js"), sw = lies("sw.js"), mig = lies("supabase/migrations/20261229_kc_club_vorschuss.sql");
const fall = (n) => { const a = server.indexOf(`case "${n}": {`); assert.ok(a > 0, n); return server.slice(a, server.indexOf("\n      }\n", a) + 9); };
const ohneTypen = (s) => s.replace(/\(ich: Ich\)/g, "(ich)").replace(/: (?:any|string|number|unknown)(?=[,)])/g, "").replace(/ as string/g, "");

// ---- Server: echte Aktionen mit nachgebauter Datenbank ausführen ----
class Fehler extends Error { constructor(m, status = 400) { super(m); this.status = status; } }
const zeilen = [], protokolliert = []; let dbKaputt = false;
const db = { from: (t) => { assert.equal(t, "kc_club_vorschuss", "nur die eigene Tabelle");
  const f = []; let art = "lesen", wert = null;
  const lauf = () => { if (dbKaputt) return { data: null, error: { code: "XX", message: "weg" } };
    if (art === "neu") { if (zeilen.some((z) => z.id === wert.id)) return { data: null, error: { code: "23505" } }; zeilen.push({ storno_am: null, storno_grund: null, ...wert }); return { data: null, error: null }; }
    const treffer = zeilen.filter((z) => f.every(([k, v]) => z[k] === v)); if (art === "aendern") treffer.forEach((z) => Object.assign(z, wert)); return { data: treffer.map((z) => ({ ...z })), error: null }; };
  const q = { select: () => q, order: () => q, limit: () => q, eq: (k, v) => (f.push([k, v]), q), is: (k, v) => (f.push([k, v]), q), insert: (w) => (art = "neu", wert = w, q), update: (w) => (art = "aendern", wert = w, q),
    maybeSingle: async () => { const r = lauf(); return { ...r, data: r.data?.[0] ?? null }; }, then: (ok, nein) => Promise.resolve(lauf()).then(ok, nein) };
  return q; } };
const LEUTE = [{ person_id: "P1", display_name: "Max Muster" }, { person_id: "P2", display_name: "Anna Probe" }];
const hilfen = server.slice(server.indexOf("const VORSCHUSS_ID"), server.indexOf("// ---------- KC-CLUB-AUFWAND-BLATT")), admin = /const nurAdmin = .*/.exec(server)[0] + "\n" + /const vorschussGesperrt = .*/.exec(server)[0];
const lauf = new Function("Fehler", "db", "json", "aktiveMitglieder", "personen", "protokoll", "berlinTag", "jetzt", "txt",
  `${ohneTypen(hilfen + admin)}\nreturn async (aktion, p, ich) => { switch (aktion) { ${ohneTypen(["vorschuss_laden", "vorschuss_speichern", "vorschuss_stornieren"].map(fall).join("\n"))} } };`)(
  Fehler, db, (x) => x, async () => LEUTE, async () => new Map(LEUTE.map((m) => [m.person_id, m])), async (...a) => { protokolliert.push(a); }, () => "2026-12-29", () => "2026-12-29T12:00:00Z", (v, n) => String(v ?? "").trim().slice(0, n));
const ICH = { person_id: "ADM", admin: true }, ID = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const gut = { id: ID(1), jahr: 2026, person: "P1", betrag: 60, datum: "2026-12-04", art: "bar", notiz: "" };
for (const a of ["vorschuss_laden", "vorschuss_speichern", "vorschuss_stornieren"]) for (const ich of [{ person_id: "P1" }, { person_id: "P1", vorstand: true, aemter: ["Kassenwart"] }])
  await assert.rejects(lauf(a, { ...gut, grund: "x" }, ich), (e) => e.status === 403, a + " nur Admin");
assert.equal(zeilen.length, 0);
assert.deepEqual(await lauf("vorschuss_speichern", gut, ICH), { ok: true });
assert.equal((await lauf("vorschuss_speichern", gut, ICH)).schon, true, "doppelt getippt → nur ein Vorschuss");
await assert.rejects(lauf("vorschuss_speichern", { ...gut, betrag: 70 }, ICH), (e) => e.status === 409, "gleiche Kennung, anderer Betrag");
await lauf("vorschuss_speichern", { ...gut, id: ID(2), betrag: 40.5, datum: "2026-12-11", art: "ueberweisung" }, ICH);
await lauf("vorschuss_speichern", { ...gut, id: ID(3), person: "P2", betrag: 25 }, ICH);
assert.equal(zeilen.length, 3, "mehrere je Person, unterschiedlich hoch");
for (const x of [{ betrag: 0 }, { betrag: -5 }, { betrag: 5000.01 }, { betrag: 1.005 }, { betrag: "50" }, { betrag: NaN }, { datum: "2026-12-30" }, { datum: "2025-12-31" }, { datum: "2026-02-30" }, { datum: "" }, { art: "scheck" }, { person: "P9" }, { id: "x" }, { jahr: 2025 }])
  await assert.rejects(lauf("vorschuss_speichern", { ...gut, id: ID(9), ...x }, ICH), Fehler, JSON.stringify(x));
assert.equal(zeilen.length, 3);
await assert.rejects(lauf("vorschuss_stornieren", { id: ID(2), grund: " " }, ICH), Fehler, "Storno nur mit Grund");
await lauf("vorschuss_stornieren", { id: ID(2), grund: "Falscher Betrag" }, ICH);
await assert.rejects(lauf("vorschuss_stornieren", { id: ID(2), grund: "noch mal" }, ICH), (e) => e.status === 409);
await assert.rejects(lauf("vorschuss_speichern", { ...gut, id: ID(2), betrag: 40.5, datum: "2026-12-11", art: "ueberweisung" }, ICH), (e) => e.status === 409, "storniert lebt nicht wieder auf");
const geladen = await lauf("vorschuss_laden", { jahr: 2026 }, ICH);
assert.deepEqual(geladen.zeilen.map((z) => [z.name, z.betrag, z.storno?.grund ?? null]), [["Max Muster", 60, null], ["Max Muster", 40.5, "Falscher Betrag"], ["Anna Probe", 25, null]]);
assert.equal((await lauf("vorschuss_laden", { jahr: 2027 }, ICH)).zeilen.length, 0, "je Weihnachtsmarkt getrennt");
assert.deepEqual(protokolliert.map((x) => x[1]), ["vorschuss_eingetragen", "vorschuss_eingetragen", "vorschuss_eingetragen", "vorschuss_storniert"]);
dbKaputt = true; await assert.rejects(lauf("vorschuss_laden", { jahr: 2026 }, ICH), (e) => e.status === 503, "Ladefehler ist kein leeres Ergebnis");
for (const n of ["vorschuss_laden", "vorschuss_speichern", "vorschuss_stornieren"]) assert.ok(!/\.delete\(|senden/i.test(fall(n)), n + ": löscht nichts, benachrichtigt niemanden");

// ---- App: Betrag lesen, Summe, Anzeige ----
let html = ""; const el = { set innerHTML(x) { html = x; }, get innerHTML() { return html; }, querySelectorAll: () => [] };
const esc = (x) => String(x ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const T = new Function("window", "$", "esc", "eur", "heuteIso", "sqNeueId", teil + "\nreturn { AEV, aevBetrag, aevSumme, aevZeichnen, aevNeu };")({}, (id) => (id === "aevBlatt" ? el : null), esc, (n) => n.toFixed(2).replace(".", ",") + " €", () => "2026-12-29", () => ID(7));
for (const [t, w] of [["50", 50], ["50,5", 50.5], ["50.00", 50], ["1.250", 1250], ["1.250,75", 1250.75], [" 12,00 € ", 12], ["", null], ["0", null], ["-5", null], ["5000,01", null], ["12,345", null], ["1,2,3", null], ["abc", null]]) assert.equal(T.aevBetrag(t), w, t);
assert.equal(T.aevSumme([{ betrag: 0.1 }, { betrag: 0.2 }, { betrag: 9, storno: {} }]), 0.3, "Cent genau, Storno zählt nicht");
Object.assign(T.AEV, { abr: { satz: null, personen: [] }, jahr: 2026, form: T.aevNeu(), daten: { ...geladen, zeilen: [...geladen.zeilen, { id: ID(4), person: "P2", name: "Anna Probe", betrag: 5, datum: "2026-12-12", art: "bar", notiz: "<b>x</b>", storno: null }] } });
T.aevZeichnen();
assert.ok(/Vorschüsse gesamt<\/b><b>90,00 €/.test(html) && /<s>40,50 €<\/s>/.test(html) && /&lt;b&gt;x/.test(html), "Summe, Storno durchgestrichen, Notiz geschützt");
assert.ok(html.indexOf("Anna Probe</b>") < html.indexOf("Max Muster</b>"), "nach Name"); assert.ok(/Noch nicht festgelegt/.test(html));
assert.equal((html.match(/inputmode="decimal"/g) || []).length, 2, "genau zwei Betragsfelder: Vorschuss und Betrag je Stunde (Wunsch 30.12.2026)");
Object.assign(T.AEV, { daten: null, fehler: "weg" }); T.aevZeichnen(); assert.ok(/Beträge unbekannt/.test(html) && !/0,00 €/.test(html), "nicht geladen ist nicht 0");

// ---- Register: nur Admin, nur im Ordner Weihnachtsmarkt, ab 2026, nicht gespeichert ----
const reg = new Function("ICH", "AR", "arIstFest", "INIT", app.slice(app.indexOf("const WMF_REGISTER"), app.indexOf("function arDateiSym(")) + "; return { aevRegister, aevJahrVon };");
const mach = (admin, jahr = "2026") => reg({ admin }, { ordnerJahr: jahr }, (o, k) => o.k === k, {}), o = { k: "weihnachtsmarkt" }, R = ["Checklisten", "Sonstiges"]; // KC-CLUB-ORDNER-EINFACH: Jahr aus dem Jahresfilter
assert.deepEqual(mach(true).aevRegister(o, R), [...R, "Aufwandsentschädigungen"]); assert.deepEqual(mach(true, "2025").aevRegister(o, R), R); assert.deepEqual(mach(false).aevRegister(o, R), R); assert.deepEqual(mach(true).aevRegister({ k: "x" }, R), R);
assert.equal(mach(true).aevJahrVon(o, "Aufwandsentschädigungen"), 2026); assert.equal(mach(true).aevJahrVon(o, "Finanzen"), 0); assert.equal(mach(false).aevJahrVon(o, "Aufwandsentschädigungen"), 0);
assert.ok(/wmfRegister\(o, aevRegister\(o, /.test(app) && /aevStart\(aevJahr\)/.test(app) && /\n  aufwand: \{ einstieg: \["aevStart"\], sri: "sha384-/.test(app) && /aufwand: "/.test(sw));

// ---- Datenbank: RLS, nur Club-Server, gesichert ----
assert.ok(/enable row level security/.test(mig) && /revoke all on public\.kc_club_vorschuss from public, anon, authenticated/.test(mig) && /to service_role/.test(mig) && /kc_db_mirror_table_rules/.test(mig) && !/create policy/i.test(mig));
console.log("✅ vorschuss: Rechte, Eingaben, Doppelt-Schutz, Storno, Summe, Anzeige, Register");
