// 4.8.0 KC-CLUB-KASSEN-LIVE (Wunsch Hansi 04.12.2026): Buchungen der Kassen live im Register Admin – nur Admin und einzeln freigeschaltete Personen
// aus Clubleitung/Kassenwart. Nur lesen (Stand-Brücke), keine Migration. Aufruf: node tests/kassen-live.test.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
const lies = (f) => fs.readFileSync(new URL("../" + f, import.meta.url), "utf8");
const server = lies("supabase/functions/kc-club/index.ts"), teil = lies("teile/kassenlive.js"), app = lies("app.js") + "\n" + lies("teile/hilfetexte.js") /* KC-CLUB-TEILE Stufe 6: Hilfetexte */, sw = lies("sw.js");
const fall = (n) => server.slice(server.indexOf(`case "${n}": {`), server.indexOf("      case ", server.indexOf(`case "${n}": {`) + 10));

// Rechte: Admin immer; sonst nur Mitglied aus Clubleitung/Clubsprecher/Kassenwart UND einzeln freigeschaltet
const klDarfCode = server.slice(server.indexOf("const KL = {"), server.indexOf("// 4.9.0 KC-CLUB-KASSEN-LIVE-PFAND"));
const { klDarf, klKannFrei } = new Function("konfigZeile", klDarfCode.replace(/: Promise<string\[\]>/g, "").replace(/\(ich: Ich\)/g, "(ich)")
  .replace(/\(r: \{[^)]*\} \| null\)/, "(r)").replace(/\(x: unknown\)/g, "(x)").replace(/as any/g, "").replace(/\(a\) => KL\.aemter/g, "(a) => KL.aemter")
  + "; return { klDarf, klKannFrei };")(async () => ({ data: { wert: { personen: ["P-KW"] } } }));
const ich = (x) => ({ person_id: "P-X", admin: false, vorstand: false, aemter: [], zugang: "mitglied", ...x });
assert.equal(await klDarf(ich({ admin: true })), true, "Admin immer");
assert.equal(await klDarf(ich({ person_id: "P-KW", aemter: ["Kassenwart"] })), true, "Kassenwart freigeschaltet");
assert.equal(await klDarf(ich({ person_id: "P-CS", aemter: ["Clubsprecher"] })), false, "Clubsprecher ohne Freischaltung nicht");
assert.equal(await klDarf(ich({ person_id: "P-KW" })), false, "freigeschaltet, aber ohne Amt/Clubleitung → nicht");
assert.equal(await klDarf(ich({ person_id: "P-KW", aemter: ["Kassenwart"], zugang: "aushilfe" })), false, "nie für Aushilfen/Gäste");
assert.ok(klKannFrei({ ist_vorstand: true, aemter: [] }) && klKannFrei({ aemter: ["Stellv. Clubsprecher"] }) && !klKannFrei({ aemter: ["Dienstplan"] }) && !klKannFrei(null), "wer freigeschaltet werden kann");

// Server: Lesen nur mit klDarf, Freigabe nur Admin, nur lesen aus der Stand-Brücke, keine Artikelliste an die App
assert.ok(/if \(!\(await klDarf\(ich\)\)\) throw new Fehler/.test(fall("kassen_live")), "kassen_live prüft die Freigabe");
for (const n of ["kassen_live_rechte", "kassen_live_freigabe"]) assert.ok(/^\s*case "[a-z_]+": \{\s*nurAdmin\(ich\);/.test(fall(n)), `${n}: nur Admin`);
assert.ok(/if \(!klKannFrei\(x\)\) throw new Fehler/.test(fall("kassen_live_freigabe")), "nur Clubleitung/Kassenwart freischaltbar");
assert.ok(/await protokoll\(ich\.person_id, "kassen_live_freigabe"/.test(fall("kassen_live_freigabe")), "Freigabe wird protokolliert");
assert.ok(!/\.(insert|update|upsert|delete)\(/.test(fall("kassen_live")), "kassen_live schreibt nichts");
assert.ok(!/kc_stand_auftrag/.test(fall("kassen_live")), "keine Aufträge an den Stand");
assert.ok(/\.gt\("id", nach\)\.order\("id"\)\.limit\(KL\.max\)/.test(fall("kassen_live")), "Folgeabruf: nur Neues");
assert.ok(/kassenLiveDarf: await pKlDarf/.test(server), "init meldet die Freigabe");
const ke = server.slice(server.indexOf("function klEreignis("), server.indexOf("// Tagessummen je Kasse"));
assert.ok(!/items|geraet|userAgent/.test(ke), "keine Artikelliste, kein Gerät");

// gleiche Zählregel in Server und App
const zServer = server.slice(server.indexOf("function klZaehlen("), server.indexOf("async function nurWennFrei")).replace(/: Record<string, any>|: \{ art: string; kasse: string \| null; betrag: number \| null; sorte: string \| null; typ\?: string \| null; zeit: string \| null \}/g, "");
const zApp = teil.slice(teil.indexOf("function klZaehlen("), teil.indexOf("// Auffällig ="));
const norm = (x) => x.replace(/\s+/g, " ").trim();
assert.equal(norm(zServer), norm(zApp), "klZaehlen gleich in Server und App");

// App-Logik mit Beispieldaten
const esc = (s) => String(s);
const { klZaehlen, klAmpel, klAuffaellig } = new Function("esc", teil.slice(0, teil.indexOf("function klZeileHtml")) + "; return { klZaehlen, klAmpel, klAuffaellig };")(esc);
// 4.9.0 KC-CLUB-KASSEN-LIVE-PFAND: Art wie die Kasse sie führt (Fund 04.12.: 67 Pfandrückgaben standen als „Storno“ da)
const klSorteCode = server.slice(server.indexOf("function klSorte("), server.indexOf("// Ereignis für die App kürzen")).replace(/: unknown|: number \| null/g, "");
const klSorte = new Function(klSorteCode + "; return klSorte;")();
assert.equal(klSorte("sale", true, -4), "pfand", "Pfandrückgabe (cash-button-payout) ist kein Storno");
assert.equal(klSorte("sale", "true", -0.5), "pfand", "Pfand als Trinkgeld");
assert.equal(klSorte("reversal", false, -7), "storno", "Gegenbon = Storno");
assert.equal(klSorte("refund", false, -5.5), "reklamation");
assert.equal(klSorte("sale", false, 7), "verkauf"); assert.equal(klSorte("personal", false, 3), "verkauf");
const s = {};
klZaehlen(s, { art: "sale", kasse: "KASSE-01", betrag: 12.5, sorte: "verkauf", zeit: "2026-12-04T16:10:00+00:00" });
klZaehlen(s, { art: "sale", kasse: "KASSE-01", betrag: -7, sorte: "storno", zeit: "2026-12-04T16:12:00+00:00" });
klZaehlen(s, { art: "sale", kasse: "KASSE-01", betrag: -4, sorte: "pfand", zeit: "2026-12-04T16:11:00+00:00" });
klZaehlen(s, { art: "connection_lost", kasse: "KASSE-02", betrag: null, sorte: null, zeit: null });
assert.deepEqual(s, { "KASSE-01": { umsatz: 5.5, verkaeufe: 1, storno: 1, pfand: 1, pfandSumme: -4, helfer: 0, helferSumme: 0, personal: 0, personalSumme: 0, weg: 0, wegZuletzt: null, letzte: "2026-12-04T16:12:00+00:00" },
  "KASSE-02": { umsatz: 0, verkaeufe: 0, storno: 0, pfand: 0, pfandSumme: 0, helfer: 0, helferSumme: 0, personal: 0, personalSumme: 0, weg: 1, wegZuletzt: null, letzte: null } }, "Pfand getrennt, nicht im Umsatz, letzte Buchung");
assert.ok(!klAuffaellig({ art: "sale", sorte: "pfand" }), "Pfandrückgabe ist nicht auffällig");
assert.ok(klAuffaellig({ art: "sale", sorte: "storno" }) && klAuffaellig({ art: "sale", sorte: "reklamation" }) && klAuffaellig({ art: "connection_lost" }) && klAuffaellig({ art: "abschluss_status", status: "noch_nicht_gemacht" })
  && klAuffaellig({ art: "etwas_neues" }) && klAuffaellig({ art: "sale", meldung: "x" }) && !klAuffaellig({ art: "sale", sorte: "verkauf" }), "Auffälligkeiten");
// Gerätenamen (Fund 04.12.: Stechuhr-Gerät „Kasse 1“ und Kasse „KASSE-01“ standen beide als „Kasse 1“ da)
const { klKasseName } = new Function("esc", teil.slice(0, teil.indexOf("function klZeileHtml")) + "; return { klKasseName };")(esc);
assert.equal(klKasseName("KASSE-01"), "Kasse 1"); assert.equal(klKasseName("KASSE-12"), "Kasse 12"); assert.equal(klKasseName("Kasse 1"), "Gerät „Kasse 1“");
assert.ok(/"cash-button-payout": "bar ausgezahlt"/.test(teil) && /"cash-button-direct": "bar"/.test(teil), "Zahlwege lesbar");
assert.ok(/return x\.verkaeufe \+ x\.storno \+ \(x\.pfand \|\| 0\) > 0/.test(teil), "Kacheln nur für Geräte mit Buchungen");
const jetzt = new Date().toISOString(), alt = new Date(Date.now() - 3600000).toISOString();
const gut = klAmpel({ stand: { zuletzt: jetzt, aktiv: { "KASSE-01": jetzt } }, kassen: [{ kasse: "KASSE-01", gekoppelt: true }] }, {});
assert.ok(gut.every(([, st]) => st === "ok"), "alles frisch → grün");
const schlecht = Object.fromEntries(klAmpel({ stand: { zuletzt: alt, aktiv: { "KASSE-01": alt } }, kassen: [{ kasse: "KASSE-01", gekoppelt: true }, { kasse: "KASSE-02", gekoppelt: false }] }, {}).map(([t, st]) => [t, st]));
assert.equal(schlecht["Mini-PC meldet sich"], "fehlt"); assert.equal(schlecht["Kasse 1"], "fehlt"); assert.equal(schlecht["Kasse 2"], "fehlt");
assert.equal(klAmpel(null, {})[0][1], "fehlt", "ohne Stand nie grün");
assert.ok(klAmpel({ stand: { zuletzt: jetzt, aktiv: { "KASSE-01": jetzt } }, kassen: [] }, {}, 10 * 60000).every(([, st]) => st !== "ok"), "veraltete Anzeige nie grün (Regel 11)");
// 4.54.0 KC-CLUB-KASSEN-RUECKSTAND-VERALTET (Fund Hansi 12.12.2026): Rückstand aus einer alten Meldung des Mini-PCs nie grün, mit Uhrzeit als veraltet markiert
const rueck = (zuletzt, rueckstand) => klAmpel({ stand: { zuletzt, rueckstand, aktiv: { "KASSE-01": zuletzt } }, kassen: [{ kasse: "KASSE-01", gekoppelt: true }] }, {}).find(([t]) => t === "Meldungen warten auf dem Mini-PC");
assert.equal(rueck(jetzt, 1)[1], "ok", "Mini-PC frisch, kleiner Rückstand → grün");
assert.ok(!/veraltet/.test(rueck(jetzt, 1)[2]), "frisch: kein Hinweis „veraltet“");
assert.equal(rueck(jetzt, 51)[1], "warn", "großer Rückstand → gelb");
assert.equal(rueck(alt, 1)[1], "warn", "Mini-PC still → Rückstand veraltet, nie grün (Regel 11)");
assert.ok(/⚠️ Stand \d\d:\d\d, veraltet/.test(rueck(alt, 1)[2]), "veralteter Rückstand nennt die Uhrzeit");

// 4.10.0 KC-CLUB-KASSEN-AKKU (Anlass 04.12.: Kasse 1 ging um 17:43 aus, vermutlich Akku leer)
const klAkkuCode = server.slice(server.indexOf("// 4.10.0 KC-CLUB-KASSEN-AKKU"), server.indexOf("// 4.14.0 KC-CLUB-KASSEN-STATISTIK (Festlegung")).replace(/\((a|inhalt|k): any\)/g, "($1)");
const { klAkku: sAkku, klKassen } = new Function("txt", klAkkuCode + "; return { klAkku, klKassen };")((v, m) => String(v ?? "").slice(0, m));
assert.deepEqual(sAkku({ stand: 14.4, laedt: false, gemeldetUm: jetzt }), { stand: 14, laedt: false, unbekannt: false, grund: null, zeit: jetzt }, "Server: gültiger Akku");
assert.equal(sAkku(undefined).unbekannt, true, "Server: älterer Mini-PC ohne Akku → unbekannt"); assert.equal(sAkku(undefined).grund, "mini_pc_meldet_nicht");
assert.equal(sAkku({ stand: 80 }).unbekannt, true, "Server: ohne „lädt“ nie bekannt");
assert.equal(sAkku({ stand: 180, laedt: true }).stand, null, "Server: Unsinn → unbekannt");
assert.equal(sAkku({ unbekannt: true, grund: "<script>" }).grund, "unbekannt", "Server: fremder Grund wird nicht durchgereicht");
assert.equal(sAkku({ unbekannt: true, grund: "keine_sichere_seite" }).grund, "keine_sichere_seite");
assert.deepEqual(klKassen({ kassen: [{ kasse: "KASSE-01", gekoppelt: true, akku: { stand: 50, laedt: true, gemeldetUm: jetzt } }] })[0].akku.stand, 50, "Server: Akku je Kasse");
// 4.29.0: Kassen-Übersicht und Abschlüsse aus einer Spiegel-Abfrage (kvZeile)
assert.ok(/kassen: klKassen\(kvZeile\.inhalt\)/.test(fall("kassen_live")) && /const kassen = klKassen\(kvZeile\?\.inhalt\)/.test(fall("kassen_live")), "Akku beim ersten und bei jedem Folgeabruf");
const kasse1 = (akku, aktiv = jetzt) => klAmpel({ stand: { zuletzt: jetzt, aktiv: { "KASSE-01": aktiv } }, kassen: [{ kasse: "KASSE-01", gekoppelt: true, akku }] }, {}).find(([t]) => t === "Kasse 1");
const frisch = (stand, laedt, zeit = jetzt) => ({ stand, laedt, unbekannt: false, grund: null, zeit });
assert.equal(kasse1(frisch(80, false))[1], "ok", "80 % → grün");
assert.ok(/Akku 80 %/.test(kasse1(frisch(80, false))[2]), "Akkustand steht da");
assert.equal(kasse1(frisch(29, false))[1], "warn", "unter 30 % ohne Laden → gelb");
assert.equal(kasse1(frisch(30, false))[1], "ok", "genau 30 % → noch grün");
assert.equal(kasse1(frisch(14, false))[1], "fehlt", "unter 15 % ohne Laden → rot");
assert.ok(/sofort laden/.test(kasse1(frisch(14, false))[2]), "rot sagt „sofort laden“");
assert.equal(kasse1(frisch(5, true))[1], "ok", "lädt → keine Warnung");
assert.ok(/lädt/.test(kasse1(frisch(5, true))[2]), "„lädt“ steht da");
assert.equal(kasse1(frisch(10, false), alt)[1], "fehlt", "kein Lebenszeichen bleibt rot, auch wenn der Akku …");
const unb = kasse1({ stand: null, laedt: null, unbekannt: true, grund: "nicht_unterstuetzt", zeit: jetzt });
assert.ok(/Akku unbekannt/.test(unb[2]) && /iPad/.test(unb[2]) && !/Akku \d/.test(unb[2]), "unbekannt steht ausdrücklich da, nie als Prozentwert");
assert.ok(/Akku unbekannt/.test(kasse1(undefined)[2]), "älterer Server ohne Akku → unbekannt");
const altAkku = kasse1(frisch(60, false, new Date(Date.now() - 10 * 60000).toISOString()));
assert.ok(/veraltet/.test(altAkku[2]), "Akkuwert älter als 3 Min. ist als veraltet markiert");
assert.equal(kasse1(frisch(20, false, alt))[1], "warn", "veralteter niedriger Wert warnt weiter");

// 4.13.0 KC-CLUB-KASSEN-FILTER (Wunsch Hansi 05.12.2026 „nach Datum filtern, nach Kasse filtern … die Beträge müssen nach Filter anzeigen“)
const zrCode = server.slice(server.indexOf("const klTagPlus ="), server.indexOf("const VF_EV_MAX")).replace(/: unknown|: string\b(?! \|)|: number|: \{ schluessel: string; von: string \| null; bis: string \}/g, "");
const klZeitraum = new Function(zrCode + "; return klZeitraum;")();
const H = "2026-12-05";
assert.deepEqual(klZeitraum(undefined, H), { schluessel: "heute", von: H, bis: H }, "ohne Wahl: heute (wie bisher)");
assert.deepEqual(klZeitraum("gestern", H), { schluessel: "gestern", von: "2026-12-04", bis: "2026-12-04" });
assert.deepEqual(klZeitraum("7", H), { schluessel: "7", von: "2026-11-29", bis: H }, "7 Tage inkl. heute");
assert.deepEqual(klZeitraum("30", "2026-03-01"), { schluessel: "30", von: "2026-01-31", bis: "2026-03-01" }, "über Monatsgrenzen");
assert.deepEqual(klZeitraum("alle", H), { schluessel: "alle", von: null, bis: H });
assert.deepEqual(klZeitraum("2026-12-01", H), { schluessel: "2026-12-01", von: "2026-12-01", bis: "2026-12-01" }, "ein bestimmter Tag");
assert.equal(klZeitraum(H, H).schluessel, "heute", "heutiges Datum = heute");
for (const x of ["2026-12-06", "2026-02-30", "x", "'; drop", null, 8]) assert.equal(klZeitraum(x, H).schluessel, "heute", `ungültig/Zukunft → heute: ${x}`);
const kl = fall("kassen_live");
assert.ok(/const zr = klZeitraum\(p\.zeitraum, kopf\.tag\)/.test(kl) && /zeitraum: zr, summe_voll: summeVoll/.test(kl), "Server: Zeitraum aus der Anfrage, geliefert zurück");
assert.ok((kl.match(/imZeitraum\(db\.from\("kc_stand_ereignis"\)/g) || []).length === 2, "Server: Liste und Summen beide im Zeitraum");
assert.ok(/letzte: Math\.max\(/.test(kl) && /zr\.bis === kopf\.tag \? Promise\.resolve\(null\)/.test(kl), "vergangener Tag: Folgeabruf zählt ab der neuesten Meldung, holt nicht alles nach");

const T = new Function("esc", teil.slice(0, teil.indexOf("function klZeileHtml")) + "; return { klSummenSicht, klImZeitraum, klZeitraumText, klNurHeute, klTagPlus };")(esc);
const sm = {};
klZaehlen(sm, { art: "sale", kasse: "KASSE-01", betrag: 10, sorte: "verkauf", zeit: "2026-12-05T11:50:00Z" });
klZaehlen(sm, { art: "sale", kasse: "KASSE-01", betrag: -4, sorte: "pfand", zeit: "2026-12-05T11:51:00Z" });
klZaehlen(sm, { art: "sale", kasse: "KASSE-02", betrag: 22.5, sorte: "verkauf", zeit: "2026-12-05T11:50:00Z" });
klZaehlen(sm, { art: "sale", kasse: "KASSE-02", betrag: 0.1, sorte: "verkauf", zeit: "2026-12-05T11:52:00Z" });
klZaehlen(sm, { art: "connection_lost", kasse: "Kasse 1", betrag: null, sorte: null, zeit: null });
const alle = T.klSummenSicht(sm, ""), k2 = T.klSummenSicht(sm, "KASSE-02");
assert.deepEqual(alle.kassen, ["KASSE-01", "KASSE-02"], "alle Kassen mit Buchungen (Gerät ohne Buchung nicht)");
assert.deepEqual(alle.ges, { u: 32.6, v: 3, s: 0, p: 1, ps: -4, h: 0, hs: 0, pe: 0, pes: 0 }, "Gesamt über alle Kassen, Pfand getrennt");
assert.deepEqual(k2.kassen, ["KASSE-02"]); assert.deepEqual(k2.ges, { u: 22.6, v: 2, s: 0, p: 0, ps: 0, h: 0, hs: 0, pe: 0, pes: 0 }, "Beträge nur der gewählten Kasse");
assert.deepEqual(T.klSummenSicht(sm, "KASSE-09").kassen, [], "Kasse ohne Buchung im Zeitraum → keine Kachel");
const zr7 = { von: "2026-11-29", bis: "2026-12-05" };
assert.ok(T.klImZeitraum(zr7, { zeit: "2026-11-28T23:30:00Z" }), "Zeit nach deutscher Uhr (23:30 UTC = 00:30 Berlin am 29.)");
assert.ok(!T.klImZeitraum(zr7, { zeit: "2026-11-28T22:30:00Z" }) && !T.klImZeitraum(zr7, { zeit: null }), "außerhalb / ohne Zeit nicht im Zeitraum");
assert.ok(T.klImZeitraum({ von: null, bis: "2026-12-05" }, { zeit: "2020-01-01T10:00:00Z" }), "alle Tage");
assert.equal(T.klZeitraumText({ von: H, bis: H }, H), "Heute (05.12.2026)");
assert.equal(T.klZeitraumText({ von: "2026-12-04", bis: "2026-12-04" }, H), "Gestern (04.12.2026)");
assert.equal(T.klZeitraumText({ von: "2026-12-01", bis: "2026-12-01" }, H), "Di (01.12.2026)");
assert.equal(T.klZeitraumText(zr7, H), "29.11.–05.12.2026"); assert.equal(T.klZeitraumText({ von: null, bis: H }, H), "Alle Tage (bis 05.12.2026)");
assert.ok(/for \(const e of r\.ereignisse \|\| \[\]\) if \(klImZeitraum\(KL\.zr, e\)\)/.test(teil), "Folgeabruf: nur Neues im gewählten Zeitraum zählt");
assert.ok(/KL\.zr = r\.zeitraum \|\| \{ schluessel: "heute"/.test(teil), "Anzeige folgt dem, was der Server geliefert hat (Regel 11)");
assert.ok(/klAmpel\(d, nurHeute \? KL\.summe : \{\}, alter, nurHeute \? KL\.liste : \[\]\)/.test(teil), "„Verbindung weg heute“ und Standby nur aus heutigen Daten (4.14.0)");
assert.ok(/d\.summe_voll === false/.test(teil), "unvollständige Summen sichtbar markiert");
assert.ok(/<select data-klzeit/.test(teil) && /<select data-klkasse/.test(teil) && /class="kl-filter"/.test(teil), "eine schmale Filterzeile: Zeitraum + Kasse (+ 4.19.0 Bediener, Zahlweg)");

// Einbindung: Teil, Kachel im Register Admin, Register für Freigeschaltete, Takt nur sichtbar
assert.ok(/kassenlive: \{ einstieg: \["klStart"\]/.test(app) && /kassenlive: "/.test(sw), "Teil eingetragen");
assert.ok(/id: "ad-kassenlive", sym: "🧾", t: "Kassen live", nur: \(\) => !!\(ICH\?\.admin \|\| INIT\?\.kassenLiveDarf\)/.test(app), "Kachel im Register Admin");
assert.ok(/r\[0\] !== "admin" \|\| !!ICH\?\.admin \|\| !!INIT\?\.kassenLiveDarf/.test(app), "Register Admin auch für Freigeschaltete");
const adK = [...app.matchAll(/KACHELN\.admin(?:\.unshift\(\{| = AD_KACHELN\.map)[^\n]*/g)].map((m) => m[0]).filter((z) => !z.includes("ad-kassenlive") && !z.includes("ad-diensttafel")); // 4.27.0 KC-CLUB-DIENST-TAFEL hat eigene Freigabe (tests/dienst-tafel.test.mjs)
assert.ok(adK.length >= 3 && adK.every((z) => /nur: \(\) => !!ICH\?\.admin\b/.test(z)), "alle anderen Admin-Kacheln bleiben nur für den Admin");
assert.ok(/if \(!document\.hidden && !ruht\(\)\) klLaden\(false\)/.test(teil) && /KL_TAKT_MS = 20000/.test(teil), "Takt 20 s, ruht im Hintergrund");
assert.ok(/id: "kassen_live"/.test(app) && /klBlatt: "🧾 Kassen live"/.test(app), "Hilfe und Fenstername");
assert.ok(lies(".github/workflows/tests.yml").includes("node tests/kassen-live.test.mjs"), "läuft in der CI");
console.log("kassen-live: ok");

// 4.13.0 KC-CLUB-KASSEN-STANDBY / KC-CLUB-KASSEN-RUHEND (Fund Hansi 05.12.2026 Weihnachtsmarkt: Kasse 1/2 gelb trotz laufender Buchungen, Kasse 3 rot, obwohl nicht aufgestellt)
{
  const min = (m) => new Date(Date.now() - m * 60000).toISOString(), frisch = min(0.2);
  const d = (x = {}) => ({ stand: { zuletzt: frisch, aktiv: { "KASSE-01": frisch, ...(x.aktiv || {}) } }, kassen: [{ kasse: "KASSE-01", gekoppelt: true }, { kasse: "KASSE-03", gekoppelt: true }], ruhend: x.ruhend || [] });
  const st = (z, t) => z.find((r) => r[0] === t)?.[1];
  // Verbindung weg: nur frisch (≤ 15 Min.) gelb, die Zahl bleibt stehen
  const alt = {}; klZaehlen(alt, { art: "connection_lost", kasse: "KASSE-01", zeit: min(40) });
  const za = klAmpel(d(), alt);
  assert.equal(st(za, "Kasse 1"), "ok", "Abbruch vor 40 Min., Kasse meldet sich → grün");
  assert.ok(za.find((r) => r[0] === "Kasse 1")[2].includes("1× Verbindung weg heute"), "Zahl der Abbrüche bleibt sichtbar");
  const neu = {}; klZaehlen(neu, { art: "connection_lost", kasse: "KASSE-01", zeit: min(40) }); klZaehlen(neu, { art: "connection_lost", kasse: "KASSE-01", zeit: min(5) });
  assert.ok(neu["KASSE-01"].weg === 2 && Math.abs(Date.parse(neu["KASSE-01"].wegZuletzt) - Date.parse(min(5))) < 5000, "wegZuletzt = jüngster Abbruch");
  assert.equal(st(klAmpel(d(), neu), "Kasse 1"), "warn", "Abbruch vor 5 Min. → gelb");
  // Standby: Bildschirm aus → grau (info), nie grün; nach neuem Lebenszeichen normal
  const liste = [{ art: "sale", kasse: "KASSE-03", zeit: min(30) }, { art: "screen_off", kasse: "KASSE-03", zeit: min(12) }];
  const zs = klAmpel(d({ aktiv: { "KASSE-03": min(12) } }), {}, 0, liste);
  assert.equal(st(zs, "Kasse 3"), "info", "Bildschirm aus seit 12 Min. → grau statt rot");
  assert.ok(zs.find((r) => r[0] === "Kasse 3")[2].includes("Bildschirm aus seit"), "Standby steht im Text");
  assert.equal(st(klAmpel(d({ aktiv: { "KASSE-03": min(12) } }), {}, 0, [...liste, { art: "screen_on", kasse: "KASSE-03", zeit: min(11) }]), "Kasse 3"), "fehlt", "nach „Bildschirm wieder an“ und dann still → wieder rot");
  assert.equal(st(klAmpel(d({ aktiv: { "KASSE-03": min(2.5) } }), {}, 0, liste), "Kasse 3"), "warn", "Lebenszeichen nach dem Standby → normal überwacht");
  assert.ok(klAmpel(d({ aktiv: { "KASSE-03": min(12) } }), {}, 10 * 60000, liste).every(([, x]) => x !== "ok"), "veraltet: nie grün");
  assert.ok(!klAuffaellig({ art: "screen_off" }) && !klAuffaellig({ art: "screen_on" }), "Standby ist nicht auffällig");
  // Heute nicht im Einsatz: grau statt rot, solange sie sich nicht meldet; Knopf-Daten in der Zeile
  const zr = klAmpel(d({ ruhend: ["KASSE-03"] }), {});
  assert.equal(st(zr, "Kasse 3"), "info", "markiert und still → grau");
  assert.deepEqual(zr.find((r) => r[0] === "Kasse 3").slice(3), ["KASSE-03", true, false], "Zeile trägt Kasse und Markierung (Knopf „Doch im Einsatz“)");
  // 4.32.0 KC-CLUB-KASSEN-RUHEND-KNOPF (Fund Hansi 08.12.2026 „Kasse 2 ist aber im Einsatz“): Knopf nur für stille Kassen, nie für eine, die sich gerade meldet
  assert.equal(klAmpel(d(), {}).find((r) => r[0] === "Kasse 3")[5], true, "still und rot → Knopf „heute nicht im Einsatz“ angeboten");
  const gelbFrisch = klAmpel(d(), neu).find((r) => r[0] === "Kasse 1");
  assert.ok(gelbFrisch[1] === "warn" && gelbFrisch[5] === false, "gelb nur wegen frischem Abbruch, meldet sich aber → kein Knopf");
  assert.equal(klAmpel({ ...d(), kassen: [{ kasse: "KASSE-01", gekoppelt: true }, { kasse: "KASSE-03", gekoppelt: false }] }, {}).find((r) => r[0] === "Kasse 3")[5], false, "nicht gekoppelt → kein Knopf (Markierung wirkt dort nicht)");
  // 4.34.0 KC-CLUB-KASSEN-KONTRAST (Fund Hansi 08.12.2026, dunkle Ansicht: „man kann nicht lesen“): keine undefinierte Farbe, Inhalt nie breiter als der Bildschirm
  assert.ok(!/--textBlau/.test(teil) && /\.kl-bargeld\{[^}]*color:var\(--blau,/.test(teil), "Entnahmen/Trinkgeld in --blau (hell und dunkel festgelegt)");
  assert.ok(/#klBlatt #klInhalt\{min-width:0;max-width:100%\}/.test(teil), "Inhalt schrumpft im Grid des Blatts (Chip-Leiste scrollt in sich, nicht das ganze Fenster)");
  assert.ok(/ruhenMoeglich && \(st === "warn" \|\| st === "fehlt"\)/.test(teil) && /Als „heute nicht im Einsatz“ markieren/.test(teil), "App: Knopf nur mit ruhenMoeglich, Text sagt, dass es ein Knopf ist");
  assert.equal(st(klAmpel(d({ ruhend: ["KASSE-03"], aktiv: { "KASSE-03": frisch } }), {}), "Kasse 3"), "ok", "markiert, meldet sich aber → normal überwacht");
  assert.equal(st(klAmpel(d(), {}), "Kasse 3"), "fehlt", "ohne Markierung bleibt sie rot");
  // Server: Markierung nur mit Freigabe, nur für heute, protokolliert; kassen_live liefert sie mit
  const fr = fall("kassen_live_ruhend");
  assert.ok(/if \(!\(await klDarf\(ich\)\)\) throw new Fehler/.test(fr), "kassen_live_ruhend prüft die Freigabe");
  assert.ok(/await protokoll\(ich\.person_id, "kassen_live_ruhend"/.test(fr), "Markierung wird protokolliert");
  assert.ok(/w\?\.tag === tag/.test(server) && /wert: \{ tag: alt\.tag, kassen \}/.test(fr), "gilt nur für den Tag");
  assert.ok(/tag: berlinTag\(new Date\(\)\), ruhend, ruhend_seit,/.test(fall("kassen_live")), "kassen_live liefert ruhend (4.33.0: mit Zeitpunkt)");
  // 4.33.0 KC-CLUB-KASSEN-RUHEND-ENDET (Fund Hansi 08.12.2026 „Kasse 1 ist im Einsatz“): Markierung endet, sobald sich die Kasse danach meldet
  const markUm = new Date(Date.now() - 60 * 60000).toISOString();
  const k1 = (aktiv) => klAmpel({ ...d({ ruhend: ["KASSE-01"], aktiv: { "KASSE-01": aktiv } }), ruhend_seit: { "KASSE-01": markUm } }, {}).find((r) => r[0] === "Kasse 1");
  const aktivJetzt = k1(frisch);
  assert.ok(aktivJetzt[1] === "ok" && aktivJetzt[4] === false, "markiert, meldet sich seitdem → grün und KEIN Knopf „Doch im Einsatz“");
  const spaeterStill = k1(new Date(Date.now() - 20 * 60000).toISOString());
  assert.ok(spaeterStill[1] === "fehlt" && !/nicht im Einsatz/.test(spaeterStill[2]) && spaeterStill[4] === false, "nach der Markierung gemeldet, jetzt still → wieder normal überwacht (rot), nicht „heute nicht im Einsatz“");
  const nieGemeldet = k1(new Date(Date.now() - 120 * 60000).toISOString());
  assert.ok(nieGemeldet[1] === "info" && nieGemeldet[4] === true, "seit der Markierung still → grau mit Knopf „Doch im Einsatz“");
  assert.equal(klAmpel({ ...d({ ruhend: ["KASSE-01"] }), ruhend_seit: { "KASSE-01": markUm } }, {}).find((r) => r[0] === "Kasse 1")[4], false, "ohne Zeitpunkt-Vergleich (älterer Server) aber aktiv → kein Knopf");
  assert.ok(/ruhend_seit: klRuhendSeit\(kassen\)/.test(fr), "kassen_live_ruhend gibt den Zeitpunkt zurück");
  assert.ok(/data-klruhend/.test(teil) && /api\("kassen_live_ruhend"/.test(teil), "App: Knopf ruft kassen_live_ruhend");
}

// KC-CLUB-KASSEN-BEDIENUNG (Festlegung Hansi 31.12.2026): Bedienung am Tablet als Ampel je Kasse
{
  const code = server.slice(server.indexOf("const KST_SCHWELLEN"), server.indexOf("async function klBedienungLesen")).replace(/zeilen: any\[\], jetztMs: number/, "zeilen, jetztMs")
    .replace(/: Record<string, \{ ms: number; haenger: number \}>/, "").replace("(v: unknown)", "(v)");
  const bed = new Function("txt", code + "; return klBedienung;")((v, n) => String(v ?? "").slice(0, n));
  const T = Date.parse("2026-12-31T12:00:00Z"), z = (min, x = {}, kasse = "KASSE-01") => ({ kasse, fenster_start: new Date(T - min * 60000).toISOString(), haenger_anzahl: 0, haenger_ms_max: null, speichern_ms_max: null, wechsel_ms_max: null, ...x });
  const farbe = (...l) => bed(l, T)["KASSE-01"];
  assert.equal(farbe(z(3, { wechsel_ms_max: 999, speichern_ms_max: 143 })), "ok", "unter 1 s grün");
  assert.equal(farbe(z(3)), "ok", "gemessen, nichts Langsames → grün");
  assert.equal(farbe(z(3, { wechsel_ms_max: 1000 })), "warn", "ab 1 s gelb");
  assert.equal(farbe(z(3, { speichern_ms_max: 2999 })), "warn"); assert.equal(farbe(z(3, { speichern_ms_max: 3000 })), "fehlt", "ab 3 s rot");
  assert.equal(farbe(z(3, { haenger_anzahl: 1, haenger_ms_max: 1200 })), "warn", "ein kurzer Hänger gelb");
  assert.equal(farbe(z(3, { haenger_anzahl: 1 })), "warn", "Hänger ohne Dauer nie grün");
  assert.equal(farbe(z(3, { haenger_anzahl: 2, haenger_ms_max: 1200 }), z(8, { haenger_anzahl: 2, haenger_ms_max: 1200 })), "warn", "4 Hänger gelb");
  assert.equal(farbe(z(3, { haenger_anzahl: 2, haenger_ms_max: 1200 }), z(8, { haenger_anzahl: 3, haenger_ms_max: 1200 })), "fehlt", "5 Hänger in 15 Min. rot");
  assert.equal(farbe(z(3), z(14, { wechsel_ms_max: 5000 })), "fehlt", "der schlechteste Wert zählt"); assert.equal(farbe(z(3), z(16, { wechsel_ms_max: 5000 })), "ok", "älter als 15 Min. zählt nicht");
  assert.deepEqual(bed([z(3, { haenger_anzahl: null }), z(40)], T), {}, "nicht gemessen oder nur alt → keine Farbe");
  assert.deepEqual(bed([z(3), z(3, { haenger_ms_max: 9000, haenger_anzahl: 1 }, "KASSE-02")], T), { "KASSE-01": "ok", "KASSE-02": "fehlt" }, "je Kasse getrennt");
  assert.deepEqual(bed(null, T), {});
  const l = server.slice(server.indexOf("async function klBedienungLesen"), server.indexOf("const KST_MAX_FENSTER"));
  assert.ok(/return error \? null :/.test(l) && !/\.(insert|update|upsert|delete)\(/.test(l), "nur lesen; nicht lesbar → null, Kassen live läuft weiter");
  assert.ok(/mitAbschluss \? klBedienungLesen\(stand\.id\) : Promise\.resolve\(undefined\)/.test(fall("kassen_live")), "Folgeabruf höchstens jede Minute");
  const d = (bedienung) => ({ stand: { zuletzt: jetzt, aktiv: { "KASSE-01": jetzt } }, kassen: [{ kasse: "KASSE-01", gekoppelt: true }], ...(bedienung === undefined ? {} : { bedienung }) });
  const zeile = (b, alter = 0) => klAmpel(d(b), {}, alter).find(([t]) => t === "Kasse 1 · Bedienung");
  assert.deepEqual([zeile({ "KASSE-01": "ok" }), zeile({ "KASSE-01": "warn" }), zeile({ "KASSE-01": "fehlt" })].map((x) => x.slice(1, 3)),
    [["ok", "läuft flott (letzte 15 Min.)"], ["warn", "manchmal langsam (letzte 15 Min.)"], ["fehlt", "hängt, bitte nachsehen (letzte 15 Min.)"]]);
  for (const b of [{}, null, { "KASSE-01": "constructor" }]) assert.deepEqual(zeile(b).slice(1, 3), ["info", "keine Messung"], "ohne Messung grau, nie grün");
  assert.equal(zeile(undefined), undefined, "älterer Server: keine Zeile"); assert.equal(zeile({ "KASSE-01": "ok" }, 10 * 60000)[1], "warn", "veraltete Anzeige nie grün");
  assert.ok(!/\d+ ?ms|\d+×/.test(JSON.stringify(zeile({ "KASSE-01": "fehlt" }))), "nur Ampel, keine Zahlenliste");
}

// 4.14.0 KC-CLUB-KASSEN-STATISTIK (Weihnachtsmarkt 05.12.2026, Festlegung Hansi: Sicht wie Kassen live, gelb ≥ 1 s, rot ≥ 3 s, Akku ja)
{
  const fs_ = fall("kassen_statistik");
  assert.ok(/if \(!\(await klDarf\(ich\)\)\) throw new Fehler/.test(fs_), "kassen_statistik: gleiche Freigabe wie Kassen live");
  assert.ok(!/\.(insert|update|upsert|delete)\(/.test(fs_), "kassen_statistik schreibt nichts");
  assert.ok(/select\("kasse,zeitpunkt,reg:payload->>registerId"\)/.test(fs_) && !/due|isPayout|operator|bon/.test(fs_), "von den Buchungen nur Kasse und Uhrzeit – keine Beträge, Bons oder Namen");
  assert.ok(/fehlt: "statistik_noch_nicht_eingerichtet"/.test(fs_), "ohne Migration ehrlich „noch nicht eingerichtet“");
  assert.ok(/const KST_SCHWELLEN = \{ gutMs: 200, gelbMs: 1000, rotMs: 3000 \}/.test(server), "Schwellen wie festgelegt");
  const spalten = /const KST_FENSTER_SPALTEN = "([^"]+)"/.exec(server)[1] + /const KST_TAG_SPALTEN = "([^"]+)"/.exec(server)[1];
  assert.ok(!/betrag|bon|operator|name|artikel/.test(spalten), "nur technische Spalten");

  const block = teil.slice(teil.indexOf("// ==== 4.14.0 KC-CLUB-KASSEN-STATISTIK"), teil.indexOf("async function kstLaden"));
  const S = new Function("esc", "api", teil.slice(0, teil.indexOf("function klZeileHtml")) + block
    + "; return { kstVerfuegbar, kstAntwortStufe, kstSumme, kstAchse, kstLeisteSvg, kstAntwortSvg, kstAkkuSvg, kstTageHtml, kstHtml, KST, KL, kstTagPlus };")(esc, async () => ({}));
  assert.equal(S.kstVerfuegbar({ sek_verbunden: 270, sek_standby: 0, sek_weg: 30 }), 90, "Verfügbarkeit 90 %");
  assert.equal(S.kstVerfuegbar({ sek_verbunden: 0, sek_standby: 300, sek_weg: 0 }), 100, "Standby ist kein Ausfall");
  assert.equal(S.kstVerfuegbar({}), null, "ohne Messzeit unbekannt – nie 100 % (Regel 11)");
  assert.equal(S.kstAntwortStufe(999), "ok"); assert.equal(S.kstAntwortStufe(1000), "warn"); assert.equal(S.kstAntwortStufe(3000), "fehlt"); assert.equal(S.kstAntwortStufe(null), null, "unbekannt nie grün");
  const T = Date.parse("2026-12-05T10:00:00Z"), f = (i, x = {}) => ({ kasse: "KASSE-01", fenster_start: new Date(T + i * 300000).toISOString(), lebenszeichen: 20, antwort_ms_typisch: 150, antwort_ms_max: 400,
    antwort_anzahl: 19, sek_verbunden: 300, sek_standby: 0, sek_weg: 0, abbrueche: 0, standby_wechsel: 0, akku_min: 80 - i, ...x });
  const fl = [f(0), f(1, { sek_verbunden: 100, sek_standby: 200, standby_wechsel: 1, antwort_ms_typisch: 250 }), f(2, { sek_verbunden: 0, sek_weg: 300, abbrueche: 1, antwort_ms_typisch: null, antwort_ms_max: null, akku_min: null })];
  const sm = S.kstSumme(fl)["KASSE-01"];
  assert.deepEqual([sm.sek_verbunden, sm.sek_standby, sm.sek_weg, sm.abbrueche, sm.standby_wechsel, sm.antwort_ms_typisch, sm.antwort_ms_max, sm.akku_min], [400, 200, 300, 1, 1, 200, 400, 79], "Summe je Kasse wie der Mini-PC");
  const ax = S.kstAchse(fl, { "KASSE-01": ["2026-12-05T11:20:00Z"] });
  assert.deepEqual([new Date(ax.von).toISOString(), new Date(ax.bis).toISOString()], ["2026-12-05T10:00:00.000Z", "2026-12-05T12:00:00.000Z"], "Achse in vollen Stunden, Buchungen eingeschlossen");
  assert.equal(S.kstAchse([], {}), null, "ohne Werte keine Achse");
  const svg = S.kstLeisteSvg(fl, ["2026-12-05T10:01:00Z"], ax) + S.kstAntwortSvg(fl, ax, { gutMs: 200, gelbMs: 1000, rotMs: 3000 }) + S.kstAkkuSvg(fl, ax);
  assert.ok(!/NaN|undefined|Infinity/.test(svg), "Grafiken ohne NaN");
  assert.ok(/fill="#dc3c3d"/.test(svg) && /fill="#9a9a9a"/.test(svg) && /fill="#0aac23"/.test(svg), "Tagesleiste: weg rot, Standby grau, verbunden grün");
  assert.ok((svg.match(/<path d="M/g) || []).length >= 1 && /M[^"]*L[^"]*"/.test(svg), "Antwortzeit als Linie, Lücke bleibt Lücke");
  assert.ok(/Akku unbekannt/.test(S.kstAkkuSvg([f(0, { akku_min: null })], ax)), "Akku unbekannt steht da");
  assert.ok(/keine Antwortzeit gemessen/.test(S.kstAntwortSvg([f(0, { antwort_ms_typisch: null, antwort_ms_max: null })], ax, { gutMs: 200, gelbMs: 1000, rotMs: 3000 })), "ohne Messung keine erfundene Linie");
  assert.equal(S.kstTagPlus("2026-12-31", 1), "2027-01-01"); assert.equal(S.kstTagPlus("2026-03-01", -1), "2026-02-28");
  S.KST.daten = { heute: "2026-12-05", tag: "2026-12-05", fehlt: "statistik_noch_nicht_eingerichtet", fenster: [], tage: [], buchungen: {} };
  assert.ok(/noch nicht eingerichtet/.test(S.kstHtml()), "fehlende Migration sichtbar, kein leerer „alles gut“-Bildschirm");
  S.KST.daten = { heute: "2026-12-05", tag: "2026-12-05", schwellen: { gutMs: 200, gelbMs: 1000, rotMs: 3000 }, fenster: fl, tage: [{ kasse: "KASSE-01", tag: "2026-12-04", sek_verbunden: 100, sek_standby: 0, sek_weg: 0 }], buchungen: {}, stand_zeit: new Date(Date.now() - 40 * 60000).toISOString() };
  const h = S.kstHtml();
  assert.ok(/veraltet/.test(h), "heute und Stand älter als 15 Min. → veraltet markiert");
  assert.ok(/<table>/.test(h) && /Markttage im Vergleich/.test(h) && /04\.12\.2026/.test(h), "Tabellenansicht und Markttage");
  assert.ok(/class="ks-leg"/.test(h) && /keine Daten/.test(h), "Legende – Farbe nie allein");
  assert.ok(/KL\.reiter === "statistik"\) \{ if \(!document\.hidden && !ruht\(\) && Date\.now\(\) - KST\.geholt > KST_TAKT_MS\) kstLaden\(\); return; \}/.test(teil), "Statistik-Reiter: keine Live-Abrufe, Statistik höchstens alle 5 Min.");
  assert.ok(/api\("kassen_statistik"/.test(teil) && /data-klreiter/.test(teil), "Reiter und Abruf eingebunden");
  console.log("kassen-statistik: ok");
}

// KICC-F-118 KC-CLUB-KASSEN-AUSLASTUNG (12.12.2026): Buchungen je 5 Min. im Antwortzeit-Diagramm, langsame Momente, Tages-Fazit als Ampel
{
  const fs_ = fall("kassen_statistik");
  assert.ok(/const KST_FENSTER_BUCHUNGEN = ",buchungen";/.test(server) && /fensterLesen\(KST_FENSTER_SPALTEN \+ KST_FENSTER_BUCHUNGEN\)/.test(fs_), "Server liest die Buchungszahl je Fenster mit");
  assert.ok(/if \(f\.error\) f = await fensterLesen\(KST_FENSTER_SPALTEN\);/.test(fs_), "Spalte fehlt noch → ohne sie lesen (Buchungen unbekannt), Statistik bleibt sichtbar");
  assert.ok(!/due|isPayout|operator|bon/.test(fs_), "weiterhin keine Beträge, Bons oder Namen");
  const block = teil.slice(teil.indexOf("// ==== 4.14.0 KC-CLUB-KASSEN-STATISTIK"), teil.indexOf("async function kstLaden"));
  const S = new Function("esc", "api", teil.slice(0, teil.indexOf("function klZeileHtml")) + block
    + "; return { kstFazit, kstFazitHtml, kstLangsamHtml, kstAntwortSvg, kstAchse, kstVielGrenze, kstBuchMax, kstHtml, KST };")(esc, async () => ({}));
  const sw = { gutMs: 200, gelbMs: 1000, rotMs: 3000 };
  // Beispiel 11.12.2026 (Berlin = UTC+1): Spitzen 90 s um 12 Uhr und 105 s um 17 Uhr bei wenig Betrieb; 18–19 Uhr unter 2,2 s bei bis zu 67 Buchungen/Std.
  const w = (kasse, utc, x = {}) => ({ kasse, fenster_start: `2026-12-11T${utc}:00.000Z`, lebenszeichen: 20, antwort_ms_typisch: 180, antwort_ms_max: 600, antwort_anzahl: 19,
    sek_verbunden: 300, sek_standby: 0, sek_weg: 0, abbrueche: 0, standby_wechsel: 0, akku_min: 70, buchungen: 1, ...x });
  const haupt = ["17:00", "17:05", "17:10", "17:15", "17:20", "17:25", "17:30", "17:35", "17:40", "17:45", "17:50", "17:55"].map((u, i) => w("KASSE-01", u, { antwort_ms_max: 1400 + i * 60, buchungen: i % 2 ? 6 : 5 }));
  const tag11 = [w("KASSE-01", "11:00", { antwort_ms_max: 90000, buchungen: 1 }), w("KASSE-02", "16:00", { antwort_ms_max: 105000, buchungen: 2 }), ...haupt];
  assert.equal(haupt.reduce((n, f) => n + f.buchungen, 0), 66, "Hauptbetrieb wie am 11.12. (rund 67 Buchungen je Stunde und Kasse)");
  assert.equal(S.kstVielGrenze(tag11), 3, "viel Betrieb = mind. halb so viel wie das stärkste Fenster (6 → 3)");
  const fz = S.kstFazit(tag11, sw);
  assert.equal(fz.stufe, "technik", "langsam ohne viel Betrieb → rot");
  assert.ok(/langsam ohne viel Betrieb → WLAN oder Mini-PC prüfen/.test(fz.text) && /2 langsame Momente bei wenig Betrieb/.test(fz.detail), fz.detail);
  const liste = S.kstLangsamHtml(tag11, sw);
  assert.ok(/data-kslangsam="2"/.test(liste), "genau die zwei Spitzen ab 3 s stehen in der Liste – der Hauptbetrieb unter 2,2 s nicht");
  assert.ok(/12:00–12:05<\/td><td>Kasse 1<\/td><td>❌ 90 s/.test(liste) && /17:00–17:05<\/td><td>Kasse 2<\/td><td>❌ 105 s/.test(liste), "Uhrzeit (Berlin), Kasse, Spitze");
  assert.ok(/<td>1<\/td>\s*<td>wenig<\/td>/.test(liste) && /<td>2<\/td>\s*<td>wenig<\/td>/.test(liste), "Zahl der Buchungen und Betrieb je Fenster");
  const nurHaupt = S.kstFazit(haupt.map((f, i) => (i === 3 ? { ...f, antwort_ms_max: 4200 } : f)), sw);
  assert.equal(nurHaupt.stufe, "last", "langsam nur bei viel Betrieb → gelb „Auslastung“"); assert.ok(/langsam bei viel Betrieb → Auslastung/.test(nurHaupt.text));
  const wegRuhig = S.kstFazit([...haupt, w("KASSE-02", "15:00", { antwort_ms_max: null, antwort_ms_typisch: null, sek_verbunden: 120, sek_weg: 180, abbrueche: 1, buchungen: 0 })], sw);
  assert.equal(wegRuhig.stufe, "technik", "Zeit „weg“ ohne Betrieb zählt als langsamer Moment");
  const gut = S.kstFazit(haupt, sw);
  assert.ok(gut.stufe === "gut" && gut.text === "schnell auch bei Stoßbetrieb" && /bis zu 6 Buchungen/.test(gut.detail), JSON.stringify(gut));
  assert.ok(/schnell – an diesem Tag ohne Stoßbetrieb/.test(S.kstFazit([w("KASSE-01", "10:00", { buchungen: 0 })], sw).text), "ruhiger Tag: schnell, aber ehrlich ohne Stoßbetrieb");
  // Regel 11: unbekannt ist nie grün
  const ohneZahl = haupt.map((f) => ({ ...f, buchungen: null }));
  assert.equal(S.kstFazit(ohneZahl, sw).stufe, "unbekannt", "ohne Buchungszahl (alter Mini-PC) → grau, nie grün");
  assert.equal(S.kstFazit(haupt.map(({ buchungen, ...f }) => f), sw).stufe, "unbekannt", "Feld fehlt ganz → grau");
  assert.equal(S.kstFazit(haupt.map((f) => ({ ...f, antwort_ms_max: null })), sw).stufe, "unbekannt", "ohne Antwortzeit → grau");
  assert.equal(S.kstFazit([], sw).stufe, "unbekannt", "ohne Werte → grau");
  assert.ok(/❔ unbekannt/.test(S.kstLangsamHtml(ohneZahl.map((f, i) => (i ? f : { ...f, antwort_ms_max: 5000 })), sw)), "Liste: unbekannte Buchungszahl steht als „unbekannt“ da, nicht als 0");
  assert.ok(/⚪/.test(S.kstFazitHtml(S.kstFazit(ohneZahl, sw))) && !/🟢/.test(S.kstFazitHtml(S.kstFazit(ohneZahl, sw))), "Ampel grau mit Symbol, nicht nur Farbe");
  assert.ok(/Keine langsamen Momente gemessen/.test(S.kstLangsamHtml(haupt, sw)));
  // Balken im selben Zeitdiagramm wie die Antwortzeit, alle Kassen gleich skaliert
  const ax = S.kstAchse(tag11, {});
  const svg = S.kstAntwortSvg(haupt, ax, sw, S.kstBuchMax(tag11));
  assert.equal((svg.match(/fill-opacity="\.16"/g) || []).length, 12, "je Fenster mit Buchungen ein Balken");
  assert.ok(/<title>18:00–18:05 · 5 Buchungen<\/title>/.test(svg) && /höchstens 6\)/.test(svg) && !/NaN|undefined|Infinity/.test(svg), "Balken mit Anzahl (nur Zahl) und Maßstab");
  assert.ok(/Buchungszahl unbekannt/.test(S.kstAntwortSvg(ohneZahl, ax, sw, null)) && !/fill-opacity="\.16"/.test(S.kstAntwortSvg(ohneZahl, ax, sw, null)), "unbekannt: kein Balken, Hinweis");
  S.KST.daten = { heute: "2026-12-12", tag: "2026-12-11", schwellen: sw, fenster: tag11, tage: [], buchungen: {}, stand_zeit: new Date().toISOString() };
  const h = S.kstHtml();
  assert.ok(h.indexOf('data-ksfazit="technik"') > 0 && h.indexOf('data-ksfazit') < h.indexOf("Überblick"), "Tages-Fazit oben über dem Überblick");
  assert.ok(/Langsame Momente/.test(h) && /Buchungen \(Balken je 5 Min\.\)/.test(h), "Liste und Balken eingebunden");
  assert.ok(!/€|EUR/.test(h), "keine Beträge");
  console.log("kassen-auslastung: ok");
}

// ---------- 4.19.0 KC-CLUB-KASSEN-ARTFILTER (Wunsch Hansi 06.12.2026): Art-Chips, Bediener, Zahlweg, Helfer/Personal-Summen, Auffällig mit Unterarten
{
  const A = new Function("esc", teil.slice(0, teil.indexOf("function klZeileHtml")) + "; return { klArtGruppe, klAuffGruende, klArtFilter, klListenSumme, klZaehlen, klSummenSicht, klAuffaellig, KL_AUFF_GRENZEN };")(esc);
  // 1. Art jeder Meldung an einer Stelle; Unbekanntes nie Verkauf
  const g = (e) => A.klArtGruppe(e);
  assert.equal(g({ art: "sale", sorte: "verkauf" }), "verkauf");
  assert.equal(g({ art: "sale", sorte: "pfand", methode: "cash-button-payout" }), "pfand");
  assert.equal(g({ art: "sale", sorte: "verkauf", typ: "helfer" }), "helfer"); assert.equal(g({ art: "sale", sorte: "verkauf", methode: "internal-helfer" }), "helfer");
  assert.equal(g({ art: "sale", sorte: "verkauf", typ: "personal" }), "personal"); assert.equal(g({ art: "sale", sorte: "verkauf", methode: "internal-personal" }), "personal");
  assert.equal(g({ art: "sale", sorte: "storno" }), "storno"); assert.equal(g({ art: "sale", sorte: "reklamation" }), "storno"); assert.equal(g({ art: "sale", storno: true }), "storno");
  assert.equal(g({ art: "staff" }), "staff");
  for (const a of ["connection_lost", "connection_regained", "screen_off", "screen_on", "kasse_start", "abschluss_status", "sold_out_changed"]) assert.equal(g({ art: a }), "technik", a);
  assert.equal(g({ art: "etwas_neues" }), "unbekannt", "unbekannte Art nie Verkauf (Regel 11)");
  // 2./3. Filter: Verkauf ohne Helfer/Personal/Pfand/Storno; ODER zwischen Chips, UND mit Bediener/Zahlweg
  const t0 = Date.parse("2026-12-06T15:00:00Z"), um = (min) => new Date(t0 + min * 60000).toISOString();
  const L = [
    { art: "sale", kasse: "KASSE-01", bediener: "Team", sorte: "verkauf", betrag: 13, methode: "cash-button-direct", zeit: um(0) },
    { art: "sale", kasse: "KASSE-02", bediener: "Maus", sorte: "verkauf", typ: "helfer", betrag: 4.5, methode: "internal-helfer", zeit: um(1) },
    { art: "sale", kasse: "KASSE-02", bediener: "Maus", sorte: "pfand", betrag: -4, methode: "cash-button-payout", zeit: um(2) },
    { art: "sale", kasse: "KASSE-01", bediener: "Team", sorte: "verkauf", typ: "personal", betrag: 3, methode: "internal-personal", zeit: um(3) },
    { art: "sale", kasse: "KASSE-01", bediener: "Team", sorte: "storno", betrag: -7, zeit: um(4) },
    { art: "staff", kasse: "KASSE-01", bediener: "Team", zeit: um(5) },
  ];
  const leer = new Map(), F = (x) => ({ arten: new Set(), auffArt: "", bediener: "", zahlweg: "", ...x });
  assert.equal(A.klArtFilter(L, F({}), leer).length, 6, "ohne Filter alles");
  assert.deepEqual(A.klArtFilter(L, F({ arten: new Set(["verkauf"]) }), leer).map((e) => e.betrag), [13], "Verkauf nur echte Verkäufe");
  assert.deepEqual(A.klArtFilter(L, F({ arten: new Set(["helfer", "personal"]) }), leer).map((e) => e.betrag), [4.5, 3], "ODER zwischen Chips");
  assert.deepEqual(A.klArtFilter(L, F({ arten: new Set(["helfer", "personal", "pfand"]), bediener: "Maus" }), leer).map((e) => e.betrag), [4.5, -4], "UND mit Bediener");
  assert.deepEqual(A.klArtFilter(L, F({ zahlweg: "bar ausgezahlt" }), leer).map((e) => e.betrag), [-4], "Zahlweg nach lesbarem Namen");
  assert.deepEqual(A.klListenSumme(A.klArtFilter(L, F({ bediener: "Team" }), leer)), { n: 3, b: 9 }, "Summe der gezeigten Buchungen (ohne Kommen/Gehen)");
  // 4. Helfer/Personal eigene Summe; Umsatz und Verkäufe wie bisher
  const sm = {}; for (const e of L) A.klZaehlen(sm, e);
  assert.deepEqual([sm["KASSE-01"].umsatz, sm["KASSE-01"].verkaeufe, sm["KASSE-01"].personal, sm["KASSE-01"].personalSumme, sm["KASSE-01"].helfer], [9, 2, 1, 3, 0]);
  assert.deepEqual([sm["KASSE-02"].umsatz, sm["KASSE-02"].verkaeufe, sm["KASSE-02"].helfer, sm["KASSE-02"].helferSumme, sm["KASSE-02"].pfandSumme], [4.5, 1, 1, 4.5, -4]);
  const ges = A.klSummenSicht(sm, "").ges; assert.deepEqual([ges.u, ges.v, ges.h, ges.hs, ges.pe, ges.pes], [13.5, 3, 1, 4.5, 1, 3], "Gesamt mit Helfer- und Personalsumme");
  const alt = { "KASSE-01": { umsatz: 5, verkaeufe: 1, storno: 0, pfand: 0, pfandSumme: 0, weg: 0, wegZuletzt: null, letzte: null } }; // Server noch ohne Helferfelder
  A.klZaehlen(alt, { art: "sale", kasse: "KASSE-01", sorte: "verkauf", typ: "helfer", betrag: 2, zeit: um(9) });
  assert.deepEqual([alt["KASSE-01"].helfer, alt["KASSE-01"].helferSumme], [1, 2], "ältere Summen ohne Helferfelder rechnen weiter");
  assert.deepEqual(A.klSummenSicht(alt, "").ges.pe, 0);
  // 6. Auffällig: bisherige Regeln unverändert, neue Unterarten an den Schwellen
  const gr = (liste) => A.klAuffGruende(liste);
  for (const e of [{ art: "sale", sorte: "storno" }, { art: "connection_lost" }, { art: "abschluss_status", status: "noch_nicht_gemacht" }, { art: "sale", meldung: "x", sorte: "verkauf" }, { art: "etwas_neues" }, { art: "sale", sorte: "verkauf" }, { art: "sale", sorte: "pfand" }])
    assert.equal(gr([e]).has(e), A.klAuffaellig(e), "bisherige Regel gleich: " + JSON.stringify(e));
  const b1 = { art: "sale", sorte: "verkauf", betrag: 99.99, zeit: um(0) }, b2 = { art: "sale", sorte: "verkauf", betrag: 100, zeit: um(0) }, b3 = { art: "sale", sorte: "pfand", betrag: -120, zeit: um(0) };
  const gb = gr([b1, b2, b3]); assert.ok(!gb.has(b1) && gb.get(b2).includes("betrag") && gb.get(b3).includes("betrag"), "Betrag ab 100 € (auch Auszahlung)");
  const pf = (k, min) => ({ art: "sale", kasse: k, sorte: "pfand", betrag: -2, zeit: um(min) });
  const vier = [0, 2, 4, 6].map((m) => pf("KASSE-02", m)); assert.equal(gr(vier).size, 0, "4 Pfand in 10 Min. nicht auffällig");
  const fuenf = [...vier, pf("KASSE-02", 10)]; assert.equal([...gr(fuenf).values()].filter((l) => l.includes("pfandviel")).length, 5, "5 Pfand in 10 Min. auffällig");
  const verteilt = [0, 11, 22, 33, 44].map((m) => pf("KASSE-02", m)); assert.equal(gr(verteilt).size, 0, "verteilt über den Tag nicht auffällig");
  const zweiKassen = [0, 1, 2].map((m) => pf("KASSE-01", m)).concat([3, 4].map((m) => pf("KASSE-02", m))); assert.equal(gr(zweiKassen).size, 0, "Häufung je Kasse");
  const it = (b, min, typ = "helfer") => ({ art: "sale", kasse: "KASSE-01", bediener: b, sorte: "verkauf", typ, betrag: 4, zeit: um(min) });
  assert.equal(gr([it("Maus", 0), it("Maus", 10)]).size, 0); assert.equal(gr([it("Maus", 0), it("Maus", 10, "personal"), it("Maus", 30)]).size, 3, "3 Helfer/Personal in 30 Min. je Bediener");
  assert.equal(gr([it("Maus", 0), it("Team", 10), it("Maus", 31)]).size, 0, "anderer Bediener oder später als 30 Min. nicht");
  const auffF = A.klArtFilter(fuenf.concat([b2]), F({ arten: new Set(["auff"]), auffArt: "betrag" }), gr(fuenf.concat([b2])));
  assert.deepEqual(auffF, [b2], "Unterart filtert nur ihren Grund");
  // Anzeige: Chips wischbar in einer Zeile, Kasse/Bediener antippen, Zurücksetzen, Summenhinweis ehrlich
  assert.ok(/\.kl-chips\{display:flex;gap:6px;overflow-x:auto;flex-wrap:nowrap/.test(teil), "Chips in einer wischbaren Zeile");
  assert.ok(/data-klsetkasse/.test(teil) && /data-klsetbed/.test(teil) && /data-klreset/.test(teil) && /data-klauff/.test(teil), "Antippen, Zurücksetzen, Unterarten eingebunden");
  assert.ok(/aus den geladenen, neuesten Meldungen/.test(teil), "Summe der Liste ist als Auszug markiert, wenn nicht alles geladen ist");
  assert.ok(/KL\.arten = new Set\(\); KL\.auffArt = ""; KL\.bediener = ""; KL\.zahlweg = "";/.test(teil), "beim Öffnen alles zurückgesetzt");
  // Server: Summen bekommen den Typ mit (für Helfer/Personal)
  assert.ok(/typ: z\.art === "sale" \? txt\(z\.typ, 20\) \|\| null : null, zeit: z\.zeitpunkt/.test(server), "Server zählt Helfer/Personal");
}
console.log("kassen-artfilter: ok");

// 4.29.0 KC-CLUB-KASSEN-ABSCHLUSS (Wunsch Hansi 07.12.2026 „Tagesabschluss an Kasse 1 usw. durchgeführt – in der Auflistung anzeigen“)
{
  // Server: aus dem Spiegel nur fertige Abschlüsse, nur Kasse/Markttag/Uhrzeit/Bediener – keine Beträge
  const abCode = server.slice(server.indexOf("const KL_ABSCHLUSS = {"), server.indexOf("// 4.30.0 KC-CLUB-KASSEN-BARGELD"))
    .replace(/\(inhalt: any\)/, "(inhalt)").replace(/const l: any\[\] =/, "const l =").replace(/const aus: \{[^}]*\}\[\] =/, "const aus =");
  const klAbschluesse = new Function("txt", abCode + "; return klAbschluesse;")((v, m) => String(v ?? "").trim().slice(0, m));
  const spiegel = { abschluesse: [
    { registerId: "KASSE-01", businessDate: "2026-12-06", createdAt: "2026-12-06T19:20:06.637Z", status: "fertig", operator: "Maja", cashSales: 1802.5, expectedCash: 2360 },
    { registerId: "KASSE-02", businessDate: "2026-12-06", createdAt: "2026-12-06T19:21:13.315Z", status: "fertig", operator: "Puhbär", cashSales: 1839 },
    { registerId: "KASSE-03", businessDate: "2026-12-06", createdAt: "2026-12-06T19:30:00.000Z", status: "entwurf" },
    { registerId: "KASSE-01", businessDate: "06.12.2026", createdAt: "2026-12-06T19:20:06.637Z" },
    { registerId: "", businessDate: "2026-12-06", createdAt: "2026-12-06T19:20:06.637Z" },
    { registerId: "KASSE-01", businessDate: "2026-12-06", createdAt: "kaputt" }, null, "x"] };
  const ab = klAbschluesse(spiegel);
  assert.deepEqual(ab, [
    { kasse: "KASSE-02", tag: "2026-12-06", um: "2026-12-06T19:21:13.315Z", bediener: "Puhbär" },
    { kasse: "KASSE-01", tag: "2026-12-06", um: "2026-12-06T19:20:06.637Z", bediener: "Maja" }], "nur fertige, gültige; neueste zuerst");
  assert.ok(ab.every((a) => Object.keys(a).sort().join() === "bediener,kasse,tag,um"), "keine Beträge an die App");
  assert.deepEqual(klAbschluesse(undefined), [], "leerer/fehlender Inhalt → leere Liste");
  const klf = fall("kassen_live");
  assert.ok(/abschluesse: abZeile \? klAbschluesse\(abZeile\.inhalt\) : null/.test(klf), "Spiegel fehlt → null (unbekannt), nie leere Liste");
  assert.ok((klf.match(/\.in\("pfad", /g) || []).length === 2 && !/eq\("pfad", "\/abschluesse\/liste"\)/.test(klf), "eine Spiegel-Abfrage für Übersicht und Abschlüsse");
  assert.ok(/mitAbschluss \? \["\/kassen-verbindungen", KL_ABSCHLUSS\.pfad(, KL_BARGELD\.pfad)?(, KL_WECHSELGELD\.pfad)?\] : \["\/kassen-verbindungen"\]/.test(klf), "Folgeabruf: Abschlüsse nur auf Wunsch");
  assert.ok(!/\.(insert|update|upsert|delete)\(/.test(klf), "kassen_live schreibt weiterhin nichts");

  // App: Kachel-Text, Gesamt, Liste
  const A = new Function("esc", teil.slice(0, teil.indexOf("function klHtml")) + "; return { klAbschlussText, klAbschlussGesamt, klAbschlussZeilen, klMitAbschluessen, klArtGruppe, klZeileHtml, klAuffaellig };")((x) => String(x));
  const heute = { von: "2026-12-06", bis: "2026-12-06" }, morgen = { von: "2026-12-07", bis: "2026-12-07" }, woche = { von: "2026-12-01", bis: "2026-12-07" };
  assert.match(A.klAbschlussText(ab, heute, "KASSE-01"), /^📒 Tagesabschluss ✓ \d\d:\d\d \(Maja\)$/, "fertig mit Uhrzeit und Bediener");
  assert.equal(A.klAbschlussText(ab, morgen, "KASSE-01"), "📒 Tagesabschluss noch nicht gemacht", "anderer Markttag → noch nicht gemacht");
  assert.equal(A.klAbschlussText(null, heute, "KASSE-01"), "📒 Tagesabschluss: unbekannt", "Spiegel fehlt → unbekannt, nie „nicht gemacht“ (Regel 11)");
  assert.equal(A.klAbschlussText(undefined, heute, "KASSE-01"), "", "älterer Server → nichts behaupten");
  assert.equal(A.klAbschlussText(ab, woche, "KASSE-02"), "📒 1 Tagesabschluss", "mehrere Tage → Anzahl");
  const nachMitternacht = [{ kasse: "KASSE-01", tag: "2026-12-06", um: "2026-12-06T23:40:00.000Z", bediener: null }];
  assert.match(A.klAbschlussText(nachMitternacht, heute, "KASSE-01"), /✓/, "Abschluss nach Mitternacht zählt zum Markttag");
  assert.equal(A.klAbschlussText(nachMitternacht, morgen, "KASSE-01"), "📒 Tagesabschluss noch nicht gemacht", "… nicht zum Kalendertag der Uhrzeit");
  assert.equal(A.klAbschlussGesamt(ab, heute, ["KASSE-01", "KASSE-02", "KASSE-03"]), "📒 2 von 3 Kassen abgeschlossen");
  assert.equal(A.klAbschlussGesamt(null, heute, ["KASSE-01"]), "📒 Tagesabschluss: unbekannt");
  assert.equal(A.klAbschlussGesamt(ab, woche, ["KASSE-01"]), "", "über mehrere Tage keine Gesamtzeile");
  const zeilen = A.klAbschlussZeilen(ab, heute, "");
  assert.equal(zeilen.length, 2); assert.ok(zeilen.every((z) => z.art === "abschluss_status" && z.status === "fertig"), "als Meldung „abschluss_status fertig“");
  assert.equal(A.klAbschlussZeilen(ab, heute, "KASSE-02").length, 1, "Kassen-Filter gilt");
  assert.equal(A.klAbschlussZeilen(null, heute, "").length, 0, "unbekannt → keine erfundene Meldung");
  assert.equal(A.klArtGruppe(zeilen[0]), "abschluss", "eigener Chip „📒 Abschluss“");
  assert.equal(A.klArtGruppe({ art: "abschluss_status", status: "noch_nicht_gemacht" }), "technik", "Meldung der Kasse bleibt wie bisher");
  assert.ok(!A.klAuffaellig(zeilen[0]), "fertiger Abschluss ist nicht auffällig");
  assert.match(A.klZeileHtml(zeilen[0], false, []), /Tagesabschluss gemacht/);
  const liste = [{ id: 1, zeit: "2026-12-06T19:00:00.000Z" }, { id: 2, zeit: "2026-12-06T19:25:00.000Z" }, { id: 3, zeit: "2026-12-06T19:10:00.000Z" }];
  const gemischt = A.klMitAbschluessen(liste, zeilen);
  assert.deepEqual(gemischt.filter((e) => typeof e.id === "number").map((e) => e.id), [1, 2, 3], "Reihenfolge der übrigen Meldungen bleibt");
  assert.equal(gemischt.length, 5);
  const geordnet = A.klMitAbschluessen([{ id: 1, zeit: "2026-12-06T19:00:00.000Z" }, { id: 2, zeit: "2026-12-06T19:25:00.000Z" }], zeilen);
  assert.deepEqual(geordnet.map((e) => (typeof e.id === "number" ? e.id : e.kasse)), [1, "KASSE-01", "KASSE-02", 2], "Abschlüsse nach Uhrzeit einsortiert");
  assert.ok(/abschluss: 1/.test(teil) && /KL_ABSCHLUSS_TAKT_MS = 60000/.test(teil), "Folgeabruf holt Abschlüsse höchstens jede Minute");
}
console.log("kassen-abschluss: ok");

// 4.30.0 KC-CLUB-KASSEN-BARGELD (Wunsch Hansi 07.12.2026 „Entnahme, Trinkgeld etc. auch anzeigen, dann brauche ich nicht auf den Tagesabschluss warten“)
{
  const bgCode = server.slice(server.indexOf("const KL_BARGELD = {"), server.indexOf("// Spiegelzeilen eines Abrufs"))
    .replace(/\(inhalt: any\)/, "(inhalt)").replace(/\(v: unknown\)/g, "(v)").replace(/\(v as number\)/g, "v")
    .replace(/const aus: Record<[^=]*> = \{\};/, "const aus = {};").replace(/as Record<string, any>/, "");
  const klBargeld = new Function("txt", bgCode + "; return klBargeld;")((v, m) => String(v ?? "").trim().slice(0, m));
  const tage = {};
  for (let i = 1; i <= 20; i++) tage[`2026-11-${String(i).padStart(2, "0")}`] = { "KASSE-01": { trinkgeld: 1, trinkgeldAnzahl: 1 } };
  tage["2026-12-07"] = { "KASSE-01": { entnahmen: 50.499999, entnahmenAnzahl: 2, trinkgeld: 28.5, trinkgeldAnzahl: 9, trinkgeldKasse: 27, registerName: "<b>x</b>", letzteUm: "2026-12-07T19:00:00Z", notiz: "GEHEIM" },
    "KASSE-02": { entnahmen: "100", entnahmenAnzahl: -3, trinkgeld: Infinity } };
  tage["kaputt"] = { "KASSE-01": { entnahmen: 5 } };
  const b = klBargeld({ markttag: "2026-12-07", tage });
  assert.deepEqual(b["2026-12-07"]["KASSE-01"], { entnahmen: 50.5, entnahmenAnzahl: 2, trinkgeld: 28.5, trinkgeldAnzahl: 9 }, "nur Summen und Anzahl, gerundet – nichts sonst");
  assert.deepEqual(b["2026-12-07"]["KASSE-02"], { entnahmen: 0, entnahmenAnzahl: 0, trinkgeld: 0, trinkgeldAnzahl: 0 }, "Unsinn → 0, nie Text");
  assert.ok(!JSON.stringify(b).includes("GEHEIM") && !JSON.stringify(b).includes("<b>") && !b.kaputt, "keine Notizen/Namen, ungültiger Tag fällt weg");
  assert.equal(Object.keys(b).length, 14, "höchstens 14 Tage (die neuesten)");
  assert.ok(b["2026-12-07"] && !b["2026-11-01"], "die neuesten Tage bleiben");
  assert.equal(klBargeld(null), null, "Spiegel leer → null (unbekannt)");
  assert.equal(klBargeld({ tage: [] }), null);
  const klf = fall("kassen_live");
  assert.ok(/bargeld: bgZeile \? klBargeld\(bgZeile\.inhalt\) : null/.test(klf), "Spiegel fehlt → null (unbekannt)");
  assert.ok((klf.match(/KL_BARGELD\.pfad/g) || []).length >= 4, "erster Abruf und Folgeabruf (mit Abschluss) lesen den Bargeld-Spiegel in derselben Abfrage");
  assert.ok((klf.match(/\.in\("pfad", /g) || []).length === 2, "keine zusätzliche Abfrage");

  // App: Kachel- und Gesamttext
  const kl = { tag: "2026-12-07" };
  const T = new Function("KL", "klEuro", teil.slice(teil.indexOf("const klAbschlImZeitraum"), teil.indexOf("function klAbschlussZeilen")) + teil.slice(teil.indexOf("function klBargeldSumme"), teil.indexOf("function klHtml")) + "; return { klBargeldText };")
    (kl, (x) => x.toLocaleString("de-DE", { style: "currency", currency: "EUR" }));
  const heute = { von: "2026-12-07", bis: "2026-12-07" }, gestern = { von: "2026-12-06", bis: "2026-12-06" }, alle = { schluessel: "alle" };
  assert.match(T.klBargeldText(b, heute, "KASSE-01"), /^💶 Entnahmen 50,50\s€ \(2×\) · Trinkgeld 28,50\s€$/, "Kachel je Kasse");
  assert.match(T.klBargeldText(b, heute, "kasse-01"), /50,50/, "Kassen-Kennung ohne Groß/Klein-Unterschied");
  assert.equal(T.klBargeldText(b, gestern, "KASSE-01"), "💶 Entnahmen keine · Trinkgeld keins", "Tag ohne Meldungen → keine/keins");
  assert.match(T.klBargeldText(b, heute, null), /Entnahmen 50,50\s€ \(2×\)/, "Gesamt über alle Kassen");
  assert.equal(T.klBargeldText(null, heute, "KASSE-01"), "💶 Entnahmen/Trinkgeld: unbekannt", "Spiegel fehlt → unbekannt (Regel 11)");
  assert.equal(T.klBargeldText(undefined, heute, "KASSE-01"), "", "älterer Server → nichts behaupten");
  assert.match(T.klBargeldText(b, alle, "KASSE-01"), /nur letzte 14 Tage$/, "langer Zeitraum: Hinweis auf 14 Tage");
  assert.ok(/kl-bargeld/.test(teil) && /hasOwnProperty\.call\(r, "bargeld"\)/.test(teil), "App zeigt und übernimmt „bargeld“");
}
console.log("kassen-bargeld: ok");

// 4.36.0 KC-CLUB-KASSEN-WECHSELGELD (Wunsch Hansi 09.12.2026 „In der Auflistung in Club App steht noch nix von Wechselgeld“)
{
  const wgCode = server.slice(server.indexOf("const KL_WECHSELGELD = {"), server.indexOf("// 4.13.0 KC-CLUB-KASSEN-FILTER"))
    .replace(/\(inhalt: any\)/, "(inhalt)").replace(/const l: any\[\] \| null =/, "const l =")
    .replace(/const aus: Record<[^=]*> = \{\}, gesehen = new Set<string>\(\);/, "const aus = {}, gesehen = new Set();");
  const klWechselgeld = new Function("txt", "berlinTag", wgCode + "; return klWechselgeld;")((v, m) => String(v ?? "").trim().slice(0, m),
    (d) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(d));
  const bst = [
    { amount: 535.5, registerId: "KASSE-01", transferId: "mb-1#KASSE-01", confirmedAt: "2026-12-09T20:37:09.967Z", businessDate: "2026-12-09", deviceInstanceId: "GEHEIM" },
    { amount: 535.5, registerId: "KASSE-02", transferId: "mb-1#KASSE-02", confirmedAt: "2026-12-09T20:42:06.830Z", businessDate: "2026-12-09" },
    { amount: 535.5, registerId: "KASSE-02", transferId: "mb-1#KASSE-02", confirmedAt: "2026-12-09T20:43:00.000Z", businessDate: "2026-12-09" }, // doppelt gemeldet
    { amount: "100", registerId: "kasse-01", eventId: "e-2", receivedAt: "2026-12-09T10:00:00Z", businessDate: "2026-12-09" },
    { amount: 520, registerId: "KASSE-01", transferId: "mb-0#KASSE-01", confirmedAt: "2026-12-08T23:30:00Z" }, // ohne Markttag: deutscher Tag der Bestätigung (09.12.)
    { amount: "x", registerId: "KASSE-01", transferId: "kaputt" }, { amount: 5, transferId: "ohne-kasse", businessDate: "2026-12-09" }, null,
  ];
  const w = klWechselgeld({ anzahl: 8, bestaetigungen: bst });
  assert.deepEqual(w["2026-12-09"]["KASSE-01"], { summe: 1155.5, anzahl: 3, zuletzt: "2026-12-09T20:37:09.967Z" }, "Summe je Kasse und Markttag, Groß/Klein egal, Tag ohne businessDate nach deutscher Zeit");
  assert.deepEqual(w["2026-12-09"]["KASSE-02"], { summe: 535.5, anzahl: 1, zuletzt: "2026-12-09T20:42:06.830Z" }, "gleiche Übergabe-ID zählt einmal");
  assert.ok(!JSON.stringify(w).includes("GEHEIM") && Object.keys(w).length === 1, "nur Zahlen; Unsinn fällt weg");
  assert.equal(klWechselgeld(null), null, "Spiegel leer → null (unbekannt)");
  assert.equal(klWechselgeld({ anzahl: 0 }), null);
  const viele = []; for (let i = 1; i <= 20; i++) viele.push({ amount: 1, registerId: "KASSE-01", transferId: "t" + i, businessDate: `2026-11-${String(i).padStart(2, "0")}` });
  assert.equal(Object.keys(klWechselgeld({ bestaetigungen: viele })).length, 14, "höchstens 14 Tage");
  const klf = fall("kassen_live");
  assert.ok((klf.match(/wechselgeld: wgZeile \? klWechselgeld\(wgZeile\.inhalt\) : null/g) || []).length === 2, "erster Abruf und Folgeabruf liefern „wechselgeld“, Spiegel fehlt → null");
  assert.ok((klf.match(/KL_WECHSELGELD\.pfad/g) || []).length >= 4, "in derselben Spiegel-Abfrage");
  assert.ok((klf.match(/\.in\("pfad", /g) || []).length === 2, "keine zusätzliche Abfrage");
  assert.ok(!/\.(insert|update|upsert|delete)\(/.test(klf), "nur lesen");

  // App: Kachel- und Gesamttext
  const kl = { tag: "2026-12-09" };
  const T = new Function("KL", "klEuro", "klUhr", teil.slice(teil.indexOf("const klAbschlImZeitraum"), teil.indexOf("function klAbschlussZeilen")) + teil.slice(teil.indexOf("function klWechselgeldSumme"), teil.indexOf("function klHtml")) + "; return { klWechselgeldText };")
    (kl, (x) => x.toLocaleString("de-DE", { style: "currency", currency: "EUR" }), (iso) => new Date(iso).toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", second: "2-digit" }));
  const heute = { von: "2026-12-09", bis: "2026-12-09" }, gestern = { von: "2026-12-08", bis: "2026-12-08" }, alle = { schluessel: "alle" };
  assert.match(T.klWechselgeldText(w, heute, "KASSE-02"), /^💰 Wechselgeld ✓ 535,50\s€ \(21:42\)$/, "Kachel je Kasse mit Uhrzeit");
  assert.match(T.klWechselgeldText(w, heute, "KASSE-01"), /^💰 Wechselgeld ✓ 1\.155,50\s€ \(3×, zuletzt 21:37\)$/, "mehrere Übergaben");
  assert.match(T.klWechselgeldText(w, heute, null), /^💰 Wechselgeld ✓ 1\.691,00\s€ \(4×, zuletzt 21:42\)$/, "Gesamt über alle Kassen");
  assert.equal(T.klWechselgeldText(w, gestern, "KASSE-01"), "💰 Wechselgeld noch nicht bestätigt", "Tag ohne Bestätigung");
  assert.equal(T.klWechselgeldText(null, heute, "KASSE-01"), "💰 Wechselgeld: unbekannt", "Spiegel fehlt → unbekannt (Regel 11), nie „nicht bestätigt“");
  assert.equal(T.klWechselgeldText(undefined, heute, "KASSE-01"), "", "älterer Server → nichts behaupten");
  assert.match(T.klWechselgeldText(w, alle, "KASSE-01"), /^💰 Wechselgeld ✓ 1\.155,50\s€ \(3×\) · nur letzte 14 Tage$/, "langer Zeitraum: ohne Uhrzeit, Hinweis 14 Tage");
  assert.ok(/klWechselgeldText\(KL\.wechselgeld, zr, k\)/.test(teil) && /klWechselgeldText\(KL\.wechselgeld, zr, null\)/.test(teil) && /hasOwnProperty\.call\(r, "wechselgeld"\)/.test(teil), "App zeigt (je Kasse und gesamt) und übernimmt „wechselgeld“");
}
console.log("kassen-wechselgeld: ok");
// ---------- 4.43.0 KC-CLUB-KASSEN-WECHSELGELD-WEG (Wunsch Hansi 10.12.2026 „in der Auflistung auch das Bestätigen bzw. den Empfang von Wechselgeld sehen“)
{
  // Server: Wechselgeld-Meldungen bekommen Betrag (Anteil der Kasse), Art und Übergabe ohne Kassen-Endung
  const kE = new Function("txt", "klSorte", ke.replace(/\(e: any\)/, "(e)").replace(/\(v: unknown\)/, "(v)") + "; return klEreignis;")((v, m) => String(v ?? "").slice(0, m), klSorte);
  const w = kE({ id: 7, art: "wechselgeld_geschickt", kasse: "KASSE-01", zeitpunkt: "2026-12-10T07:15:00Z", payload: { registerId: "KASSE-01", betrag: 560, art: "opening", transferId: "corr-1#KASSE-01", quelle: "mini-pc" } });
  assert.equal(w.betrag, 560); assert.equal(w.wgArt, "opening"); assert.equal(w.uebergabe, "corr-1"); assert.equal(w.kasse, "KASSE-01");
  assert.equal(kE({ id: 8, art: "wechselgeld_bestaetigt", kasse: "KASSE-01", payload: { betrag: "x" } }).betrag, null, "kein geratener Betrag");
  assert.equal(kE({ id: 9, art: "sale", payload: { due: 3, betrag: 99 } }).betrag, 3, "Verkauf unverändert");
  // App: eigene Gruppe „Wechselgeld“, bekannte Arten, nie Verkauf; Zeilentexte
  const A = new Function("esc", teil.slice(0, teil.indexOf("function klZeileHtml")) + "; return { klArtGruppe, klAuffGruende, klAuffaellig, klZaehlen, KL_ART };")(esc);
  for (const a of ["wechselgeld_geschickt", "wechselgeld_angezeigt", "wechselgeld_spaeter", "wechselgeld_bestaetigt"]) {
    assert.equal(A.klArtGruppe({ art: a }), "wechselgeld", a); assert.ok(A.KL_ART[a], a); assert.ok(!A.klAuffaellig({ art: a }), a + " allein nicht auffällig");
    assert.ok(teil.includes(`${a}: "`), "Zeilentext " + a);
  }
  assert.equal(A.klArtGruppe({ art: "wechselgeld_irgendwas" }), "unbekannt", "unbekannte Wechselgeld-Art bleibt unbekannt (Regel 11)");
  const s0 = A.klZaehlen({}, { art: "wechselgeld_bestaetigt", kasse: "KASSE-01", betrag: 560, sorte: null, zeit: new Date().toISOString() });
  assert.equal(s0["KASSE-01"].umsatz, 0, "Wechselgeld zählt nie als Umsatz");
  // Auffällig: geschickt und nach 30 min nicht bestätigt (dieselbe Kasse, dieselbe Übergabe)
  const vor = (min) => new Date(Date.now() - min * 60000).toISOString();
  const g1 = { art: "wechselgeld_geschickt", kasse: "KASSE-01", uebergabe: "u1", zeit: vor(45) }, g2 = { art: "wechselgeld_geschickt", kasse: "KASSE-02", uebergabe: "u1", zeit: vor(45) };
  const b2 = { art: "wechselgeld_bestaetigt", kasse: "KASSE-02", uebergabe: "u1", zeit: vor(40) }, gFrisch = { art: "wechselgeld_geschickt", kasse: "KASSE-03", uebergabe: "u1", zeit: vor(10) };
  const gr = A.klAuffGruende([gFrisch, b2, g2, g1]);
  assert.deepEqual(gr.get(g1), ["wechselgeld"], "Kasse 1 nach 45 min unbestätigt → auffällig");
  assert.ok(!gr.get(g2), "Kasse 2 bestätigt → nicht auffällig"); assert.ok(!gr.get(gFrisch), "erst 10 min → noch nicht auffällig");
  assert.ok(/\["wechselgeld", `💰 Wechselgeld nach \$\{KL_WG_OFFEN_MIN\} min nicht bestätigt`\]/.test(teil) && /"internviel", "wechselgeld"\]\.includes\(w\)/.test(teil), "Auffällig-Unterart und Hinweis unter der Zeile");
  assert.ok(/\["wechselgeld", "💰 Wechselgeld"\]/.test(teil), "Filter-Chip Wechselgeld");
}
console.log("kassen-wechselgeld-weg: ok");
// ---------- 4.43.0 KC-KASSE-NACHRICHT (Wunsch Hansi 10.12.2026 „Meldung an die Kassen senden … mit Bestätigungsbutton“)
{
  const kE = new Function("txt", "klSorte", ke.replace(/\(e: any\)/, "(e)").replace(/\(v: unknown\)/, "(v)") + "; return klEreignis;")((v, m) => String(v ?? "").slice(0, m), klSorte);
  const x = kE({ id: 9, art: "nachricht_bestaetigt", kasse: "KASSE-01", payload: { registerId: "KASSE-01", nachrichtId: "n-1", text: "Bitte ans Abmelden denken" } });
  assert.equal(x.text, "Bitte ans Abmelden denken"); assert.equal(x.nachricht, "n-1"); assert.equal(x.betrag, null);
  assert.equal(kE({ id: 10, art: "sale", payload: { due: 2, text: "x" } }).text, undefined, "Verkauf ohne Text");
  const A = new Function("esc", teil.slice(0, teil.indexOf("function klZeileHtml")) + "; return { klArtGruppe, klAuffaellig, KL_ART };")(esc);
  for (const a of ["nachricht_gesendet", "nachricht_angezeigt", "nachricht_bestaetigt"]) { assert.equal(A.klArtGruppe({ art: a }), "nachricht", a); assert.ok(!A.klAuffaellig({ art: a }), a); }
  assert.ok(A.klAuffaellig({ art: "nachricht_status" }), "„nicht möglich“ bleibt auffällig (unbekannt, Regel 11)");
  assert.ok(/KL_NACHR_TEXT\[e\.art\]\}\$\{e\.text \? `: „\$\{esc\(e\.text\)\}“`/.test(teil), "Text immer maskiert");
}
// Senden aus der Club App: nur Admin + Kassenwart, Server baut nur „nachricht:“, Menge begrenzt
{
  const darfCode = server.slice(server.indexOf("const klNachrichtDarf ="), server.indexOf("function klEreignis(")).replace(/\(ich: Ich\)/, "(ich)").replace(/\(a: string\)/, "(a)");
  const darf = new Function(darfCode + "; return klNachrichtDarf;")();
  assert.equal(darf(ich({ admin: true })), true, "Admin");
  assert.equal(darf(ich({ aemter: ["kassenwart"] })), true, "Kassenwart");
  assert.equal(darf(ich({ aemter: ["clubsprecher"] })), false, "Clubsprecher nicht (Antwort Hansi: nur Admin + Kassenwart)");
  assert.equal(darf(ich({ vorstand: true })), false, "Vorstand allein nicht");
  assert.equal(darf(ich({ admin: true, zugang: "tischgast" })), false, "Tischgast nie");
  const f = fall("kassen_nachricht");
  assert.ok(/if \(!klNachrichtDarf\(ich\)\) throw new Fehler\([^)]*403\)/.test(f), "Rechte zuerst");
  assert.ok(/befehl = "nachricht:" \+ JSON\.stringify\(zielAn \? \{ id, text, um, an: zielAn, von, bis: klNachrichtBis\(an\?\.tage\) \} : \{ id, text, um \}\)/.test(f) && /command: befehl/.test(f) && !/command: p\.|p\.command|p\.befehl/.test(f), "nur der selbst gebaute Nachricht-Befehl, nie ein Befehl aus der Eingabe");
  assert.ok(/pfad: "\/remote-command\/queue"/.test(f) && /\^KASSE-\\d\{1,3\}\$/.test(f), "nur Fernbefehl-Weg, nur echte Kassen");
  assert.ok(/KL_NACHRICHT\.proZehnMin/.test(f) && /429/.test(f), "Menge begrenzt");
  assert.ok(/protokoll\(ich\.person_id, "kassen_nachricht"/.test(f), "protokolliert");
  assert.ok(/nachricht_darf: klNachrichtDarf\(ich\)/.test(fall("kassen_live")), "App erfährt, ob sie senden darf");
  const N = new Function("esc", "klKasseName", "KL", teil.slice(teil.indexOf("const KL_NACHR_VORLAGEN"), teil.indexOf("function klNachrBinden")) + "; return klNachrichtHtml;")(esc, (k) => k, {});
  assert.equal(N({ nachricht_darf: false, kassen: [] }), "", "ohne Recht kein Knopf");
  const h = N({ nachricht_darf: true, kassen: [{ kasse: "KASSE-01", gekoppelt: true }, { kasse: "KASSE-03", gekoppelt: false }] });
  assert.ok(h.includes("Bitte ans Abmelden denken") && h.includes('value="KASSE-01"') && !h.includes('value="KASSE-03"') && h.includes("data-klnsenden"), "Vorlagen, nur gekoppelte Kassen");
}
console.log("kassen-nachricht: ok");
// 4.47.0 KC-KASSE-MITGLIEDER-NACHRICHT: an Mitglieder beim Anmelden an der Kasse – Empfänger wie beim Chat, zur Kasse nur Mitgliedsnummern, Protokoll ohne Text
{
  const f = fall("kassen_nachricht");
  assert.ok(f.indexOf("klNachrichtDarf(ich)") < f.indexOf("klNachrichtEmpfaenger("), "Rechte vor dem Auflösen der Empfänger");
  assert.ok(/const kasse = an \? "" :/.test(f), "persönlich: immer an alle gekoppelten Kassen");
  assert.ok(/select\("person_id,mitgliedsnummer"\)/.test(f) && /\^KC-\\d\{3,5\}\$/.test(f) && /zielAn = \{ nr \}/.test(f), "zur Kasse nur geprüfte Mitgliedsnummern");
  assert.ok(/zielAn = \{ alle: true \}/.test(f) && /an\.alle === true/.test(f), "alle nur bei ausdrücklichem true");
  assert.ok(/409/.test(f) && /ohneNummer/.test(f), "ohne Mitgliedsnummer: gezählt, keiner erreichbar → 409");
  assert.ok(/zielAn \? \{ kassen: ziele, persoenlich: true, empfaenger: [^}]*\} : \{ kassen: ziele, text \}/.test(f), "Protokoll: persönlich ohne Text");
  assert.ok(/von = \([^;]*"Kassenwart" : "Clubleitung"/.test(f), "Absender an der Kasse nur als Rolle, nie Klarname");
  const emp = server.slice(server.indexOf("async function klNachrichtEmpfaenger("), server.indexOf("function klNachrichtBis("));
  assert.ok(emp.includes("empfaengerAufloesen(ich,") && emp.includes("zielPersonen(ich,") && emp.includes('from("kc_dp_plan_published")') && emp.includes('.eq("work_date", berlinTag(new Date()))'), "Empfänger: Chat-Regeln, Gruppe nur als Teilnehmer, Dienst heute");
  assert.ok(!/kc_communication_messages/.test(emp), "nie Nachrichteninhalte (AGENTS Regel 19)");
  // 4.52.0 KC-KASSE-MITGLIEDER-NACHRICHT-SELBST: der Absender bekommt sie, wenn er gewählt ist (Chat-Regeln nehmen ihn heraus)
  {
    const leer = { from: () => ({ select: () => ({ eq: () => ({ eq: () => ({ eq: () => ({ limit: async () => ({ data: [] }) }) }) }) }) }) };
    const E = new Function("empfaengerAufloesen", "zielPersonen", "db", "ORG", "berlinTag", "txt",
      emp.replace(/\(ich: Ich, an: any\): Promise<string\[\]>/, "(ich, an)").replace(/\(a: unknown\)/g, "(a)").replace(/ as any\[\]/g, "").replace(/new Set<string>/g, "new Set") + "; return klNachrichtEmpfaenger;")(
      async () => [], async () => [], leer, "org", () => "2026-12-12", (v, m) => String(v ?? "").slice(0, m));
    const ich = { person_id: "ich", aemter: ["Kassenwart"], vorstand: false };
    assert.deepEqual(await E(ich, { personen: ["ich"] }), ["ich"], "nur sich selbst angekreuzt");
    assert.deepEqual(await E(ich, { aemter: ["Kassenwart"] }), ["ich"], "über das eigene Amt");
    assert.deepEqual(await E(ich, { vorstand: true }), [], "Clubleitung nur, wenn er dazugehört");
    assert.deepEqual(await E({ ...ich, vorstand: true }, { vorstand: true }), ["ich"]);
    assert.deepEqual(await E(ich, { gruppe: "g1" }), ["ich"], "Gruppe: Teilnahme prüft zielPersonen");
    assert.deepEqual(await E(ich, { aemter: ["Aushilfe"] }), [], "nicht gewählt → nicht dabei");
    assert.ok(/ids\.delete\(ich\.person_id\)/.test(server.slice(server.indexOf("async function empfaengerAufloesen("), server.indexOf("async function empfaengerAufloesen(") + 1200)), "Chat-Regel unverändert");
  }
  // Ablauf
  const bisCode = server.slice(server.indexOf("function klNachrichtBis("), server.indexOf("const klNachrichtDarf ="));
  const TZ = "Europe/Berlin", berlinTag = (d) => new Intl.DateTimeFormat("sv-SE", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
  const bis = new Function("TZ", "berlinTag", bisCode.replace(/\(tage: unknown, jetztD = new Date\(\)\): string/, "(tage, jetztD = new Date())") + "; return klNachrichtBis;")(TZ, berlinTag);
  assert.equal(bis(0, new Date("2026-12-11T15:00:00Z")), "2026-12-11T22:59:00.000Z", "nur heute = 23:59 Uhr deutscher Zeit (Winter)");
  assert.equal(bis(0, new Date("2026-07-01T10:00:00Z")), "2026-07-01T21:59:00.000Z", "Sommerzeit");
  assert.equal(bis(3, new Date("2026-12-11T15:00:00Z")), "2026-12-14T15:00:00.000Z");
  assert.equal(bis(99, new Date("2026-12-11T15:00:00Z")), "2026-12-25T15:00:00.000Z", "höchstens 14 Tage");
  assert.equal(bis(undefined, new Date("2026-12-11T15:00:00Z")), "2026-12-18T15:00:00.000Z", "Standard 7 Tage");
  // Ereignis: persönlich ohne Text, für wen
  const ke = server.slice(server.indexOf("function klEreignis("), server.indexOf("\n}\n", server.indexOf("function klEreignis(")) + 3);
  const klSorte = () => null;
  const kE = new Function("txt", "klSorte", ke.replace(/\(e: any\)/, "(e)").replace(/\(v: unknown\)/, "(v)") + "; return klEreignis;")((v, m) => String(v ?? "").slice(0, m), klSorte);
  const x = kE({ id: 11, art: "nachricht_bestaetigt", kasse: "KASSE-01", payload: { registerId: "KASSE-01", nachrichtId: "n-2", persoenlich: true, fuer: "Einhorn", nr: "KC-0007" } });
  assert.equal(x.persoenlich, true); assert.equal(x.fuer, "Einhorn"); assert.equal(x.text, null);
  assert.ok(teil.includes('${e.persoenlich ? (e.fuer ? ` · für ${esc(e.fuer)}`'), "Zeile „· für <Pseudonym>“ maskiert");
  // Oberfläche
  const MITGLIEDER = [{ person_id: "p1", display_name: "Anna <b>A</b>" }, { person_id: "p2", display_name: "Bert" }], AEMTER = ["Kassenwart"];
  const KL = { nachrArt: "mitglieder", nachrAn: { alle: false, personen: ["p2"], aemter: [], vorstand: false, gruppe: "", dienst: "" } };
  const escEcht = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const H = new Function("esc", "klKasseName", "KL", "MITGLIEDER", "AEMTER", "INFO_DATEN", teil.slice(teil.indexOf("const KL_NACHR_VORLAGEN"), teil.indexOf("function klNachrBinden")) + "; return klNachrichtHtml;")(escEcht, (k) => k, KL, MITGLIEDER, AEMTER, { zentrale: { r: { unterhaltungen: [{ id: "g1", gruppe: { name: "Küche", symbol: "🍳" } }] } } });
  const h = H({ nachricht_darf: true, kassen: [{ kasse: "KASSE-01", gekoppelt: true }] });
  assert.ok(h.includes('data-klnart="mitglieder" checked') && h.includes("Alle, die sich anmelden") && h.includes('data-klnamt="Kassenwart"') && h.includes("Heute im Dienst") && h.includes('data-klngruppe="g1"'), "Wahl, Alle, Ämter, Dienst, Gruppen");
  assert.ok(h.includes('data-klnperson="p2" checked') && h.includes("Anna &lt;b&gt;A&lt;/b&gt;") && !h.includes("<b>A</b>"), "Personen maskiert, Auswahl gemerkt");
  assert.ok(!h.includes("data-klnkasse"), "an Mitglieder: keine Kassen-Auswahl");
  assert.ok(/mitgl && klNachrAnLeer\(an\)/.test(teil), "ohne Empfänger wird nicht gesendet");
}
console.log("kassen-mitglieder-nachricht: ok");
