// KC-CLUB-MEIN-JAHR im echten Programm: Startkarte, eigenes Blatt, Vergleich aller (nur Admin), Druck und PDF (Seitenzahl). Jede Anfrage abgeschirmt, nur erfundene Zahlen.
// Aufruf: node tests/mein-jahr.browser.mjs   (BILDER=/ordner legt Bildschirmfotos und PDFs ab)
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { createRequire } from "node:module"; import assert from "node:assert/strict";
const { chromium } = createRequire(import.meta.url)("playwright");
const OHNE_ECHTSERVER = "--host-resolver-rules=MAP *.supabase.co 0.0.0.0, MAP *.supabase.com 0.0.0.0, MAP *.workers.dev 0.0.0.0, MAP speed.cloudflare.com 0.0.0.0, MAP api.github.com 0.0.0.0";
const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), BILDER = process.env.BILDER || "";
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => { const f = path.join(WURZEL, path.normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "") || "index.html");
  if (!f.startsWith(WURZEL) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); } res.writeHead(200, { "Content-Type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res); });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok)); const BASIS = `http://127.0.0.1:${server.address().port}`;
const NAMEN = ["Test Rundgang", "Manfred Muster", "Wilhelmine Beispielhausen-Kochmützenträger", "Klaus Probe", "Anne Löffel", "Peter Topf", "Maria Kelle", "Uwe Sieb", "Petra Gabel", "Jürgen Teller", "Heike Messer", "Frank Schale", "Sabine Krug", "Dieter Deckel", "Ute Pfanne", "Rolf Brater", "Karin Ofen"];
const roh = NAMEN.map((name, i) => ({ person_id: "KC-P-TEST-" + (i ? i : "RUNDGANG"), name, vorname: name.split(" ")[0], daten: i === 16 ? { sekunden: 0, geschrieben: 0, bekommen: 300, monate: {}, bereiche: {}, liebste: null, tage: 0, fotos: 0, termine: [0, 12], abstimmungen: [0, 18], anrufe: [0, 0], garten: [0, 11] }
  : { sekunden: 9000 + i * 21000, geschrieben: 40 + ((i * 97) % 500), bekommen: 1500 + i * 40, monate: { 9: 4, 10: 60 + i, 11: 90, 12: 120 }, bereiche: { chat: 400, termine: 160, fotos: 96, spiele: 71, pinnwand: 48, start: 300, helfen_leihen: 5 }, liebste: [4, 19], tage: 71, fotos: 37, termine: [9, 12], abstimmungen: [14, 18], anrufe: [8, 64], garten: [i < 11 ? 1 : 0, 11] } }));
const club = { mitglieder: 17, sekunden: roh.reduce((a, x) => a + x.daten.sekunden, 0), nachrichten: roh.reduce((a, x) => a + x.daten.geschrieben, 0) }; roh.forEach((x) => { x.daten.club = club; });
const ABFRAGEN = [];
const antwort = (p, admin) => { if (p.action !== "mein_jahr") return { ok: true }; ABFRAGEN.push(p); return { jahr: 2026, jahre: [2026], fertig: true, ...(p.alle ? (admin ? { alle: roh } : { error: "nur Admin" }) : roh[0]) }; };
const b = await chromium.launch({ args: [OHNE_ECHTSERVER, "--no-proxy-server"] });
const foto = async (s, n) => { if (BILDER) await s.screenshot({ path: `${BILDER}/${n}.png` }); };
const seitenZahl = (buf) => (buf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length;
async function start(zeit, admin, o = {}) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
  await ctx.clock.install({ time: new Date(zeit) });
  await ctx.addInitScript((gesehen) => { try { if (gesehen) localStorage.setItem("kc_club_jw_neujahr", "2027"); } catch {} }, o.jw !== false);
  const s = await ctx.newPage(), fehler = []; s.on("pageerror", (e) => fehler.push(String(e)));
  await s.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.origin === BASIS || /^(data|blob|about):$/.test(u.protocol)) return r.continue();
    if (/\/functions\/v1\//.test(u.pathname)) { let p = {}; try { p = JSON.parse(r.request().postData() || "{}"); } catch {}
      const init = { ok: true, ich: { person_id: "KC-P-TEST-RUNDGANG", vorname: "Test", name: "Test Rundgang", admin, vorstand: admin, aemter: [], rollen: [], zugang: "mitglied" }, einstellungen: { begruessung: { gesehen: true }, einweisung: { an: false, gesehen: {} }, spiel_einladung: { an: false }, ansicht: { art: "erweitert", gewaehlt: true } }, mitglieder: [], treffen: [], chats: [], pinnwand: [], termine: [], zaehler: {}, kacheln: null };
      return r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(p.action === "init" ? init : antwort(p, admin)) }); }
    return r.abort(); });
  await s.goto(`${BASIS}/index.html?k=0123456789abcdef0123456789abcdef`); await s.waitForFunction(() => typeof ICH !== "undefined" && !!ICH, null, { timeout: 30000 });
  return { ctx, s, fehler };
}
const weg = (s) => s.evaluate(() => { document.querySelectorAll(".blatt:not(.versteckt)").forEach((f) => (f.dataset.dyn ? f.remove() : f.classList.add("versteckt"))); });
async function admin() {
  const { ctx, s, fehler } = await start("2027-01-10T11:00:00+01:00", true, {});
  await s.waitForTimeout(1500); await weg(s);
  await s.evaluate(() => mjStart()); await s.waitForSelector("#mjDruckKnopf"); await foto(s, "eigenes");
  assert.match(await s.textContent("#mjInhalt"), /Hallo Test!.*von .* Nachrichten.*1 von 11 Blumen hast du im virtuellen Clubgarten gepflanzt/s);
  assert.match(await s.textContent("#mjInhalt"), /Sieh dir den Ausdruck auf dem Bildschirm an\. Dort siehst du auch Grafiken\./); assert.doesNotMatch(await s.textContent("#mjInhalt"), /Admin/);
  await s.locator("#mjDruckKnopf").scrollIntoViewIfNeeded(); await foto(s, "eigenes-unten");
  await s.evaluate(() => mjAlle()); await s.waitForSelector("#mjInhalt .np-person"); assert.equal(await s.locator("#mjInhalt .np-person").count(), 17); await foto(s, "alle");
  assert.ok(await s.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2 && $("mjBlatt").firstElementChild.scrollWidth <= $("mjBlatt").firstElementChild.clientWidth + 2), "nichts ragt über den Rand");
  await s.evaluate(() => mjPersonZeigen("KC-P-TEST-1")); assert.match(await s.textContent("#mjInhalt"), /Club-Jahr 2026: Manfred Muster/);
  // Druck: Übersicht 1 Blatt, einzeln 17, beides 18 – beim Drucken aus dem Browser und in der PDF der App
  for (const [was, soll] of [["alle", 1], ["einzeln", 17], ["beides", 18]]) {
    const app = await s.evaluate(async (was) => { mjDruckAlle(); document.querySelector(`input[name="mjWas"][value="${was}"]`).checked = true; await druckSeiteBauen(); druckZu();
      const buf = new Uint8Array(await (await druckPdfBlob()).arrayBuffer()); let t = ""; for (let i = 0; i < buf.length; i += 30000) t += String.fromCharCode(...buf.subarray(i, i + 30000)); return btoa(t); }, was);
    const pdfApp = Buffer.from(app, "base64"), pdfDruck = await s.pdf({ preferCSSPageSize: true, printBackground: true, margin: { top: "12mm", bottom: "12mm", left: "12mm", right: "12mm" } });
    if (BILDER) { fs.writeFileSync(`${BILDER}/${was}-app.pdf`, pdfApp); fs.writeFileSync(`${BILDER}/${was}-druck.pdf`, pdfDruck); }
    assert.deepEqual([was, seitenZahl(pdfApp), seitenZahl(pdfDruck)], [was, soll, soll], "Seitenzahl (App-PDF, Browser-Druck)");
  }
  assert.deepEqual(fehler, []); await ctx.close();
}
async function karte() { // Startkarte: 3. Januar, Neujahrsgruß schon gesehen, Mitglied ohne Admin
  const { ctx, s, fehler } = await start("2027-01-03T11:00:00+01:00", false);
  await s.waitForTimeout(1500); await weg(s); const dauer = setInterval(() => s.evaluate(() => { document.querySelectorAll(".blatt:not(.versteckt)").forEach((f) => { if (!f.querySelector(".mj-karte")) f.dataset.dyn ? f.remove() : f.classList.add("versteckt"); }); }).catch(() => {}), 700);
  try { await s.waitForSelector(".mj-karte", { timeout: 40000 }); } finally { clearInterval(dauer); }
  await foto(s, "karte"); assert.equal(await s.locator(".mj-karte").count(), 1);
  await s.click('.dlg-blatt [data-w="ja"]'); await s.waitForSelector("#mjDruckKnopf"); await s.evaluate(() => { DS.modus = "nacht"; anwendenDesign(); }); await s.waitForTimeout(600); await foto(s, "eigenes-dunkel");
  assert.equal(await s.evaluate(() => localStorage.getItem("kc_club_mj_gesehen")), "2026"); assert.equal(await s.evaluate(() => mjFaellig()), false, "kommt nicht noch einmal");
  assert.deepEqual(fehler, []); await ctx.close();
}
async function silvester() { // am 1. Januar keine Karte und keine Anfrage
  const { ctx, s } = await start("2027-01-01T11:00:00+01:00", false); const vorher = ABFRAGEN.length;
  await s.evaluate(() => mjPruefen()); assert.equal(await s.locator(".mj-karte").count(), 0); await ctx.close(); return vorher;
}
try { await silvester(); assert.equal(ABFRAGEN.length, 0, "1.1.: keine Anfrage"); await Promise.all([admin(), karte()]); console.log("mein-jahr.browser: alle Prüfungen bestanden"); }
finally { await b.close(); server.close(); }
