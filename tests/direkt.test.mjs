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
  rpc: async (n, a) => { welt.rpc.push([n, a]); return { data: { kanaele: welt.kanaele, chat: "🍳 Küche", gruppe: true }, error: null }; } };
const srvNeu = () => new Function("db", "SERVICE", "SUPA", "IN_APP_SEK", "fetch", "console",
  srvCode + "\nreturn { direktStand, direktFuerApp, direktNachricht, direktSenden };")(db, "geheim-test", "https://test.invalid", 75,
  async (u, o) => { welt.post.push([u, o]); return { ok: true, status: 202 }; }, { error() {} });
let S = srvNeu();
const ich = { person_id: "KC-P-A", name: "Anna Beispiel" }, m = { id: "m1", created_at: new Date().toISOString() };
const send = (x) => S.direktNachricht(ich, m, "t1", { text: "Beispieltext <b>", express: true, wichtig: false, ohneText: false, ...x });

assert.equal(await send(), 1, "Express geht direkt raus");
assert.equal(welt.post[0][0], "https://test.invalid/realtime/v1/api/broadcast");
const paket = JSON.parse(welt.post[0][1].body).messages[0];
assert.ok(paket.topic === "kc-club-bbb" && paket.event === "neu" && paket.payload.art === "direkt" && paket.private === false);
assert.ok(!/Beispiel|Anna|Küche|t1/.test(welt.post[0][1].body), "auf der Leitung steht nichts im Klartext");
assert.ok(!JSON.stringify(welt.rpc).includes("Beispieltext"), "die Datenbank-Funktion bekommt keinen Text");
assert.equal(welt.rpc[0][1].p_ohne, "KC-P-A", "nie an den Absender");
assert.equal(await send({ express: false }), 1, "normale Nachrichten: ab Werk derselbe Weg");
welt.konfig = { data: { wert: { express: true, normal: false } }, error: null }; S = srvNeu(); welt.post = [];
assert.equal(await send({ express: false }), 0); assert.equal(welt.post.length, 0, "normale Nachrichten abschaltbar");
welt.konfig = { data: { wert: { express: true, normal: true } }, error: null }; S = srvNeu(); await send({ express: false });
assert.equal(welt.rpc.at(-1)[1].p_grenze, 1400000, "normale Nachrichten werden früher gebremst");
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
  const chatId = null; const TH = { thread: null }, tippHinweisWeg = () => {}, weitOben = () => false, akJetzt = () => new Date(), window = { scrollTo() {} };
  const esc = (x) => String(x).replace(/</g, "&lt;"), naText = esc, zeitKurz = () => "12:00", $ = () => null, melde = (t, f) => log.push(["melde", t, !!f]);
  const expressPruefen = () => log.push(["fenster"]), chatSignalLaden = (g) => log.push(["laden", g]);
  ${appCode.replace(/\bchatId\b/g, "lage.chatId").replace(/\baktuelleAnsicht\b/g, "lage.ansicht").replace(/\bCHAT\b/g, "lage.CHAT").replace(/document\.hidden/g, "lage.hidden")}
  return { DIR, direktEmpfangen, direktBlasenHtml, direktAbgleich, direktErgebnisErwarten };`)(INIT, NA, lage, log, (v) => (v.wege?.length ? " – Bernd: 🔔 Push" : ""));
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

// ---- Verdrahtung ----
assert.ok(/INIT\.rtSchluessel|rtSchluessel: undefined/.test(stueck(app, "function standMerken()", "\n}")), "Schlüssel wird nicht auf dem Gerät abgelegt");
const ns = stueck(server, 'case "nachricht_senden": {', "// ----- KC-CLUB-PRIVATTERMIN");
assert.ok(ns.indexOf("nebenbei(direktNachricht(") > ns.indexOf('update').valueOf() && ns.indexOf("nebenbei(direktNachricht(") > ns.indexOf("Selbstlöschen konnte nicht gespeichert werden"), "erst speichern, dann direkt schicken");
assert.ok(/if \(!notfall && !probe && !umfrage && !kontaktPid\) nebenbei\(direktNachricht\(/.test(ns) && /if \(express && p\.express_sofort === true\) \{/.test(ns), "Notfall wie bisher; sofortige Antwort nur auf Wunsch der App");
assert.ok(/case "direkt_schalter": \{[^\n]*\n\s+nurAdmin\(ich\);/.test(server), "Schalter nur Admin");
assert.ok(/security definer set search_path = ''/.test(mig) && /revoke all on function public\.kc_club_rt_direkt\([^)]*\) from public, anon, authenticated;/.test(mig) && /to service_role;/.test(mig));
console.log("direkt: alle Prüfungen bestanden");
process.exit(0); // Wartezeit für das Ergebnis nicht abwarten
