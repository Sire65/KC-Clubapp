// KC-CLUB-GESTALTUNG-DATEI (KC-CLUB-TEILE Stufe 7): gestaltung.css im echten Browser – normaler Start, Netzaussetzer, falsche Fassung, ganz ohne Netz (Service Worker).
// Browser abgeschirmt, nur erfundene Testdaten.
import assert from "node:assert/strict"; import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const WURZEL = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const INIT = { ok: true, ich: { person_id: "KC-P-TEST-A", vorname: "Anna", name: "Anna Probe", admin: false, vorstand: false, aemter: [], rollen: [] }, rtKanal: "kc-rt-t", rtClub: "club-t",
  einstellungen: { begruessung: { gesehen: true }, unterstuetzung: "normal", einweisung: { an: false, gesehen: {} }, spiel_einladung: { an: false }, ansicht: { art: "erweitert", gewaehlt: true }, einladung: { aus: true } },
  mitglieder: [], treffen: [], chats: [], pinnwand: [], termine: [], zaehler: {}, kacheln: null };
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/json", ".webp": "image/webp", ".png": "image/png", ".mp3": "audio/mpeg", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => { const d = path.join(WURZEL, path.normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "") || "index.html");
  if (!d.startsWith(WURZEL) || !fs.existsSync(d) || fs.statSync(d).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "Content-Type": MIME[path.extname(d)] || "application/octet-stream" }); fs.createReadStream(d).pipe(res); });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const BASIS = `http://127.0.0.1:${server.address().port}`;
// KC-TESTS-OHNE-ECHTSERVER: Netzsperre zusätzlich zur Abschirmung unten
const OHNE_ECHTSERVER = "--host-resolver-rules=MAP *.supabase.co 0.0.0.0, MAP *.supabase.com 0.0.0.0, MAP *.workers.dev 0.0.0.0, MAP speed.cloudflare.com 0.0.0.0, MAP api.github.com 0.0.0.0";
const browser = await chromium.launch({ args: [OHNE_ECHTSERVER, "--no-proxy-server"] });
const fehler = [];
// css(n) → "da" | "weg" (Netzaussetzer) | "falsch" (andere Fassung unter derselben Adresse), n = wievielte Anfrage
async function seite(css = () => "da", serviceWorkers = "block") {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers, locale: "de-DE", timezoneId: "Europe/Berlin" }), s = await ctx.newPage(), st = { n: 0, seiten: 0, ctx };
  s.on("pageerror", (e) => fehler.push(String(e.message).slice(0, 200)));
  await ctx.routeWebSocket(/realtime\/v1\/websocket/, (ws) => ws.close());
  await ctx.route("**/*", async (r) => { const u = new URL(r.request().url());
    if (u.origin === BASIS && u.pathname === "/index.html") st.seiten++;
    if (u.origin === BASIS && u.pathname === "/gestaltung.css") { const a = css(++st.n); if (a === "weg") return r.abort(); if (a === "falsch") return r.fulfill({ status: 200, contentType: "text/css", body: "body{background:#0f0}" }); return r.continue(); }
    if (u.origin === BASIS || u.protocol === "data:" || u.protocol === "blob:") return r.continue();
    if (/\/functions\/v1\//.test(u.pathname)) { let a = ""; try { a = JSON.parse(r.request().postData() || "{}").action; } catch {}
      return r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(a === "init" ? INIT : { ok: true }) }); }
    return r.abort(); });
  await s.goto(`${BASIS}/index.html?k=0123456789abcdef0123456789abcdef`);
  return { s, st, zu: () => ctx.close() };
}
const gestaltet = (s) => s.waitForFunction(() => typeof ICH !== "undefined" && !!ICH && !document.getElementById("gestaltungDecke") && document.documentElement.style.visibility === ""
  && getComputedStyle(document.documentElement).getPropertyValue("--radius").trim() === "18px", null, { timeout: 30000 });

await Promise.all([
  (async () => { const { s, st, zu } = await seite(); await gestaltet(s); assert.equal(st.n, 1, "einmal geladen"); // 1. normaler Start
    assert.ok(await s.evaluate(() => [...document.styleSheets].find((x) => x.ownerNode.id === "gestaltung").cssRules.length > 3000), "Regeln lesbar (Druck, Magazin-PDF)"); await zu(); })(),
  (async () => { const { s, st, zu } = await seite((n) => (n === 1 ? "weg" : "da")); // 2. ein Aussetzer: verdeckt, dann von selbst da
    assert.equal(await s.evaluate(() => getComputedStyle(document.documentElement).visibility + "|" + !!document.getElementById("gestaltungDecke")), "hidden|true", "nie ohne Gestaltung sichtbar");
    await gestaltet(s); assert.equal(st.n, 2); assert.equal(st.seiten, 1, "ohne Neuladen");
    assert.ok(await s.evaluate(() => { const l = [...document.styleSheets].map((x) => x.ownerNode.id || x.href?.split("/").pop()); return l.indexOf("gestaltung") < l.indexOf("premium.css"); }), "gleiche Reihenfolge"); await zu(); })(),
  (async () => { const { s, st, zu } = await seite(() => "falsch"); // 3. falsche Fassung: nie benutzt, Seite einmal frisch geholt, danach Hinweis mit Knopf (keine Schleife)
    await s.waitForFunction(() => !!document.querySelector("#gestaltungDecke button"), null, { timeout: 40000 });
    assert.equal(st.seiten, 2, "genau einmal neu geladen");
    assert.notEqual(await s.evaluate(() => getComputedStyle(document.body).backgroundColor), "rgb(0, 255, 0)", "falsche Fassung nicht angewendet"); await zu(); })(),
  (async () => { const { s, st, zu } = await seite(() => "da", "allow"); await gestaltet(s); // 4. Service Worker eingerichtet, dann ohne Netz
    const bereit = () => s.evaluate(async () => { if (navigator.serviceWorker.controller?.state !== "activated") return false;
      for (const k of await caches.keys()) for (const r of await (await caches.open(k)).keys()) if (/\/gestaltung\.css\?h=/.test(r.url)) return true; return false; });
    const ende = Date.now() + 40000; while (!(await bereit())) { assert.ok(Date.now() < ende, "Service Worker eingerichtet, Gestaltung im Speicher"); await s.waitForTimeout(250); }
    await st.ctx.setOffline(true); await s.goto(`${BASIS}/index.html`); // Seite, Programm und Gestaltung aus dem Speicher
    await s.waitForFunction(() => getComputedStyle(document.documentElement).getPropertyValue("--radius").trim() === "18px" && !document.getElementById("gestaltungDecke"), null, { timeout: 15000 }); await zu(); })(),
]);
await browser.close(); server.close();
assert.deepEqual(fehler, [], "keine Seitenfehler");
console.log("OK – gestaltung.css: Start, Netzaussetzer, falsche Fassung und ohne Netz geprüft");
