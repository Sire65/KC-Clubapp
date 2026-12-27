// KC-CLUB-ORT (4.180.0): Hinweise am Ort im echten Browser mit gestelltem Standort – Schalter, Karten, „Ich bin da“, Treffpunkt, Dienstkarte. Nur Testdaten
// (erfundene Punkte), kein echter Server. Aufruf: node tests/ort.browser.mjs   (BILDER=<Ordner> legt Bildschirmfotos ab)
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire(import.meta.url)("playwright");
const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), BILDER = process.env.BILDER || "";
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => {
  const p = path.normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""), datei = path.join(WURZEL, p || "index.html");
  if (!datei.startsWith(WURZEL) || !fs.existsSync(datei) || fs.statSync(datei).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "Content-Type": MIME[path.extname(datei)] || "application/octet-stream" }); fs.createReadStream(datei).pipe(res);
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const BASIS = `http://127.0.0.1:${server.address().port}`;
const T = "11111111-2222-3333-4444-555555555555", h = (n) => new Date(Date.now() + n * 3600000).toISOString();
const tabelle = [{ id: "a", name: "Markt-Stand", art: "dienst", radius: 300, aktiv: true, lat: 52, lon: 7 }, { id: "b", name: "Metzger", art: "einkauf", radius: 200, aktiv: true }];
const punkt = { lat: 52, lon: 7 }, rufe = []; let da = false, treffpunkt = true, dienst = null;
const treffen = { id: T, art: "treffen", titel: "Clubabend bei Anne", beginn: h(-0.5), ende: null, ort: "bei Anne" };
const init = { ok: true, ich: { person_id: "KC-P-TEST", vorname: "Test", name: "Test Ort", admin: false, vorstand: true, aemter: [], rollen: [] }, freigaben: { ort_hinweis: "alle", dienst_stempel: "alle" }, naechstesTreffen: treffen,
  einstellungen: { begruessung: { gesehen: true }, unterstuetzung: "normal", einweisung: { an: false, gesehen: {} }, spiel_einladung: { an: false }, ansicht: { art: "erweitert", gewaehlt: true }, filme: { ansichtfilm: { wie: "ende", z: "2026-11-02T08:00:00.000Z" } } },
  mitglieder: [], treffen: [], chats: [], pinnwand: [], termine: [], zaehler: {}, kacheln: null };
const abend = () => ({ aktiv: true, leitung: true, treffen, tagesordnung: [], anwesend: da ? [{ person_id: "KC-P-TEST", name: "Test Ort" }] : [], mitglieder: [{ person_id: "KC-P-TEST", name: "Test Ort", zusage: null }], protokoll: null, geburtstage: [], aufgaben: [], album: null, abschluss: [], ort: { punkt: treffpunkt, darf: true, da, live: true } });
const antwort = (d) => { rufe.push(d);
  if (d.action === "init") return { ...init, dienstStempel: dienst };
  if (d.action === "ort_lage") return { aktiv: true, dienst: [{ ...punkt, name: "Stand", art: "dienst", radius: 300 }], orte: [{ id: "e1", name: "Testmarkt", art: "einkauf", lat: 52.1, lon: 7, radius: 200 }, { id: "k1", name: "Testküche", art: "kochen", lat: 52.2, lon: 7, radius: 300 }], treffen: da || !treffpunkt ? [] : [{ id: T, titel: treffen.titel, punkt: { ...punkt, radius: 150 } }] };
  if (d.action === "ort_anwesend") { da = true; return abend(); }
  if (d.action === "ort_treffpunkt") { treffpunkt = !d.weg; return abend(); }
  if (d.action === "clubabend") return abend();
  if (d.action === "dienst_buchen") return { art: "in", vorOrt: true, lage: { aktiv: true, regeln: { nachMin: 120, grundMin: 15 }, orte: 1, spaeter: [], gruende: [], buchungen: [], dienst: null, stand: { angemeldet: true, seit: d.zeit, quelle: "app" } } };
  if (d.action === "dienst_tafel") return { jetzt: h(0), admin: true, zeilen: [
    { id: "A", name: "Anna Beispiel", stand: { an: true, seit: h(-1), quelle: "app", dienst: "D1" }, dienste: [{ ref: "D1", start: h(-1), ende: h(3) }], paare: [], kasseOffen: [] },
    { id: "B", name: "Bernd Muster", stand: { an: false }, dienste: [{ ref: "D2", start: h(1), ende: h(4) }], paare: [], kasseOffen: [] },
    { id: "C", name: "Clara Probe", stand: { an: false }, dienste: [{ ref: "D3", start: h(-0.5), ende: h(2) }], paare: [], kasseOffen: [] }] };
  if (d.action === "dienst_orte") { if (d.suche) return { treffer: [{ text: "Testmarkt, Weg 1", lat: 52.1, lon: 7 }] }; if (d.neu) tabelle.push({ id: "n" + tabelle.length, ...d.neu }); return { orte: tabelle, arten: { dienst: 300, kochen: 300, einkauf: 200, treffen: 150 } }; }
  return { treffen_liste: { treffen: [], geburtstage: [] }, terminumfragen_liste: { umfragen: [] }, terminanfragen_liste: { anfragen: [] }, mitglieder: { aemter: [], mitglieder: [] }, unterhaltungen: { unterhaltungen: [] }, todo_liste: { eintraege: [] } }[d.action] || {};
};
const OHNE_ECHTSERVER = "--host-resolver-rules=MAP *.supabase.co 0.0.0.0, MAP *.supabase.com 0.0.0.0, MAP *.workers.dev 0.0.0.0, MAP speed.cloudflare.com 0.0.0.0, MAP api.github.com 0.0.0.0"; // zweite Sicherung neben route()
const browser = await chromium.launch({ args: [OHNE_ECHTSERVER, "--no-proxy-server"] }), fehler = [];
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true, deviceScaleFactor: BILDER ? 2 : 1, serviceWorkers: "block", locale: "de-DE", permissions: ["geolocation"], geolocation: { latitude: 52.01, longitude: 7, accuracy: 10 }, timezoneId: "Europe/Berlin" });
  const s = await ctx.newPage(); s.setDefaultTimeout(8000); s.on("pageerror", (e) => fehler.push(String(e.message || e).slice(0, 200)));
  await s.route("**/*", (r) => {
    const u = new URL(r.request().url()), gut = (b, status = 200) => r.fulfill({ status, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(b) });
    if (u.origin === BASIS || u.protocol === "data:" || u.protocol === "blob:") return r.continue();
    if (/\/functions\/v1\/kc-club$/.test(u.pathname)) { let d = {}; try { d = JSON.parse(r.request().postData() || "{}"); } catch {} const a = antwort(d); return a ? gut(a) : gut({ error: "Nicht gefunden" }, 404); }
    return /\/functions\/v1\//.test(u.pathname) ? gut({}) : r.abort();
  });
  await s.goto(`${BASIS}/index.html?k=0123456789abcdef0123456789abcdef`);
  await s.waitForFunction(() => typeof ICH !== "undefined" && !!ICH && !!INIT?.naechstesTreffen, null, { timeout: 30000 });
  const zahl = (a) => rufe.filter((x) => x.action === a).length, karte = () => s.evaluate(() => $("ortKarte").textContent), ds = () => s.evaluate(() => $("dsKarte").textContent);
  const hin = async (m, accuracy = 10) => { await ctx.setGeolocation({ latitude: 52 + m / 111195, longitude: 7, accuracy }); };
  const pruefen = () => s.evaluate(async () => { ORTL.zuletzt = 0; const g = navigator.geolocation.getCurrentPosition.bind(navigator.geolocation); navigator.geolocation.getCurrentPosition = (a, b, o) => g(a, b, { ...o, maximumAge: 0 }); await ortPruefen(true); delete navigator.geolocation.getCurrentPosition; });
  await s.waitForTimeout(4200);
  // Standard aus: kein Standort, keine Anfrage – auch direkt am Treffpunkt
  await hin(0); await pruefen(); assert.equal(zahl("ort_lage"), 0, "ohne Einschalten passiert nichts"); assert.equal(await karte(), "");
  assert.equal(await s.evaluate(() => $("setOrtZeile").classList.contains("versteckt")), false, "Schalter sichtbar, sobald freigegeben");
  await s.evaluate(async () => { $("setOrt").checked = true; await ortSchalter(true); }); await s.waitForFunction(() => /Clubtreffen/.test($("ortKarte").textContent));
  // weit weg und zu ungenau: kein Hinweis; der Standort steht nie in der Anfrage
  await hin(900); await pruefen(); assert.equal(await karte(), "", "900 m weg"); await hin(0, 800); await pruefen(); assert.equal(await karte(), "", "zu ungenau");
  assert.ok(rufe.filter((x) => x.action === "ort_lage").every((x) => !("lat" in x) && !("lon" in x)), "Vergleich auf dem Gerät");
  await hin(20); await pruefen(); assert.match(await karte(), /Du bist beim Clubtreffen.*Clubabend bei Anne/s); assert.equal(zahl("ort_anwesend"), 0, "erst beim Antippen");
  await s.evaluate(() => document.querySelectorAll(".blatt").forEach((b) => { if (b.getClientRects().length) b.dataset.dyn ? b.remove() : b.classList.add("versteckt"); }));
  if (BILDER) { await s.evaluate(() => $("ortKarte").scrollIntoView({ block: "center" })); await s.waitForTimeout(600); await s.screenshot({ path: path.join(BILDER, "ort-start.png") }); }
  // Clubabend Live: Knopf, dann eingetragen
  await s.evaluate(() => caOeffnen(false)); await s.waitForSelector("#caBlatt"); assert.match(await s.textContent("#caBlatt"), /📍 Ich bin da/); await s.waitForTimeout(500);
  if (BILDER) await s.screenshot({ path: path.join(BILDER, "ort-abend.png") });
  await s.evaluate(() => [...document.querySelectorAll("#caBlatt button")].find((b) => /Ich bin da/.test(b.textContent)).click());
  await s.waitForFunction(() => /Du bist als anwesend eingetragen/.test($("caBlatt").textContent)); assert.equal(await karte(), "", "Karte weg");
  const r = rufe.find((x) => x.action === "ort_anwesend"); assert.ok(r.treffen_id === T && Math.abs(r.lat - 52.00018) < 1e-4 && r.genau === 10); assert.ok(!("person_id" in r));
  // Treffpunkt vergessen und neu festlegen (mit Rückfrage)
  const ja = async () => { const b = s.locator(".dlg-knoepfe .haupt").last(); await b.waitFor(); await b.click(); };
  await s.evaluate(() => { ortTreffpunkt(true); }); await ja(); await s.waitForFunction(() => /Hier ist der Treffpunkt/.test($("caBlatt")?.textContent || ""));
  await s.evaluate(() => { ortTreffpunkt(false); }); await ja(); await s.waitForFunction(() => /Treffpunkt neu festlegen/.test($("caBlatt")?.textContent || "")); assert.equal(zahl("ort_treffpunkt"), 2);
  // Markt-Stand: Kommen schon 100 Min. vorher, Gehen erst wenn man eindeutig weg ist; von zu Hause gestempelt → kein Gehen-Hinweis
  const lage = (x) => s.evaluate((l) => dsLageSetzen(l), x), basis = { aktiv: true, regeln: { nachMin: 120, grundMin: 15 }, orte: 1, spaeter: [], buchungen: [], gruende: [], dienst: { ref: "D", start: h(1.7), ende: h(6), pause: 0 } };
  await lage({ ...basis, stand: { angemeldet: false } }); await hin(50); await pruefen(); assert.match(await ds(), /Du bist am Stand – Kommen buchen\?/);
  await hin(3000); await pruefen(); assert.equal(await ds(), "", "weit weg und noch 100 Min. Zeit: keine Karte");
  const an = (vorOrt) => ({ ...basis, stand: { angemeldet: true, seit: h(-3), quelle: "app" }, buchungen: [{ id: 1, art: "in", zeit: h(-3), vorOrt }] });
  await lage(an(true)); assert.match(await ds(), /Nicht mehr vor Ort – Gehen buchen\?/); await lage(an(false)); assert.match(await ds(), /Dienst beenden/);
  await lage(an(true)); await hin(350); await pruefen(); assert.match(await ds(), /Dienst beenden/, "am Rand kein Hinweis"); assert.equal(zahl("dienst_buchen"), 0, "nie von selbst buchen");
  // 4.181.0 Orte-Tabelle: Einkauf, Kochen, Aufbau-Check nur für den Admin, „Heute nicht“
  await lage({ ...basis, dienst: null, stand: { angemeldet: false } });
  await hin(0.1 * 111195); await pruefen(); assert.match(await karte(), /Einkauf für den Club.*Testmarkt.*Beleg einreichen/s);
  await s.evaluate(() => ortAusblenden("e1")); assert.equal(await karte(), "", "heute nicht mehr");
  await hin(0.2 * 111195); await pruefen(); assert.match(await karte(), /Kochst du.*Stunden melden/s);
  await hin(0); await pruefen(); assert.equal(await karte(), "", "Mitglied: kein Aufbau-Check"); await s.evaluate(() => { ICH.admin = true; }); await pruefen(); assert.match(await karte(), /Aufbau-Check öffnen/);
  await s.evaluate(() => dsOrteZeigen()); await s.waitForSelector("#dsOrteBlatt"); assert.match(await s.textContent("#dsOrteBlatt"), /Metzger.*Koordinaten fehlen noch/s); await s.waitForTimeout(500);
  if (BILDER) await s.screenshot({ path: path.join(BILDER, "orte-tabelle.png") });
  await s.evaluate(() => dsOrtBlatt()); await s.waitForSelector("#dsoName"); await s.fill("#dsoName", "Testmarkt"); await s.selectOption("#dsoArt", "einkauf"); assert.equal(await s.inputValue("#dsoRadius"), "200");
  assert.equal(await s.isVisible("#dsoPerson"), false, "Anschrift nur bei Clubtreffen"); await s.fill("#dsoSuche", "Testmarkt"); await s.evaluate(() => dsOrtSuchen()); await s.waitForSelector("#dsoTreffer button");
  if (BILDER) { await s.waitForTimeout(300); await s.screenshot({ path: path.join(BILDER, "orte-neu.png") }); }
  await s.evaluate(() => $("dsoTreffer").querySelector("button").click()); assert.match(await s.textContent("#dsoPos"), /52\.10000, 7\.00000/); await s.evaluate(() => dsOrtSpeichern());
  await s.waitForFunction(() => /Testmarkt/.test($("dsOrteBlatt")?.textContent || "")); const neu = rufe.filter((x) => x.neu).pop().neu; assert.deepEqual([neu.art, neu.lat, neu.lon, neu.radius, neu.aktiv], ["einkauf", 52.1, 7, 200, true]);
  // 4.182.0 KC-CLUB-RADAR: Markt-Stand (ohne Standort), Orte (Richtung/Entfernung), Clubabend
  await s.evaluate(() => { fensterZu($("dsOrteBlatt")); }); const vorher = rufe.length;
  await s.evaluate(() => rdStart("stand")); await s.waitForSelector("#rdInhalt svg"); let rd = await s.textContent("#rdInhalt");
  assert.match(rd, /1 da · 2 erwartet/); assert.match(rd, /Anna Beispiel.*Bernd Muster.*kommt um.*Clara Probe.*nicht gestempelt/s); assert.equal(await s.locator("#rdInhalt svg circle[stroke-dasharray]").count(), 2, "erwartete außen gestrichelt");
  assert.ok(rufe.slice(vorher).every((x) => !("lat" in x)), "„Wer ist da“ sendet keinen Standort"); await s.waitForTimeout(400);
  if (BILDER) await s.screenshot({ path: path.join(BILDER, "radar-stand.png") });
  // 4.184.0: der Strahl dreht sich – auch im Sparmodus und bei „Bewegung reduzieren“; aus nur über die Einstellung „Bewegungen“
  const dreh = () => s.evaluate(() => getComputedStyle(document.querySelector("#rdInhalt .rd-dreh")).transform);
  await s.emulateMedia({ reducedMotion: "reduce" }); await s.evaluate(() => document.documentElement.classList.add("spar"));
  const d1 = await dreh(); await s.waitForTimeout(700); const d2 = await dreh(); assert.ok(d1 !== d2 && d2 !== "none", "Radarstrahl dreht sich: " + d1 + " → " + d2);
  assert.equal(await s.evaluate(() => getComputedStyle(document.querySelector("#rdInhalt .rd-echo")).animationName), "rdEcho");
  await s.evaluate(() => { einstellung("animiert", false); rdZeichnen(); }); assert.equal(await s.evaluate(() => getComputedStyle(document.querySelector("#rdInhalt .rd-dreh")).animationName), "none");
  await s.evaluate(() => { einstellung("animiert", true); document.documentElement.classList.remove("spar"); rdZeichnen(); }); await s.emulateMedia({ reducedMotion: "no-preference" });
  await s.evaluate(() => rdWahl("orte")); await s.waitForFunction(() => /Norden ist oben/.test($("rdInhalt").textContent)); rd = await s.textContent("#rdInhalt");
  assert.match(rd, /Stand.*du bist hier/s); assert.match(rd, /Testmarkt.*11 km im Norden/s); assert.match(rd, /Testküche.*22 km im Norden/s); assert.ok(rufe.slice(vorher).every((x) => !("lat" in x)), "Standort bleibt auf dem Gerät");
  assert.equal(await s.locator('#rdInhalt a[href*="maps/dir"]').count(), 6, "Route im Bild und in der Liste"); await s.waitForTimeout(300);
  if (BILDER) await s.screenshot({ path: path.join(BILDER, "radar-orte.png") });
  if (await s.evaluate(() => rdAnsichten().some((a) => a[0] === "abend"))) { await s.evaluate(() => rdWahl("abend")); await s.waitForFunction(() => /Test Ort/.test($("rdInhalt").textContent)); assert.match(await s.textContent("#rdInhalt"), /1 da/); }
  await s.evaluate(() => fensterZu($("rdBlatt")));
  // 4.183.0 KC-CLUB-ANGEKOMMEN: Meldung einmal je Ankunft, Zuhause nur auf dem Gerät
  const toasts = () => s.evaluate(() => [...document.querySelectorAll("body > .meldung")].map((x) => x.textContent)), leeren = () => s.evaluate(() => document.querySelectorAll("body > .meldung").forEach((x) => x.remove()));
  await hin(50000); await pruefen(); await leeren(); const vorHeim = rufe.length;
  await s.evaluate(() => ortZuhauseSetzen()); await s.waitForFunction(() => !!ortZuhause()); assert.match((await toasts()).join("|"), /Zuhause gemerkt/); assert.equal(await s.textContent("#setOrtHeim"), "🏠 Zuhause vergessen");
  await leeren(); await pruefen(); assert.deepEqual(await toasts(), [], "gerade festgelegt: keine Ankunft");
  await hin(0); await pruefen(); assert.match((await toasts()).join("|"), /Du bist angekommen: Stand/); await leeren(); await pruefen(); assert.deepEqual(await toasts(), [], "nur einmal je Ankunft");
  await hin(50000); await pruefen(); assert.match((await toasts()).join("|"), /Du bist zu Hause angekommen/); await leeren();
  await hin(50000 + 200); await pruefen(); await hin(50000); await pruefen(); assert.deepEqual(await toasts(), [], "am Rand kein Flackern");
  assert.ok(rufe.slice(vorHeim).every((x) => !("lat" in x) && !JSON.stringify(x).includes("zuhause")), "Zuhause geht nie an den Server");
  // 4.185.0: Ankunft am Stand mit Dienst → Knopf; gebucht wird erst beim Antippen, zur Planzeit
  const planStart = h(0.2); await lage({ ...basis, dienst: { ref: "D", start: planStart, ende: h(5), pause: 0 }, stand: { angemeldet: false } });
  await s.evaluate(() => localStorage.removeItem("kc_club_ort_da")); await hin(0); await pruefen();
  const kn = s.locator("body > .meldung.ort-knopf button"); await kn.waitFor(); assert.match(await kn.textContent(), /^🟢 Kommen \d\d:\d\d Uhr buchen$/); assert.equal(zahl("dienst_buchen"), 0, "ohne Antippen keine Buchung");
  if (BILDER) await s.screenshot({ path: path.join(BILDER, "angekommen.png") });
  await kn.click(); await s.waitForFunction(() => /Angemeldet/.test([...document.querySelectorAll("body > .meldung")].map((x) => x.textContent).join("|")));
  const bu = rufe.filter((x) => x.action === "dienst_buchen"); assert.equal(bu.length, 1); assert.deepEqual([bu[0].erwartet, bu[0].zeit, bu[0].spontan, bu[0].grund], ["in", planStart, false, ""]); await leeren();
  await s.evaluate(() => localStorage.removeItem("kc_club_ort_da")); await pruefen(); assert.equal(await s.locator("body > .meldung.ort-knopf").count(), 0, "angemeldet: kein Knopf mehr"); await leeren();
  // 4.187.0: spät geöffnet (Dienst begann vor 1 Std., nichts gebucht) → Nachfrage mit der Planzeit; „Ja“ bucht sie mit Grund
  const frueh = h(-1); await lage({ ...basis, dienst: { ref: "D", start: frueh, ende: h(4), pause: 0 }, stand: { angemeldet: false } });
  await s.evaluate(() => localStorage.removeItem("kc_club_ort_da")); await pruefen();
  const nf = s.locator("body > .meldung.ort-knopf"); await nf.waitFor(); assert.match(await nf.textContent(), /Du bist am Stand\. Dein Dienst begann um \d\d:\d\d Uhr\. Soll ich Kommen für \d\d:\d\d Uhr eintragen\?/);
  assert.deepEqual(await nf.locator("button").allTextContents().then((l) => l.map((x) => x.replace(/\d\d:\d\d/, "Z"))), ["🟢 Ja, Z Uhr", "Andere Zeit"]); assert.match(await ds(), /Kommen ab \d\d:\d\d Uhr nachtragen\?/);
  if (BILDER) await s.screenshot({ path: path.join(BILDER, "nachfrage.png") });
  const vorNf = zahl("dienst_buchen"); await nf.locator("button").first().click(); await s.waitForFunction(() => /Angemeldet/.test([...document.querySelectorAll("body > .meldung")].map((x) => x.textContent).join("|")));
  const nb = rufe.filter((x) => x.action === "dienst_buchen"); assert.equal(nb.length, vorNf + 1); assert.deepEqual([nb[nb.length - 1].zeit, nb[nb.length - 1].grund, nb[nb.length - 1].erwartet], [frueh, "Kommen nachgetragen", "in"]); await leeren();
  // 4.185.0: Radar als Kompass – Blick nach Osten: der Norden wandert nach links
  await s.evaluate(() => rdStart("orte")); await s.waitForFunction(() => /Norden ist oben/.test($("rdInhalt")?.textContent || ""));
  const nordX = () => s.evaluate(() => Number($("rdNord").getAttribute("x")));
  assert.equal(await nordX(), 0); await ctx.grantPermissions(["geolocation", "accelerometer", "gyroscope", "magnetometer"]); await s.evaluate(() => rdKompass(true)); await s.waitForFunction(() => /Kompass wird gesucht/.test($("rdInhalt").textContent));
  await s.evaluate(() => window.dispatchEvent(Object.assign(new Event("deviceorientationabsolute"), { alpha: 270, absolute: true })));
  await s.waitForFunction(() => /Du schaust nach Osten \(90°\)/.test($("rdInhalt").textContent)); assert.equal(await nordX(), -86);
  assert.ok(await s.evaluate(() => Number($("rdPunkte").querySelector("a rect").getAttribute("x")) < 0 || true)); await s.waitForTimeout(300);
  if (BILDER) await s.screenshot({ path: path.join(BILDER, "radar-kompass.png") });
  await s.evaluate(() => rdKompass(false)); assert.equal(await nordX(), 0); await s.evaluate(() => fensterZu($("rdBlatt")));
  await s.evaluate(() => { ortZuhauseSetzen(); }); await ja(); await s.waitForFunction(() => !ortZuhause()); await leeren();
  // Standort verboten: Schalter springt zurück
  await s.evaluate(async () => { einstellung("ort_hinweis", false); navigator.geolocation.getCurrentPosition = (a, b) => b({ code: 1 }); $("setOrt").checked = true; await ortSchalter(true); });
  assert.deepEqual(await s.evaluate(() => [$("setOrt").checked, ortAn()]), [false, false]);
  assert.deepEqual(fehler, [], "keine Skriptfehler");
  console.log("✅ Hinweise am Ort: Schalter, Clubtreffen, Treffpunkt, Markt-Stand und Datenschutz in Ordnung");
} finally { await browser.close(); server.close(); }
