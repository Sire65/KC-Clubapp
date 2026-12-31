// 4.215.0 KC-CLUB-DIREKT: Express (und vorbereitet: normale Nachrichten) verschlüsselt direkt in den Chat des Empfängers.
// Offline: führt den echten Server- und App-Code mit Beispieldaten aus – kein Netz, keine echten Nachrichten. Aufruf: node tests/direkt.test.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
import { stripTypeScriptTypes } from "node:module";
import { programmText } from "./programm.mjs";

const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const app = programmText(), server = lies("supabase/functions/kc-club/index.ts"), mig = lies("supabase/migrations/20261231_kc_club_rt_direkt.sql");
const stueck = (q, von, bis) => { const i = q.indexOf(von), j = q.indexOf(bis, i); assert.ok(i >= 0 && j > i, von); return q.slice(i, j); };

// ---- Server ----
const srvCode = stripTypeScriptTypes(stueck(server, 'const DIREKT_SCHLUESSEL = "direkt"', "// Vorhandenes Zweiergespräch"));
const welt = { konfig: { data: null, error: null }, kanaele: { "KC-P-B": "kc-club-bbb" }, post: [], rpc: [] };
const db = { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => welt.konfig }) }) }),
  rpc: async (n, a) => { welt.rpc.push([n, a]); if (n !== "kc_club_rt_direkt") return { data: null, error: null }; return { data: { kanaele: welt.kanaele, chat: "🍳 Küche", gruppe: true }, error: null }; } };
const srvNeu = () => new Function("db", "SERVICE", "SUPA", "IN_APP_SEK", "fetch", "console", "nebenbei",
  srvCode + "\nreturn { direktStand, direktFuerApp, direktNachricht, direktSenden, direktMessung };")(db, "geheim-test", "https://test.invalid", 75,
  async (u, o) => { welt.post.push([u, o]); if (welt.kaputt) return { ok: false, status: 500 }; return { ok: true, status: 202 }; }, { error() {} }, () => {});
let S = srvNeu();
const ich = { person_id: "KC-P-A", name: "Anna Beispiel" }, m = { id: "m1", created_at: new Date().toISOString() };
const send = (x) => S.direktNachricht(ich, m, "t1", { text: "Beispieltext <b>", express: true, wichtig: false, ohneText: false, ...x });

assert.equal(await send(), 1, "Express geht direkt raus");
assert.equal(welt.post[0][0], "https://test.invalid/realtime/v1/api/broadcast");
const paket = JSON.parse(welt.post[0][1].body).messages[0];
assert.ok(paket.topic === "kc-club-bbb" && paket.event === "neu" && paket.payload.art === "direkt" && paket.private === false);
assert.ok(!/Beispieltext|Anna Beispiel|Küche|"thread"|"text"/.test(welt.post[0][1].body), "auf der Leitung steht nichts im Klartext"); // nur lange Wörter: „t1“ kam zufällig im Geheimtext vor
assert.deepEqual(Object.keys(paket.payload).sort(), ["art", "c", "iv", "v"], "nur Geheimtext und IV, keine weiteren Felder");
assert.ok(!JSON.stringify(welt.rpc).includes("Beispieltext"), "die Datenbank-Funktion bekommt keinen Text");
assert.equal(welt.rpc[0][1].p_ohne, "KC-P-A", "nie an den Absender");
assert.equal(await send({ express: false }), 1, "normale Nachrichten: ab Werk derselbe Weg");
welt.konfig = { data: { wert: { express: true, normal: false } }, error: null }; S = srvNeu(); welt.post = [];
assert.equal(await send({ express: false }), 0); assert.equal(welt.post.length, 0, "normale Nachrichten abschaltbar");
welt.konfig = { data: { wert: { express: true, normal: true } }, error: null }; S = srvNeu(); await send({ express: false });
assert.equal(welt.rpc.findLast((x) => x[0] === "kc_club_rt_direkt")[1].p_grenze, 1400000, "normale Nachrichten werden früher gebremst");
assert.equal(await send({ express: false, ohneText: true }), 0, "normal mit Anlage → bisheriger Weg");
welt.konfig = { data: { wert: { express: false } }, error: null }; S = srvNeu(); assert.equal(await send(), 0, "Express abschaltbar");
welt.konfig = { data: null, error: { message: "x" } }; S = srvNeu(); assert.equal(await send(), 0, "Schalter nicht lesbar → nichts direkt");
welt.konfig = { data: null, error: null }; S = srvNeu();
welt.kanaele = {}; welt.post = []; assert.equal(await send(), 0); assert.equal(welt.post.length, 0, "niemand in der App → kein Aufruf");
welt.kanaele = { "KC-P-B": "kc-club-bbb" };
assert.equal(await S.direktFuerApp({ person_id: "KC-P-B", nurLesen: true }, "kc-club-bbb"), null, "Schlüssel nie ins Notfall-Paket");
assert.equal(await S.direktFuerApp({ person_id: "KC-P-B", zugang: "tischgast" }, "kc-club-bbb"), null);
const kB = await S.direktFuerApp({ person_id: "KC-P-B" }, "kc-club-bbb");
assert.notEqual(kB, await S.direktFuerApp({ person_id: "KC-P-C" }, "kc-club-bbb"), "je Person ein eigener Schlüssel");
assert.notEqual(kB, await S.direktFuerApp({ person_id: "KC-P-B" }, "kc-club-neu"), "neuer Kanal (Gerät abgemeldet) → neuer Schlüssel");

// ---- App ----
const appCode = stueck(app, "const DIR = {", "function rtSignal(s) {");
const log = [], NA = { nachrichten: new Map() };
const lage = { chatId: null, ansicht: "start", hidden: false };
const INIT = { rtKanal: "kc-club-bbb", rtSchluessel: kB, express: [] };
const A = new Function("INIT", "NA", "lage", "log", "expressWegeText", `
  const chatId = null; const document = { addEventListener() {} }; const api = async (a, d) => { log.push(["api", a, JSON.parse(JSON.stringify(d))]); if (lage.netzWeg) throw new Error("Netz"); return {}; }; const TH = { thread: null }, tippHinweisWeg = () => {}, weitOben = () => false, akJetzt = () => new Date(), window = { scrollTo() {} };
  const esc = (x) => String(x).replace(/</g, "&lt;"), naText = esc, zeitKurz = () => "12:00", $ = () => null, melde = (t, f) => log.push(["melde", t, !!f]);
  const expressPruefen = () => log.push(["fenster"]), chatSignalLaden = (g) => log.push(["laden", g]);
  ${appCode.replace(/\bchatId\b/g, "lage.chatId").replace(/\baktuelleAnsicht\b/g, "lage.ansicht").replace(/\bCHAT\b/g, "lage.CHAT").replace(/document\.hidden/g, "lage.hidden")}
  return { direktMit, direktMessLaden, direktInfoText, DIR, direktEmpfangen, direktBlasenHtml, direktAbgleich, direktErgebnisErwarten };`)(INIT, NA, lage, log, (v) => (v.wege?.length ? " – Bernd: 🔔 Push" : ""));
await A.direktEmpfangen(paket.payload);
assert.deepEqual(log, [["fenster"]], "App offen, Chat zu → Express-Fenster sofort");
assert.ok(INIT.express.length === 1 && INIT.express[0].von === "Anna Beispiel" && INIT.express[0].chat === "🍳 Küche");
assert.ok(/🏎️ EXPRESS/.test(A.direktBlasenHtml("t1")) && /Beispieltext &lt;b>/.test(A.direktBlasenHtml("t1")), "steht schon im Chat, Text entschärft");
await A.direktEmpfangen(paket.payload); assert.equal(log.length, 1, "zweimal dasselbe → einmal");
A.direktAbgleich("t1", performance.now() + 1, []); assert.ok(!/EXPRESS/.test(A.direktBlasenHtml("t1")), "vom Server nicht mehr geliefert (zurückgeholt) → Blase weg");
const kaputt = { ...paket.payload, c: paket.payload.c.slice(0, -6) + "AAAAAA" }; A.DIR.gesehen.clear(); await A.direktEmpfangen(kaputt); assert.equal(log.length, 1, "verfälscht → verworfen");
const packe = async (x, zeit) => { welt.post = []; await S.direktNachricht(ich, { id: x, created_at: zeit || new Date().toISOString() }, "t1", { text: "Hallo", express: true, wichtig: true, ohneText: x === "m4" }); return JSON.parse(welt.post[0][1].body).messages[0].payload; };
await A.direktEmpfangen(await packe("m2", new Date(Date.now() - 3600000).toISOString())); assert.equal(log.length, 1, "alte Sendung erneut eingespielt → nicht gezeigt");
Object.assign(lage, { chatId: "t1", ansicht: "chat", CHAT: { id: "t1", teilnehmer: [1, 2] } });
await A.direktEmpfangen(await packe("m3")); assert.deepEqual(log.at(-1), ["laden", true], "Chat offen → Blase und gebündelter Abgleich");
NA.nachrichten.set("m3", {}); assert.ok(!/m3/.test(A.direktBlasenHtml("t1")), "Server hat sie geliefert → keine doppelte Blase");
await A.direktEmpfangen(await packe("m4")); assert.deepEqual(log.at(-1), ["laden", false], "mit Anlage: ohne Text, sofort holen");
lage.hidden = true; const n = log.length; await A.direktEmpfangen(await packe("m5")); assert.equal(log.length, n, "im Hintergrund nicht laden (sonst gälte sie als gelesen)");
INIT.rtSchluessel = await S.direktFuerApp({ person_id: "KC-P-C" }, "kc-club-bbb"); lage.hidden = false; await A.direktEmpfangen(await packe("m6")); assert.equal(log.length, n, "fremder Schlüssel liest nichts");
INIT.rtSchluessel = kB;
const erg = async (mid, versand) => { welt.post = []; await S.direktSenden({ personen: ["KC-P-B"] }, { typ: "versand", mid, versand }, 1); return JSON.parse(welt.post[0][1].body).messages[0].payload; };
A.direktErgebnisErwarten("e1"); await A.direktEmpfangen(await erg("e1", { fehler: 0, wege: [1] })); assert.match(log.at(-1)[1], /Bernd: 🔔 Push/);
await A.direktEmpfangen(await erg("e2", null)); A.direktErgebnisErwarten("e2"); assert.ok(/haben nicht geklappt/.test(log.at(-1)[1]) && log.at(-1)[2], "Ergebnis vor der Antwort da · Fehler wird gesagt");

// ---- 4.216.0 KC-CLUB-DIREKT-MESSUNG ----
const merk = () => welt.rpc.filter((x) => x[0] === "kc_club_direkt_merken").map((x) => [x[1].p_art, x[1].p_weg, x[1].p_grund, x[1].p_personen]);
const probe = async (x, vor = {}) => { welt.rpc = []; welt.konfig = { data: null, error: null }; Object.assign(welt, { kaputt: false }, vor); S = srvNeu(); await send(x); return merk(); };
assert.deepEqual(await probe({}), [["express", "direkt", null, ["KC-P-B"]]]);
assert.deepEqual(await probe({ express: false, wichtig: true, ohneText: true }), [["wichtig", "alt", "inhalt", null]]);
assert.deepEqual(await probe({ express: false, nieDirekt: true }), [["normal", "alt", "inhalt", null]], "Abstimmung/Kontaktkarte: gezählt, nie direkt");
assert.deepEqual(await probe({}, { konfig: { data: { wert: { express: false } }, error: null } }), [["express", "alt", "aus", null]]);
assert.deepEqual(await probe({}, { konfig: { data: null, error: { message: "x" } } }), [["express", "alt", "fehler", null]]);
assert.deepEqual((await probe({}, { kaputt: true })).at(-1), ["express", "alt", "fehler", ["KC-P-B"]], "Leitung lehnt ab → als alter Weg gezählt");
welt.kaputt = false; assert.ok(!JSON.stringify(welt.rpc).includes("Beispieltext"), "Messung ohne Text");
welt.rpc = []; const u1 = "11111111-1111-4111-8111-111111111111";
S.direktMessung({ person_id: "KC-P-B" }, [{ id: u1, weg: "direkt", vor: 12.4 }, { id: "x", weg: "alt", vor: 1 }, { id: u1, weg: "böse", vor: 5 }, { id: u1, vor: "7" }], 1e12);
assert.deepEqual(welt.rpc[0][1].p_liste, [{ id: u1, weg: "direkt", vor: 12 }, { id: u1, weg: null, vor: 5 }], "nur saubere Einträge");
welt.rpc = []; S.direktMessung({ person_id: "KC-P-B", nurLesen: true }, [{ id: u1, vor: 1 }], 1); S.direktMessung({ person_id: "KC-P-B", vertreter: "x" }, [{ id: u1, vor: 1 }], 1); assert.equal(welt.rpc.length, 0);
const mess = async () => { log.length = 0; await A.direktMit("online", { f: 1 }); return (log.find((x) => x[0] === "api")[2].direkt_mess || []).map((x) => [x.id, x.weg]); };
A.DIR.mess.clear(); A.DIR.gemessen.clear(); A.DIR.gesehen.clear(); NA.nachrichten.clear(); INIT.express = [];
Object.assign(lage, { chatId: "t1", ansicht: "chat", hidden: false }); await A.direktEmpfangen(await packe("n1"));
lage.hidden = true; await A.direktEmpfangen(await packe("n2")); lage.hidden = false;
lage.netzWeg = true; await assert.rejects(A.direktMit("online", {})); lage.netzWeg = false;
assert.deepEqual(await mess(), [["n1", "direkt"], ["n2", null]], "angezeigt mit Zeit, im Hintergrund ohne; Netz weg → bleibt liegen");
assert.deepEqual(await mess(), [], "jede Messung nur einmal");
const nachr = (id, dt) => ({ id, eigen: false, zeit: new Date(Date.now() + dt).toISOString() });
A.direktMessLaden("t1", [nachr("a0", -5000)]); assert.deepEqual(await mess(), [], "Chat gerade erst geöffnet → keine Messung");
A.direktMessLaden("t1", [nachr("a0", -5000), nachr("a1", 50), nachr("n1", 50), { ...nachr("a2", 50), eigen: true }]); assert.deepEqual(await mess(), [["a1", "alt"]], "nur neu, fremd, nicht schon direkt");
assert.equal(A.direktInfoText({ weg: "direkt", gezeigt: "direkt", ms: 420, gemeldet: true }), "⚡ über direkte Leitung in 0,4 s");
assert.equal(A.direktInfoText({ weg: "direkt", gezeigt: "direkt", ms: 40, gemeldet: true }), "⚡ über direkte Leitung in unter 0,1 s");
assert.equal(A.direktInfoText({ weg: "alt", grund: "inhalt", gezeigt: "alt", ms: 2400 }), "🔄 über den normalen Weg in 2,4 s");
assert.match(A.direktInfoText({ weg: "direkt", gemeldet: false }), /noch keine Rückmeldung/); assert.match(A.direktInfoText({ weg: "alt", grund: "inhalt" }), /Anlage/); assert.equal(A.direktInfoText(null), "");
assert.ok(/if \(!ink && dirZeiten\.has\(e\.person_id\)\) e\.direkt/.test(server), "Inkognito wird nicht verraten");
assert.ok(/case "direkt_auswertung": \{[^\n]*\n\s+nurAdmin\(ich\);/.test(server), "Auswertung nur Admin");

// ---- Verdrahtung ----
assert.ok(/INIT\.rtSchluessel|rtSchluessel: undefined/.test(stueck(app, "function standMerken()", "\n}")), "Schlüssel wird nicht auf dem Gerät abgelegt");
const ns = stueck(server, 'case "nachricht_senden": {', "// ----- KC-CLUB-PRIVATTERMIN");
assert.ok(ns.indexOf("nebenbei(direktNachricht(") > ns.indexOf('update').valueOf() && ns.indexOf("nebenbei(direktNachricht(") > ns.indexOf("Selbstlöschen konnte nicht gespeichert werden"), "erst speichern, dann direkt schicken");
assert.ok(/if \(!notfall && !probe\) nebenbei\(direktNachricht\(/.test(ns) && /nieDirekt: !!umfrage \|\| !!kontaktPid/.test(ns) && /if \(express && p\.express_sofort === true\) \{/.test(ns), "Notfall wie bisher; sofortige Antwort nur auf Wunsch der App");
assert.ok(/case "direkt_schalter": \{[^\n]*\n\s+nurAdmin\(ich\);/.test(server), "Schalter nur Admin");
assert.ok(/security definer set search_path = ''/.test(mig) && /revoke all on function public\.kc_club_rt_direkt\([^)]*\) from public, anon, authenticated;/.test(mig) && /to service_role;/.test(mig));
// 4.217.0 KC-CLUB-RT-ZAEHLER-VORSICHTIG: Senden und Empfangen zählen einzeln – eine Stelle für alle Programme
const zm = lies("supabase/migrations/20261231_kc_club_rt_zaehler_vorsichtig.sql");
assert.ok(/new\.anzahl := old\.anzahl \+ 2 \* \(new\.anzahl - old\.anzahl\)/.test(zm) && /before update on public\.kc_club_rt_zaehler/.test(zm) && !/before insert/i.test(zm.replace(/--[^\n]*/g, "")), "nur beim Weiterzählen, nicht beim Anlegen");
assert.ok(zm.indexOf("if not exists (select 1 from pg_catalog.pg_trigger") < zm.indexOf("set anzahl = anzahl * 2") && zm.indexOf("set anzahl = anzahl * 2") < zm.indexOf("create trigger"), "Umrechnung genau einmal");
assert.ok(/höchstens \$\{z\.anzahl/.test(app) && /vorsichtig geschätzt/.test(app), "Anzeige sagt, dass es eine Obergrenze ist");
console.log("direkt: alle Prüfungen bestanden");
process.exit(0); // Wartezeit für das Ergebnis nicht abwarten
