// 4.8.0 KC-CLUB-KASSEN-LIVE (Wunsch Hansi 04.12.2026): Buchungen der Kassen live im Register Admin – nur Admin und einzeln freigeschaltete Personen
// aus Clubleitung/Kassenwart. Nur lesen (Stand-Brücke), keine Migration. Aufruf: node tests/kassen-live.test.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
const lies = (f) => fs.readFileSync(new URL("../" + f, import.meta.url), "utf8");
const server = lies("supabase/functions/kc-club/index.ts"), teil = lies("teile/kassenlive.js"), app = lies("app.js"), sw = lies("sw.js");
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
const zServer = server.slice(server.indexOf("function klZaehlen("), server.indexOf("async function nurWennFrei")).replace(/: Record<string, any>|: \{ art: string; kasse: string \| null; betrag: number \| null; sorte: string \| null; zeit: string \| null \}/g, "");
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
assert.deepEqual(s, { "KASSE-01": { umsatz: 5.5, verkaeufe: 1, storno: 1, pfand: 1, pfandSumme: -4, weg: 0, wegZuletzt: null, letzte: "2026-12-04T16:12:00+00:00" },
  "KASSE-02": { umsatz: 0, verkaeufe: 0, storno: 0, pfand: 0, pfandSumme: 0, weg: 1, wegZuletzt: null, letzte: null } }, "Pfand getrennt, nicht im Umsatz, letzte Buchung");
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

// 4.10.0 KC-CLUB-KASSEN-AKKU (Anlass 04.12.: Kasse 1 ging um 17:43 aus, vermutlich Akku leer)
const klAkkuCode = server.slice(server.indexOf("// 4.10.0 KC-CLUB-KASSEN-AKKU"), server.indexOf("// ---------- 2.730.0 KC-CLUB-REZEPT-WEIHNACHT")).replace(/\((a|inhalt|k): any\)/g, "($1)");
const { klAkku: sAkku, klKassen } = new Function("txt", klAkkuCode + "; return { klAkku, klKassen };")((v, m) => String(v ?? "").slice(0, m));
assert.deepEqual(sAkku({ stand: 14.4, laedt: false, gemeldetUm: jetzt }), { stand: 14, laedt: false, unbekannt: false, grund: null, zeit: jetzt }, "Server: gültiger Akku");
assert.equal(sAkku(undefined).unbekannt, true, "Server: älterer Mini-PC ohne Akku → unbekannt"); assert.equal(sAkku(undefined).grund, "mini_pc_meldet_nicht");
assert.equal(sAkku({ stand: 80 }).unbekannt, true, "Server: ohne „lädt“ nie bekannt");
assert.equal(sAkku({ stand: 180, laedt: true }).stand, null, "Server: Unsinn → unbekannt");
assert.equal(sAkku({ unbekannt: true, grund: "<script>" }).grund, "unbekannt", "Server: fremder Grund wird nicht durchgereicht");
assert.equal(sAkku({ unbekannt: true, grund: "keine_sichere_seite" }).grund, "keine_sichere_seite");
assert.deepEqual(klKassen({ kassen: [{ kasse: "KASSE-01", gekoppelt: true, akku: { stand: 50, laedt: true, gemeldetUm: jetzt } }] })[0].akku.stand, 50, "Server: Akku je Kasse");
assert.ok(/kassen: klKassen\(kv\.data\.inhalt\)/.test(fall("kassen_live")) && /const kassen = klKassen\(kv\.data\?\.inhalt\)/.test(fall("kassen_live")), "Akku beim ersten und bei jedem Folgeabruf");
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

// Einbindung: Teil, Kachel im Register Admin, Register für Freigeschaltete, Takt nur sichtbar
assert.ok(/kassenlive: \{ einstieg: \["klStart"\]/.test(app) && /kassenlive: "/.test(sw), "Teil eingetragen");
assert.ok(/id: "ad-kassenlive", sym: "🧾", t: "Kassen live", nur: \(\) => !!\(ICH\?\.admin \|\| INIT\?\.kassenLiveDarf\)/.test(app), "Kachel im Register Admin");
assert.ok(/r\[0\] !== "admin" \|\| !!ICH\?\.admin \|\| !!INIT\?\.kassenLiveDarf/.test(app), "Register Admin auch für Freigeschaltete");
const adK = [...app.matchAll(/KACHELN\.admin(?:\.unshift\(\{| = AD_KACHELN\.map)[^\n]*/g)].map((m) => m[0]).filter((z) => !z.includes("ad-kassenlive"));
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
  assert.deepEqual(zr.find((r) => r[0] === "Kasse 3").slice(3), ["KASSE-03", true], "Zeile trägt Kasse und Markierung (Knopf „Doch im Einsatz“)");
  assert.equal(st(klAmpel(d({ ruhend: ["KASSE-03"], aktiv: { "KASSE-03": frisch } }), {}), "Kasse 3"), "ok", "markiert, meldet sich aber → normal überwacht");
  assert.equal(st(klAmpel(d(), {}), "Kasse 3"), "fehlt", "ohne Markierung bleibt sie rot");
  // Server: Markierung nur mit Freigabe, nur für heute, protokolliert; kassen_live liefert sie mit
  const fr = fall("kassen_live_ruhend");
  assert.ok(/if \(!\(await klDarf\(ich\)\)\) throw new Fehler/.test(fr), "kassen_live_ruhend prüft die Freigabe");
  assert.ok(/await protokoll\(ich\.person_id, "kassen_live_ruhend"/.test(fr), "Markierung wird protokolliert");
  assert.ok(/w\?\.tag === tag/.test(server) && /wert: \{ tag: alt\.tag, kassen \}/.test(fr), "gilt nur für den Tag");
  assert.ok(/tag: berlinTag\(new Date\(\)\), ruhend,/.test(fall("kassen_live")), "kassen_live liefert ruhend");
  assert.ok(/data-klruhend/.test(teil) && /api\("kassen_live_ruhend"/.test(teil), "App: Knopf ruft kassen_live_ruhend");
}
