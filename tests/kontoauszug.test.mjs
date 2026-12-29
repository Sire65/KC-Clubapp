// 4.12.0 KICC-F-115 / KC-CLUB-KONTOAUSZUG (Wunsch Hansi 05.12.2026): „🧾 Kontoauszug“ in Mein Stundenkonto – Aufbau wie der DP2-Kontoauszug,
// Zahlen fertig aus DP2 (kc_dp_konto_tage_published, KC_DP_KONTO_V2), Rückfall V1, „noch nicht von DP2 geprüft“ zählt nicht, Rechte wie Stundenkonto,
// Ablage: eigener Ordner bzw. Eingangskorb des Mitglieds (Clubleitung/Planer). Aufruf: node tests/kontoauszug.test.mjs (offline)
import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
import { stripTypeScriptTypes } from "node:module";
import { programmText } from "./programm.mjs";
process.removeAllListeners("warning"); process.on("warning", (w) => { if (w.name !== "ExperimentalWarning") console.warn(w); });
const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const server = lies("supabase/functions/kc-club/index.ts"), teil = lies("teile/stundenkonto.js"), app = programmText(), ci = lies(".github/workflows/tests.yml");
const mig = lies("supabase/migrations/20261205_kc_dp_konto_tage_published.sql");

// ---------- 1. Server: kontoauszugLaden ausführen (Datenbank nachgebildet) ----------
const block = server.slice(server.indexOf("// ---------- KICC-F-113 / KC-CLUB-STUNDENKONTO"), server.indexOf("// ---------- KICC-F-114 / KC-CLUB-FAHRTKOSTEN-SAMMEL"));
assert.ok(block.includes("async function kontoauszugLaden(pid: string)"), "kontoauszugLaden fehlt");
const T = {
  kc_dp_hour_reports: [{ id: "cccc3333-0000", org_id: "KC_WERNE", person_id: "P1", event_id: "KC-WM-2026", special_event_title: "Getränke", work_date: "2026-11-21", start_h: 9, end_h: 10, status: "gemeldet", source: "club_app", updated_at: "2026-11-21T10:00:00Z" }],
  kc_dp_timeclock_actuals: [{ id: "ffff6666-0000", org_id: "KC_WERNE", person_id: "P1", event_id: "KC-WM-2026", work_date: "2026-12-06", start_time: "11:00:00", end_time: "17:30:00", break_minutes: 30, status: "complete", updated_at: "2026-12-06T18:00:00Z" }],
  kc_dp_plan_published: [{ org_id: "KC_WERNE", person_id: "P1", event_id: "KC-WM-2026", status: "published", work_date: "2026-12-04", start_time: "11:00", end_time: "17:00", break_minutes: 0 }],
  kc_club_erstattung: [],
  kc_dp_konto_published: [{ org_id: "KC_WERNE", person_id: "P1", status: "published", entry_key: "A-1", event_id: "KC-WM-2026", work_date: "2026-12-04", start_h: 11, end_h: 17.5, minutes: 360, art: "stand", anlass: "Dienst am Stand", taetigkeit: "Verkauf", korrigiert: true, abgeschlossen: false, published_at: "2026-12-04T20:00:00Z" }],
};
const db = { from: (name) => { const f = []; const p = { select: () => p, eq: (k, v) => (f.push((r) => r[k] === v), p), neq: (k, v) => (f.push((r) => r[k] !== v), p),
  in: (k, v) => (f.push((r) => v.includes(r[k])), p), gte: (k, v) => (f.push((r) => String(r[k]) >= v), p), limit: () => p, order: () => p,
  then: (ok) => ok({ data: (T[name] || []).filter((r) => f.every((g) => g(r))), error: null }) }; return p; } };
const txt = (v, max) => { const s = String(v ?? "").trim().slice(0, max); return s || null; };
const S = Function("db", "ORG", "DW", "berlinTag", "txt", "dtPlaner", `${stripTypeScriptTypes(block)}\nreturn { kontoauszugLaden, skDarfAndere };`)(
  db, "KC_WERNE", { veranstaltung: "KC-WM-2026", name: "Weihnachtsmarkt Werne 2026" }, () => "2024-09-01", txt, (ich) => (ich.aemter || []).some((a) => /dienstplan/i.test(a)));

// 1a. Rückfall V1 (DP2 hat noch keine Tageszeilen): Ist aus V1 + Soll, sichtbar gekennzeichnet
let k = await S.kontoauszugLaden("P1");
assert.equal(k.vertrag, "KC_DP_KONTO_V1", "ohne Tageszeilen: Rückfall V1");
const t04 = k.tage.find((t) => t.datum === "2026-12-04");
assert.equal(t04.quelle, "dp2-v1"); assert.equal(t04.i, 360); assert.equal(t04.s, 360, "Soll aus dem veröffentlichten Plan"); assert.deepEqual(t04.marker, ["korrigiert"]);
assert.equal(t04.ist[0].kennz, "korrigiert"); assert.equal(t04.wunsch.length, 0, "Wunsch fehlt im Rückfall");
assert.deepEqual(k.ungeprueft.map((u) => u.datum), ["2026-11-21", "2026-12-06"], "gemeldete Stunden und Kasse-Tag ohne DP2: noch nicht geprüft");
assert.equal(k.ungeprueft.find((u) => u.datum === "2026-12-06").min, 360);

// 1b. V2: Tageszeilen aus DP2 unverändert durchgereicht (Zeiten HH:MM, 24 Uhr), fremde und entfernte nie
T.kc_dp_konto_tage_published = [
  { org_id: "KC_WERNE", person_id: "P1", status: "published", event_id: "KC-WM-2026", work_date: "2026-12-04", published_at: "2026-12-05T08:00:00Z",
    wunsch: [{ von: 10, bis: 18, art: "Wunsch / bevorzugt" }], soll: [{ von: 11, bis: 17, bereich: "Verkauf" }], ist: [{ von: 11, bis: 17.5, kennz: "korrigiert", min: 390 }],
    buchungen: [{ von: 10.92, bis: 17.58, quelle: "Kasse" }], hinweise: [], marker: ["korrigiert"], w_min: 480, s_min: 360, i_min: 390, b_min: 400, sp_min: 0, p_min: 0, rp_min: 0, self_min: 0 },
  { org_id: "KC_WERNE", person_id: "P1", status: "published", event_id: "KC-WM-2026", work_date: "2026-12-07", published_at: "2026-12-05T08:00:00Z",
    wunsch: [], soll: [{ von: 18, bis: 24, bereich: "Abend" }], ist: [], buchungen: [], hinweise: [{ code: "keine_antwort", soll: "18:00–24:00" }], marker: ["buchung_fehlt", "keine_antwort"],
    w_min: 0, s_min: 360, i_min: 0, b_min: 0, sp_min: 0, p_min: 0, rp_min: 0, self_min: 0 },
  { org_id: "KC_WERNE", person_id: "P1", status: "removed", event_id: "KC-WM-2026", work_date: "2026-12-01", wunsch: [], soll: [], ist: [], buchungen: [], hinweise: [], marker: [], i_min: 999 },
  { org_id: "KC_WERNE", person_id: "P2", status: "published", event_id: "KC-WM-2026", work_date: "2026-12-04", wunsch: [], soll: [], ist: [], buchungen: [], hinweise: [], marker: [], i_min: 999 }];
k = await S.kontoauszugLaden("P1");
assert.equal(k.vertrag, "KC_DP_KONTO_V2"); assert.equal(k.standDp2, "2026-12-05T08:00:00Z");
assert.deepEqual(k.tage.map((t) => t.datum), ["2026-12-04", "2026-12-07"], "nur eigene, nur veröffentlichte");
const v4 = k.tage[0];
assert.equal(v4.i, 390); assert.equal(v4.w, 480); assert.equal(v4.b, 400); assert.equal(v4.quelle, "dp2");
assert.deepEqual(v4.wunsch, [{ von: "10:00", bis: "18:00", art: "Wunsch / bevorzugt" }]); assert.equal(v4.ist[0].bis, "17:30"); assert.equal(v4.buchungen[0].von, "10:55");
assert.equal(k.tage[1].soll[0].bis, "24:00", "24 Uhr bleibt 24:00"); assert.deepEqual(k.tage[1].marker, ["buchung_fehlt", "keine_antwort"]);
assert.deepEqual(k.ungeprueft.map((u) => u.datum), ["2026-11-21", "2026-12-06"], "Tage, die DP2 nicht kennt, bleiben ungeprüft");

// ---------- 2. Server: Aktionen und Rechte ----------
const fall = server.slice(server.indexOf('case "kontoauszug": {'), server.indexOf("// 3.54.0 KC-CLUB-HEIMARBEIT: Stunden von zu Hause"));
assert.match(fall, /if \(!darf\) throw new Fehler\("Andere Kontoauszüge dürfen nur Clubleitung und Planer ansehen\.", 403\);/);
assert.match(fall, /await protokoll\(ich\.person_id, "kontoauszug_angesehen", \{ person: pid \}\);/, "Blick in einen fremden Auszug protokolliert");
const ablegen = fall.slice(fall.indexOf('case "kontoauszug_ablegen": {'));
assert.match(ablegen, /if \(!skDarfAndere\(ich\)\) throw new Fehler\("Kontoauszüge anderer dürfen nur Clubleitung und Planer ablegen\.", 403\);/);
assert.match(ablegen, /pid === ich\.person_id\) throw new Fehler/, "eigener Auszug geht über den eigenen Ordner");
assert.match(ablegen, /!== "application\/pdf"\) throw new Fehler\("Nur PDF\."\)/);
assert.match(ablegen, /archivEingangLegen\(ich, pid, \{ \.\.\.p, register: "Stundenkonto"/, "Kern KC-CLUB-EINGANGSKORB");
assert.match(ablegen, /protokoll: "kontoauszug_abgelegt"/);
const eingang = server.slice(server.indexOf('case "archiv_eingang_senden": {'), server.indexOf('case "archiv_ausblenden": {'));
assert.match(eingang, /nurLeitung\(ich\);\s*return json\(await archivEingangLegen\(ich, String\(p\.person_id \|\| ""\), p\)\);/, "Eingangskorb unverändert: nur Leitung");
const kern = server.slice(server.indexOf("async function archivEingangLegen("), server.indexOf("async function archivBelegtVon("));
assert.match(kern, /status: "pruefung"/, "Mitglied übernimmt das Dokument selbst"); assert.match(kern, /geloescht_am\) throw new Fehler/, "Papierkorb-Ordner: Fehler statt Ersatzablage");
assert.match(kern, /PERSOENLICH_GRENZE/); assert.match(kern, /dateienEntfernen\(\[datei\.id\]\)/, "bei Fehler keine verwaiste Datei");

// ---------- 3. Migration ----------
assert.match(mig, /enable row level security/); assert.match(mig, /revoke all on table public\.kc_dp_konto_tage_published from public, anon, authenticated;/);
assert.match(mig, /grant select, insert, update, delete on public\.kc_dp_konto_tage_published to service_role;/);
assert.match(mig, /m\.role in \('admin','planner','duty_manager'\)/); assert.match(mig, /revoke all on function public\.kc_dp_konto_tage_publish\(text, text, jsonb\) from public, anon;/);
assert.match(mig, /'kc_dp_konto_tage_publish', 'function', 'security_definer_authenticated_execute'/, "Prüfregister");
assert.match(mig, /kc_db_mirror_table_rules[\s\S]*'kc_dp_konto_tage_published'/, "gespiegelt und gesichert");

// ---------- 4. App: Zeilen, Summen, Blatt ----------
const ctx = { console, ICH: { person_id: "P1" }, heuteIso: () => "2026-12-05", esc: (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]),
  wann: (iso) => iso, $: () => null, DRUCKARTEN: {}, ERS_TAET: {}, Date };
vm.createContext(ctx);
vm.runInContext(teil + "\nthis.SKA = SKA; this.kaZeilen = kaZeilen; this.kaSummen = kaSummen; this.kaBauen = kaBauen; this.kaZeitraumText = kaZeitraumText; this.kaHinweisText = kaHinweisText;", ctx);
Object.assign(ctx.SKA, { d: { ...k, person: { id: "P1", name: "Anna <Test>" } }, von: "2026-11-01", bis: "2026-12-31", veranstaltung: "", spalten: "voll", tage: "aktiv", grafik: true });
let z = ctx.kaZeilen(), s = ctx.kaSummen(z);
assert.deepEqual([...z.map((r) => r.datum)], ["2026-11-21", "2026-12-04", "2026-12-06", "2026-12-07"]);
assert.equal(s.ist, 390, "Summe Ist = nur DP2"); assert.equal(s.soll, 720); assert.equal(s.wunsch, 480); assert.equal(s.fehlt, 1); assert.equal(s.korrigiert, 1);
assert.equal(s.ungeprueft, 60 + 360, "noch nicht geprüft getrennt, nicht in der Summe"); assert.equal(s.keineAntwort, 1); assert.equal(s.istTage, 1); assert.equal(s.sollTage, 2);
let b = ctx.kaBauen();
assert.equal(b.quer, true, "A4 quer wie DP2"); assert.match(b.titel, /^Kontoauszug · Anna <Test> · /);
for (const sp of ["Tag", "Gewünscht", "Eingeteilt", "Gearbeitet", "So erfasst", "Stunden", "Mehr / weniger", "Eingeteilt gegen Wunsch", "Gearbeitet gegen Wunsch"]) assert.ok(b.html.includes(`>${sp}</th>`), `Spalte ${sp}`);
assert.ok(b.html.includes("Gearbeitet insgesamt") && b.html.includes("6,5 Std."), "Auf einen Blick"); assert.ok(b.html.includes("zählt noch nicht mit:") && b.html.includes("7 Std. noch nicht geprüft"));
assert.ok(b.html.includes("Buchung fehlt") && b.html.includes("keine Antwort auf die Rückfrage"), "Marker und Hinweise");
assert.ok(b.html.includes("Stunden je Tag") && b.html.includes("Von wann bis wann"), "Grafikseite standardmäßig an");
assert.ok(!b.html.includes("Anna <Test>"), "Namen werden maskiert");
ctx.SKA.spalten = "kompakt"; ctx.SKA.grafik = false; b = ctx.kaBauen();
assert.ok(!b.html.includes("gegen Wunsch</th>") && b.html.includes(">Mehr / weniger</th>"), "übersichtlich: nur Vergleich mit der Einteilung"); assert.ok(!b.html.includes("Von wann bis wann"), "Grafik abwählbar");
// Tage nach Zeilenhöhe auf Blätter verteilt, „Auf einen Blick“ nur auf dem ersten
ctx.SKA.tage = "alle"; ctx.SKA.von = "2026-12-01"; ctx.SKA.bis = "2026-12-31"; b = ctx.kaBauen();
assert.equal((b.html.match(/Blatt \d+ von 3/g) || []).length, 3, "31 Tage = 3 Blätter"); assert.equal((b.html.match(/Gearbeitet insgesamt/g) || []).length, 1); assert.ok(b.html.indexOf("Gearbeitet insgesamt") < b.html.indexOf("<table"), "Summen stehen oben");
assert.equal(ctx.kaZeitraumText(), "Dezember 2026");
ctx.SKA.von = "2026-12-31"; ctx.SKA.bis = "2026-12-01"; assert.throws(() => ctx.kaBauen(), /gültigen Zeitraum/);
// Rückfall V1 sichtbar
Object.assign(ctx.SKA, { von: "2026-11-01", bis: "2026-12-31", tage: "aktiv", spalten: "voll" }); ctx.SKA.d = { ...ctx.SKA.d, vertrag: "KC_DP_KONTO_V1" }; b = ctx.kaBauen();
assert.ok(b.html.includes("folgt mit DP2-Update"), "Wunsch/Buchungen im Rückfall sichtbar offen");
// veraltet sichtbar (AGENTS 11)
ctx.SKA.d = { ...ctx.SKA.d, standDp2: "2026-11-01T00:00:00Z" }; b = ctx.kaBauen(); assert.ok(b.html.includes("vielleicht nicht mehr aktuell"));
ctx.SKA.d = { ...ctx.SKA.d, standDp2: null }; b = ctx.kaBauen(); assert.ok(b.html.includes("Noch kein Stand aus DP2"));
assert.equal(ctx.kaHinweisText({ code: "unbekannt" }), "", "unbekannte Codes erscheinen nicht");
// 4.71.0 KC-CLUB-KONTOAUSZUG-EINFACH: eine Seite ohne Vergleiche, gleiche Summe, ⏳ getrennt, km aus dem Stundenkonto derselben Person
assert.equal(ctx.SKA.ansicht, "erweitert", "Standard bleibt erweitert (bisheriges Verhalten)");
vm.runInContext("SKS.d = { person: { id: 'P1' }, zeilen: [{ datum: '2026-12-04', veranstaltung: '', km: 36 }, { datum: '2026-12-05', veranstaltung: '', km: 12.5 }, { datum: '2025-12-05', veranstaltung: '', km: 99 }] };", ctx);
Object.assign(ctx.SKA, { ansicht: "einfach", von: "2026-11-01", bis: "2026-12-31", grafik: true }); ctx.SKA.d = { ...k, fahrten: [["2026-12-04", 36], ["2026-12-05", 12.5], ["2025-12-05", 99]].map(([datum, km]) => ({ datum, km, satz: 0.3, betrag: km * 0.3, wofuer: "Budendienst", veranstaltung: null, status: "eingereicht" })), person: { id: "P1", name: "Anna <Test>" } };
b = ctx.kaBauen();
assert.ok(!b.quer, "einfach: A4 hoch"); assert.match(b.titel, /^Deine Stunden · Anna <Test> · /); assert.equal(b.unter, "Kontoauszug einfach");
for (const nicht of ["Wunsch", "Gewünscht", "Eingeteilt", "So erfasst", "Von wann bis wann"]) assert.ok(!b.html.includes(nicht), `einfach ohne ${nicht}`);
assert.ok(b.html.includes("6,5 Std.") && b.html.includes("insgesamt"), "Summe = Ist geprüft wie erweitert");
assert.ok(b.html.includes(">1</b><span style=\"font-size:9pt\">Tag dabei"), "Tage dabei"); assert.ok(b.html.includes("48,5 km"), "km im Zeitraum");
assert.ok(b.html.includes("So viele Stunden an welchem Tag") && b.html.includes("Deine Einsätze"));
assert.ok(b.html.includes("Dienst · Verkauf") && b.html.includes("11:00–17:30 Uhr"), "Einsatzzeile");
assert.ok(b.html.includes("⏳ vorläufig") && b.html.includes("zählt noch nicht in die Summe"), "ungeprüft getrennt");
assert.ok(b.html.includes("Danke, Anna, für deinen Einsatz!") && !b.html.includes("Anna <Test>"), "Danke mit Vorname, maskiert");
ctx.SKA.grafik = false; b = ctx.kaBauen(); assert.ok(!b.html.includes("So viele Stunden"), "Diagramm abwählbar");
ctx.SKA.ansicht = "erweitert"; b = ctx.kaBauen(); assert.equal(b.quer, true, "erweitert unverändert");

// 4.196.0 KC-CLUB-KONTOAUSZUG-KLAR: Zusatzeinsätze getrennt vom Dienst, vergessenes Kommen ist keine Arbeitszeit, nichts doppelt, Zeiten der Reihe nach
const leerTag = { veranstaltung: "", quelle: "dp2", wunsch: [], soll: [], ist: [], buchungen: [], hinweise: [], marker: [], w: 0, s: 0, i: 0, b: 0, sp: 0, p: 0, rp: 0, self: 0 };
const zusatz = { ...leerTag, datum: "2026-11-23", i: 180, sp: 180, ist: [{ von: "14:30", bis: "16:00", kennz: "sonder", titel: "➕ Ohne Einsatz: Hütte", min: 90 }, { von: "13:00", bis: "14:30", kennz: "sonder", titel: "➕ Ohne Einsatz: Hütte", min: 90 }],
  buchungen: [{ von: "14:30", bis: "16:00", quelle: "Meldung" }, { von: "13:00", bis: "14:30", quelle: "Meldung" }] };
const ohneKommen = { ...leerTag, datum: "2026-12-12", w: 420, s: 420, i: 360, b: 1320, wunsch: [{ von: "16:00", bis: "23:00", art: "Verfügbar" }, { von: "16:00", bis: "23:00", art: "Bevorzugt" }], soll: [{ von: "16:00", bis: "23:00", bereich: "Verkauf" }],
  ist: [{ von: "16:00", bis: "22:00", kennz: "ist", min: 360 }], buchungen: [{ von: "00:00", bis: "22:00", quelle: "TimeClock" }], hinweise: [{ code: "ueberlagert", soll: "16:00–23:00", ist: "16:00–22:00" }], marker: ["korrigiert"] };
Object.assign(ctx.SKA, { spalten: "kompakt", tage: "aktiv", grafik: true, von: "2026-11-01", bis: "2026-12-31", d: { ...k, person: { id: "P1", name: "Anna Test" }, tage: [zusatz, ohneKommen], ungeprueft: [] } }); b = ctx.kaBauen();
const zeileAm = (d) => b.html.split("<tr").find((x) => x.includes(d)) || "";
assert.ok(b.html.includes("9 Std.") && /Dienste laut Dienstplan[\s\S]*?6 Std\.[\s\S]*?eingeteilt: 7 Std\.[\s\S]*?1 Std\. weniger/.test(b.html), "Zusatzstunden verdecken das Weniger am Dienst nicht");
assert.match(b.html, /Zusätzliche Einsätze[\s\S]*?3 Std\./); assert.match(b.html, />1 von 1</, "nur eingeteilte Tage zählen");
const z23 = zeileAm("23.11.2026"), z12 = zeileAm("12.12.2026");
assert.ok(z23.indexOf("13:00–14:30") < z23.indexOf("14:30–16:00"), "der Reihe nach"); assert.equal(z23.split("Hütte").length, 2, "gleicher Titel einmal"); assert.ok(!z23.includes("Ohne Einsatz") && z23.includes("zusätzlich"));
assert.ok(z23.includes(">Sondereinsatz</span>") && !z12.includes("Sondereinsatz"), "4.197.0: Tag nur mit Sondereinsatz – unter Eingeteilt kein Strich");
assert.ok(z12.includes("nur Gehen um 22:00, Kommen fehlte") && !z12.includes("00:00–22:00") && z12.includes("vom Planer berichtigt"), "vergessenes Kommen verständlich");
assert.equal(z12.split("16:00–23:00").length, 3, "Wunsch einmal, Einteilung einmal"); assert.ok(!z12.includes("die Buchung zählt"), "überflüssiger Hinweis weg");
const nacht = { ...ohneKommen, soll: [{ von: "00:00", bis: "02:00", bereich: "Nacht" }], ist: [{ von: "00:00", bis: "02:00", kennz: "ist", min: 120 }], i: 120, buchungen: [{ von: "00:00", bis: "02:00", quelle: "TimeClock" }], marker: [], hinweise: [] };
ctx.SKA.d.tage = [nacht]; b = ctx.kaBauen(); assert.ok(!b.html.includes("Kommen fehlte"), "echter Nachtdienst bleibt");
ctx.SKA.d.tage = [{ ...ohneKommen, i: 0, b: 0, ist: [], buchungen: [], hinweise: [], marker: ["buchung_fehlt"] }]; b = ctx.kaBauen(); assert.ok(b.html.includes(">offen</span>") && !b.html.includes("7 Std. weniger"), "fehlende Buchung ist offen, nicht weniger");

// 4.202.0 KC-CLUB-KONTOAUSZUG-PLATZ: ausgeblendete Hinweise kosten keinen Platz – 10 Tage samt Erklärung stehen auf einem Blatt, mit und ohne Bilder
const dienstTag = (n) => ({ ...leerTag, datum: `2026-12-${String(n).padStart(2, "0")}`, w: 300, s: 300, i: 360, b: 360, wunsch: [{ von: "11:00", bis: "16:00", art: "Verfügbar" }], soll: [{ von: "11:00", bis: "16:00", bereich: "Vorne/Hinten" }],
  ist: [{ von: "11:00", bis: "17:00", kennz: "ist", min: 360 }], buchungen: [{ von: "11:00", bis: "17:00", quelle: "TimeClock" }], hinweise: [{ code: "ueberlagert", soll: "11:00–16:00", ist: "11:00–17:00" }] });
const blattZahl = (n, bilder) => { ctx.SKA.d.fahrten = []; ctx.SKA.grafik = bilder; ctx.SKA.d.tage = Array.from({ length: n }, (_, i) => dienstTag(i + 1)); const h = ctx.kaBauen().html; assert.equal(h.split("Vorne/Hinten").length - 1, n, "kein Tag verloren"); return (h.match(/<table lang/g) || []).length; };
assert.equal(blattZahl(10, true), 1, "10 Tage mit Bildern = 1 Blatt"); assert.equal(blattZahl(10, false), 1, "10 Tage ohne Bilder = 1 Blatt"); assert.equal(blattZahl(31, true), 2, "31 Tage = 2 Blätter");

// 4.204.0 KC-CLUB-KONTOAUSZUG-KM: Server liefert die Fahrten aus den eigenen Anträgen; Auszug zeigt Rechnung und Summe oder „keine eingereicht“
T.kc_club_erstattung = [
  { id: "A1", person_id: "P1", status: "eingereicht", sammel: "KC-WM-2026", positionen: [4, 5, 6, 8, 11, 12].map((t) => ({ art: "fahrt", datum: `2026-12-${String(t).padStart(2, "0")}`, km: 80, satz: 0.3, betrag: 24, grund: "Budendienst" })).concat([{ art: "einkauf", datum: "2026-12-04", betrag: 99 }]) },
  { id: "A2", person_id: "P1", status: "erstattet", sammel: null, positionen: [{ art: "fahrt", datum: "2026-12-07", km: 13.5, satz: 0.3, betrag: 4.05, grund: "Einkauf <x>" }] },
  { id: "A3", person_id: "P1", status: "abgelehnt", sammel: null, positionen: [{ art: "fahrt", datum: "2026-12-07", km: 500, satz: 0.3, betrag: 150, grund: "abgelehnt" }] },
  { id: "A4", person_id: "P2", status: "eingereicht", sammel: null, positionen: [{ art: "fahrt", datum: "2026-12-07", km: 77, satz: 0.3, betrag: 23.1, grund: "fremd" }] }];
const kf = await S.kontoauszugLaden("P1"); assert.equal(kf.fahrten.length, 8, "nur eigene Fahrten, keine Auslagen"); assert.equal(kf.fahrten[0].veranstaltung, "Weihnachtsmarkt Werne 2026");
for (const ansicht of ["einfach", "erweitert"]) {
  Object.assign(ctx.SKA, { ansicht, von: "2026-11-01", bis: "2026-12-31", veranstaltung: "", grafik: false, d: { ...kf, person: { id: "P1", name: "Anna Test" } } });
  let h = ctx.kaBauen().html;
  assert.ok(/6 × hin und zurück = 12 Fahrten(<br>| · )12 × 40 km × 0,30 €/.test(h) && h.includes("144,00 €"), ansicht + ": Rechnung je Ziel");
  assert.ok(h.includes("2 × 6,75 km × 0,30 €") && h.includes("148,05 €") && h.includes(">erstattet<"), ansicht + ": Summe und Stand");
  assert.ok(!h.includes("150,00 €") && !h.includes("Einkauf <x>") && !h.includes("Keine km-Erstattung"), ansicht + ": abgelehnt zählt nicht, maskiert");
  ctx.SKA.veranstaltung = "Weihnachtsmarkt Werne 2026"; assert.ok(ctx.kaBauen().html.includes("148,05 €"), "Fahrt ohne Veranstaltung zählt am Tag der Veranstaltung mit"); ctx.SKA.veranstaltung = "";
  ctx.SKA.d.fahrten = []; h = ctx.kaBauen().html; assert.ok(h.includes("Keine km-Erstattung eingereicht."), ansicht + ": ohne Antrag");
  ctx.SKA.d.fahrten = null; h = ctx.kaBauen().html; assert.ok(!h.includes("Keine km-Erstattung") && h.includes("konnten gerade nicht geladen werden"), ansicht + ": Lesefehler ist nicht „keine“");
}
ctx.SKA.ansicht = "erweitert"; ctx.SKA.d.fahrten = [["04", "Hamm Rhynern,Werne, hin und Rück"], ["05", "Hamm Rhynern,Werne hin und Rück"]].map(([t, strecke]) => ({ datum: "2026-12-" + t, km: 64, satz: 0.3, betrag: 19.2, wofuer: "Weihnachtsmarkt", strecke, veranstaltung: null, status: "eingereicht" }));
{ const h = ctx.kaBauen().html; assert.ok(h.includes("Hamm Rhynern – Werne · 04.12. 05.12.") && h.includes("2 × hin und zurück = 4 Fahrten · 4 × 32 km") && h.includes("38,40 €"), "gleiche Strecke zusammengefasst"); }

// Die km-Abrechnung schiebt keinen Tag auf das nächste Blatt und steht genau einmal da – unter den Tagen, unter den Bildern oder auf eigenem Blatt
for (const bilder of [true, false]) for (const n of [5, 10, 13, 31]) for (const ziele of [1, 3, 9]) {
  ctx.SKA.grafik = bilder; ctx.SKA.d.ungeprueft = []; ctx.SKA.d.tage = Array.from({ length: n }, (_, i) => dienstTag(i + 1)); ctx.SKA.d.fahrten = Array.from({ length: ziele }, (_, i) => ({ datum: "2026-12-05", km: 64, satz: 0.3, betrag: 19.2, wofuer: "Ziel " + i, strecke: null, veranstaltung: null, status: "eingereicht" }));
  const h = ctx.kaBauen().html, voll1 = Math.min(n, 15); assert.equal(h.split("🚗 km-Erstattung").length - 1, 1, "genau einmal"); assert.equal(h.split("Vorne/Hinten").length - 1, n);
  assert.ok(h.split("<section")[1].split("Vorne/Hinten").length - 1 >= voll1, "Blatt 1 bleibt voll");
}

// ---------- 5. Einbindung ----------
assert.match(teil, /onclick="kaStart\(this, 'einfach'\)">🧾 Kontoauszug einfach<\/button>/, "Knopf einfach in Mein Stundenkonto");
assert.match(teil, /onclick="kaStart\(this, 'erweitert'\)">🔍 Kontoauszug erweitert<\/button>/, "Knopf erweitert in Mein Stundenkonto");
assert.match(teil, /onclick="skDrucken\(\)">📄 Liste als PDF \/ Drucken<\/button>/, "bisheriger Ausdruck bleibt");
assert.match(teil, /DRUCKARTEN\.kontoauszug = \{[\s\S]*ablegen: \{ register: \["Stundenkonto", "Sonstiges"\][\s\S]*fuerAktion: "kontoauszug_ablegen"/, "Druckart mit Ablage");
assert.match(teil, /druckStarten\("kontoauszug"\)/);
assert.ok(!/https?:\/\//.test(teil), "kein fremder Dienst");
assert.match(app, /const druckAblegenFuer = \(\) =>/); assert.match(app, /await api\(cfg\.fuerAktion, \{ person: fuer\.id/, "Ablage für ein anderes Mitglied über dessen Eingangskorb");
assert.match(app, /\$\("druckVorschauAblegen"\)\.textContent = druckAblegenText\(\)/);
assert.match(app, /<b>🧾 Kontoauszug einfach<\/b> zeigt auf einer Seite[\s\S]*<b>🔍 Kontoauszug erweitert<\/b> zeigt Tag für Tag/, "Hilfetext");
assert.match(ci, /node tests\/kontoauszug\.test\.mjs/, "Test läuft in den GitHub-Tests");
console.log("kontoauszug: alle Prüfungen bestanden");
