// 4.27.0 KC-CLUB-DIENST-TAFEL (Wunsch Hansi 07.12.2026): „🧑‍🍳 Wer ist am Stand?“ – Einordnen (Stechuhr / App / nur Plan / Überzeit / kommt), Balkenfarben
// 50 % / 20 %, LED grau wenn abwesend, komplett rot über der Zeit, Ankunfts-Balken, Ablöse und Lücke, Freigabe nur Admin + einzeln. Führt die Rechenteile
// des Programmteils mit Beispieldaten aus (keine echten Daten, kein Netz). Aufruf: node tests/dienst-tafel.test.mjs (offline)
import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
const u = (p) => new URL("../" + p, import.meta.url), lies = (p) => fs.readFileSync(u(p), "utf8");
const teil = lies("teile/diensttafel.js"), app = lies("app.js"), sw = lies("sw.js"), server = lies("supabase/functions/kc-club/index.ts"), ci = lies(".github/workflows/tests.yml");

// ---------- Programmteil ausführen ----------
const el = { innerHTML: "", classList: { contains: () => false, add() {}, remove() {} } };
const ctx = { TZ: "Europe/Berlin", Intl, Date, Math, Number, String, JSON, Map, Set, console, setInterval: () => 1, clearInterval() {},
  document: { addEventListener() {}, removeEventListener() {}, getElementById: () => null, head: { appendChild() {} }, hidden: false, fullscreenElement: null },
  navigator: {}, esc: (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])),
  jsArg: (v) => JSON.stringify(String(v)), $: (id) => (id === "dtfInhalt" ? el : null), melde() {}, meldeFehler() {}, ruht: () => false, fehlerText: (e, t) => t, ICH: { admin: true }, INIT: {} };
vm.createContext(ctx);
vm.runInContext(teil + "\n;globalThis.__t = { dtfEinordnen, dtfAbloeser, dtfFarbe, dtfFarbton, dtfAbweichung, dtfVeraltet, dtfZeichnen, dtfGegangenHtml, DTF_S, DTF_C };", ctx);
const { dtfEinordnen, dtfAbloeser, dtfFarbe, dtfFarbton, dtfAbweichung, dtfVeraltet, dtfZeichnen, dtfGegangenHtml, DTF_S } = ctx.__t;

const T0 = Date.parse("2026-12-12T12:00:00Z"); // 13:00 Berlin
const H = 3600000, M = 60000, iso = (ms) => new Date(ms).toISOString();
const dienst = (s, e, bereich = "Theke", ref = "R" + s) => ({ ref, start: iso(T0 + s * H), ende: iso(T0 + e * H), bereich, zone: null });
const an = (seitStd, quelle = "kasse", extra = {}) => ({ an: true, seit: iso(T0 + seitStd * H), quelle, vorOrt: null, spontan: false, nachgetragen: false, dienst: null, ...extra });
const aus = { an: false, seit: null, quelle: null };

// Stechuhr, Dienst 13–17, jetzt 13:30 → anwesend, grün, Herkunft Kasse
let z = { id: "P1", name: "Anne", stand: an(0), dienste: [dienst(0, 4)], paare: [] };
let o = dtfEinordnen(z, T0 + 0.5 * H);
assert.equal(o.art, "anwesend"); assert.equal(o.led, "gruen"); assert.ok(Math.abs(o.rest - 0.875) < 1e-9); assert.equal(o.restMin, 210);
// Grenzen 50 % / 20 %
assert.equal(dtfFarbe(0.51), "gruen"); assert.equal(dtfFarbe(0.5), "gelb"); assert.equal(dtfFarbe(0.21), "gelb"); assert.equal(dtfFarbe(0.2), "rot"); assert.equal(dtfFarbe(0), "rot");
assert.equal(dtfEinordnen(z, T0 + 2 * H).led, "gelb", "genau 50 % übrig → gelb");
assert.equal(dtfEinordnen(z, T0 + 3.3 * H).led, "rot", "weniger als 20 % → rot");
assert.equal(dtfFarbton(1), 120); assert.equal(dtfFarbton(0.5), 50); assert.ok(dtfFarbton(0.21) >= 30, "knapp über 20 %: noch gelblich wie das Lämpchen"); assert.equal(dtfFarbton(0.2), 15); assert.equal(dtfFarbton(0), 0);
// Über der Zeit → komplett rot
o = dtfEinordnen(z, T0 + 4.5 * H);
assert.equal(o.art, "ueberzeit"); assert.equal(o.led, "rot"); assert.equal(o.rest, 0); assert.equal(o.ueberMin, 30);
// früh gestempelt → grün, voller Balken
o = dtfEinordnen({ ...z, stand: an(-0.75) }, T0 - 0.5 * H); assert.equal(o.art, "frueh"); assert.equal(o.led, "gruen"); assert.equal(o.rest, 1);
// App mit vor Ort / spontan ohne Plan → grün ohne Balken
o = dtfEinordnen({ id: "P5", name: "Maria", stand: an(1, "app", { spontan: true }), dienste: [], paare: [] }, T0 + 1.1 * H);
assert.equal(o.art, "spontan"); assert.equal(o.led, "gruen"); assert.equal(o.rest, null);
// nur Plan (nicht gestempelt) → grau, nie grün; ab 15 Min. Warnung
o = dtfEinordnen({ id: "P4", name: "Wilfried", stand: aus, dienste: [dienst(0, 4)], paare: [] }, T0 + 10 * M);
assert.equal(o.art, "nur_plan"); assert.equal(o.led, "grau"); assert.equal(o.warn, false);
o = dtfEinordnen({ id: "P4", name: "Wilfried", stand: aus, dienste: [dienst(0, 4)], paare: [] }, T0 + 32 * M);
assert.equal(o.warn, true); assert.equal(o.spaetMin, 32);
// schon gegangen während des Dienstes → grau „gegangen“
o = dtfEinordnen({ id: "P6", name: "Peter", stand: aus, dienste: [dienst(0, 4)], paare: [{ kommen: iso(T0), gehen: iso(T0 + 1 * H), qKommen: "kasse", qGehen: "kasse" }] }, T0 + 2 * H);
assert.equal(o.art, "gegangen"); assert.equal(o.led, "grau"); assert.equal(o.frueher, true);
// 4.38.0 Fund Hansi 10.12.: um 20:54 ausgestempelt, Uhr auf 21:30 gestellt → sofort „gegangen“ mit Hinweis, nie „nur Plan – nicht gestempelt“
o = dtfEinordnen({ id: "P6", name: "Anne", stand: aus, dienste: [dienst(0, 7)], paare: [{ kommen: iso(T0), gehen: iso(T0 + 5.5 * H), qKommen: "kasse", qGehen: "kasse" }] }, T0 + 5 * H);
assert.equal(o.art, "gegangen", "vorgestelltes Gehen zählt sofort"); assert.equal(o.vorgestellt, T0 + 5.5 * H); assert.equal(o.led, "grau");
assert.ok(dtfGegangenHtml({ name: "Anne", paare: [] }, o, false).includes("Gehen auf"), "Hinweis „Gehen auf … vorgestellt“");
assert.equal(dtfEinordnen({ id: "P6", name: "Peter", stand: aus, dienste: [dienst(0, 4)], paare: [{ kommen: iso(T0), gehen: iso(T0 + 1 * H) }] }, T0 + 2 * H).vorgestellt, undefined, "normales Gehen: kein Hinweis");
// kommt: Ankunfts-Balken füllt sich in den 2 Std. vor Beginn
o = dtfEinordnen({ id: "P7", name: "Sabine", stand: aus, dienste: [dienst(2, 6)], paare: [] }, T0 + 1.5 * H);
assert.equal(o.art, "kommt"); assert.equal(o.led, "grau"); assert.ok(Math.abs(o.ankunft - 0.75) < 1e-9); assert.equal(o.inMin, 30);
assert.equal(dtfEinordnen({ id: "P7", name: "Sabine", stand: aus, dienste: [dienst(5, 8)], paare: [] }, T0).ankunft, null, "weiter weg: kein Balken");
// 4.28.0 Fund Hansi: Kommen gestern 11:00 (Kasse), nie Gehen, heute kein Plan → „Gehen fehlt“, grau – nicht „spontan“, nicht am Stand
o = dtfEinordnen({ id: "TH", name: "Thomas", stand: an(-25, "kasse"), dienste: [], paare: [] }, T0);
assert.equal(o.art, "gehen_fehlt"); assert.equal(o.led, "grau");
o = dtfEinordnen({ id: "TH", name: "Thomas", stand: an(-13, "kasse"), dienste: [dienst(-14, -9)], paare: [] }, T0);
assert.equal(o.art, "gehen_fehlt", "älter als 12 Std. → nicht mehr Überzeit, sondern Gehen fehlt");
o = dtfEinordnen({ id: "TH", name: "Thomas", stand: an(-0.5, "kasse"), dienste: [], paare: [] }, T0);
assert.equal(o.art, "spontan", "heute ohne Plan gestempelt bleibt grün");
// Abweichung beim Kommen
const d0 = { s: T0, e: T0 + 4 * H };
assert.equal(dtfAbweichung(T0 + 4 * M, d0), "pünktlich"); assert.equal(dtfAbweichung(T0 + 10 * M, d0), "+10 Min. später"); assert.equal(dtfAbweichung(T0 - 20 * M, d0), "20 Min. früher");
// Ablöse im selben Bereich, Lücke ohne Nachfolger (aber nicht am Tagesende)
const zeilen = [
  { id: "K", name: "Klaus", stand: an(0), dienste: [dienst(0, 2, "Theke")], paare: [] },
  { id: "S", name: "Sabine", stand: aus, dienste: [dienst(2, 6, "Theke")], paare: [] },
  { id: "G", name: "Grill-Gerd", stand: an(0), dienste: [dienst(0, 3, "Grill")], paare: [] },
  { id: "L", name: "Lisa", stand: aus, dienste: [dienst(1, 7, "Küche")], paare: [] }];
const abl = dtfAbloeser(zeilen), dK = dtfEinordnen(zeilen[0], T0 + H).d, dG = dtfEinordnen(zeilen[2], T0 + H).d, dL = dtfEinordnen(zeilen[3], T0 + 2 * H).d;
assert.equal(abl(zeilen[0], dK).name, "Sabine");
assert.deepEqual({ ...abl(zeilen[2], dG) }, { luecke: true, ab: T0 + 3 * H, bereich: "Grill" });
assert.equal(abl(zeilen[3], dL), null, "Tagesende: keine Lücke");
// Veraltet nach 5 Min.
DTF_S.geladen = T0; assert.equal(dtfVeraltet(T0 + 4 * M), false); assert.equal(dtfVeraltet(T0 + 6 * M), true);
// Zeichnen mit Beispieldaten: Herkunft und Abschnitte
DTF_S.r = { admin: true, zeilen: [z, ...zeilen, { id: "P4", name: "Wilfried", stand: aus, dienste: [dienst(0, 4)], paare: [] }, { id: "A", name: "App-Andi", stand: an(0, "app", { vorOrt: true }), dienste: [dienst(0, 4)], paare: [] }] };
DTF_S.geladen = T0; dtfZeichnen(T0 + 0.5 * H);
assert.ok(el.innerHTML.includes("⏱️ Stechuhr") && el.innerHTML.includes("📱 App 📍") && el.innerHTML.includes("🗓️ nur Plan – nicht gestempelt"), "Herkunft sichtbar");
assert.ok(el.innerHTML.includes("⏳ Als Nächstes kommt") || el.innerHTML.includes("am Stand"), "Abschnitte da");
assert.ok(el.innerHTML.includes("🔑 Wer darf die Tafel sehen?"), "Admin-Knopf");
assert.ok(!el.innerHTML.includes("✋ spontan"), "„spontan“ nur, wenn so gestempelt");
DTF_S.r = { admin: true, zeilen: [{ id: "TH", name: "Thomas", stand: an(-25, "kasse"), dienste: [], paare: [] }] }; dtfZeichnen(T0);
assert.ok(el.innerHTML.includes("Gehen nicht gestempelt") && el.innerHTML.includes("Gehen fehlt") && el.innerHTML.includes("🟢 0 am Stand"), "Gehen fehlt: Warnung, nicht am Stand");
assert.ok(/seit [A-Z][a-z]\., \d\d\.\d\d\. \d\d:\d\d/.test(el.innerHTML), "Kommen von gestern mit Datum");
DTF_S.r = { ...DTF_S.r, admin: true, zeilen: [z, ...zeilen, { id: "P4", name: "Wilfried", stand: aus, dienste: [dienst(0, 4)], paare: [] }, { id: "A", name: "App-Andi", stand: an(0, "app", { vorOrt: true }), dienste: [dienst(0, 4)], paare: [] }] };
DTF_S.r = { ...DTF_S.r, admin: false }; dtfZeichnen(T0 + 0.5 * H); assert.ok(!el.innerHTML.includes("🔑 Wer darf die Tafel sehen?"), "nur Admin schaltet frei");
// 4.34.0 KC-CLUB-DIENST-TAFEL-KASSE-OFFEN (Fund Hansi 08.12.: Ruth an der Kasse eingestempelt, Tafel „nicht gestempelt“)
const ko = (std, art = "kommen") => ({ art, zeit: iso(T0 + std * H), kasse: "Weihnachtsmarkt", gemeldet: iso(T0 + std * H) });
o = dtfEinordnen({ id: "R", name: "Ruth", stand: aus, dienste: [dienst(0, 4)], paare: [], kasseOffen: [ko(0.1)] }, T0 + 0.5 * H);
assert.equal(o.art, "kasse_offen"); assert.equal(o.led, "gelb", "unbestätigt: gelb, nie grün"); assert.equal(o.seit, T0 + 0.1 * H); assert.ok(o.d, "Plan zugeordnet");
o = dtfEinordnen({ id: "R", name: "Ruth", stand: aus, dienste: [dienst(0, 4)], paare: [], kasseOffen: [ko(0.1), ko(0.3, "gehen")] }, T0 + 0.5 * H);
assert.equal(o.art, "nur_plan", "Kommen und Gehen beide noch offen → nicht da");
o = dtfEinordnen({ id: "R", name: "Ruth", stand: an(0.2), dienste: [dienst(0, 4)], paare: [], kasseOffen: [ko(0.1)] }, T0 + 0.5 * H);
assert.equal(o.art, "anwesend", "neueres Kommen im Stempelbuch gewinnt");
o = dtfEinordnen({ id: "R", name: "Ruth", stand: an(0), dienste: [dienst(0, 4)], paare: [], kasseOffen: [ko(1, "gehen")] }, T0 + 1.5 * H);
assert.equal(o.art, "anwesend"); assert.equal(o.kasseGehen, T0 + H, "Gehen an der Kasse noch offen → Hinweis");
o = dtfEinordnen({ id: "R", name: "Ruth", stand: aus, dienste: [], paare: [], kasseOffen: [ko(-13)] }, T0);
assert.equal(o.art, "gegangen", "uralt offenes Kommen zählt nicht");
DTF_S.r = { admin: true, zeilen: [{ id: "R", name: "Ruth", stand: aus, dienste: [dienst(0, 4)], paare: [], kasseOffen: [ko(0.1)] }] }; dtfZeichnen(T0 + 0.5 * H);
assert.ok(el.innerHTML.includes("⏳ an der Kasse gestempelt – noch nicht übertragen") && el.innerHTML.includes("🟢 0 am Stand") && el.innerHTML.includes("⏳ 1 an der Kasse, noch nicht übertragen"), "eigene Gruppe, nicht am Stand");
assert.ok(!el.innerHTML.includes("🗓️ nur Plan – nicht gestempelt") && !el.innerHTML.includes("Gerade ist niemand"), "nicht mehr „nicht gestempelt“");
assert.ok(el.innerHTML.includes("dtf-led-gelb dtf-hohl"), "hohles gelbes Lämpchen");
// nur-Plan-Balken ist grau gestrichelt, nie grün
assert.ok(/\.dtf-plan i\{background:repeating-linear-gradient\(90deg,#9e9e9e/.test(teil));

// ---------- Server ----------
assert.ok(server.includes('case "dienst_tafel": {') && server.includes("if (!(await dtfDarf(ich))) throw new Fehler("), "Tafel nur mit Recht");
assert.ok(/async function dtfDarf\(ich: Ich\) \{\n  if \(ich\.admin\) return true;\n  if \(ich\.zugang !== "mitglied"\) return false;\n  return \(await dtfPersonen\(\)\)\.includes\(ich\.person_id\);/.test(server), "Admin immer, sonst einzeln freigeschaltet");
const fg = server.slice(server.indexOf('case "dienst_tafel_freigabe": {'), server.indexOf('case "dienst_nachtragen": {'));
assert.ok(fg.includes("nurAdmin(ich);") && fg.includes('protokoll(ich.person_id, "dienst_tafel_freigabe"'), "Freigabe nur Admin, protokolliert");
assert.ok(server.includes('case "dienst_tafel_wer": {\n        nurAdmin(ich);'));
assert.ok(server.includes('...(admin ? { grund: x.gehen?.grund || x.kommen?.grund || null } : {})'), "Gründe nur für den Admin");
assert.ok(server.includes('.from("kc_dp_stempel").select("id,person_id,art,zeit,erfasst_am,quelle,grund,dienst_ref,vor_ort,spontan,nachgetragen,storniert_am").eq("org_id", ORG)') && server.includes('.is("storniert_am", null)'), "stornierte zählen nicht");
const kof = server.slice(server.indexOf("async function dtfKasseOffen"), server.indexOf("async function dtfLage"));
assert.ok(kof.includes('.eq("pfad", "/zeiterfassung/liste")') && kof.includes("`${ORG}:${z.id}`") && kof.includes('.from("kc_dp_stempel").select("kasse_event_id").in("kasse_event_id"'), "Abgleich Kassen-Spiegel ↔ Stempelbuch über die Kassen-ID");
assert.ok(!kof.includes('"storniert_am"') && kof.includes("z.voidedAt") && kof.includes("if (error) return aus;"), "stornierte Zeilen gelten als angekommen, an der Kasse stornierte zählen nicht, Fehler → keine Warnung");
assert.ok(!/\.(insert|upsert|update|delete|rpc)\(/.test(kof), "nur lesen");
assert.ok(server.includes("kasseOffen: kasseOffen.get(pid) || [] };") && server.includes("for (const pid of kasseOffen.keys()) ids.add(pid);"));
assert.ok(server.includes("dienstTafelDarf: await pDtfDarf"), "App erfährt das Recht beim Start");
assert.ok(!/vor_ort.*lat|lat.*vor_ort/.test(server.slice(server.indexOf("async function dtfLage"), server.indexOf("async function dtfLage") + 4000)), "kein Standort");

// ---------- App ----------
assert.ok(app.includes('diensttafel: { einstieg: ["dtfStart", "dtfWer"]') && /diensttafel: "[\w-]{16}"/.test(sw), "Teil registriert");
assert.ok(app.includes('id: "ad-diensttafel"') && app.includes("nur: () => !!(ICH?.admin || INIT?.dienstTafelDarf), aktion: \"dtfStart()\""), "Admin-Kachel");
assert.ok(app.includes("!!INIT?.kassenLiveDarf || !!INIT?.dienstTafelDarf).sort"), "Register Admin für Freigeschaltete");
assert.ok(!app.includes('{ id: "dienst_tafel", thema: "club"'), "keine Admin-Hilfe (Wunsch Hansi 26.11.2026)");
assert.ok(app.includes('dtfBlatt: "🧑‍🍳 Wer ist am Stand?"'), "Fenstername");
// sparsam: neu laden höchstens alle 2 Min., nur sichtbar; Neuzeichnen ohne Abfrage
assert.ok(teil.includes("ladenMs: 120000") && teil.includes("if (!ruht() && Date.now() - DTF_S.geladen >= DTF_C.ladenMs) dtfLaden();") && teil.includes('if (!$("dtfBlatt")) return dtfAus();'));
// Vollbild + Bildschirm an
assert.ok(teil.includes("f.requestFullscreen?.()") && teil.includes('navigator.wakeLock.request("screen")'));
assert.ok(ci.includes("node tests/dienst-tafel.test.mjs"), "läuft in der CI");
console.log("dienst-tafel: ok");
