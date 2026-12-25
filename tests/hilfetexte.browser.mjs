// KC-CLUB-TEILE Stufe 6 (25.12.2026): Hilfetexte (teile/hilfetexte.js) kommen kurz nach dem Start – Hilfe-Zentrum, Suche, Sprung zu einer Hilfe, Tipp des Tages
// und Laufschrift müssen damit umgehen, auch wenn das Teil spät oder gar nicht kommt. Browser abgeschirmt, nur erfundene Testdaten.
// Vergleich alt/neu: KC_WURZEL=<Ordner> KC_NUR_LISTE=1 node tests/hilfetexte.browser.mjs gibt die Einträge (Mitglied, Admin) als JSON aus.
import assert from "node:assert/strict"; import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const WURZEL = process.env.KC_WURZEL || fileURLToPath(new URL("..", import.meta.url));
const INIT = (admin) => ({ ok: true, ich: { person_id: "KC-P-TEST-A", vorname: "Anna", name: "Anna Probe", admin, vorstand: admin, aemter: [], rollen: [] }, rtKanal: "kc-rt-t", rtClub: "club-t",
  einstellungen: { begruessung: { gesehen: true }, unterstuetzung: "normal", einweisung: { an: false, gesehen: {} }, spiel_einladung: { an: false }, ansicht: { art: "erweitert", gewaehlt: true }, einladung: { aus: true } },
  mitglieder: [], treffen: [], chats: [], pinnwand: [], termine: [], zaehler: {}, kacheln: null });
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".json": "application/json", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => { const d = path.join(WURZEL, path.normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "") || "index.html");
  if (!d.startsWith(path.resolve(WURZEL)) || !fs.existsSync(d) || fs.statSync(d).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "Content-Type": MIME[path.extname(d)] || "application/octet-stream" }); fs.createReadStream(d).pipe(res); });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const BASIS = `http://127.0.0.1:${server.address().port}`;
// KC-TESTS-OHNE-ECHTSERVER: Netzsperre zusätzlich zur Abschirmung unten
const OHNE_ECHTSERVER = "--host-resolver-rules=MAP *.supabase.co 0.0.0.0, MAP *.supabase.com 0.0.0.0, MAP *.workers.dev 0.0.0.0, MAP speed.cloudflare.com 0.0.0.0, MAP api.github.com 0.0.0.0";
const browser = await chromium.launch({ args: [OHNE_ECHTSERVER, "--no-proxy-server"] });
const fehler = [];
// teil: "da" = normal, "halt" = wartet auf frei(), "weg" = nicht erreichbar
async function app({ admin = false, teil = "da", hash = "" } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" }), s = await ctx.newPage();
  let frei; const st = { teil, wartet: new Promise((ok) => (frei = ok)) };
  s.on("pageerror", (e) => fehler.push(String(e.message).slice(0, 200)));
  await s.routeWebSocket(/realtime\/v1\/websocket/, (ws) => ws.onMessage((roh) => { try { const m = JSON.parse(String(roh)); if (m.event === "phx_join" || m.event === "heartbeat") ws.send(JSON.stringify({ topic: m.topic, event: "phx_reply", ref: m.ref, payload: { status: "ok", response: {} } })); } catch {} }));
  await s.route("**/*", async (r) => { const u = new URL(r.request().url());
    if (u.origin === BASIS && u.pathname === "/teile/hilfetexte.js") { if (st.teil === "weg") return r.abort(); if (st.teil === "halt") await st.wartet; return r.continue(); }
    if (u.origin === BASIS || u.protocol === "data:" || u.protocol === "blob:") return r.continue();
    if (/\/functions\/v1\//.test(u.pathname)) { let a = ""; try { a = JSON.parse(r.request().postData() || "{}").action; } catch {}
      const ant = a === "init" ? INIT(admin) : a === "online" ? { zeigen: true, online: [], gespraeche: [], anrufe: [], klopfen: [], antworten: [], verpasst: [], klopfVerpasst: [] } : { ok: true };
      return r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(ant) }); }
    return r.abort(); });
  await s.goto(`${BASIS}/index.html?k=0123456789abcdef0123456789abcdef${hash}`);
  await s.waitForFunction(() => typeof ICH !== "undefined" && !!ICH, null, { timeout: 30000 });
  return { s, st, frei, zu: () => ctx.close() };
}
const liste = (s) => s.evaluate(() => hzEintraege().map((e) => ({ id: e.id, thema: e.thema, sym: e.sym, t: e.t, x: e.x, los: String(e.los || ""), seit: e.seit, k: (e.knoepfe || []).length })));
const daWarten = (s) => s.waitForFunction(() => typeof hilfetexteDa !== "function" || hilfetexteDa(), null, { timeout: 30000 });
const inhalt = (s) => s.evaluate(() => document.getElementById("hzInhalt").textContent.replace(/\s+/g, " ").trim());

if (process.env.KC_NUR_LISTE) {
  const [m, a] = await Promise.all([false, true].map(async (admin) => { const x = await app({ admin }); await daWarten(x.s); const l = await liste(x.s);
    const mehr = await x.s.evaluate(() => { const st = { bekannt: {}, spaeter: {}, stand: "4.0.0" }; ilMeldungen(); hzStart(); hzSuchen("Farbe");
      return { tipps: tippVorrat().map((t) => t.key), tipp: tippWaehlen(st)?.key, laufschrift: IL.alle.filter((i) => /^(_tipp|neu:)/.test(i.id)).map((i) => [i.id, i.t, i.u]), kachel: hzAnzahl(), suche: [...document.querySelectorAll("#hzInhalt [data-hz]")].map((e) => e.dataset.hz) }; });
    await x.zu(); return { l, mehr }; }));
  await browser.close(); server.close(); console.log(JSON.stringify({ m, a })); process.exit(0);
}

await Promise.all([
  (async () => { // 1. normaler Start: lädt von selbst, Laufschrift und Kachel ergänzen sich
    const { s, zu } = await app(); await daWarten(s);
    const r = await s.evaluate(() => { ilMeldungen(); return { n: HILFE.length, leer: window.HILFE.length, tipp: IL.alle.some((m) => m.id === "_tipp"), kachel: hzAnzahl(), alterWeg: HILFE.filter((h) => HILFE_ALTER_WEG.includes(h.id)).every((h) => typeof h.nur === "function") }; });
    assert.ok(r.n >= 400 && r.leer === 0, "Hilfetexte geladen"); assert.ok(r.tipp, "Tipp in der Laufschrift"); assert.ok(r.kachel >= 300, "Kachel zählt"); assert.ok(r.alterWeg, "Einträge zum alten Weg geregelt");
    await zu(); })(),
  (async () => { // 2. Teil kommt spät: nichts bricht, Hilfe-Zentrum zeigt „Wird geladen“ und füllt sich, auch beim Sprung zu einer Hilfe
    const { s, frei, zu } = await app({ teil: "halt" });
    const v = await s.evaluate(() => { ilMeldungen(); const o = { da: hilfetexteDa(), n: HILFE.length, laufschrift: IL.alle.length }; hzStart(); return o; });
    assert.ok(!v.da && v.n === 0 && v.laufschrift > 0, "ohne Texte: Laufschrift läuft weiter");
    assert.match(await inhalt(s), /Wird geladen/, "Hilfe-Zentrum sagt, dass es lädt");
    await s.evaluate(() => { zeige("start"); hzZuEintrag("h:farbe"); }); frei(); await daWarten(s);
    await s.waitForFunction(() => aktuelleAnsicht === "hilfezentrum" && !!document.querySelector('#hzInhalt [data-hz="h:farbe"]'), null, { timeout: 10000 });
    await s.evaluate(() => { hzThema(null); }); assert.match(await inhalt(s), /Hilfen in \d+ Kapiteln/, "Inhalt steht"); await zu(); })(),
  (async () => { // 3. Direkt-Link in die Hilfe
    const { s, zu } = await app({ hash: "#hilfezentrum" });
    await s.waitForFunction(() => /Hilfen in \d+ Kapiteln/.test(document.getElementById("hzInhalt")?.textContent || ""), null, { timeout: 20000 }); await zu(); })(),
  (async () => { // 4. Tipp des Tages wartet auf die Texte
    const { s, frei, zu } = await app({ teil: "halt" });
    const v = await s.evaluate(() => { zeige("start"); return tippDesTages(); }); assert.equal(v, false, "Tipp wartet");
    assert.ok(await s.evaluate(() => $("tdtBlatt").classList.contains("versteckt")), "noch kein Tipp-Fenster");
    frei(); await daWarten(s); await s.waitForFunction(() => !$("tdtBlatt").classList.contains("versteckt"), null, { timeout: 10000 }); // öffnet sich nach dem Laden von selbst
    assert.ok((await s.evaluate(() => tippVorrat().filter((t) => t.key.startsWith("h:")).length)) > 250, "Vorrat mit Hilfen"); await zu(); })(),
  (async () => { // 5. Teil nicht erreichbar: Meldung mit „Nochmal“, danach geht es
    const { s, st, zu } = await app({ teil: "weg" }); await s.evaluate(() => hzStart());
    await s.waitForFunction(() => { const t = document.getElementById("hzInhalt")?.textContent || ""; return t && !/Wird geladen/.test(t); }, null, { timeout: 30000 });
    assert.ok(await s.evaluate(() => !!document.querySelector("#hzInhalt button, #hzInhalt a")), "Knopf zum Wiederholen");
    st.teil = "da"; await s.evaluate(() => hzZeigen()); await daWarten(s);
    await s.waitForFunction(() => /Hilfen in \d+ Kapiteln/.test(document.getElementById("hzInhalt").textContent), null, { timeout: 10000 }); await zu(); })(),
]);
await browser.close(); server.close();
assert.deepEqual(fehler, [], "keine Seitenfehler");
console.log("OK – Hilfetexte: Start, spätes Laden, Direkt-Link, Tipp des Tages, Netzfehler");
