// KC-CLUB-MEIN-JAHR: Zahlen und Texte des Jahresrückblicks, Rechte auf dem Server, Startkarte (Zeiten). Ohne Browser, ohne Server, nur erfundene Zahlen.
import fs from "node:fs";
import assert from "node:assert/strict";
import { stripTypeScriptTypes } from "node:module";
const lies = (d) => fs.readFileSync(new URL("../" + d, import.meta.url), "utf8");
const app = lies("app.js"), teil = lies("teile/meinjahr.js"), server = lies("supabase/functions/kc-club/index.ts"), mig = lies("supabase/migrations/20261231_kc_club_mein_jahr.sql");
// --- Datenbank und Server ---
assert.ok(/enable row level security/.test(mig) && /revoke all on public\.kc_club_jahresrueckblick from public, anon, authenticated;/.test(mig), "RLS und Rechte");
assert.ok(!/\b(body|subject|file_name)\b/.test(mig.replace(/--[^\n]*/g, "")), "nie Inhalte von Nachrichten");
const fall = server.slice(server.indexOf('case "mein_jahr": {'), server.indexOf('case "nutzung_melden": {'));
assert.ok(fall.includes('if (ich.zugang !== "mitglied") throw') && fall.includes("if (alle) nurAdmin(ich);") && fall.includes('if (!alle) q = q.eq("person_id", ich.person_id);') && !/p\.person\b/.test(fall), "eigenes Blatt für jeden, alle nur für den Admin, keine fremde Kennung möglich");
assert.ok(fall.includes("if (!fertig && ich.admin)"), "vorläufige Zahlen nur für den Admin");
assert.ok(server.includes("if (m !== 1 || t < 2 || j - 1 < 2026) return;"), "Festschreiben nur im Januar ab dem 2.");
// --- Server-Aktion und Festschreiben mit nachgebauter Datenbank ausführen ---
{
const f1 = server.slice(server.indexOf("async function jahrLeute()"), server.indexOf("async function nutzungBericht("));
const code = stripTypeScriptTypes(`${f1}\nasync function aktion(p: any, ich: any) { switch (p.action) { ${fall} } }`);
const bau = (heute, zeilen) => { const log = [];
  const db = { from: () => { const w = []; const q = { select: () => q, eq: (k, v) => (w.push([k, v]), q), order: () => q, limit: () => q, then: (ok) => ok({ data: zeilen.filter((z) => w.every(([k, v]) => z[k] === v)), error: null }) }; return q; },
    rpc: async (n, x) => { log.push([n, x]); return { data: n.endsWith("berechnen") ? Object.fromEntries(x.p_personen.map((i) => [i, { neu: i }])) : x.p_personen.length, error: null }; } };
  class Fehler extends Error { constructor(m, st) { super(m); this.st = st; } }
  const L = ["A", "B", "PASSIV", "AUSHILFE", "PROBE"].map((x) => ({ person_id: x, display_name: x }));
  return { log, ...new Function("db", "Fehler", "berlinTag", "json", "nurAdmin", "personen", "vorname", "aktiveMitglieder", "nurGezieltStand", "probeListe", "protokoll", code + ";return {aktion,jahrFestschreiben};")(db, Fehler, () => heute, (x) => x, (i) => { if (!i.admin) throw new Fehler("nur Admin", 403); },
    async (ids) => new Map(L.filter((x) => ids.includes(x.person_id)).map((x) => [x.person_id, x])), (x) => x.display_name, async () => L, async () => ({ ids: new Set(["PASSIV", "AUSHILFE"]), passiv: new Set(["PASSIV"]) }), async () => new Map([["PROBE", 1]]), async () => log.push(["protokoll"])) }; };
const A = { person_id: "A", zugang: "mitglied", admin: true }, B = { person_id: "B", zugang: "mitglied" }, G = { person_id: "G", zugang: "gast" };
let x = bau("2026-12-31", []);
let r = await x.aktion({ action: "mein_jahr" }, B); assert.deepEqual([r.jahr, r.fertig, r.daten, x.log.length], [2026, false, null, 0]);
r = await x.aktion({ action: "mein_jahr", alle: true }, A); assert.deepEqual([r.fertig, r.alle.map((y) => y.person_id)], [false, ["A", "B", "PASSIV"]]);
await assert.rejects(x.aktion({ action: "mein_jahr", alle: true }, B), /nur Admin/); await assert.rejects(x.aktion({ action: "mein_jahr" }, G), /nur für Mitglieder/);
await x.jahrFestschreiben(); assert.equal(x.log.filter((l) => l[0].endsWith("festschreiben")).length, 0);
for (const [t, n] of [["2027-01-01", 0], ["2027-01-02", 1], ["2027-02-01", 0]]) { x = bau(t, []); await x.jahrFestschreiben(); assert.equal(x.log.filter((l) => l[0].endsWith("festschreiben")).length, n, t); }
x = bau("2027-01-05", [{ person_id: "A", jahr: 2026, daten: { f: 1 } }, { person_id: "B", jahr: 2026, daten: { f: 2 } }]);
await x.jahrFestschreiben(); assert.equal(x.log.length, 0);
r = await x.aktion({ action: "mein_jahr", person: "A", person_id: "A", jahr: 2026 }, B); assert.deepEqual([r.fertig, r.person_id, r.daten], [true, "B", { f: 2 }]);
r = await x.aktion({ action: "mein_jahr", alle: true }, A); assert.equal(r.alle.length, 2); assert.equal(x.log.length, 0);
}
// --- Texte und Rechnungen ---
const nz = app.slice(app.indexOf("const NZ_NAMEN = {"), app.indexOf("let NZ_TAGE = 7;"));
const { mjHaupt, mjMenue, mjSonst, mjMonate, mjStd, mjBereiche } = new Function(`${nz}\n${teil}\nreturn { mjHaupt, mjMenue, mjSonst, mjMonate, mjStd, mjBereiche };`)();
const d = { sekunden: 147600, geschrieben: 312, bekommen: 2140, monate: { 9: 6, 10: 84, 11: 97, 12: 125 }, bereiche: { chat: 400, nachrichten: 20, termine: 160, unbekannt: 9 }, liebste: [4, 19], tage: 71, fotos: 37, termine: [9, 12], abstimmungen: [14, 18], anrufe: [8, 64],
  club: { mitglieder: 17, sekunden: 5400000, nachrichten: 5000 } };
const [zeit, ge, be, me] = mjHaupt(d);
assert.equal(zeit.w + " " + zeit.von, "41 Std. von 1.500 Std. aller Mitglieder"); assert.match(zeit.x, /27 Töpfe/);
assert.equal(ge.w + " " + ge.von, "312 von 5.000 Nachrichten"); assert.match(ge.x, /jede 16\./);
assert.equal(be.w + " " + be.von, "2.140 von 4.688 der anderen");
assert.deepEqual(mjBereiche(d), [["nachrichten", 420], ["termine", 160]], "Unterbereich zählt zum Hauptbereich, Unbekanntes nicht"); assert.equal(me.w, "2");
assert.equal(mjMenue({ bereiche: { buero: 1 } }).von, mjMenue({ bereiche: {} }).von + 1, "Büro zählt nur, wenn man dort war");
assert.equal(mjSonst(d).at(-1)[0], "Do, 19–20 Uhr"); assert.equal(mjSonst(d).length, 6);
assert.deepEqual(mjMonate(d, 2026).map((x) => x[1]), [6, 84, 97, 125]); assert.equal(mjMonate(d, 2027).length, 12);
const leer = { sekunden: 0, geschrieben: 0, bekommen: 0, bereiche: {}, monate: {}, liebste: null, tage: 0, fotos: 0, termine: [0, 12], abstimmungen: [0, 18], anrufe: [0, 0], club: d.club };
assert.equal(mjHaupt(leer).length + mjSonst(leer).length, 0, "Nullen entfallen"); assert.equal(mjStd(1500), "25 Min."); assert.equal(mjStd(5400), "1,5 Std.");
assert.deepEqual(mjSonst({ ...d, garten: [3, 11] }).at(-1).slice(0, 2), ["3 von 11 Blumen", "hast du im virtuellen Clubgarten gepflanzt"]);
assert.deepEqual(mjSonst({ ...leer, garten: [0, 11] }).map((x) => x[0]), ["0 von 11 Blumen"], "0 von 11 wird gezeigt"); assert.equal(mjSonst({ ...leer, garten: [0, 0] }).length, 0);
// --- Startkarte ---
const mjFaellig = new Function("jwTeile", "mjLies", "MJK", /function mjFaellig[\s\S]*?\n\}/.exec(app)[0] + "; return mjFaellig;")(() => ({}), () => null, {});
const tag = (j, m, t) => ({ j, m, t });
for (const [b, g, f, soll] of [[tag(2026, 12, 31), null, null, false], [tag(2027, 1, 1), null, null, false], [tag(2027, 1, 2), null, null, true], [tag(2027, 1, 31), null, null, true], [tag(2027, 2, 1), null, null, false],
  [tag(2027, 1, 5), "2026", null, false], [tag(2027, 1, 5), null, "2027-1-5", false], [tag(2027, 1, 6), null, "2027-1-5", true], [tag(2028, 1, 3), "2026", null, true], [tag(2027, 1, 5), "x", null, false]])
  assert.equal(mjFaellig(b, g, f), soll, JSON.stringify([b, g, f]));
assert.ok(app.includes("if (gsFaellig(b) || document.querySelector(FENSTER_OFFEN"), "erst nach dem Neujahrsgruß, nie über einem offenen Fenster");
console.log("mein-jahr: alle Prüfungen bestanden");
