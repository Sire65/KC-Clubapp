// KC-CLUB-SONDERSTUNDEN-OHNE-EINSATZ (3.81.0, Wunsch Hansi 30.11.2026): Sonderstunden ohne vorher in DP2 angelegten Sondereinsatz melden.
// Führt die unveränderten DP2-Kerne (special-events.js, hour-reports.js) mit dem Club-Baustein dp2-club/ohne-einsatz.js aus (Testdaten, kein Netz)
// und prüft Club-Server, Lader, Hilfetexte. Aufruf: node tests/sonderstunden-ohne-einsatz.test.mjs (offline)
import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
import { programmText } from "./programm.mjs";
const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const baustein = lies("dp2-club/ohne-einsatz.js"), lader = lies("dp2-club/lader.js"), server = lies("supabase/functions/kc-club/index.ts");
const hilfe = lies("teile/hilfe.js"), app = programmText();

// ---------- 1. DP2-Kerne + Baustein ausführen ----------
const gesendet = [], erstattung = [];
const K = {
  people: [{ personId: "KC-P-A", name: "Anna", personType: "member", active: true }, { personId: "KC-P-B", name: "Bernd", personType: "member", active: true }],
  currentUser: { personId: "KC-P-A" }, eventConfig: { eventId: "KC-WM-2026" }, days: [],
  specialEvents: [{ id: "SE-ECHT", eventId: "KC-WM-2026", titel: "Grünkohl kochen", ort: "Krankenhaus", art: "kochen", terminStatus: "FEST", datumVon: "2026-11-20", datumBis: "2026-11-20", aktiv: true, version: 1 }],
  hourReportsTransport: {
    async submit(m) { gesendet.push(m); return { sammelId: "S1", rows: m.eintraege.map((e, i) => ({ id: "R" + i, personId: e.personId, date: m.date, start: e.start, end: e.end, specialEventId: m.specialEventId, status: "gemeldet", version: 1 })), skipped: [] }; },
    openErstattung(info) { erstattung.push(info); },
  },
};
const ctx = vm.createContext({ window: { KCDP: K }, console, Date, JSON, Math, Number, String, Array, Set, Map, Object, Error, Promise });
for (const f of ["dp2/src/core/special-events.js", "dp2/src/core/hour-reports.js", "dp2-club/ohne-einsatz.js"]) vm.runInContext(lies(f), ctx, { filename: f });
const HR = K.hourReportsCore, SE = K.specialEventsCore;

// Meldeliste: echte Einsätze zuerst, dann die vier Orte ohne Einsatz – alle meldbar
const liste = HR.reportableEvents("2026-11-30");
assert.equal(liste[0].id, "SE-ECHT", "echte Einsätze stehen weiter oben");
assert.equal(JSON.stringify(liste.slice(1).map((e) => e.id)), JSON.stringify(["KC-OHNE-HUETTE", "KC-OHNE-ZUHAUSE", "KC-OHNE-EINKAUF", "KC-OHNE-SONSTIGES"]));
assert.ok(liste.slice(1).every((e) => e.reportable && e.titel.startsWith("➕ Ohne Einsatz: ")), "Wahl ohne Einsatz ist meldbar und kenntlich");
// Zusage-Liste (list) bleibt ohne die Einträge, Nachschlagen (get) kennt sie
assert.ok(!SE.list().some((e) => e.id.startsWith("KC-OHNE-")), "„Bei einem Sondereinsatz helfen“ zeigt keine Ohne-Einsatz-Einträge");
assert.equal(SE.get("KC-OHNE-HUETTE").titel, "➕ Ohne Einsatz: Hütte / Stand");
assert.equal(SE.get("SE-ECHT").titel, "Grünkohl kochen", "echte Einsätze unverändert");
assert.equal(HR.allowedDates(SE.get("KC-OHNE-HUETTE")).length, 0, "freie Tagwahl (Datumsfeld bis heute)");

// Melden ohne Einsatz: geht über den Club-Server, mit Kollegen
const sub = { specialEventId: "KC-OHNE-HUETTE", date: "2026-11-29", taetigkeit: "vorbereitung", bemerkung: "Hütte gestrichen",
  eintraege: [{ personId: "KC-P-A", start: 9, end: 13, breakMinutes: 0, fahrtRolle: "keine" }, { personId: "KC-P-B", start: 10, end: 13, breakMinutes: 0 }] };
const r = await HR.submit(sub, { today: "2026-11-30" });
assert.equal(r.created.length, 2); assert.equal(gesendet.at(-1).specialEventId, "KC-OHNE-HUETTE");
assert.ok(HR.mine("KC-P-A").some((x) => x.specialEventId === "KC-OHNE-HUETTE" && x.status === "gemeldet"), "Meldung steht als „gemeldet“ in den eigenen Zeiten");
// gleiche Prüfungen wie bisher: nicht in der Zukunft, gültige Zeiten, Tätigkeit aus der Liste
await assert.rejects(HR.submit({ ...sub, date: "2026-12-01" }, { today: "2026-11-30" }), /erst nach dem Einsatz/);
await assert.rejects(HR.submit({ ...sub, eintraege: [{ personId: "KC-P-A", start: 13, end: 9 }] }, { today: "2026-11-30" }), /Von-\/Bis/);
await assert.rejects(HR.submit({ ...sub, taetigkeit: "frei" }, { today: "2026-11-30" }), /Tätigkeit/);
await assert.rejects(HR.submit({ ...sub, specialEventId: "KC-OHNE-GIBTSNICHT" }, { today: "2026-11-30" }), /Sondereinsatz/, "unbekannte Kennung geht den normalen Weg");
// Erstattung danach ohne Einsatz-Kennung
K.hourReportsTransport.openErstattung({ specialEventId: "KC-OHNE-ZUHAUSE", titel: "x", ort: "y", datum: "2026-11-29" });
assert.equal(erstattung.at(-1).specialEventId, null); assert.match(erstattung.at(-1).titel, /ohne Einsatz \(Zu Hause\)/);
K.hourReportsTransport.openErstattung({ specialEventId: "SE-ECHT", titel: "Grünkohl kochen" });
assert.equal(erstattung.at(-1).specialEventId, "SE-ECHT", "echte Einsätze unverändert");

// ---------- 2. Lader, Server, Hilfe ----------
assert.ok(lader.indexOf('reihe.push("../dp2-club/ohne-einsatz.js?v=" + APP_VERSION)') > 0 && lader.indexOf('reihe.push("../dp2-club/ohne-einsatz.js') < lader.indexOf('reihe.push("../dp2-club/start.js'), "Baustein lädt vor start.js");
for (const id of ["KC-OHNE-HUETTE", "KC-OHNE-ZUHAUSE", "KC-OHNE-EINKAUF", "KC-OHNE-SONSTIGES"]) {
  assert.ok(baustein.includes(`"${id}"`) && server.includes(`"${id}"`), `Kennung ${id} in App und Server gleich`);
}
const melden = server.slice(server.indexOf("async function sonderstundenMelden("), server.indexOf("// KICC-F-100 Phase 7: Zusage speichern"));
assert.ok(/const ohneOrt = SH_OHNE_EINSATZ\.get\(evId\);/.test(melden) && /ohneOrt \? \{ titel: `➕ Ohne Einsatz: \$\{ohneOrt\}` \} : await shEinsatzPruefen\(evId, datum\)/.test(melden), "Server prüft echte Einsätze weiter");
assert.ok(/status: "gemeldet"/.test(melden) && /datum > heute/.test(melden), "Status gemeldet, nicht in der Zukunft");
assert.ok(hilfe.includes('id: "sonderstunden-ohne-einsatz"') && app.includes('id: "sonderstunden_ohne_einsatz"'), "Hilfetexte");
// dp2/ bleibt unverändert: Baustein ändert nur über Club-Code
assert.ok(!/KC-OHNE/.test(lies("dp2/src/ui/twinkey.js") + lies("dp2/src/core/hour-reports.js")), "dp2/ unverändert");
console.log("sonderstunden-ohne-einsatz: alles grün");
