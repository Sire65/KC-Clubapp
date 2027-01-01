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
assert.ok(!/operator/.test(server.slice(server.indexOf("const WMF = {"), server.indexOf("// ==== Ende KC-CLUB-WM-FINANZEN ===="))), "keine Bediener-Namen");
assert.ok(/cp:payload->cashPayload/.test(f) && !/attachment/.test(f), "nur das Wechselgeld-Datenblatt, keine Anlagen");

// Rechnung (wmfRechnen) mit Beispieldaten – Typen für node entfernen
const code = server.slice(server.indexOf("const WMF = {"), server.indexOf("// ==== Ende KC-CLUB-WM-FINANZEN ===="))
  .replace(/: Record<string, Record<string, \{ betrag: number \| null; um: string \| null \}>>/g, "").replace(/: Record<string, any>/g, "")
  .replace(/new Set<string>\(\)/g, "new Set()").replace(/ as \[string, any\]\[\]/g, "").replace(/ as any\[\]/g, "")
  .replace(/\(\[k, x\]: \[string, any\]\)/g, "([k, x])").replace(/: (?:any|string|number)(?:\[\])?(?=\s*[,)=;])/g, "");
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
  heute: "2026-12-10", bestaetigungen: [{ transferId: "money-butler-cash-T9#KASSE-01", amount: 535.5, confirmedAt: "2026-12-09T20:37:09Z" }],
  uebergaben: [{ business_date: "2026-12-08", amount: "1040.00", created_at: "2026-12-08T12:17:30Z" }, { business_date: "2026-12-09", amount: "1071.00", created_at: "2026-12-09T20:30:20Z", cp: { transferId: "T9", type: "opening", time: "2026-12-09T20:30:13Z" } }],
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
const d8 = tag("2026-12-08");
assert.equal(d8.vorlaeufig, false);
assert.equal(d8.kassen["KASSE-01"].umsatz, 1222, "Leerabschluss zählt nicht, Abschlüsse des Tages zusammen");
assert.equal(d8.kassen["KASSE-01"].abschluesse.length, 1);
assert.equal(d8.summe.umsatz, 1788);
assert.equal(d8.summe.soll, 2788);
assert.equal(d8.wechselgeld, 1040);
assert.equal(d8.abgleich.quelle, "gerechnet", "ohne Abgleich im System: Zählung − Soll selbst gerechnet");
assert.equal(d8.abgleich.differenz, 704.9);
assert.equal(d8.ohneBon.schaetzung, 704.9, "Überschuss ohne erklärbares Wechselgeld = ohne Bon");
assert.equal(d8.ohneBon.unsicher, true);
const d9 = tag("2026-12-09");
assert.equal(d9.vorlaeufig, true, "ohne Abschluss (gestern) vorläufig");
assert.equal(d9.ohneBon, null, "vorläufige Tage: keine Schätzung");
assert.equal(d9.kassen["KASSE-01"].quelle, "vorlaeufig");
assert.equal(d9.kassen["KASSE-01"].umsatz, 832, "ohne Personal");
assert.equal(d9.kassen["KASSE-01"].personal, 34.5, "Personal getrennt");
assert.equal(d9.kassen["KASSE-01"].bons, 2, "Bons zählen alle Buchungen");
assert.equal(d9.kassen["KASSE-02"].unbar, 20);
assert.equal(d9.kassen["KASSE-02"].trinkgeld, null, "fehlender Bargeld-Stand bleibt unbekannt, nicht 0");
assert.ok(d9.summe.luecken.includes("trinkgeld"), "Lücken werden gemeldet");
assert.equal(d9.wechselgeld, 1071);
assert.deepEqual(d9.uebergaben[0].kassen["KASSE-01"], { betrag: 535.5, um: "2026-12-09T20:37:09Z" }, "Bestätigung je Kasse der Sendung zugeordnet");
assert.equal(d9.uebergaben[0].art, "Startgeld");
assert.equal(r.gesamt.umsatz, 1788 + 852);
assert.equal(r.gesamt.wechselgeld, 2111);
assert.equal(r.gesamt.markttage, 2);
assert.equal(r.gesamt.ohneBon.schaetzung, 704.9);
// Zwischenabschlüsse zählen mit; Nachschub, der in keinem Abschluss steht, und Kasse ohne Abschluss sind erklärbar; alte Tage nicht mehr vorläufig
const z = wmfRechnen({ jahr: 2026, heute: "2026-12-10",
  abschluesse: [ab("KASSE-01", "2026-12-06", "2026-12-06T09:00:00Z", { closingId: "a", transactionCount: 10, totalSales: 100, cashSales: 100, cashIn: 0, cashTips: 0, cashOut: 0, expectedCash: 100 }),
    ab("KASSE-01", "2026-12-06", "2026-12-06T20:00:00Z", { closingId: "b", transactionCount: 20, totalSales: 200, cashSales: 200, cashIn: 500, cashTips: 0, cashOut: 0, expectedCash: 700 }),
    ab("KASSE-01", "2026-12-06", "2026-12-06T20:00:00Z", { closingId: "b", transactionCount: 20, totalSales: 200 })], // doppelt geliefert → einmal
  uebergaben: [{ business_date: "2026-12-06", amount: 500, cp: { type: "opening", time: "2026-12-06T10:00:00Z" } }, { business_date: "2026-12-06", amount: 200, cp: { type: "topup", time: "2026-12-06T21:00:00Z" } }],
  zaehlungen: [{ business_date: "2026-12-06", actual_cash: 1100, counted_at: "2026-12-06T21:30:00Z", count_kind: "same-day" }],
  buchungen: [{ kasse: "KASSE-03", zeitpunkt: "2026-12-06T15:00:00Z", due: "50", method: "cash-button-direct" }],
  bargeld: { "2026-12-06": { "KASSE-03": { trinkgeld: 0, entnahmen: 10 } } } });
const z6 = z.tage[0];
assert.equal(z6.kassen["KASSE-01"].umsatz, 300, "Zwischenabschluss zählt mit, doppelte closingId einmal");
assert.equal(z6.kassen["KASSE-01"].abschluesse.length, 2);
assert.equal(z6.vorlaeufig, false, "Kasse ohne Abschluss macht alte Tage nicht vorläufig");
assert.deepEqual(z6.ohneAbschluss, ["KASSE-03"]);
assert.equal(z6.uebergaben[1].art, "Nachschub");
assert.equal(z6.ohneBon, null, "Abgleich wird bei Kasse ohne Abschluss nicht selbst gerechnet");
const z2 = wmfRechnen({ jahr: 2026, heute: "2026-12-10", abschluesse: [ab("KASSE-01", "2026-12-06", "2026-12-06T20:00:00Z", { transactionCount: 20, totalSales: 200, cashSales: 200, cashIn: 500, cashTips: 0, cashOut: 0, expectedCash: 700 })],
  uebergaben: [{ business_date: "2026-12-06", amount: 500 }, { business_date: "2026-12-06", amount: 200 }], abgleiche: [{ business_date: "2026-12-06", expected_cash: 700, actual_cash: 1100, difference: 400 }] }).tage[0];
assert.deepEqual([z2.ohneBon.erklaerbar, z2.ohneBon.schaetzung, z2.ohneBon.gesamt, z2.ohneBon.anteil, z2.ohneBon.unsicher], [200, 200, 400, 50, false], "Nachschub ohne Abschluss ist erklärbar");
const leer = wmfRechnen({ jahr: 2027 });
assert.deepEqual(leer.tage, []); assert.equal(leer.gesamt.umsatz, null, "keine Zahlen = unbekannt, nicht 0"); assert.equal(leer.gesamt.ohneBon, null);

// App: Teil eingetragen, Register nur mit Freigabe, nur angezeigt (nicht gespeichert), Abruf alle 2 Min. nur sichtbar
assert.ok(/\n  wmfinanzen: \{ einstieg: \["wmFinStart"\], sri: "sha384-/.test(app) && /wmfinanzen: "/.test(sw), "Teil in TEILE_LISTE und sw.js");
assert.ok(/const wmfDarf = \(\) => !!\(ICH\?\.admin \|\| INIT\?\.kassenLiveDarf\);/.test(app), "nur Admin + Kassen-live-Freigabe");
assert.ok(/const regAlle = wmfRegister\(o, /.test(app) && /arIstFest\(o, "weihnachtsmarkt"\)/.test(app), "virtuelles Register im festen Ordner");
assert.ok(/if \(wmfJahr\) \{ \$\("arOrdnerListe"\)\.insertAdjacentHTML\("afterbegin", .<div id="wmFin"><\/div>.\); wmFinStart\(wmfJahr\); \}/.test(app), "Register startet den Bericht");
assert.ok(!/archiv_ordner_speichern/.test(app.slice(app.indexOf("// ---------- 4.39.0 KC-CLUB-WM-FINANZEN"), app.indexOf("function wmfJahrVon"))), "Register wird nicht gespeichert");
assert.ok(/api\("wm_finanzen"/.test(teil) && /WMF_TAKT_MS = 120000/.test(teil) && /ruht\(\)/.test(teil), "Abruf alle 2 Min., nur sichtbar");
assert.ok(/vorläufig/.test(teil) && /unbekannt/.test(teil) && /älter als 30 Min/.test(teil), "Vorläufig/unbekannt/veraltet sichtbar (Regel 11)");

// wmfRegister / wmfJahrVon (aus app.js) – KC-CLUB-ORDNER-EINFACH Etappe 2: ein Ordner für alle Jahre, das Jahr kommt aus dem Jahresfilter
const appTeil = app.slice(app.indexOf("const WMF_REGISTER"), app.indexOf("function arDateiSym("));
const mach = (darf, jahr = "") => new Function("ICH", "INIT", "AR", "arIstFest", appTeil + "; return { wmfRegister, wmfJahrVon, arLetzterMarkt, arMarktJahre };")({ admin: darf }, {}, { ordnerJahr: jahr }, (o, k) => o.kennung === k);
const o = { kennung: "weihnachtsmarkt" }, reg = ["Checklisten", "Sonstiges"];
assert.deepEqual(mach(true, "2026").wmfRegister(o, reg), [...reg, "Finanzen"]);
assert.deepEqual(mach(true).wmfRegister(o, reg), [...reg, "Finanzen"], "ohne Jahresfilter: letzter Markt");
assert.deepEqual(mach(true, "2025").wmfRegister(o, reg), reg, "erst ab 2026");
assert.deepEqual(mach(false).wmfRegister(o, reg), reg, "ohne Freigabe kein Register");
assert.deepEqual(mach(true).wmfRegister({ kennung: "vertraege" }, reg), reg, "nur im Ordner Weihnachtsmarkt");
assert.equal(mach(true, "2027").wmfJahrVon(o, "Finanzen"), 2027);
assert.equal(mach(true).wmfJahrVon(o, "Finanzen"), mach(true).arLetzterMarkt());
assert.equal(mach(true).wmfJahrVon(o, "Checklisten"), 0);
assert.equal(mach(false).wmfJahrVon(o, "Finanzen"), 0);
const markt = (t) => mach(true).arLetzterMarkt(new Date(t));
assert.deepEqual(["2026-12-20", "2027-01-01", "2027-09-30", "2027-10-02"].map(markt), [2026, 2026, 2026, 2027], "im Sommer zählt noch der letzte Markt");
assert.ok(mach(true).arMarktJahre(o).includes("2026")); assert.deepEqual(mach(false).arMarktJahre(o), []);

// 4.40.0 KC-CLUB-WM-FINANZEN-DRUCK: Einzeltage wählbar, Ausdruck über das zentrale Druck-System im Club-CD
{
  const KC_CD = { weinrot: "#741521", beige: "#f3e9dc", beigeRand: "#e0cfb9", text: "#1d1a17", grau: "#5b544d", gold: "#c9a227", schrift: "Georgia,serif" };
  const DRUCKARTEN = {}; let gestartet = "";
  const esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const T = new Function("window", "esc", "$", "KC_CD", "DRUCKARTEN", "druckStarten", "melde", "api", "ruht", "document",
    teil + "\nreturn { WMF, wmfSicht, wmfTageListe, wmfDruckSeite, wmfDrucken, wmfDruckFarbe };")({}, esc, () => null, KC_CD, DRUCKARTEN, (a) => { gestartet = a; }, () => {}, async () => r, () => false, {});
  const bericht = { ...r, jahr: 2026, heute: "2026-12-10", jetzt: "2026-12-10T08:00:00Z" };
  assert.deepEqual(T.wmfTageListe(bericht), ["2026-12-08", "2026-12-09"], "Markttage zur Auswahl");
  assert.equal(T.wmfSicht(bericht, ""), bericht, "Alle Tage = ganzer Bericht");
  const e8 = T.wmfSicht(bericht, "2026-12-08");
  assert.equal(e8.einTag, "2026-12-08"); assert.equal(e8.tage.length, 1);
  assert.equal(e8.gesamt.umsatz, 1788, "Kennzahlen nur dieses Tages"); assert.equal(e8.gesamt.wechselgeld, 1040); assert.equal(e8.gesamt.ohneBon.schaetzung, 704.9);
  assert.equal(T.wmfSicht(bericht, "2026-12-09").gesamt.ohneBon, null, "vorläufiger Tag ohne Schätzung");
  assert.equal(T.wmfSicht(bericht, "2026-12-01"), bericht, "unbekannter Tag → ganzer Bericht");
  T.WMF.daten = bericht; T.WMF.tag = "2026-12-08"; T.wmfDrucken();
  assert.equal(gestartet, "wm_finanzen", "zentrales Druck-System");
  const da = DRUCKARTEN.wm_finanzen;
  assert.ok(typeof da.optionen === "function" && da.ablegen && da.ablegen.register.includes("Finanzen"), "Tag wählbar, ablegen im Ordner");
  const s8 = da.bauen();
  assert.equal(s8.titel, "Kassenbericht Di., 08.12."); assert.ok(s8.quer && !s8.ohneRahmen, "A4 quer im CD-Rahmen (cdKopf/cdFuss)");
  assert.ok(/1\.788,00/.test(s8.html) && !/2026-12-09|Mi\., 09\.12\./.test(s8.html), "nur der gewählte Tag im Ausdruck");
  assert.ok(!/kc-kochmuetze|wmf-band/.test(s8.html), "kein eigener Kopf/Logo im Ausdruck");
  assert.ok(/#741521/.test(s8.html) && !/#2f6fd6|#e8692e|#7b1f2b/.test(s8.html), "Diagrammfarben aus KC_CD");
  T.WMF.tag = ""; const sa = da.bauen();
  assert.equal(sa.titel, "Kassenbericht Weihnachtsmarkt 2026"); assert.ok(/Mi\., 09\.12\./.test(sa.html) && /vorläufig/.test(sa.fuss), "alle Tage, vorläufig markiert");
  assert.ok(/data-wmftag/.test(teil) && /Vortag/.test(teil) && /Folgetag/.test(teil) && /data-wmfdruck/.test(teil), "Tagesauswahl und Druckknopf im Register");
}
console.log("✅ wm-finanzen: Server-Freigabe, Rechnung, Register, Anzeige, Einzeltage und Ausdruck");
