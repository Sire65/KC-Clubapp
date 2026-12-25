// KC-CLUB-ZURUECK-NACHTIPP (4.151.0, Hansi 24.12.2026 zu Karlas Verlauf: „Gibt es noch Stellen, wo man rausfliegt oder mit dem Android-Zurück-Pfeil
// aus dem Programm fliegt? Check nochmal die gesamte App“).
// Dieser Test drückt den ECHTEN Zurück-Knopf des Browsers (Mausklick auf den Knopf in der Leiste, über xdotool) – nur so greift Chromes Regel
// „Verlaufseinträge, die ohne Antippen angelegt wurden, werden beim Zurück übersprungen“. seite.goBack() (tests/fenster-verlauf.browser.mjs) umgeht
// die Regel und merkt ein Rausfliegen nicht. Gemessen am 24.12.2026 (Chromium 1243):
//   - Tipp → Einträge → Zurück der Taste → neuer Eintrag OHNE neuen Tipp → nächstes Zurück überspringt ALLE Einträge der Seite (= raus aus der App),
//     auch wenn der letzte Tipp keine 5 s her ist (navigator.userActivation.isActive ist dann noch wahr),
//   - ein eigenes history.back() der Seite ändert daran nichts; history.forward() und replaceState sind unschädlich; ein neuer Tipp heilt alles.
// Geprüft (jeweils: die App ist nach „Zurück“ noch da):
//   0. Messprobe: die Regel greift in diesem Browser wirklich (sonst wäre der Test wertlos),
//   1. Start-Hinweis geht nach „Zurück“ auf der Startseite von selbst auf → Zurück schließt nur den Hinweis,
//   2. Fenster mit Eingabe → Zurück → „Eingabe verwerfen?“ → Zurück → Zurück,
//   3. Ansicht wechselt nach „Zurück“ von selbst → Zurück,
//   4. großer Weihnachtsbaum beim Start (noch nichts angetippt) → Zurück lässt ihn vor „Weiter“ stehen, danach schließt Zurück ihn,
//   5. Krippe abgebrochen (App verlassen) → sie kommt beim Neuöffnen noch einmal, mit freiem „Weiter“.
// Echter Browser, abgeschirmt (KC-TESTS-OHNE-ECHTSERVER). Braucht Playwright mit Chromium, Xvfb und xdotool (Linux):
//   sudo apt-get install -y xvfb xdotool && node tests/zurueck-echt.browser.mjs
// Fehlen Xvfb/xdotool, meldet der Test „übersprungen“ (mit KC_ECHT_PFLICHT=1, wie in der CI, ist das ein Fehler).
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { execSync, spawn, spawnSync } from "node:child_process";

const gibt = (prog) => spawnSync("sh", ["-c", `command -v ${prog}`]).status === 0;
if (!gibt("xdotool") || !gibt("Xvfb")) {
  const t = "Zurück (echter Knopf): Xvfb oder xdotool fehlt – sudo apt-get install -y xvfb xdotool";
  if (process.env.KC_ECHT_PFLICHT) { console.error("❌ " + t); process.exit(1); }
  console.log("ÜBERSPRUNGEN – " + t); process.exit(0);
}
const { chromium } = createRequire(import.meta.url)("playwright");
const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ICH = { person_id: "KC-P-TEST-ZE-A", vorname: "Anna", name: "Anna Probe", admin: false, vorstand: false, aemter: [], rollen: [] };
const INIT = { ok: true, ich: ICH,
  einstellungen: { begruessung: { gesehen: true }, unterstuetzung: "normal", einweisung: { an: false, gesehen: {} }, spiel_einladung: { an: false }, ansicht: { art: "erweitert", gewaehlt: true }, einladung: { aus: true } },
  mitglieder: [], treffen: [], chats: [], pinnwand: [], termine: [], zaehler: {}, kacheln: null };
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".css": "text/css", ".json": "application/json",
  ".webmanifest": "application/manifest+json", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".mp3": "audio/mpeg", ".wasm": "application/wasm", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => {
  const p = path.normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
  if (p === "vorher.html") { res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }); return res.end("<!doctype html><title>vorher</title><p>Seite vor der App</p>"); }
  const datei = path.join(WURZEL, p || "index.html");
  if (!datei.startsWith(WURZEL) || !fs.existsSync(datei) || fs.statSync(datei).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "Content-Type": MIME[path.extname(datei)] || "application/octet-stream" }); fs.createReadStream(datei).pipe(res);
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const BASIS = `http://127.0.0.1:${server.address().port}`;
const warte = (ms) => new Promise((r) => setTimeout(r, ms));

// eigener Bildschirm (Xvfb) – das Browserfenster liegt links oben, der Zurück-Knopf der Leiste damit an fester Stelle
let anzeige = 0, xvfb = null;
for (let n = 91; n < 140 && !xvfb; n++) {
  if (fs.existsSync(`/tmp/.X${n}-lock`)) continue;
  const p = spawn("Xvfb", [`:${n}`, "-screen", "0", "1000x1000x24", "-nolisten", "tcp"], { stdio: "ignore" });
  await warte(700);
  if (p.exitCode === null) { xvfb = p; anzeige = n; }
}
if (!xvfb) { console.error("❌ Zurück (echter Knopf): Xvfb startet nicht"); process.exit(1); }
process.env.DISPLAY = `:${anzeige}`;
let ZURUECK_KNOPF = [20, 60]; // Zurück-Pfeil in der Browserleiste (Fenster bei 0,0) – Punkt 0 sucht die Stelle, falls eine andere Chromium-Fassung ihn verschiebt

const fehler = [], melde = (t) => fehler.push(t);
// KC-TESTS-OHNE-ECHTSERVER: Netzsperre – die echten Server-Adressen zeigen ins Leere, auch an der Abschirmung vorbei
const OHNE_ECHTSERVER = "--host-resolver-rules=MAP *.supabase.co 0.0.0.0, MAP *.supabase.com 0.0.0.0, MAP *.workers.dev 0.0.0.0, MAP speed.cloudflare.com 0.0.0.0, MAP api.github.com 0.0.0.0";
const browser = await chromium.launch({ headless: false, args: [OHNE_ECHTSERVER, "--no-proxy-server", "--no-sandbox", "--window-size=520,950", "--window-position=0,0"] });
try {
  // je Fall eine frische App: Seite „vorher“ → App. Landet „Zurück“ auf „vorher“, ist man aus der App geflogen.
  const fall = async (name, ablauf, { merker = true } = {}) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin",
      userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36" });
    try {
      // Fenster der Feiertage, die beim Start von selbst aufgehen, als „schon gesehen“ merken (wie tests/fenster-verlauf.browser.mjs)
      if (merker) await ctx.addInitScript(() => { try { const [j, m, t] = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()).split("-").map(Number);
        if (m === 12) { localStorage.setItem("kc_club_weihnachtsbaum", t <= 26 ? `${j}-12-${t}` : String(j)); localStorage.setItem("kc_club_weihnachtskarte", `${j}-12-${t}`); localStorage.setItem("kc_club_wg_frage", String(j)); localStorage.setItem("kc_club_jw_silvester", String(j)); }
        if (m === 1) localStorage.setItem("kc_club_jw_neujahr", String(j)); } catch {} });
      const seite = await ctx.newPage();
      seite.on("pageerror", (e) => melde(`${name}: Programmfehler: ` + String(e.message || e).slice(0, 200)));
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
      await seite.goto(`${BASIS}/vorher.html`);
      await seite.goto(`${BASIS}/index.html?k=0123456789abcdef0123456789abcdef`);
      await seite.waitForFunction(() => typeof ICH !== "undefined" && !!ICH && history.state?.v === "start", null, { timeout: 30000 });
      await warte(1500);
      // Programm OHNE Antippen ausführen: Playwrights evaluate zählte als Tipp (userGesture) und würde die Messung verfälschen
      const cdp = await ctx.newCDPSession(seite);
      const ohneTipp = async (code) => { const r = await cdp.send("Runtime.evaluate", { expression: typeof code === "function" ? `(${code})()` : code, userGesture: false, returnByValue: true, awaitPromise: true });
        if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
      const drin = () => /\/index\.html/.test(seite.url());
      const stand = async () => drin() ? await ohneTipp(() => ({ s: history.state || {}, n: history.length, offen: [...document.querySelectorAll(FENSTER_ZURUECK)].map((x) => x.id || x.className), ansicht: aktuelleAnsicht, waechter: !!FV.waechter })) : { raus: true, s: {}, offen: [] };
      const tipp = async () => { await seite.touchscreen.tap(3, 420); await warte(150); }; // echter Tipp auf eine leere Stelle am Rand
      const zurueckKnopf = async (danach = 800) => { await seite.bringToFront(); execSync(`xdotool mousemove ${ZURUECK_KNOPF[0]} ${ZURUECK_KNOPF[1]} click 1`); await warte(danach); };
      const aufraeumen = async () => { await ohneTipp(() => { window.bwEinladungPruefen = () => {}; document.querySelectorAll(FENSTER_ZURUECK).forEach(fensterZu); }); await warte(500); };
      await ablauf({ seite, ohneTipp, drin, stand, tipp, zurueckKnopf, aufraeumen });
    } catch (e) { melde(`${name}: Lauf-Fehler – ${String(e.message || e).slice(0, 200)}`); }
    finally { await ctx.close(); }
  };
  const inDieAnsichten = async ({ ohneTipp, tipp, aufraeumen }) => { // Start → Termine → Einstellungen, jeweils mit echtem Tipp davor (wie ein Mitglied)
    await aufraeumen(); await tipp();
    await ohneTipp(() => zeige("termine")); await warte(400); await tipp();
    await ohneTipp(() => zeige("mitglieder")); await warte(400); await tipp();
  };

  // 0. Messprobe: der Klick löst „Zurück“ aus, und Chromes Regel greift (roher Eintrag ohne Tipp nach Zurück → nächstes Zurück verlässt die Seite)
  let regel = false;
  await fall("0 Messprobe", async (t) => {
    await inDieAnsichten(t);
    let a = null;
    for (const stelle of [[20, 60], [20, 52], [22, 68], [18, 46], [24, 76], [30, 60]]) { ZURUECK_KNOPF = stelle; await t.zurueckKnopf(); a = await t.stand(); if (a.ansicht === "termine") break; }
    if (a.ansicht !== "termine") return melde(`0: der Klick auf den Zurück-Knopf des Browsers löst kein „Zurück“ aus (${JSON.stringify(a)}) – Lage des Knopfs prüfen`);
    await t.ohneTipp(() => history.pushState({ ...history.state, probe: 1 }, "", location.href)); await warte(300);
    await t.zurueckKnopf();
    regel = !t.drin();
    if (!regel) melde("0: Chromes Regel greift in diesem Browser nicht (roher Eintrag ohne Tipp wurde nicht übersprungen) – der Test misst so nichts; Regel neu ausmessen");
  });

  if (regel) {
    // 1. Start-Hinweis nach „Zurück“ auf die Startseite (geht von selbst auf, letzter Tipp keine 5 s her)
    await fall("1 Start-Hinweis", async (t) => {
      await t.aufraeumen(); await t.tipp();
      await t.ohneTipp(() => zeige("termine")); await warte(400); await t.tipp();
      await t.zurueckKnopf(400);
      await t.ohneTipp(() => blattAuf("zeHinweis", "<p>Hinweis, der von selbst aufgeht</p>")); await warte(400);
      const a = await t.stand();
      if (!a.offen.includes("zeHinweis")) return melde("1: Testfenster nicht offen");
      if (a.s.fenster) melde(`1: Hinweis nach Zurück hat einen Verlaufseintrag bekommen (${JSON.stringify(a.s)})`);
      await t.zurueckKnopf();
      if (!t.drin()) return melde("1: RAUS – Zurück auf den Start-Hinweis hat die App verlassen");
      let b = await t.stand();
      if (b.offen.includes("zeHinweis")) melde("1: Zurück hat den Hinweis nicht geschlossen");
      // danach können echte Start-Hinweise der App von selbst nachkommen (Anleitungsfilm …) – jedes Zurück schließt einen, die App bleibt
      for (let i = 0; i < 5 && b.offen.length; i++) {
        await t.zurueckKnopf(1200);
        if (!t.drin()) return melde("1: RAUS – Zurück auf einen nachfolgenden Start-Hinweis hat die App verlassen");
        b = await t.stand(); if (b.s.fenster) melde(`1: nachfolgender Hinweis mit Verlaufseintrag (${JSON.stringify(b.s)})`);
      }
      await warte(4500); b = await t.stand(); // kommt noch einer?
      for (let i = 0; i < 5 && b.offen.length; i++) { await t.zurueckKnopf(1200); if (!t.drin()) return melde("1: RAUS – Zurück auf einen späten Start-Hinweis hat die App verlassen"); b = await t.stand(); }
      if (b.offen.length || b.ansicht !== "start" || b.s.v !== "start") melde(`1: nach den Hinweisen nicht auf der Startseite (${JSON.stringify(b)})`);
      await t.zurueckKnopf();
      if (!t.drin()) return melde("1: RAUS – Zurück auf der Startseite ohne den Hinweis „nochmal Zurück“");
      const c = await t.stand();
      if (!c.s.basis && !c.offen.length) melde(`1: Zurück auf der Startseite landet nicht auf dem Basis-Eintrag (${JSON.stringify(c)})`);
    });

    // 2. Fenster mit Eingabe → Zurück → Rückfrage „Eingabe verwerfen?“ → Zurück → Zurück: die App bleibt, die Eingabe auch
    await fall("2 Eingabe verwerfen", async (t) => {
      await inDieAnsichten(t);
      await t.ohneTipp(() => { document.body.insertAdjacentHTML("beforeend", '<button id="zeKnopf" style="position:fixed;left:10px;top:200px;z-index:99999;font-size:20px" onclick="blattAuf(\'zeForm\', \'<p>Formular</p><input id=zeFeld style=font-size:16px;width:90%>\')">Formular</button>'); });
      await t.seite.tap("#zeKnopf"); await warte(400);
      await t.seite.tap("#zeFeld"); await t.seite.keyboard.type("Hallo Test"); await warte(300);
      for (let i = 1; i <= 3; i++) {
        await t.zurueckKnopf(900);
        if (!t.drin()) return melde(`2: RAUS – ${i}. Zurück im Fenster mit Eingabe hat die App verlassen`);
        const z = await t.stand();
        if (!z.offen.includes("zeForm")) return melde(`2: nach dem ${i}. Zurück ist das Fenster mit der Eingabe ohne Antwort geschlossen (${JSON.stringify(z)})`);
        if (z.ansicht !== "mitglieder") return melde(`2: nach dem ${i}. Zurück hat die Ansicht gewechselt (${z.ansicht})`);
      }
      if ((await t.ohneTipp(() => $("zeFeld")?.value)) !== "Hallo Test") melde("2: die Eingabe ist weg");
    });

    // 3. Ansicht wechselt nach „Zurück“ von selbst (z. B. Sprung aus einem Hinweis) → nächstes Zurück bleibt in der App
    await fall("3 Ansicht von selbst", async (t) => {
      await inDieAnsichten(t);
      await t.zurueckKnopf(400);
      await t.ohneTipp(() => zeige("einstellungen")); await warte(500);
      const a = await t.stand();
      if (a.ansicht !== "einstellungen") return melde("3: Ansicht nicht gewechselt");
      await t.zurueckKnopf();
      if (!t.drin()) return melde("3: RAUS – Zurück nach einem Ansicht-Wechsel ohne Tipp hat die App verlassen");
      const b = await t.stand();
      if (b.ansicht !== "start") melde(`3: Zurück führt nicht auf die Startseite (${JSON.stringify(b)})`);
    });

    // 4. großer Weihnachtsbaum beim Start, noch nichts angetippt: Zurück lässt ihn vor „Weiter“ stehen, die App bleibt; nach „Weiter frei“ schließt Zurück ihn
    await fall("4 Weihnachtsbaum", async (t) => {
      await t.aufraeumen(); await warte(5600); await t.aufraeumen(); // die Aktivierung des Seitenaufrufs klingt ab – wie beim Öffnen der App ohne Tipp
      await t.ohneTipp(() => wbZeigen(null, true));
      // warten ohne Playwrights waitFor… (das zählte als Tipp): der Baum soll wie beim echten Start ohne Antippen dastehen
      const bis = async (code, ms) => { for (const ab = Date.now(); Date.now() - ab < ms; await warte(250)) if (await t.ohneTipp(code)) return true; return false; };
      if (!(await bis(() => !!$("wbSchicht"), 9000))) return melde("4: der Baum erscheint nicht");
      await warte(400);
      const v = await t.stand();
      if (v.offen.length === 1 && (v.s.fenster || !v.waechter)) melde(`4: Baum ohne Antippen hat einen Verlaufseintrag oder keinen CloseWatcher (${JSON.stringify(v)})`);
      await t.zurueckKnopf();
      if (!t.drin()) return melde("4: RAUS – Zurück während des Weihnachtsbaums hat die App verlassen");
      if (!(await t.ohneTipp(() => !!$("wbSchicht")))) melde("4: Zurück hat den Baum vor „Weiter“ geschlossen (Weiter erst nach 8 s)");
      if (!(await bis(() => !!document.querySelector("#wbSchicht .wb-weiter") && !document.querySelector("#wbSchicht .wb-weiter").disabled, 12000))) return melde("4: „Weiter“ wird nicht frei");
      await t.zurueckKnopf(1200);
      if (!t.drin()) return melde("4: RAUS – Zurück nach „Weiter frei“ hat die App verlassen");
      if (await t.ohneTipp(() => !!$("wbSchicht"))) melde("4: Zurück hat den Baum nach „Weiter frei“ nicht geschlossen");
      const b = await t.stand();
      if (b.ansicht !== "start" || b.s.v !== "start") melde(`4: nach dem Baum nicht auf der Startseite (${JSON.stringify(b)})`);
    });

    // 5. KC-CLUB-WEIHNACHTSBILD-ABBRUCH (4.168.0, Hansi 25.12.2026 zu Annes Verlauf, Samsung Internet): Browser ohne CloseWatcher, nichts angetippt –
    // Zurück verlässt die App (nicht abfangbar). Beim Neuöffnen kommt die Krippe noch einmal, „Weiter“ sofort frei, danach gilt sie als gesehen.
    await fall("5 Krippe ohne CloseWatcher", async (t) => {
      const bis = async (code, ms) => { for (const ab = Date.now(); Date.now() - ab < ms; await warte(200)) if (await t.ohneTipp(code)) return true; return false; };
      const gemerkt = () => localStorage.getItem(KR_KEY) === String(krSaison());
      await t.aufraeumen(); await t.ohneTipp(() => { localStorage.removeItem(KR_KEY); localStorage.removeItem(WB_ANLAUF_KEY); krZeigen(null); });
      if (!(await bis(() => !!$("wbSchicht"), 9000))) return melde("5: die Krippe erscheint nicht");
      if (await t.ohneTipp(gemerkt)) melde("5: die Krippe gilt schon beim Erscheinen als gesehen");
      await t.seite.goto(`${BASIS}/vorher.html`); // Abbruch vor „Weiter“ (wie bei Anne) und neu öffnen
      await t.seite.goto(`${BASIS}/index.html?k=0123456789abcdef0123456789abcdef`);
      await t.seite.waitForFunction(() => typeof ICH !== "undefined" && !!ICH && history.state?.v === "start", null, { timeout: 30000 });
      await t.aufraeumen();
      if (await t.ohneTipp(gemerkt)) melde("5: nach dem Abbruch gilt die Krippe als gesehen");
      await t.ohneTipp(() => { krZeigen(() => { window.zeDanach = true; }); });
      if (!(await bis(() => !!$("wbSchicht"), 9000))) return melde("5: die Krippe erscheint beim zweiten Mal nicht");
      if (await t.ohneTipp(() => document.querySelector("#wbSchicht .wb-weiter").disabled)) melde("5: „Weiter“ ist beim zweiten Mal nicht sofort frei");
      if (!(await t.ohneTipp(gemerkt))) melde("5: zweiter Anlauf nicht gemerkt – Schleife möglich");
      const k = await t.ohneTipp(() => { const r = document.querySelector("#wbSchicht .wb-weiter").getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
      await t.seite.touchscreen.tap(k[0], k[1]); await warte(900); // der Knopf pulsiert – seite.tap() wartet vergeblich auf Stillstand
      if (await t.ohneTipp(() => !!$("wbSchicht") || !window.zeDanach)) melde("5: „Weiter“ führt nicht zur Grußkarte");
    });
  }
} finally { await browser.close(); server.close(); try { xvfb.kill(); } catch {} }
if (fehler.length) { console.error("❌ Zurück (echter Knopf): " + fehler.length + " Fund(e)\n" + fehler.join("\n")); process.exit(1); }
console.log("OK – Zurück (echter Knopf des Browsers, Chromes Überspring-Regel aktiv): Start-Hinweis nach Zurück, Rückfrage „Eingabe verwerfen?“, Ansicht-Wechsel von selbst und Weihnachtsbaum beim Start – die App bleibt jedes Mal offen.");
