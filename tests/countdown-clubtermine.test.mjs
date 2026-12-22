// 4.115.0 KC-CLUB-COUNTDOWN-CLUBTERMINE + KC-CLUB-TERMINE-ZAHL-PULS (Wunsch Hansi 22.12.2026: „Wenn in der Terminkachel eine Zahl drinsteht, dann soll
// die Zahl pulsieren. Und in der rechten Terminkachel sollen die Januar-Termine wie Essen gehen, Nachbesprechung usw. auch angezeigt werden.“)
// Aufruf: node tests/countdown-clubtermine.test.mjs (offline)
import fs from "node:fs";
import assert from "node:assert/strict";
const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const app = lies("app.js"), html = lies("index.html"), srv = lies("supabase/functions/kc-club/index.ts");
// Server: Club-Termine (beide Arten, nur geplante, 45 Tage) im Abruf „countdowns“ – nur Titel, Beginn, Art
const cd = srv.slice(srv.indexOf('case "countdowns": {'), srv.indexOf('case "wa_lieber_setzen"'));
assert.ok(/const CD_CLUBTERMINE_TAGE = 45;/.test(srv));
assert.ok(cd.includes('db.from("kc_club_treffen").select("id,titel,beginn,art,ganztaegig").eq("status", "geplant").gte("beginn", termAb).lte("beginn", termBis).order("beginn").limit(12)'), "Abfrage Club-Termine");
assert.ok(cd.includes("return json({ reisen, geburtstage, veranstaltungen, privat, termine });"), "Termine in der Antwort");
// App: neuer Eintrag in der Registry, an wie die anderen, abschaltbar unter ⚙️ (CD_ARTEN), alter Gerätestand ohne Termine wird gleich frisch geholt
assert.ok(app.includes('["clubtermine", "📅 Club-Termine der nächsten Wochen (Essen, Besprechungen …)", cdClubtermine],'));
assert.ok(app.includes("termine: r.termine || [] };") && app.includes("CD.stand = CD.daten?.termine ? cdStandLesen() : 0;"));
// Logik von cdClubtermine nachrechnen
const f = (name) => { const i = app.indexOf(name); assert.ok(i >= 0, name); return app.slice(i, app.indexOf("\n", app.indexOf("\n}", i) + 1)); };
const quelle = app.slice(app.indexOf("const CD_CLUBTERMINE_MAX"), app.indexOf("function cdPrivat()"));
const geoeffnet = [];
const mk = (heute, daten, naechst) => new Function("CD", "INIT", "CD_VERANSTALTUNGEN", "cdTageBis", "berlinIso", "cdNoch", "fZeit", "ilTerminOeffnen",
  quelle + "; return { cdClubtermine, cdTreffenText };")({ daten }, { naechstesTreffen: naechst }, { markt: { re: /weihnachtsmarkt/i, ohne: /aufbau|abbau|nachbereitung|vorbereitung|besprechung/i } },
  (iso) => Math.round((Date.parse(iso + "T12:00:00Z") - Date.parse(heute + "T12:00:00Z")) / 86400000), (s) => s.slice(0, 10), (t) => t <= 0 ? "Heute!" : t === 1 ? "Morgen" : `${t} Tage`,
  { format: (d) => d.toISOString().slice(11, 16) }, (id) => geoeffnet.push(id));
const termine = [{ id: "A", titel: "Essen in Panhoffs Tenne", beginn: "2027-01-16T17:00:00Z", art: "veranstaltung" },
  { id: "B", titel: "Nachbesprechung Weihnachtsmarkt (Stadtmarketing Werne)", beginn: "2027-01-20T09:00:00Z", art: "treffen" },
  { id: "C", titel: "Weihnachtsmarkt Werne", beginn: "2027-12-01T10:00:00Z", art: "veranstaltung" }, { id: "D", titel: "Alt", beginn: "2026-12-01T10:00:00Z", art: "treffen" }];
const m = mk("2026-12-22", { termine }, { id: "B", titel: termine[1].titel });
const l = m.cdClubtermine();
assert.deepEqual(l.map((x) => [x.text, x.zahl]), [["🎪 Essen in Panhoffs Ten…", "25 Tage"]], "Essen dabei; nächstes Treffen nicht doppelt, Weihnachtsmarkt eigener Eintrag, Vergangenes nicht");
l[0].los(); assert.deepEqual(geoeffnet, ["A"], "antippen öffnet den Termin");
assert.equal(mk("2026-12-22", { termine }, null).cdClubtermine().length, 2, "ohne nächstes Treffen auch die Nachbesprechung");
assert.equal(mk("2026-12-22", {}, null).cdClubtermine().length, 0, "älterer Server ohne Termine: nichts");
assert.equal(mk("2026-12-22", { termine: Array.from({ length: 9 }, (_, i) => ({ id: "x" + i, titel: "T" + i, beginn: "2027-01-0" + (i + 1) + "T10:00:00Z", art: "treffen" })) }, null).cdClubtermine().length, 4, "höchstens 4");
// Das erste Feld heißt nur bei echten Treffen „Clubtreffen“, sonst Titel
assert.equal(m.cdTreffenText({ titel: "Köcheclub-Sitzung" }), "📅 Club\u00ADtreffen");
assert.equal(m.cdTreffenText(null), "📅 Club\u00ADtreffen");
assert.equal(m.cdTreffenText({ titel: termine[1].titel }), "📅 Nachbesprechung Weihn…");
assert.ok(app.includes("text: cdTreffenText(t), los: () => zumTreffen() }];"));
// Zahl in der Termine-Kachel pulsiert (wie neue Pinnwand-Zettel), steht in Ruhe still, ohne Effekte / reduzierte Bewegung gar nicht
assert.ok(html.includes('#raster > .kachel[data-id="termine"] > .zahl { animation: pwNeuZahl 1.5s ease-in-out infinite; }'));
assert.ok(html.includes(':root.kc-ruhe #raster > .kachel[data-id="termine"] > .zahl { animation-play-state: paused; }') && html.includes(':root.ohne-anim #raster > .kachel[data-id="termine"] > .zahl { animation: none; }')
  && html.includes('@media (prefers-reduced-motion: reduce) { #raster > .kachel[data-id="termine"] > .zahl { animation: none; } }'));
// 4.126.0 KC-CLUB-MARKT-OHNE-BESPRECHUNG (Fund Hansi 22.12.2026 „Weihnachtsmarkt 29 – der Weihnachtsmarkt ist beendet“): eine Veranstaltung
// „Nachbesprechung Weihnachtsmarkt“ ist nicht der Markt – sie läuft mit eigenem Titel bei den Club-Terminen mit, App und Server gleich
const marktApp = app.match(/const CD_VERANSTALTUNGEN = \{ markt: \{ re: (\/.+?\/i), ohne: (\/.+?\/i),/), marktSrv = srv.match(/\{ id: "markt", re: (\/.+?\/i), ohne: (\/.+?\/i),/);
assert.ok(marktApp && marktSrv && marktApp[2] === marktSrv[2], "App und Server: dieselbe Ausnahme-Liste");
const istMarkt = (titel) => { const re = new Function("return " + marktApp[1])(), ohne = new Function("return " + marktApp[2])(); return re.test(titel) && !ohne.test(titel); };
assert.equal(istMarkt("Weihnachtsmarkt"), true); assert.equal(istMarkt("Weihnachtsmarkt Werne"), true);
for (const t of ["Nachbesprechung Weihnachtsmarkt (Stadtmarketing Werne)", "Vorbesprechung Weihnachtsmarkt", "Aufbau Weihnachtsmarkt (Tag 1)", "Nachbereitung / Abbau Weihnachtsmarkt"]) assert.equal(istMarkt(t), false, t);
const nb = [{ id: "N", titel: "Nachbesprechung Weihnachtsmarkt (Stadtmarketing Werne)", beginn: "2027-01-20T09:00:00Z", art: "veranstaltung" }];
assert.deepEqual(mk("2026-12-22", { termine: nb }, null).cdClubtermine().map((x) => [x.text, x.zahl]), [["🎪 Nachbesprechung Weihn…", "29 Tage"]], "Nachbesprechung als Veranstaltung: eigener Titel bei den Club-Terminen");
console.log("countdown-clubtermine: ok");
