// KC-CLUB-INHALTSVERZEICHNIS-NEU + KC-CLUB-ORDNER-EINFACH (01.01.2027): im echten Browser mit Testdaten – Suche über alles, Filter, Vorschau,
// „Im Ordner zeigen“, Jahres-Auswahl in „Mein Ordner“; Handy und PC. Kein echter Server, keine echten Daten.
// Aufruf: node tests/inhaltsverzeichnis.browser.mjs [Ordner für Bildschirmfotos]
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { FASSUNG_REGEL } from "../supabase/functions/kc-club/fassungen.js";
const { chromium } = createRequire(import.meta.url)("playwright");
const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), BILDER = process.argv[2] || "", ICH_ID = "KC-P-TEST-ARCHIV";
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".css": "text/css", ".json": "application/json", ".png": "image/png",
  ".webp": "image/webp", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".wasm": "application/wasm", ".woff2": "font/woff2", ".pdf": "application/pdf", ".txt": "text/plain; charset=utf-8" };
let geholt = [];
const server = http.createServer((req, res) => {
  const p = path.normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""), datei = path.join(WURZEL, p || "index.html");
  if (p === "probe.txt") { geholt.push(p); res.writeHead(200, { "Content-Type": MIME[".txt"] }); return res.end("Probe-Meldung\nZeile zwei"); }
  if (!datei.startsWith(WURZEL) || !fs.existsSync(datei) || fs.statSync(datei).isDirectory()) { res.writeHead(404); return res.end(); }
  if (p.endsWith(".pdf")) geholt.push(p);
  res.writeHead(200, { "Content-Type": MIME[path.extname(datei)] || "application/octet-stream" }); fs.createReadStream(datei).pipe(res);
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const BASIS = `http://127.0.0.1:${server.address().port}`;
const SECHS = ["Urkunden & Schulungen", "Rechnungen", "Dienste", "Meldungen", "Fotos", "Sonstiges"];
const dok = (n, ordner_id, register, titel, datum, mehr = {}) => ({ id: `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`, datei: `d0000000-0000-4000-8000-${String(n).padStart(12, "0")}`, ordner_id, register, titel, datum, name: titel + ".pdf", mime: "application/pdf", groesse: 48000, stichworte: [], beschreibung: "", status: "ok", von: "Probe Mitglied", am: datum + "T10:00:00Z", ...mehr });
const ordner = (id, titel, jahr, register, mehr = {}) => ({ id, titel, jahr, art: "sonstiges", farbe: 2, register, nur_vorstand: false, besitzer: null, eigen: false, freigaben: [], kennung: null, dauerhaft: false, ...mehr });
const ARCHIV = { darf: true, vorstand: true, ich: ICH_ID, arten: [], papierkorbTage: 30, speicher: { belegt: 900000, grenze: 50000000 }, register: [], freigabeMaxTage: 30, personen: [], gruppen: [], persoenlich: [], papierkorb: 0,
  ordner: [ordner("o-ich", "Probe", 2026, SECHS, { besitzer: ICH_ID, eigen: true, art: "persoenlich" }), ordner("o-markt", "Weihnachtsmarkt", 2026, ["Preise", "Pläne", "Sonstiges"], { kennung: "weihnachtsmarkt", dauerhaft: true }),
    ordner("o-prot", "Protokolle", 2026, ["Protokolle", "Sonstiges"], { kennung: "protokolle" }), ordner("o-fahrt", "Clubfahrt", 2025, ["Programm", "Sonstiges"])],
  dokumente: [dok(1, "o-ich", "Dienste", "Dienstplan Probe", "2026-12-01"), dok(2, "o-ich", "Dienste", "Dienstplan Vorjahr", "2025-12-01"), dok(3, "o-ich", "Urkunden & Schulungen", "Hygiene-Schulung", "2026-03-10"),
    dok(4, "o-ich", "Meldungen", "Probe-Meldung", "2026-05-02", { mime: "text/plain", name: "meldung.txt" }), dok(5, "o-markt", "Preise", "Preisliste", "2026-11-25", { stichworte: ["Glühwein", "Waffeln"], beschreibung: "Aushang an der Kasse" }),
    dok(6, "o-markt", "Pläne", "Standplan", "2026-11-10"), dok(7, "o-prot", "Protokolle", "Protokoll Jahresversammlung", "2026-02-14"), dok(8, "o-fahrt", "Programm", "Programm Clubfahrt", "2025-09-05")],
  auto: [{ art: "termin", id: "t1", titel: "Sommerfest im Garten", datum: "2026-07-11", text: "Grillen ab 17 Uhr" }], alben: [{ id: "a1", name: "Grillabend", jahr: 2026, anzahl: 12, privat: false }] };
ARCHIV.ordner.forEach((o) => { o.anzahl = ARCHIV.dokumente.filter((d) => d.ordner_id === o.id).length; });
// KC-CLUB-ORDNER-EINFACH Etappe 2: dieselbe Registry wie im Server, ein Ordner je Thema, Jahr am Dokument
const FESTE = Function("return " + fs.readFileSync(path.join(WURZEL, "supabase/functions/kc-club/index.ts"), "utf8").match(/const FESTE_ORDNER[^=]*= (\{[\s\S]*?\n\});/)[1])();
const CLUB = { ...ARCHIV, feste: FESTE, arten: { versammlung: { sym: "🏛️", t: "Versammlungen", register: ["Protokolle", "Sonstiges"] }, sonstiges: { sym: "🗂️", t: "Sonstiges", register: ["Sonstiges"] }, chronik: { sym: "📖", t: "Chronik", register: ["Sonstiges"] } },
  auto: [{ art: "treffen", id: "t1", titel: "Sommerfest im Garten", datum: "2026-07-11", text: "Grillen ab 17 Uhr" }, { art: "treffen", id: "t2", titel: "Sommerfest 2025", datum: "2025-07-12", text: "Beispiel" }], alben: [{ id: "a1", name: "Grillabend", jahr: 2026, anzahl: 12, sichtbar: "alle" }],
  ordner: [ARCHIV.ordner[0], ...Object.entries(FESTE).filter(([k]) => k !== "protokolle").map(([k, f]) => ordner("f-" + k, f.titel, k === "chronik" ? 1991 : 2026, f.register, { kennung: k, dauerhaft: true, sym: f.sym, farbe: f.farbe, art: f.art, nur_vorstand: f.vorstand, einreichen: k === "chronik" }))],
  dokumente: [...ARCHIV.dokumente.slice(0, 4), dok(21, "f-weihnachtsmarkt", "Preise & Werbung", "Preisliste", "2026-11-25"), dok(22, "f-weihnachtsmarkt", "Planung & Dienste", "Dienstplan", "2026-11-25", { jahr: 2026 }),
    dok(23, "f-weihnachtsmarkt", "Verträge & Genehmigungen", "Platzvertrag nächster Markt", "2026-12-20", { jahr: 2027 }), dok(24, "f-chronik", "Zeitungsartikel", "Köcheclub in der Zeitung", "2026-11-09"), dok(25, "f-anleitungen", "Geräte", "Spülmaschine", "2026-10-01"),
    dok(26, "f-personal", "Ausleihe", "Ausleihe Probe", "2026-09-01")] };
CLUB.ordner = CLUB.ordner.map((o) => ({ ...o, anzahl: CLUB.dokumente.filter((d) => d.ordner_id === o.id).length }));
// KC-CLUB-FASSUNGEN: Preisliste mit 3 früheren Fassungen, zwei gleichnamige Pläne (noch nicht zugeordnet), zwei gleiche Dateien
const dF = (n) => FASS.dokumente.find((d) => d.id.endsWith("0000003" + n)), W = "f-weihnachtsmarkt", PW = "Preise & Werbung";
const FASS = { ...CLUB, fassungen: FASSUNG_REGEL, dokumente: [...CLUB.dokumente.slice(0, 4), dok(30, W, PW, "Preisliste Getränke", "2026-11-25"), ...[["31", "2026-11-02"], ["32", "2026-10-30"], ["33", "2026-10-29"]].map(([n, t]) => dok(Number(n), W, PW, "Preisliste Getränke", t, { aktuell: "00000000-0000-4000-8000-000000000030" })),
  dok(34, W, "Planung & Dienste", "Dienstplan Weihnachtsmarkt 2026 (25.11.)", "2026-11-25"), dok(37, W, "Planung & Dienste", "Dienstplan Weihnachtsmarkt 2026 (21.11.)", "2026-11-21"), dok(35, W, "Sonstiges", "Lageplan", "2026-11-05"), dok(36, W, "Sonstiges", "Plan vom Platz", "2026-11-04"), dok(38, W, "Sonstiges", "Lageplan Weihnachtsmarkt", "2026-11-03", { am: "2026-11-03T08:00:00Z" }), dok(39, "f-anleitungen", "Geräte", "Spülmaschine", "2026-10-01")] };
let gleich = [], rufe = [];
let liste = ARCHIV, gesendet = null;
const INIT = { ok: true, ich: { person_id: ICH_ID, vorname: "Test", name: "Test Archiv", buero: "schreiben", admin: true, vorstand: true, aemter: ["Admin"], rollen: [] },
  einstellungen: { begruessung: { gesehen: true }, unterstuetzung: "normal", einweisung: { an: false, gesehen: {} }, spiel_einladung: { an: false }, ansicht: { art: "erweitert", gewaehlt: true }, filme: { ansichtfilm: { wie: "ende", z: "2026-11-02T08:00:00.000Z" }, kopffilm: { wie: "ende", z: "2026-11-04T08:00:00.000Z" } } },
  mitglieder: [], treffen: [], chats: [], pinnwand: [], termine: [], zaehler: {}, kacheln: null };
const OHNE_ECHTSERVER = "--host-resolver-rules=MAP *.supabase.co 0.0.0.0, MAP *.supabase.com 0.0.0.0, MAP *.workers.dev 0.0.0.0, MAP speed.cloudflare.com 0.0.0.0, MAP api.github.com 0.0.0.0";
const browser = await chromium.launch({ args: [OHNE_ECHTSERVER, "--no-proxy-server"] });
const fehler = [];
try {
  for (const g of [{ name: "handy", w: 390, h: 844, touch: true }, { name: "pc", w: 1366, h: 900, touch: false }]) {
    const ctx = await browser.newContext({ viewport: { width: g.w, height: g.h }, hasTouch: g.touch, isMobile: g.touch, deviceScaleFactor: BILDER ? 2 : 1, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
    await ctx.addInitScript(() => { try { const j = new Date().getFullYear(), tag = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date()), t = Number(tag.slice(8)); // Fenster der Feiertage schon gesehen
      localStorage.setItem("kc_club_jw_neujahr", String(j)); localStorage.setItem("kc_club_advent_fenster", `${j}-12-${Math.min(t, 24)}`); localStorage.setItem("kc_club_weihnachtsbaum", t <= 26 ? `${j}-12-${t}` : String(j)); localStorage.setItem("kc_club_weihnachtskarte", `${j}-12-${t}`); } catch {} });
    const seite = await ctx.newPage(); geholt = []; liste = ARCHIV;
    seite.on("pageerror", (e) => fehler.push(`[${g.name}] ${String(e.message || e).slice(0, 200)}`));
    await seite.routeWebSocket("**/*", () => {});
    await seite.route("**/*", (r) => {
      const u = new URL(r.request().url()), json = (b) => r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(b) });
      if (u.origin === BASIS || u.protocol === "data:" || u.protocol === "blob:") return r.continue();
      if (!/\/functions\/v1\//.test(u.pathname)) return r.abort(); // nichts nach draußen
      let p = {}; try { p = JSON.parse(r.request().postData() || "{}"); } catch {}
      if (p.action === "init") return json(INIT);
      if (p.action === "archiv_liste") return json(liste);
      if (p.action === "buero_start") return json({ sitzungen: [], eingang: { ausleihen: 0, vorschlaege: 0, hilfe: 0, archiv: 0, aufgaben: 0, entwuerfe: 0 } });
      if (p.action === "archiv_aendern") gesendet = p;
      if (/^archiv_(hochladen|fassung|loeschen|gleiche)$/.test(p.action)) rufe.push(p);
      if (p.action === "archiv_gleiche") return json(p.sha256 ? { ids: gleich } : { gruppen: [[dF(5).id, dF(6).id]] });
      if (p.action === "archiv_hochladen") return json({ ok: true, id: "neu", fassung: p.ersetzt ? true : undefined, register: p.register });
      if (/_url$|archiv_datei/.test(p.action || "")) { const d = liste.dokumente.find((x) => JSON.stringify(p).includes(x.datei) || JSON.stringify(p).includes(x.id)); return json({ url: `${BASIS}/${d?.mime === "text/plain" ? "probe.txt" : "dokumente/Koecheclub-App_Kurzanleitung.pdf"}`, name: d?.name, mime: d?.mime }); }
      return json({ ok: true });
    });
    await seite.goto(`${BASIS}/index.html?k=0123456789abcdef0123456789abcdef`);
    await seite.waitForFunction(() => typeof ICH !== "undefined" && !!ICH, null, { timeout: 30000 });
    await seite.waitForTimeout(2000);
    for (let i = 0; i < 3; i++) { const zu = await seite.$("button.blatt-x"); if (!zu || !(await zu.isVisible())) break; await zu.click().catch(() => {}); await seite.waitForTimeout(300); }
    await seite.click('button:has-text("Keine Tipps mehr anzeigen")', { timeout: 4000 }).then(() => seite.addStyleTag({ content: "#meldung, .meldung, .toast { display: none !important }" })).catch(() => {}); // „Tipp des Tages“ liegt sonst über den Bildern
    const foto = async (n) => { if (BILDER) await seite.screenshot({ path: path.join(BILDER, `${g.name}-${n}.png`) }); };
    const quer = async (wo) => assert.ok(await seite.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2 && ($("ivBlatt") ? [...$("ivBlatt").querySelectorAll("button,select,input,img")].every((x) => x.getBoundingClientRect().right <= innerWidth + 2) : true)), `${g.name}: ${wo} ragt über den Rand`);
    const stand = () => seite.textContent(".iv-stand"), text = () => seite.textContent("#ivErgebnis");
    // ----- Regal: ein eigener Ordner ohne Jahr -----
    await seite.evaluate(() => arStart()); await seite.waitForSelector("#arListe .regal");
    await seite.waitForTimeout(500);
    assert.match(await seite.textContent("#arListe"), /Mein Ordner/); assert.doesNotMatch(await seite.textContent("#arListe"), /weiteres Jahr/);
    await quer("Regal"); await foto("1-regal");
    // ----- Inhaltsverzeichnis: Suche über alles -----
    await seite.evaluate(() => ivAnsicht()); await seite.waitForSelector("#ivSuche");
    assert.match(await stand(), /^8 Einträge/); await quer("Verzeichnis"); await foto("2-verzeichnis");
    await seite.fill("#ivSuche", "gluhwein"); assert.match(await stand(), /^1 Treffer/, "Stichwort ohne Umlaut"); assert.match(await text(), /Preisliste/);
    await seite.fill("#ivSuche", "sommerfest"); assert.match(await stand(), /^1 Treffer/, "Clubleben wird beim Suchen mit gefunden");
    await seite.fill("#ivSuche", "grillabend"); assert.match(await text(), /Fotoalben/, "Album gefunden");
    await seite.fill("#ivSuche", "gibtesnicht"); assert.match(await text(), /Nichts gefunden/);
    // ----- Vorschau: lädt genau eine Datei -----
    await seite.fill("#ivSuche", "preisliste"); assert.equal(geholt.length, 0, "ohne Antippen wird nichts geladen");
    await seite.click("#ivErgebnis .iv-eintrag .iv-d"); await seite.waitForSelector("#ivVorInhalt img", { timeout: 20000 });
    assert.equal(geholt.length, 1, "eine Datei"); await seite.waitForTimeout(600); await quer("Vorschau"); await foto("3-vorschau");
    await seite.click("#ivErgebnis .iv-eintrag .iv-d"); assert.equal(await seite.$("#ivVorInhalt"), null, "wieder zu");
    await seite.fill("#ivSuche", "probe-meldung"); await seite.click("#ivErgebnis .iv-eintrag .iv-d"); await seite.waitForSelector("#ivVorInhalt pre"); assert.match(await seite.textContent("#ivVorInhalt"), /Zeile zwei/);
    // ----- Filter und Ansichten -----
    await seite.click(".iv-stand button"); assert.equal(await seite.inputValue("#ivSuche"), "");
    await seite.selectOption("#ivJahr", "2025"); assert.match(await stand(), /^2 Treffer/); await seite.selectOption("#ivJahr", "");
    await seite.selectOption("#ivTyp", "text"); assert.match(await stand(), /^1 Treffer/); await seite.selectOption("#ivTyp", "");
    await seite.click('.iv-sichten .chip:has-text("Neueste")'); assert.match(await seite.textContent("#ivErgebnis .iv-eintrag"), /Dienstplan Probe/); await quer("Neueste"); await foto("4-neueste");
    await seite.click('.iv-sichten .chip:has-text("A–Z")'); assert.match(await seite.textContent("#ivErgebnis .iv-eintrag"), /Dienstplan Probe/);
    // ----- Im Ordner zeigen → Mein Ordner mit Jahres-Auswahl -----
    await seite.fill("#ivSuche", "dienstplan vorjahr"); await seite.click("#ivErgebnis .iv-eintrag .iv-d"); await seite.click('.iv-vor button:has-text("Im Ordner zeigen")'); await seite.waitForTimeout(700);
    const inhalt = async () => seite.evaluate(() => $("arInhalt").innerText);
    let t = await inhalt(); assert.ok(/Dienstplan Probe/.test(t) && /Dienstplan Vorjahr/.test(t), "beide Jahre im selben Ordner"); await quer("Mein Ordner"); await foto("5-mein-ordner");
    await seite.evaluate(() => { const b = [...$("arInhalt").querySelectorAll("button")].find((x) => x.textContent.trim() === "📅 2025"); b.click(); }); await seite.waitForTimeout(300);
    t = await inhalt(); assert.ok(!/Dienstplan Probe/.test(t) && /Dienstplan Vorjahr/.test(t), "Jahr 2025 gewählt");
    // ----- Club-Ordner: je Thema einer, Jahr am Dokument, leere Register weggeklappt -----
    liste = CLUB; await seite.evaluate(() => { AR.ordner = null; AR.daten = null; arStart(); }); await seite.waitForFunction(() => document.querySelectorAll("#arListe .ordner").length >= 8); await seite.waitForTimeout(400);
    const namen = await seite.evaluate(() => [...document.querySelectorAll("#arListe .ordner .name")].map((x) => x.textContent));
    for (const f of Object.entries(FESTE)) if (f[0] !== "protokolle") assert.ok(namen.includes(f[1].titel), "im Regal: " + f[1].titel);
    const bloecke = await seite.evaluate(() => [...document.querySelectorAll("#arListe .abschnitt h3")].map((h) => [h.textContent, [...h.parentElement.nextElementSibling.querySelectorAll(".name")].map((x) => x.textContent)]));
    assert.deepEqual(bloecke.map((b) => b[0]), ["👤 Mein Ordner", "🗄️ Für alle", "🔒 Nur Clubleitung"], "drei Blöcke"); assert.deepEqual(bloecke[1][1], ["Chronik & Presse", "Clubleben", "Grillabend"]); assert.equal(bloecke[2][1].length, 6);
    await quer("Club-Regal"); await seite.evaluate(() => [...document.querySelectorAll("#arListe h3")].find((x) => /Für alle/.test(x.textContent)).scrollIntoView()); await foto("6-club-regal");
    // Jahr im Regal: nur Ordner mit Einträgen aus dem Jahr, das Jahr gilt im geöffneten Ordner weiter; Clubleben ist ein Ordner mit Jahresfilter
    await seite.selectOption("#arInhalt .ar-filter select", "2025"); assert.deepEqual(await seite.evaluate(() => [...document.querySelectorAll("#arListe .ordner .name")].map((x) => x.textContent)), ["Probe", "Clubleben"]);
    await seite.click('#arListe .ordner:has-text("Clubleben")'); await seite.waitForTimeout(300); t = await inhalt(); assert.ok(/Sommerfest 2025/.test(t) && !/Sommerfest im Garten/.test(t), "Clubleben 2025"); await quer("Clubleben"); await foto("6b-clubleben");
    await seite.evaluate(() => [...$("arInhalt").querySelectorAll("button")].find((b) => b.textContent === "Alle Jahre").click()); assert.match(await inhalt(), /Sommerfest im Garten/);
    await seite.evaluate(() => { AR.ordner = null; AR.jahr = ""; arFilterMerken(); arZeigen(); arOrdnerNeu(); }); assert.match(await seite.textContent("#arFenster"), /Passt es hier hinein\?[\s\S]*Feste & Fahrten/); await quer("Neuer Ordner"); await foto("6c-neuer-ordner");
    await seite.click('#arFenster button:has-text("Nein, neuer Ordner")'); await seite.waitForSelector("#arTitel"); await seite.evaluate(() => arBlattZu());
    // ----- Büro: Aktenschrank mit denselben Ordnern, Werkzeuge darunter -----
    await seite.evaluate(() => buStart()); await seite.waitForSelector(".bu-werkzeug"); await seite.waitForTimeout(800);
    assert.equal(await seite.locator(".bu-ordner").count(), 8, "7 Ordner + Inhaltsverzeichnis"); assert.equal(await seite.locator(".bu-werkzeug").count(), 7); await quer("Büro");
    await seite.evaluate(() => document.querySelector(".bu-raum").scrollIntoView()); await foto("6d-buero");
    await seite.click('.bu-werkzeug:has-text("Sitzung")'); await seite.click('#buWerkzeugBlatt .mini-kachel:has-text("Nachbereitung")'); await seite.waitForSelector(".bu-aufgeschlagen");
    assert.match(await seite.textContent(".bu-aufgeschlagen"), /Aufgaben verteilen/); await seite.evaluate(() => buZurueckOhne()); await seite.waitForSelector(".bu-ordner");
    await seite.click('.bu-ordner[aria-label="Feste & Fahrten"]'); await seite.waitForFunction(() => /Feste & Fahrten/.test($("arInhalt")?.innerText || "") && !!AR.ordner);
    await seite.evaluate(() => arStartFest("weihnachtsmarkt")); await seite.waitForSelector(".ar-register");
    t = await inhalt(); assert.ok(/2027/.test(t) && /2026/.test(t), "Jahres-Auswahl"); assert.match(t, /Finanzen/); assert.match(t, /3 leere Register zeigen/); assert.doesNotMatch(t, /Checklisten/); await quer("Weihnachtsmarkt"); await foto("7-weihnachtsmarkt");
    const jahrKlick = (j) => seite.evaluate((x) => [...$("arInhalt").querySelectorAll("button")].find((b) => b.textContent.trim() === "📅 " + x).click(), j);
    await jahrKlick(2027); t = await inhalt(); assert.ok(/Platzvertrag/.test(t) && !/Preisliste/.test(t), "Vertrag vom Dezember zählt zum Markt 2027");
    await jahrKlick(2026); t = await inhalt(); assert.ok(!/Platzvertrag/.test(t) && /Preisliste/.test(t));
    await seite.click('#arInhalt button:has-text("leere Register zeigen")'); assert.match(await inhalt(), /Checklisten/);
    // Jahr am Dokument ändern
    await jahrKlick(2027); await seite.evaluate((id) => arDokForm(id), CLUB.dokumente.find((d) => d.jahr === 2027).id);
    assert.equal(await seite.inputValue("#arDokJahrWahl"), "2027"); await quer("Dokument ändern"); await foto("8-dokument");
    await seite.selectOption("#arDokJahrWahl", ""); await seite.click('#arFenster button:has-text("Speichern")'); await seite.waitForTimeout(500); assert.equal(gesendet?.jahr, null, "leer = aus dem Datum");
    await seite.evaluate(() => arStartFest("chronik", "Zeitungsartikel")); await seite.waitForTimeout(700); t = await inhalt(); assert.match(t, /Köcheclub in der Zeitung/); assert.equal(await seite.evaluate(() => AR.register), "Zeitungsartikel"); await foto("9-chronik");
    // ----- KC-CLUB-FASSUNGEN: nur die aktuelle im Ordner, frühere darunter -----
    liste = FASS; rufe = []; await seite.evaluate(() => { AR.daten = null; arStartFest("weihnachtsmarkt", "Preise & Werbung"); }); await seite.waitForSelector(".ar-frueher");
    assert.equal(await seite.locator("#arOrdnerListe > .ar-dok").count(), 1, "nur die aktuelle Fassung"); assert.match(await seite.textContent(".ar-frueher summary"), /Frühere Fassungen \(3\)/);
    assert.equal(await seite.textContent(".ar-register button.an small"), "1", "Zahl am Register ohne frühere");
    await seite.click(".ar-frueher summary"); assert.equal(await seite.locator(".fs-alt:visible").count(), 3); await quer("Frühere Fassungen"); await foto("10-fassungen");
    assert.equal(await seite.evaluate(() => !!document.querySelector("#anlageDateiFenster,#pdfBlatt")), false, "Aufklappen öffnet keine Datei");
    await seite.click('.fs-alt button[aria-label="Mehr zu dieser Fassung"]'); assert.match(await seite.textContent("#arMenue"), /Als eigenes Dokument führen/); assert.doesNotMatch(await seite.textContent("#arMenue"), /Neue Fassung ablegen/);
    await seite.click('#arMenue button:has-text("Als eigenes Dokument führen")'); await seite.waitForTimeout(500); assert.deepEqual([rufe.at(-1).action, rufe.at(-1).von], ["archiv_fassung", undefined]);
    // Suchen findet auch frühere, mit Marke
    await seite.evaluate(() => { AR.register = ""; AR.ordnerSuche = "preisliste"; arZeigen(); }); assert.equal(await seite.locator("#arOrdnerListe > .ar-dok").count(), 4); assert.match(await inhalt(), /frühere Fassung/); await seite.evaluate(() => { AR.ordnerSuche = ""; arZeigen(); });
    // ----- Aufräumen: 1 Fassung zu viel + 1 Paar; nichts ist vorab angehakt -----
    assert.equal(await seite.textContent(".fs-zahl"), "3"); await seite.click('#arInhalt button:has-text("Aufräumen")'); await seite.waitForSelector("#afsInhalt .fs-gruppe"); await seite.waitForTimeout(300);
    t = await seite.textContent("#afsInhalt"); assert.ok(/Hier genügen 3 Fassungen/.test(t) && /Gehört das zusammen/.test(t) && /Völlig gleiche Dateien/.test(t), t);
    assert.equal(await seite.locator("#afsInhalt input:checked").count(), 0); assert.ok(await seite.isDisabled("#afsWeg")); assert.equal(await seite.locator('#afsInhalt .marke:has-text("kann weg")').count(), 1); await quer("Aufräumen"); await foto("11-aufraeumen");
    await seite.click('#afsInhalt button:has-text("Als Fassungen zusammenfassen")'); await seite.waitForTimeout(600); assert.deepEqual([rufe.at(-1).action, rufe.at(-1).id, rufe.at(-1).von], ["archiv_fassung", dF(7).id, dF(4).id], "älteres zeigt auf das neuere");
    await seite.check(`#afsInhalt input[value="${dF(3).id}"]`); assert.match(await seite.textContent("#afsWeg"), /1 in den Papierkorb/); await seite.click("#afsWeg"); await seite.click('.dlg-knoepfe [data-w="1"]'); await seite.waitForTimeout(600);
    assert.deepEqual([rufe.at(-1).action, rufe.at(-1).id], ["archiv_loeschen", dF(3).id]); await seite.evaluate(() => $("arAufraeumBlatt")?.remove());
    // ----- Ablegen: gleicher Name → Frage; Schließen legt nichts ab; gleiche Datei → „Dorthin“ -----
    const ablegen = async (titel, reg) => { rufe = []; await seite.evaluate(() => arDokForm()); await seite.setInputFiles("#arDateiEin", { name: "liste.txt", mimeType: "text/plain", buffer: Buffer.from("abc") }); await seite.waitForFunction(() => !!AR.datei); await seite.fill("#arDokTitel", titel); await seite.selectOption("#arDokReg", reg);
      await seite.click('#arFenster button:has-text("📥 Ablegen")'); await seite.waitForTimeout(700); return rufe.filter((x) => x.action === "archiv_hochladen"); };
    assert.equal((await ablegen("Preisliste Getränke (Stand 27.11.2026)", PW)).length, 0, "erst fragen"); assert.equal(rufe[0].sha256, "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
    assert.match(await seite.textContent(".dlg-kopf"), /Ersetzt das die alte Fassung/); await quer("Frage"); await foto("12-frage"); await seite.keyboard.press("Escape"); await seite.waitForTimeout(300); assert.equal(rufe.length, 1, "Schließen legt nichts ab"); assert.ok(await seite.$("#arFenster"));
    await seite.click('#arFenster button:has-text("📥 Ablegen")'); await seite.click('.dlg-knoepfe [data-w="1"]'); await seite.waitForTimeout(600); assert.equal(rufe.at(-1).ersetzt, dF(0).id, "neue Fassung der aktuellen");
    await ablegen("Preisliste Getränke", PW); await seite.click('.dlg-knoepfe [data-w="0"]'); await seite.waitForTimeout(600); assert.equal(rufe.at(-1).action, "archiv_hochladen"); assert.equal(rufe.at(-1).ersetzt, undefined, "eigenes Dokument");
    assert.equal((await ablegen("Ganz was Neues", "Sonstiges")).length, 1, "ohne Treffer keine Frage");
    gleich = [dF(5).id]; assert.equal((await ablegen("Anderer Name", PW)).length, 0); assert.match(await seite.textContent(".dlg-text"), /Lageplan[\s\S]*Weihnachtsmarkt › Sonstiges/); await seite.click('.dlg-knoepfe [data-w="1"]'); await seite.waitForTimeout(400);
    assert.equal(rufe.filter((x) => x.action === "archiv_hochladen").length, 0, "nicht doppelt"); assert.equal(await seite.evaluate(() => AR.register), "Sonstiges"); gleich = [];
    // Menü → Neue Fassung: Titel und Register stehen schon da, keine Rückfrage
    rufe = []; await seite.evaluate((id) => arDokForm("", id), dF(0).id); assert.equal(await seite.inputValue("#arDokTitel"), "Preisliste Getränke"); assert.equal(await seite.inputValue("#arDokReg"), PW); await quer("Neue Fassung"); await foto("13-neue-fassung");
    await seite.setInputFiles("#arDateiEin", { name: "x.txt", mimeType: "text/plain", buffer: Buffer.from("neu") }); await seite.waitForFunction(() => !!AR.datei); await seite.click('#arFenster button:has-text("📥 Ablegen")'); await seite.waitForTimeout(600); assert.equal(rufe.at(-1).ersetzt, dF(0).id); assert.equal(rufe.length, 1);
    await seite.evaluate((id) => arFassungWaehlen(id), dF(6).id); await seite.waitForSelector("#arFassungBlatt .fs-wahl"); await quer("Zuordnen"); await seite.evaluate(() => $("arFassungBlatt").remove());
    // ----- KC-CLUB-DOKUMENT-SUCHE: Archiv, Ordner, Blatt aus dem Büro -----
    await seite.evaluate(() => { AR.ordner = null; AR.jahr = "2025"; arZeigen(); }); await seite.fill("#arSuche", "preisl"); t = await seite.innerText("#arListe"); assert.match(t, /^4 Treffer/, "gewähltes Jahr versteckt nichts"); assert.match(await seite.innerText("#arListe .ar-dok"), /25\.11\.2026/, "aktuelle zuerst"); await quer("Archiv-Suche"); await foto("14-suche");
    await seite.fill("#arSuche", "dienstpaln november"); assert.match(await seite.innerText("#arListe"), /ähnlich geschrieben/, "Tippfehler"); await seite.fill("#arSuche", "gibtesnicht"); assert.match(await seite.innerText("#arListe"), /Nichts gefunden/); await seite.evaluate(() => { AR.jahr = ""; AR.suche = ""; });
    await seite.evaluate(() => arStartFest("weihnachtsmarkt", "Preise & Werbung")); await seite.waitForSelector("#arOrdnerSuche"); await seite.waitForTimeout(400); await seite.fill("#arOrdnerSuche", "lageplan"); assert.equal(await seite.locator("#arOrdnerListe > .ar-dok").count(), 2, "anderes Register wird mit durchsucht");
    await seite.click('#arOrdnerListe button:has-text("Im ganzen Archiv suchen")'); await seite.waitForSelector("#arSuchTreffer .ar-such-zeile"); assert.equal(await seite.inputValue("#arSuchFeld"), "lageplan");
    await seite.fill("#arSuchFeld", ""); assert.match(await seite.innerText("#arSuchTreffer"), /Zuletzt abgelegt/); await seite.fill("#arSuchFeld", "spülmaschine"); assert.match(await seite.innerText("#arSuchTreffer"), /Geräte/); await quer("Suchblatt"); await foto("15-suchblatt");
    await seite.click('#arSuchTreffer button[aria-label="Im Ordner zeigen"]'); await seite.waitForTimeout(600); assert.equal(await seite.$("#arSuchFenster"), null); assert.match(await inhalt(), /Spülmaschine/); assert.equal(await seite.evaluate(() => AR.register), "Geräte");
    // ----- Liegt vielleicht falsch: Vorschlag, Passt so -----
    await seite.evaluate(() => { arStartFest("weihnachtsmarkt"); }); await seite.waitForTimeout(700); await seite.click('#arInhalt button:has-text("Aufräumen")'); await seite.waitForSelector("#afsInhalt .fs-gruppe"); t = await seite.innerText("#afsInhalt"); assert.match(t, /Liegt vielleicht falsch[\s\S]*Lageplan Weihnachtsmarkt[\s\S]*Planung & Dienste/); await quer("Falsch einsortiert"); await foto("16-falsch");
    await seite.click('#afsInhalt button:has-text("Dorthin")'); await seite.waitForTimeout(500); assert.deepEqual([gesendet.id, gesendet.register], [dF(8).id, "Planung & Dienste"]);
    await seite.click('#afsInhalt button:has-text("Passt so")'); await seite.waitForTimeout(300); assert.doesNotMatch(await seite.innerText("#afsInhalt"), /Liegt vielleicht falsch/); await seite.evaluate(() => $("arAufraeumBlatt")?.remove());
    await seite.evaluate(() => zeige("buero")); await seite.waitForSelector(".bu-suchfeld"); await quer("Büro"); await foto("17-buero"); await seite.click(".bu-suchfeld"); await seite.waitForSelector("#arSuchTreffer .ar-such-zeile"); assert.equal(await seite.evaluate(() => document.activeElement?.id), "arSuchFeld", "gleich lostippen"); await seite.evaluate(() => fensterZu($("arSuchFenster"))); await seite.waitForTimeout(400);
    await seite.click('.bu-werkzeug:has-text("Druckstudio")'); await seite.waitForSelector("#buDruckerBlatt .bu-wahl-gruppe"); assert.equal(await seite.locator("#buDruckerBlatt .bu-wahl-gruppe").count(), 4); assert.equal(await seite.locator("#buDruckerBlatt .mini-kachel").count(), 15); await quer("Druckstudio"); await foto("18-druckstudio");
    await seite.click('#buDruckerBlatt [data-zu]'); await seite.evaluate(() => buDrucker()); assert.equal(await seite.locator("#buDruckerBlatt .mini-kachel").count(), 15, "Drucker zeigt dasselbe"); await seite.click('#buDruckerBlatt [data-zu]');
    // Inhaltsverzeichnis: frühere nur beim Suchen
    await seite.evaluate(() => ivAnsicht()); await seite.waitForSelector("#ivSuche"); assert.match(await stand(), /^11 Einträge/); await seite.fill("#ivSuche", "preisliste"); assert.match(await stand(), /^4 Treffer/); assert.match(await text(), /früher/); await seite.evaluate(() => $("ivBlatt").remove());
    await ctx.close();
  }
  assert.deepEqual(fehler, [], "keine Programmfehler");
  console.log("inhaltsverzeichnis.browser: ok");
} finally { await browser.close(); server.close(); }
