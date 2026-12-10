// KC-CLUB-FENSTER-VERLAUF (3.94.0, Hansi 02.12.2026: „An vielen Stellen kann man die App einfach verlassen“ – Zurück-Knopf/Wischen, überall).
// Echter Browser, abgeschirmt (KC-TESTS-OHNE-ECHTSERVER): der Club-Server antwortet mit Testdaten. Geprüft:
//   1. ein Fenster (.blatt) bekommt beim Öffnen einen eigenen Verlaufseintrag (fenster: 1),
//   2. „Zurück“ schließt nur das Fenster und legt KEINEN Eintrag neu an (die Verlaufslänge bleibt) – Android überspränge ihn sonst,
//   3. ✕/fensterZu nimmt den Fenster-Eintrag still mit weg (keine Ansicht wechselt),
//   4. Startseite: Zurück mit offenem Fenster schließt das Fenster, das nächste Zurück landet auf dem Basis-Eintrag (Hinweis), nicht außerhalb der App,
//   5. ‹ (zurueck()) mit offenem Fenster geht eine Ansicht zurück, ohne Fenster-Eintrag übrig zu lassen,
//   6. aus einem Fenster heraus in eine andere Ansicht gewechselt → Zurück überspringt den alten Fenster-Eintrag (kein Leer-Schritt),
//   7. Druck-/Kontoauszug-Vorschau (ganzseitig, ohne .blatt): Zurück schließt nur die Vorschau (KC-CLUB-VOLLFENSTER-ZURUECK, 4.46.0),
//   8. alle übrigen Vollfenster (App-Kamera, Anruf, Einmal-Foto, Live-Bild, Rose, Büro-Pause, Heft-PDF) genauso.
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
  const stand = () => seite.evaluate(() => ({ s: history.state || {}, n: history.length, offen: document.querySelectorAll(".blatt:not(.versteckt)").length, ansicht: aktuelleAnsicht }));
  const oeffne = async (id) => { await seite.evaluate((i) => blattAuf(i, `<p>Testfenster ${i}</p><button class="knopf" id="${i}Zu" onclick="fensterZu($('${i}'))">Schließen</button>`), id); await seite.waitForTimeout(100); };
  const zurueckTaste = async () => { await seite.goBack({ waitUntil: "commit" }).catch(() => {}); await seite.waitForTimeout(400); };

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
  // eine Rückfrage „Du hast noch …“ (verlassenFragen) darf hier stehen – sie hat dann ihren eigenen Eintrag über der Basis
  if (e.offen && !e.s.fenster) melde("4: Rückfrage auf der Basis ohne eigenen Eintrag");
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
  await ctx.close();
} finally { await browser.close(); server.close(); }
if (fehler.length) { console.error("❌ Fenster-Verlauf (Browser): " + fehler.length + " Fund(e)\n" + fehler.join("\n")); process.exit(1); }
console.log("OK – Fenster-Verlauf (Browser): eigener Eintrag je Fenster, Zurück legt nichts neu an, ✕ räumt auf, Startseite bleibt geschützt, Druckvorschau und alle Vollfenster schließen mit Zurück.");
