// KC-CLUB-FENSTER-VERLAUF (3.94.0, Hansi 02.12.2026: „An vielen Stellen kann man die App einfach verlassen“ – Zurück-Knopf/Wischen, überall).
// Echter Browser, abgeschirmt (KC-TESTS-OHNE-ECHTSERVER): der Club-Server antwortet mit Testdaten. Geprüft:
//   1. ein Fenster (.blatt) bekommt beim Öffnen einen eigenen Verlaufseintrag (fenster: 1),
//   2. „Zurück“ schließt nur das Fenster und legt KEINEN Eintrag neu an (die Verlaufslänge bleibt) – Android überspränge ihn sonst,
//   3. ✕/fensterZu nimmt den Fenster-Eintrag still mit weg (keine Ansicht wechselt),
//   4. Startseite: Zurück mit offenem Fenster schließt das Fenster, das nächste Zurück landet auf dem Basis-Eintrag (Hinweis), nicht außerhalb der App,
//   5. ‹ (zurueck()) mit offenem Fenster geht eine Ansicht zurück, ohne Fenster-Eintrag übrig zu lassen,
//   6. aus einem Fenster heraus in eine andere Ansicht gewechselt → Zurück überspringt den alten Fenster-Eintrag (kein Leer-Schritt),
//   7. Druck-/Kontoauszug-Vorschau (ganzseitig, ohne .blatt): Zurück schließt nur die Vorschau (KC-CLUB-VOLLFENSTER-ZURUECK, 4.46.0),
//   8. alle übrigen Vollfenster (App-Kamera, Anruf, Einmal-Foto, Live-Bild, Rose, Büro-Pause, Heft-PDF, Film, Dienstwünsche) genauso,
//   9. KC-CLUB-ZURUECK-AUSSTIEG (4.104.0): Fenster, das OHNE Antippen aufgeht (Adventsgruß, Hilfe-Hinweis) → kein Verlaufseintrag (Android überspränge ihn
//      samt Startseite und Basis = App weg), sondern ein CloseWatcher; dessen „Zurück“ schließt nur das Fenster, ‹ ebenso,
//  10. gesperrtes neues Fenster (extOeffnen) → die App bleibt, Knopf „↗ Jetzt öffnen“ statt die App im selben Fenster zu ersetzen,
//  11. KC-CLUB-ZURUECK-NACHTIPP (4.150.0): nach „Zurück“ der Taste ohne neuen Tipp → Fenster ohne Eintrag, Ansicht-Wechsel ersetzt den Eintrag.
// Braucht Playwright mit Chromium. Läuft eigenständig: node tests/fenster-verlauf.browser.mjs
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const { chromium } = createRequire(import.meta.url)("playwright");
const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ICH = { person_id: "KC-P-TEST-FV-A", vorname: "Anna", name: "Anna Probe", admin: false, vorstand: false, aemter: [], rollen: [] };
const INIT = { ok: true, ich: ICH,
  einstellungen: { begruessung: { gesehen: true }, unterstuetzung: "normal", einweisung: { an: false, gesehen: {} }, spiel_einladung: { an: false }, ansicht: { art: "erweitert", gewaehlt: true }, einladung: { aus: true } },
  mitglieder: [], treffen: [], chats: [], pinnwand: [], termine: [], zaehler: {}, kacheln: null };

const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".css": "text/css", ".json": "application/json",
  ".webmanifest": "application/manifest+json", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".mp3": "audio/mpeg", ".wasm": "application/wasm", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => {
  const p = path.normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
  const datei = path.join(WURZEL, p || "index.html");
  if (!datei.startsWith(WURZEL) || !fs.existsSync(datei) || fs.statSync(datei).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "Content-Type": MIME[path.extname(datei)] || "application/octet-stream" }); fs.createReadStream(datei).pipe(res);
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const BASIS = `http://127.0.0.1:${server.address().port}`;

const fehler = [], melde = (t) => fehler.push(t);
// KC-TESTS-OHNE-ECHTSERVER: Netzsperre – die echten Server-Adressen zeigen ins Leere, auch an der Abschirmung vorbei
const OHNE_ECHTSERVER = "--host-resolver-rules=MAP *.supabase.co 0.0.0.0, MAP *.supabase.com 0.0.0.0, MAP *.workers.dev 0.0.0.0, MAP speed.cloudflare.com 0.0.0.0, MAP api.github.com 0.0.0.0";
const browser = await chromium.launch({ args: [OHNE_ECHTSERVER, "--no-proxy-server" /* hinter einem Proxy löst sonst der Proxy die Namen auf */] });
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin",
    userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36" });
  // Fund 24.12.2026 (rot „9: ‹ hat einen Eintrag angelegt“): seit Heiligabend gehen beim Start Weihnachtsbaum und Karte von selbst auf – die Fenster der
  // Feiertage hier als „schon gesehen“ merken (wie im Rundgang), der Test prüft den Verlauf der Fenster, die er selbst öffnet
  await ctx.addInitScript(() => { try { const [j, m, t] = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()).split("-").map(Number);
    if (m === 12) { localStorage.setItem("kc_club_weihnachtsbaum", t <= 26 ? `${j}-12-${t}` : String(j)); /* 4.147.0: am 24.–26.12. je Tag gemerkt */ localStorage.setItem("kc_club_weihnachtskarte", `${j}-12-${t}`); localStorage.setItem("kc_club_wg_frage", String(j)); localStorage.setItem("kc_club_jw_silvester", String(j)); }
    if (m === 1) localStorage.setItem("kc_club_jw_neujahr", String(j)); } catch {} });
  const seite = await ctx.newPage();
  seite.on("pageerror", (e) => melde("Programmfehler: " + String(e.message || e).slice(0, 200)));
  await seite.routeWebSocket(/realtime\/v1\/websocket/, (ws) => ws.close());
  await seite.route("**/*", (r) => {
    const u = new URL(r.request().url());
    if (u.origin === BASIS || u.protocol === "data:" || u.protocol === "blob:") return r.continue();
    if (/\/functions\/v1\/kc-club$/.test(u.pathname)) {
      let a = ""; try { a = JSON.parse(r.request().postData() || "{}").action; } catch {}
      return r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(a === "init" ? INIT : { ok: true }) });
    }
    if (/\/functions\/v1\//.test(u.pathname)) return r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: "{}" });
    return r.abort(); // nichts nach draußen
  });
  await seite.goto(`${BASIS}/index.html?k=0123456789abcdef0123456789abcdef`);
  await seite.waitForFunction(() => typeof ICH !== "undefined" && !!ICH && history.state?.v === "start", null, { timeout: 30000 }).catch(() => melde("Start: nicht angemeldet"));
  await seite.waitForTimeout(1500);
  // Start-Hinweise u. Ä., die von selbst aufgehen, schließen – der Test öffnet seine Fenster selbst
  await seite.evaluate(() => document.querySelectorAll(".blatt:not(.versteckt)").forEach(fensterZu));
  await seite.waitForTimeout(300);
  const stand = () => seite.evaluate(() => ({ s: history.state || {}, n: history.length, offen: document.querySelectorAll(".blatt:not(.versteckt)").length, ansicht: aktuelleAnsicht, waechter: !!FV.waechter }));
  // Playwrights evaluate zählt als Antippen (userGesture) – so öffnet der Test Fenster „mit Tipp“. „Ohne Antippen“ (Punkt 9): ohneTipp
  const oeffne = async (id) => { await seite.evaluate((i) => blattAuf(i, `<p>Testfenster ${i}</p><button class="knopf" id="${i}Zu" onclick="fensterZu($('${i}'))">Schließen</button>`), id); await seite.waitForTimeout(100); };
  // ohne Antippen: der Code läuft erst, wenn die Aktivierung des letzten evaluate abgeklungen ist (Chrome: 5 s) – wie ein Fenster, das von selbst aufgeht
  const ohneTipp = async (code) => { await seite.evaluate((c) => setTimeout(() => (0, eval)(c), 5600), code); await seite.waitForTimeout(6000); };
  // 4.150.0 KC-CLUB-ZURUECK-NACHTIPP: nach einem Zurück der Taste zählt erst wieder ein echter Tipp. Die Schritte hier laufen über evaluate (kein echtes
  // Tipp-Ereignis) – darum gilt der nächste Schritt als angetippt, außer bei ohneTippDanach (Punkt 11). Das echte Verhalten samt Chromes
  // Überspring-Regel prüft tests/zurueck-echt.browser.mjs mit dem Zurück-Knopf des Browsers.
  const zurueckTaste = async (ohneTippDanach = false) => { await seite.goBack({ waitUntil: "commit" }).catch(() => {}); await seite.waitForTimeout(400);
    if (!ohneTippDanach) await seite.evaluate(() => { VERLAUF.nachZurueck = false; }).catch(() => {}); };

  // 1. + 2. Startseite: Fenster öffnen → eigener Eintrag; Zurück → Fenster zu, nichts neu angelegt
  let a = await stand();
  if (!a.s.v || a.s.v !== "start") melde("Start: nicht auf der Startseite (" + JSON.stringify(a.s) + ")");
  await oeffne("fvEins");
  let b = await stand();
  if (b.s.fenster !== 1) melde("1: Fenster hat keinen eigenen Verlaufseintrag");
  await zurueckTaste();
  let c = await stand();
  if (c.offen) melde("2: Zurück hat das Fenster nicht geschlossen");
  if (c.s.fenster || c.s.v !== "start") melde("2: nach Zurück nicht auf dem Start-Eintrag (" + JSON.stringify(c.s) + ")");
  if (c.n !== b.n) melde(`2: Zurück hat einen Eintrag neu angelegt (Länge ${b.n} → ${c.n})`);

  // 3. ✕ schließt → Fenster-Eintrag still weg
  await oeffne("fvZwei");
  await seite.tap("#fvZweiZu"); await seite.waitForTimeout(400);
  let d = await stand();
  if (d.offen) melde("3: ✕ hat das Fenster nicht geschlossen");
  if (d.s.fenster || d.s.v !== "start" || d.ansicht !== "start") melde("3: nach ✕ steht noch ein Fenster-Eintrag oder die Ansicht wechselte (" + JSON.stringify(d.s) + ", " + d.ansicht + ")");

  // 4. Startseite: Zurück mit Fenster, dann noch einmal Zurück → Basis-Eintrag (Hinweis „nochmal Zurück“), App noch da
  await oeffne("fvDrei");
  await zurueckTaste();
  await zurueckTaste();
  let e = await stand();
  if (!e.s.basis) melde("4: zweites Zurück landet nicht auf dem Basis-Eintrag (" + JSON.stringify(e.s) + ")");
  if (!/127\.0\.0\.1/.test(seite.url())) melde("4: App verlassen");
  // eine Rückfrage „Du hast noch …“ (verlassenFragen) darf hier stehen – sie geht im Zurück der Taste auf (ohne neuen Tipp): seit 4.150.0
  // (KC-CLUB-ZURUECK-NACHTIPP) darum ohne Verlaufseintrag, mit CloseWatcher
  if (e.offen && (e.s.fenster || !e.waechter)) melde("4: Rückfrage auf der Basis mit Verlaufseintrag oder ohne CloseWatcher (" + JSON.stringify(e.s) + ")");
  // aufräumen und neu auf die Startseite
  await seite.evaluate(() => document.querySelectorAll(".blatt:not(.versteckt)").forEach(fensterZu)); await seite.waitForTimeout(400);
  await seite.evaluate(() => zeige("start")); await seite.waitForTimeout(400);

  // 5. ‹ mit offenem Fenster in einer anderen Ansicht → eine Ansicht zurück, kein Fenster-Eintrag übrig
  await seite.evaluate(() => zeige("einstellungen")); await seite.waitForTimeout(400);
  await oeffne("fvVier");
  await seite.evaluate(() => zurueck("start")); await seite.waitForTimeout(600);
  let f = await stand();
  if (f.offen) melde("5: ‹ hat das Fenster offen gelassen");
  if (f.s.fenster || f.ansicht !== "start" || f.s.v !== "start") melde("5: ‹ nicht sauber eine Ansicht zurück (" + JSON.stringify(f.s) + ", " + f.ansicht + ")");

  // 6. aus dem Fenster heraus in eine andere Ansicht → Zurück überspringt den alten Fenster-Eintrag
  await seite.evaluate(() => zeige("einstellungen")); await seite.waitForTimeout(400);
  await oeffne("fvFuenf");
  await seite.evaluate(() => { fensterZu($("fvFuenf")); zeige("termine"); }); await seite.waitForTimeout(600);
  await zurueckTaste(); await seite.waitForTimeout(300);
  let g = await stand();
  if (g.s.fenster || g.ansicht !== "einstellungen") melde("6: Zurück aus der Folgeansicht nicht direkt in den Einstellungen (" + JSON.stringify(g.s) + ", " + g.ansicht + ")");

  // 7. KC-CLUB-VOLLFENSTER-ZURUECK (4.46.0, Fund Hansi 10.12.2026 beim Kontoauszug): Druckvorschau (ganzseitig, ohne .blatt) – wie beim Kontoauszug erst die
  // Auswahl (druckBlatt), dann die Vorschau. „Zurück“ schließt NUR die Vorschau, die Ansicht bleibt; vorher blätterte Zurück darunter bis aus der App.
  const vs = () => seite.evaluate(() => ({ s: history.state || {}, n: history.length, vorschau: !$("druckVorschau").classList.contains("versteckt"), ansicht: aktuelleAnsicht }));
  await seite.evaluate(() => zeige("einstellungen")); await seite.waitForTimeout(400);
  await seite.evaluate(() => { DRUCKARTEN.fvTest = { titel: "Test", optionen: () => "<p>Auswahl</p>", bauen: () => ({ titel: "Test", html: "<p>Testblatt</p>" }) }; druckStarten("fvTest"); });
  await seite.waitForTimeout(300);
  await seite.evaluate(() => druckVorschau()); await seite.waitForTimeout(600);
  const h1 = await vs();
  if (!h1.vorschau || h1.s.fenster !== 1) melde("7: Vorschau offen ohne eigenen Fenster-Eintrag (" + JSON.stringify(h1.s) + ")");
  await zurueckTaste();
  const h2 = await vs();
  if (h2.vorschau) melde("7: Zurück hat die Vorschau nicht geschlossen");
  if (h2.ansicht !== "einstellungen" || h2.s.v !== "einstellungen" || h2.s.fenster) melde("7: Zurück hat die Ansicht verlassen (" + JSON.stringify(h2.s) + ", " + h2.ansicht + ")");
  // ✕ Schließen nimmt den Eintrag still mit weg
  await seite.evaluate(() => { druckStarten("fvTest"); }); await seite.waitForTimeout(200);
  await seite.evaluate(() => druckVorschau()); await seite.waitForTimeout(600);
  await seite.evaluate(() => druckVorschauZu()); await seite.waitForTimeout(500);
  const h3 = await vs();
  if (h3.vorschau || h3.s.fenster || h3.ansicht !== "einstellungen") melde("7: ✕ Schließen ließ einen Fenster-Eintrag stehen (" + JSON.stringify(h3.s) + ", " + h3.ansicht + ")");
  if (!/127\.0\.0\.1/.test(seite.url())) melde("7: App verlassen");

  // 8. Alle übrigen Vollfenster (data-vollfenster): je öffnen → Zurück → nur das Fenster ist zu, die Ansicht bleibt, App nicht verlassen
  const FAELLE = [
    { n: "App-Kamera", auf: () => { $("appKamera").classList.remove("versteckt"); }, offen: () => !$("appKamera").classList.contains("versteckt") },
    { n: "Anruf (verkleinert, Gespräch läuft weiter)", auf: () => { RUF = { art: "audio", gegen: { name: "Test Person" }, start: Date.now(), testlauf: true }; anrufSchirm({ name: "Test Person" }); }, offen: () => !$("anrufSchirm").classList.contains("versteckt"), danach: () => { RUF = null; } },
    { n: "Einmal-Foto", auf: () => { const f = document.createElement("div"); f.id = "einmalSchirm"; f.className = "einmal-schirm"; f.dataset.vollfenster = "einmalSchliessen"; f.innerHTML = "<p>Foto</p>"; document.body.appendChild(f); }, offen: () => !!$("einmalSchirm") },
    { n: "Live-Bild (Zuschauen)", auf: () => { vfSchirm(); }, offen: () => !!$("spgSchirm") },
    { n: "Rose", auf: async () => { await teilLaden("szenen"); roseZeigen("Anna", null); }, offen: () => !!$("roseSchicht") },
    { n: "Büro-Pause", auf: async () => { await teilLaden("buero"); buPause(); }, offen: () => !!$("buSchoner") },
    { n: "Heft-PDF", auf: async () => { await teilLaden("magazin"); MAGHP.url = "about:blank"; magHeftDrucken(); }, offen: () => !!$("magHeftAnsicht") },
    // 4.104.0 KC-CLUB-ZURUECK-AUSSTIEG: vorher legte die Zurück-Steuerung für Film und Dienstwünsche im popstate einen Eintrag neu an (Android übersprang ihn)
    { n: "Film", auf: () => { FILME.length && filmZeigen(FILME[0].id); }, offen: () => !!$("filmSchicht") },
    { n: "Dienstwünsche", auf: () => { dwOeffnen(); }, offen: () => !!$("dwFenster") },
  ];
  for (const [i, f] of FAELLE.entries()) {
    await seite.evaluate(() => zeige("einstellungen")); await seite.waitForTimeout(400);
    try { await seite.evaluate(`(${f.auf})()`); } catch (e) { melde(`8 ${f.n}: ließ sich im Test nicht öffnen – ${String(e.message).slice(0, 120)}`); continue; }
    await seite.waitForTimeout(500);
    const o = await seite.evaluate(`({ offen: (${f.offen})(), s: history.state || {} })`);
    if (!o.offen) { melde(`8 ${f.n}: nicht geöffnet`); continue; }
    if (o.s.fenster !== 1) melde(`8 ${f.n}: kein eigener Fenster-Eintrag (${JSON.stringify(o.s)})`);
    await zurueckTaste(); await seite.waitForTimeout(700);
    const z = await seite.evaluate(`({ offen: (${f.offen})(), s: history.state || {}, ansicht: aktuelleAnsicht })`);
    if (z.offen) melde(`8 ${f.n}: Zurück hat das Fenster nicht geschlossen`);
    if (z.ansicht !== "einstellungen" || z.s.v !== "einstellungen" || z.s.fenster) melde(`8 ${f.n}: Zurück hat die Ansicht verlassen (${JSON.stringify(z.s)}, ${z.ansicht})`);
    if (!/127\.0\.0\.1/.test(seite.url())) { melde(`8 ${f.n}: App verlassen`); break; }
    if (f.danach) await seite.evaluate(`(${f.danach})()`);
    await seite.evaluate(() => document.querySelectorAll(".blatt:not(.versteckt)").forEach(fensterZu)); await seite.waitForTimeout(300);
  }

  // 9. KC-CLUB-ZURUECK-AUSSTIEG: Fenster geht OHNE Antippen auf (wie der Adventsgruß beim Start) → kein Eintrag, sondern CloseWatcher
  await seite.evaluate(() => { window.bwEinladungPruefen = () => {}; zeige("start"); }); // die Bewegungs-Einladung käme im Test sonst immer wieder
  // Start-Hinweise, die von selbst nacheinander aufgehen (Gruß, Einladung …), abwarten und schließen, bis 3 s lang keiner mehr kommt
  for (let i = 0, ruhig = 0; i < 12 && ruhig < 2; i++) {
    await seite.waitForTimeout(1500);
    ruhig = (await seite.evaluate(() => { const o = [...document.querySelectorAll(FENSTER_ZURUECK)]; o.forEach(fensterZu); return o.length; })) ? 0 : ruhig + 1;
  }
  const v9 = await stand();
  await ohneTipp('blattAuf("fvAuto", "<p>Von selbst aufgegangen</p>")');
  const n9 = await seite.evaluate(() => ({ s: history.state || {}, n: history.length, waechter: !!FV.waechter, offen: !!$("fvAuto") }));
  if (!n9.offen) melde("9: Testfenster nicht offen");
  if (n9.s.fenster || n9.n !== v9.n) melde(`9: Fenster ohne Antippen hat einen Verlaufseintrag angelegt (${JSON.stringify(n9.s)}, Länge ${v9.n} → ${n9.n}) – Android überspränge ihn`);
  if (!n9.waechter) melde("9: kein CloseWatcher für das Fenster ohne Antippen");
  await seite.evaluate(() => FV.waechter?.requestClose ? FV.waechter.requestClose() : FV.waechter?.close()); await seite.waitForTimeout(400); // = Android-Zurück
  const z9 = await seite.evaluate(() => ({ s: history.state || {}, n: history.length, waechter: !!FV.waechter, offen: !!$("fvAuto"), ansicht: aktuelleAnsicht }));
  if (z9.offen) melde("9: Zurück (CloseWatcher) hat das Fenster nicht geschlossen");
  if (z9.ansicht !== "start" || z9.s.v !== "start" || z9.n !== v9.n || z9.waechter) melde(`9: nach Zurück nicht sauber auf der Startseite (${JSON.stringify(z9.s)}, ${z9.ansicht}, Länge ${z9.n})`);
  // ✕ schließt → Wächter weg
  await ohneTipp('blattAuf("fvAuto2", "<p>Von selbst</p>")');
  await seite.evaluate(() => fensterZu($("fvAuto2"))); await seite.waitForTimeout(300);
  if (await seite.evaluate(() => !!FV.waechter)) melde("9: ✕ ließ den CloseWatcher stehen");
  // ‹ mit Fenster ohne Eintrag: Fenster zu, eine Ansicht zurück, nichts neu angelegt
  await seite.evaluate(() => zeige("einstellungen")); await seite.waitForTimeout(400);
  const v9b = await stand();
  await ohneTipp('blattAuf("fvAuto3", "<p>Von selbst</p>")');
  await seite.evaluate(() => zurueck("start")); await seite.waitForTimeout(600);
  const z9b = await seite.evaluate(() => ({ s: history.state || {}, n: history.length, offen: !!$("fvAuto3"), ansicht: aktuelleAnsicht }));
  if (z9b.offen || z9b.ansicht !== "start" || z9b.s.v !== "start" || z9b.s.fenster) melde(`9: ‹ mit Fenster ohne Eintrag nicht sauber zurück (${JSON.stringify(z9b.s)}, ${z9b.ansicht})`);
  if (z9b.n !== v9b.n) melde(`9: ‹ hat einen Eintrag angelegt (${v9b.n} → ${z9b.n})`);

  // 10. gesperrtes neues Fenster → App bleibt, „↗ Jetzt öffnen“
  const url10 = seite.url();
  await seite.evaluate(() => { window.__open = window.open; window.open = () => null; extOeffnen("https://example.invalid/test.pdf"); window.open = window.__open; }); await seite.waitForTimeout(400);
  if (seite.url() !== url10) melde("10: extOeffnen hat die App verlassen (" + seite.url() + ")");
  else if (!(await seite.evaluate(() => !!document.querySelector("#anlLinkBlatt a[target=_blank]")))) melde("10: kein Knopf „↗ Jetzt öffnen“");

  // 11. KC-CLUB-ZURUECK-NACHTIPP (4.150.0): nach „Zurück“ der Taste OHNE neuen Tipp geht ein Fenster auf (Start-Hinweis, Rückfrage) → kein Verlaufseintrag,
  // obwohl der letzte Tipp keine 5 s her ist (isActive wahr); eine Ansicht wechselt von selbst → Eintrag ersetzt statt neu angelegt
  await seite.evaluate(() => { document.querySelectorAll(FENSTER_ZURUECK).forEach(fensterZu); VERLAUF.nachZurueck = false; zeige("start"); }); await seite.waitForTimeout(400);
  await seite.evaluate(() => { VERLAUF.nachZurueck = false; zeige("termine"); }); await seite.waitForTimeout(300);
  await seite.evaluate(() => { VERLAUF.nachZurueck = false; zeige("einstellungen"); }); await seite.waitForTimeout(300);
  await zurueckTaste(true);
  const v11 = await seite.evaluate(() => ({ s: history.state || {}, n: history.length, nz: VERLAUF.nachZurueck, akt: navigator.userActivation.isActive, ansicht: aktuelleAnsicht }));
  if (!v11.nz || v11.ansicht !== "termine") melde(`11: Zurück der Taste nicht gemerkt (${JSON.stringify(v11)})`);
  await seite.evaluate(() => blattAuf("fvNach", "<p>Hinweis nach Zurück</p>")); await seite.waitForTimeout(300);
  const n11 = await seite.evaluate(() => ({ s: history.state || {}, n: history.length, waechter: !!FV.waechter, offen: !!$("fvNach") }));
  if (!n11.offen) melde("11: Testfenster nicht offen");
  if (n11.s.fenster || n11.n !== v11.n) melde(`11: Fenster nach Zurück ohne Tipp hat einen Verlaufseintrag angelegt (${JSON.stringify(n11.s)}, Länge ${v11.n} → ${n11.n}) – Chrome überspränge danach alle Einträge der App`);
  if (!n11.waechter) melde("11: kein CloseWatcher für das Fenster nach Zurück");
  // Zurück kommt im Verlauf an (PC, ohne CloseWatcher-Taste): Fenster zu, Ansicht bleibt, Verlauf unverändert (wieder betreten statt neu anlegen)
  await zurueckTaste(true); await seite.waitForTimeout(700);
  const z11 = await seite.evaluate(() => ({ s: history.state || {}, n: history.length, offen: !!$("fvNach"), ansicht: aktuelleAnsicht }));
  if (z11.offen) melde("11: Zurück hat das Fenster nicht geschlossen");
  if (z11.ansicht !== "termine" || z11.s.v !== "termine" || z11.s.fenster || z11.n !== v11.n) melde(`11: nach Zurück nicht wieder auf dem verlassenen Eintrag (${JSON.stringify(z11.s)}, ${z11.ansicht}, Länge ${v11.n} → ${z11.n})`);
  // Ansicht wechselt von selbst (ohne Tipp nach Zurück) → kein neuer Eintrag, Tiefe bleibt
  await seite.evaluate(() => zeige("mitglieder")); await seite.waitForTimeout(300);
  const w11 = await seite.evaluate(() => ({ s: history.state || {}, n: history.length, ansicht: aktuelleAnsicht }));
  if (w11.ansicht !== "mitglieder" || w11.s.v !== "mitglieder" || w11.s.tiefe !== z11.s.tiefe) melde(`11: Ansicht-Wechsel ohne Tipp nach Zurück nicht als Ersatz (${JSON.stringify(w11.s)}, vorher Tiefe ${z11.s.tiefe})`);
  // mit einem neuen Tipp wieder wie gewohnt: eigener Eintrag
  await seite.touchscreen.tap(3, 420); await seite.waitForTimeout(200);
  if (await seite.evaluate(() => VERLAUF.nachZurueck)) melde("11: ein echter Tipp hebt „nach Zurück“ nicht auf");
  await oeffne("fvNach2");
  if ((await stand()).s.fenster !== 1) melde("11: nach neuem Tipp bekommt das Fenster keinen eigenen Eintrag");
  await seite.evaluate(() => document.querySelectorAll(FENSTER_ZURUECK).forEach(fensterZu)); await seite.waitForTimeout(300);
  await ctx.close();
} finally { await browser.close(); server.close(); }
if (fehler.length) { console.error("❌ Fenster-Verlauf (Browser): " + fehler.length + " Fund(e)\n" + fehler.join("\n")); process.exit(1); }
console.log("OK – Fenster-Verlauf (Browser): eigener Eintrag je Fenster, Zurück legt nichts neu an, ✕ räumt auf, Startseite bleibt geschützt, Druckvorschau und alle Vollfenster schließen mit Zurück, Fenster ohne Antippen per CloseWatcher, gesperrtes Fenster verlässt die App nicht, nach Zurück ohne neuen Tipp kein neuer Eintrag.");
