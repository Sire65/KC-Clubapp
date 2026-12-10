// 4.39.0 KC-CLUB-WM-FINANZEN (Wunsch Hansi 10.12.2026): Finanzbericht im Büro → Weihnachtsmarkt → „<Jahr> › Finanzen“, live aus Kassenabschlüssen,
// Money Butler (Wechselgeld, Kassettenzählung) und – für Tage ohne Abschluss – vorläufig aus den Live-Buchungen. Aufruf: node tests/wm-finanzen.test.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
const lies = (f) => fs.readFileSync(new URL("../" + f, import.meta.url), "utf8");
const server = lies("supabase/functions/kc-club/index.ts"), teil = lies("teile/wmfinanzen.js"), app = lies("app.js"), sw = lies("sw.js");
const fall = (n) => server.slice(server.indexOf(`case "${n}": {`), server.indexOf("      case ", server.indexOf(`case "${n}": {`) + 10));

// Server: gleiche Freigabe wie Kassen live, schreibt nichts, nur die bekannten Quellen
const f = fall("wm_finanzen");
assert.ok(/if \(!\(await klDarf\(ich\)\)\) throw new Fehler/.test(f), "wm_finanzen prüft die Kassen-live-Freigabe");
assert.ok(!/\.(insert|update|upsert|delete|rpc)\(/.test(f), "wm_finanzen schreibt nichts");
for (const t of ["kc_finance_cash_transfers", "kc_finance_cash_counts", "kc_finance_closing_reports", "kc_stand_spiegel", "kc_stand_ereignis"]) assert.ok(f.includes(`"${t}"`), "Quelle " + t);
assert.ok(!/kc_club_nachricht|kc_chat|anhang/i.test(f), "keine Nachrichten/Anlagen (Regel 19)");
assert.ok(!/items/.test(f), "keine Artikellisten");

// Rechnung (wmfRechnen) mit Beispieldaten – Typen für node entfernen
const code = server.slice(server.indexOf("const WMF = {"), server.indexOf("// ==== Ende KC-CLUB-WM-FINANZEN ===="))
  .replace(/: Record<string, any>/g, "").replace(/: string\[\]/g, "").replace(/ as \[string, any\]\[\]/g, "").replace(/ as any\[\]/g, "")
  .replace(/\((\w+): (?:any|string)\)/g, "($1)").replace(/\(a: any, b: any\)/g, "(a, b)").replace(/\(zeilen: any\[\]\)/g, "(zeilen)");
const txt = (v, n) => String(v ?? "").trim().slice(0, n);
const berlinTag = (d) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(d);
const wmfRechnen = new Function("txt", "berlinTag", code + "; return wmfRechnen;")(txt, berlinTag);
const ab = (registerId, businessDate, createdAt, x) => ({ registerId, businessDate, createdAt, status: "fertig", ...x });
const r = wmfRechnen({
  jahr: 2026,
  abschluesse: [
    ab("KASSE-01", "2026-12-08", "2026-12-08T10:02:10Z", { transactionCount: 0, totalSales: 0, cashSales: 0, accountSales: 0, cashIn: 0, cashTips: 0, cashOut: 0, expectedCash: 0 }), // Probe am Morgen
    ab("KASSE-01", "2026-12-08", "2026-12-08T20:13:25Z", { transactionCount: 168, totalSales: 1222, cashSales: 1208, accountSales: 14, cashIn: 520, cashTips: 4, cashOut: 0, expectedCash: 1732 }),
    ab("KASSE-02", "2026-12-08", "2026-12-09T11:40:06Z", { transactionCount: 158, totalSales: 566, cashSales: 566, accountSales: 0, cashIn: 520, cashTips: 0, cashOut: 30, expectedCash: 1056 }),
    { ...ab("KASSE-02", "2026-12-07", "2026-12-07T20:00:00Z", { totalSales: 9 }), status: "offen" }, // nicht fertig → zählt nicht
    ab("KASSE-01", "2025-12-08", "2025-12-08T20:00:00Z", { totalSales: 999 }), // anderes Jahr
  ],
  bargeld: { "2026-12-09": { "KASSE-01": { entnahmen: 0, trinkgeld: 3.5 } } },
  wechselgeldKasse: { "2026-12-09": { "KASSE-01": { summe: 535.5 } } },
  uebergaben: [{ business_date: "2026-12-08", amount: "1040.00", created_at: "2026-12-08T12:17:30Z" }, { business_date: "2026-12-09", amount: "1071.00", created_at: "2026-12-09T20:30:20Z" }],
  zaehlungen: [{ business_date: "2026-12-08", actual_cash: "3492.9", counted_at: "2026-12-08T21:02:57Z" }, { business_date: "2026-12-09", actual_cash: "3834.4", counted_at: "2026-12-09T21:13:56Z" }],
  abgleiche: [],
  buchungen: [
    { kasse: "KASSE-01", zeitpunkt: "2026-12-09T15:00:00Z", due: "832", method: "cash-button-direct" },
    { kasse: "KASSE-01", zeitpunkt: "2026-12-09T15:01:00Z", due: "34.5", method: "internal-personal" }, // Personal zählt nicht zum Umsatz
    { kasse: "KASSE-02", zeitpunkt: "2026-12-09T16:00:00Z", due: "20", method: "account-charge" },
    { kasse: "KASSE-01", zeitpunkt: "2026-12-08T15:00:00Z", due: "99", method: "cash-button-direct" }, // Tag hat Abschluss → Abschluss gilt
  ],
});
const tag = (t) => r.tage.find((d) => d.tag === t);
assert.deepEqual(r.tage.map((d) => d.tag), ["2026-12-08", "2026-12-09"], "nur Tage des Jahres, sortiert");
assert.equal(tag("2026-12-08").vorlaeufig, false);
assert.equal(tag("2026-12-08").kassen["KASSE-01"].umsatz, 1222, "neuester Abschluss je Kasse und Tag");
assert.equal(tag("2026-12-08").summe.umsatz, 1788);
assert.equal(tag("2026-12-08").summe.soll, 2788);
assert.equal(tag("2026-12-08").wechselgeld, 1040);
assert.equal(tag("2026-12-08").kassette.betrag, 3492.9);
const d9 = tag("2026-12-09");
assert.equal(d9.vorlaeufig, true, "ohne Abschluss vorläufig");
assert.equal(d9.kassen["KASSE-01"].quelle, "vorlaeufig");
assert.equal(d9.kassen["KASSE-01"].umsatz, 832, "ohne Personal");
assert.equal(d9.kassen["KASSE-01"].bons, 2, "Bons zählen alle Buchungen");
assert.equal(d9.kassen["KASSE-01"].soll, 535.5 + 832 + 3.5, "Soll aus bestätigtem Wechselgeld + bar + Trinkgeld − Entnahmen");
assert.equal(d9.kassen["KASSE-02"].unbar, 20);
assert.equal(d9.kassen["KASSE-02"].trinkgeld, null, "fehlender Bargeld-Stand bleibt unbekannt, nicht 0");
assert.ok(d9.summe.luecken.includes("trinkgeld") && d9.summe.luecken.includes("soll"), "Lücken werden gemeldet");
assert.equal(d9.wechselgeld, 1071);
assert.equal(r.gesamt.umsatz, 1788 + 852);
assert.equal(r.gesamt.wechselgeld, 2111);
assert.equal(r.gesamt.markttage, 2);
assert.equal(r.gesamt.vorlaeufig, true);
const leer = wmfRechnen({ jahr: 2027 });
assert.deepEqual(leer.tage, []); assert.equal(leer.gesamt.umsatz, null, "keine Zahlen = unbekannt, nicht 0");

// App: Teil eingetragen, Register nur mit Freigabe, nur angezeigt (nicht gespeichert), Abruf alle 2 Min. nur sichtbar
assert.ok(/\n  wmfinanzen: \{ einstieg: \["wmFinStart"\], sri: "sha384-/.test(app) && /wmfinanzen: "/.test(sw), "Teil in TEILE_LISTE und sw.js");
assert.ok(/const wmfDarf = \(\) => !!\(ICH\?\.admin \|\| INIT\?\.kassenLiveDarf\);/.test(app), "nur Admin + Kassen-live-Freigabe");
assert.ok(/const reg = wmfRegister\(o, /.test(app) && /arIstFest\(o, "weihnachtsmarkt"\)/.test(app), "virtuelles Register im festen Ordner");
assert.ok(/if \(wmfJahr\) \{ \$\("arOrdnerListe"\)\.insertAdjacentHTML\("afterbegin", .<div id="wmFin"><\/div>.\); wmFinStart\(wmfJahr\); \}/.test(app), "Register startet den Bericht");
assert.ok(!/archiv_ordner_speichern/.test(app.slice(app.indexOf("// ---------- 4.39.0 KC-CLUB-WM-FINANZEN"), app.indexOf("function wmfJahrVon"))), "Register wird nicht gespeichert");
assert.ok(/api\("wm_finanzen"/.test(teil) && /WMF_TAKT_MS = 120000/.test(teil) && /ruht\(\)/.test(teil), "Abruf alle 2 Min., nur sichtbar");
assert.ok(/vorläufig/.test(teil) && /unbekannt/.test(teil) && /älter als 30 Min/.test(teil), "Vorläufig/unbekannt/veraltet sichtbar (Regel 11)");

// wmfRegister / wmfJahrVon (aus app.js)
const appTeil = app.slice(app.indexOf("const WMF_REGISTER"), app.indexOf("\n}\n", app.indexOf("function wmfJahrVon")) + 3);
const mach = (darf) => new Function("ICH", "INIT", "AR_TRENN", "arIstFest", appTeil + "; return { wmfRegister, wmfJahrVon };")({ admin: darf }, {}, " › ", (o, k) => o.kennung === k);
const o = { kennung: "weihnachtsmarkt" }, reg = ["2025 › Sonstiges", "2026 › Checklisten", "2026 › Sonstiges"];
assert.deepEqual(mach(true).wmfRegister(o, reg), ["2025 › Sonstiges", "2026 › Checklisten", "2026 › Sonstiges", "2026 › Finanzen"], "ab 2026, hinter dem Jahr");
assert.deepEqual(mach(false).wmfRegister(o, reg), reg, "ohne Freigabe kein Register");
assert.deepEqual(mach(true).wmfRegister({ kennung: "vertraege" }, reg), reg, "nur im Ordner Weihnachtsmarkt");
assert.equal(mach(true).wmfJahrVon(o, "2026 › Finanzen"), 2026);
assert.equal(mach(true).wmfJahrVon(o, "2026 › Checklisten"), 0);
assert.equal(mach(false).wmfJahrVon(o, "2026 › Finanzen"), 0);
console.log("✅ wm-finanzen: Server-Freigabe, Rechnung, Register und Anzeige");
