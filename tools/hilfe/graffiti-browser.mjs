// KC-CLUB-GRAFFITI (10.12.2026): Browser-Prüfung der Szene „🎨 Graffiti“ – Sprayer, Name, Polizei, Flucht, Pritschenwagen „Stadt Werne“, Waschen, Neustart; keine Fehler, nichts an den Server.

// Start: PW_CORE=playwright PW_CHROME=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome node tools/hilfe/graffiti-browser.mjs   (BILDER=<Ordner> für Bildschirmfotos)
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const OHNE_ECHTSERVER = "--host-resolver-rules=MAP *.supabase.co 0.0.0.0, MAP *.supabase.com 0.0.0.0, MAP *.workers.dev 0.0.0.0, MAP speed.cloudflare.com 0.0.0.0, MAP api.github.com 0.0.0.0"; // KC-TESTS-OHNE-ECHTSERVER: Netzsperre (dazu --no-proxy-server, sonst löst ein Proxy die Namen auf)
const { chromium } = require(process.env.PW_CORE || "playwright-core");
const wurzel = path.resolve(new URL("../..", import.meta.url).pathname);
const typ = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/json", ".mp3": "audio/mpeg" };
const srv = http.createServer((q, a) => { const f = path.join(wurzel, decodeURIComponent(q.url.split("?")[0]).replace(/^\/+/, "") || "index.html"); fs.readFile(fs.existsSync(f) && fs.statSync(f).isFile() ? f : path.join(wurzel, "index.html"), (e, d) => { a.writeHead(e ? 404 : 200, { "content-type": typ[path.extname(f)] || "application/octet-stream" }); a.end(d); }); }).listen(8816);
const browser = await chromium.launch({ executablePath: process.env.PW_CHROME || "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome", args: [OHNE_ECHTSERVER, "--no-proxy-server"] /* KC-TESTS-OHNE-ECHTSERVER: Netzsperre */ });
const seite = await browser.newPage({ viewport: { width: 400, height: 800 } }); const fehler = []; seite.on("pageerror", (e) => fehler.push(String(e)));
await seite.route("**/*", (r) => (/^(http:\/\/localhost:\d+\/|data:|blob:)/.test(r.request().url()) ? r.continue() : r.abort())); // KC-TESTS-OHNE-ECHTSERVER: alles Fremde abbrechen
await seite.routeWebSocket(/.*/, (ws) => ws.close());
await seite.route(/supabase\.co/, (r) => r.fulfill({ status: 200, contentType: "application/json", body: '{"error":"test"}' }));
await seite.goto("http://localhost:8816/index.html"); await seite.waitForTimeout(2500);
const ok = (b, t) => { if (!b) { console.error("FEHLER:", t); process.exit(1); } console.log("ok:", t); };
await seite.evaluate(() => { ICH = { ...(ICH || {}), person_id: "P1", name: "Klaus Test", vorname: "Klaus", admin: false }; $("gesperrt").classList.add("versteckt"); $("app").classList.remove("versteckt");
  window.__api = []; api = async (a, p) => { __api.push({ a }); return a === "unterhaltungen" ? { unterhaltungen: [] } : {}; }; });
await seite.evaluate(() => teilLaden("szenen"));
// Zeichen-Baustein allein: Bilder zu festen Zeitpunkten (Kopf 380×300, rot wie die App)
const momente = [[6, "kommen"], [24, "spruehen"], [38.5, "fertig-bunt"], [43.4, "polizei"], [52, "schulterzucken"], [69, "stadt"], [77, "waschen"], [85.2, "daumen"], [89, "name-weg"], [93, "sauber"]];
const male = async ({ ziel, w, h, name }) => { const c = document.createElement("canvas"); c.id = "gfBild"; c.width = w * 2; c.height = h * 2;
  c.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px;z-index:99999;background:linear-gradient(135deg,#4d0c16,#741521 45%,#9b2536)`; document.body.appendChild(c);
  const g = c.getContext("2d"); g.scale(2, 2); const G = gfNeu(name); let T = 0; const dt = 1 / 30; while (G.t < ziel) { T += dt; gfSchritt(G, dt, w, h, 1); }
  gfMalen(g, G, w, h, 1, T); return { t: Math.round(G.t), dosen: G.dosen.filter((d) => !d.weg).length, leiter: G.leiter, b: !!G.b }; };
const ergebnis = [];
for (const [ziel, name] of momente) { ergebnis.push({ name, ...(await seite.evaluate(male, { ziel, w: 380, h: 300, name: "Klaus" })) });
  if (process.env.BILDER) await seite.screenshot({ path: `${process.env.BILDER}/graffiti-${name}.png`, clip: { x: 0, y: 0, width: 380, height: 300 } });
  await seite.evaluate(() => $("gfBild").remove()); }
console.log(JSON.stringify(ergebnis));
const e = Object.fromEntries(ergebnis.map((x) => [x.name, x]));
ok(e.polizei.dosen >= 6, "Dosen liegen auf dem Gehweg");
ok(e.sauber.dosen === 0 && e.sauber.leiter === "wagen", "alles eingesammelt, Leiter auf der Pritsche");
const fertig = await seite.evaluate(() => { const G = gfNeu("Klaus"); let n = 0; while (!gfSchritt(G, 1 / 20, 380, 300, 1)) n++; return G.t; });
ok(fertig >= 100, "Lauf endet nach 100 s – danach beginnt alles von vorn");
// ganze App: Vorschau im Kopf läuft ohne Fehler
await seite.evaluate(() => { try { zeige("start", true); } catch {} try { jahreszeitVorschau("graffiti"); } catch (e) { window.__vf = String(e); } });
await seite.waitForTimeout(4000);
ok(await seite.evaluate(() => !window.__vf && JZB?.saison === "graffiti"), "Vorschau „🎨 Graffiti“ läuft im Kopf der Startseite");
if (process.env.BILDER) await seite.evaluate(() => document.querySelectorAll(".meldung, .blatt:not(.versteckt)").forEach((e) => e.remove()));
if (process.env.BILDER) await seite.screenshot({ path: `${process.env.BILDER}/graffiti-app.png`, clip: { x: 0, y: 0, width: 400, height: 420 } });
if (process.env.BILDER) for (const ziel of [39, 88]) { // im Kopf vorspulen: bunte Wand, dann beim Waschen
  await seite.evaluate((ziel) => { const F = JZB.fest; if (F?.gf) while (F.gf.t < ziel) gfSchritt(F.gf, 1 / 20, JZB.w, JZB.h, JZB.k); }, ziel); await seite.waitForTimeout(300);
  await seite.screenshot({ path: `${process.env.BILDER}/graffiti-app-${ziel}.png`, clip: { x: 0, y: 0, width: 400, height: 480 } }); }
ok(!(await seite.evaluate(() => __api.filter((x) => !/^(spur_melden|unterhaltungen|start_melden|countdowns|init|pinnwand|pinnwand_neu|einstellung_setzen)$/.test(x.a)).length)), "nichts an den Server");
ok(!fehler.length, "keine Fehler auf der Seite" + (fehler.length ? " – " + fehler.join(" | ") : ""));
await browser.close(); srv.close();
console.log("graffiti-browser: alle Prüfungen bestanden");
