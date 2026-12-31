// 4.215.0 KC-CLUB-DIREKT: Empfänger im echten Browser, abgeschirmt (KC-TESTS-OHNE-ECHTSERVER) – Leitung und Club-Server sind nachgebaut, nur Beispieldaten.
// Der nachgebaute Server antwortet absichtlich langsam (3 s): Fenster und Nachricht müssen trotzdem sofort da sein, danach ohne Doppelung abgeglichen.
// Läuft eigenständig: node tests/direkt.browser.mjs
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const { chromium } = createRequire(import.meta.url)("playwright");
const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ICH = { person_id: "KC-P-TEST-DIR-A", vorname: "Anna", name: "Anna Probe", admin: true, vorstand: false, aemter: [], rollen: [] };
const B = { person_id: "KC-P-TEST-DIR-B", vorname: "Bernd", name: "Bernd Probe", klopfbar: true };
const RT_KANAL = "kc-rt-test-anw-a", RT_CLUB = "club-anw-test";
const T = "11111111-1111-4111-8111-111111111111";
const INIT = { ok: true, ich: ICH, rtKanal: RT_KANAL, rtClub: RT_CLUB, rtSchluessel: Buffer.alloc(32, 7).toString("base64"),
  einstellungen: { begruessung: { gesehen: true }, unterstuetzung: "normal", einweisung: { an: false, gesehen: {} }, spiel_einladung: { an: false }, ansicht: { art: "erweitert", gewaehlt: true }, einladung: { aus: true } },
  mitglieder: [], treffen: [], chats: [], pinnwand: [], termine: [], zaehler: {}, kacheln: null };
const MESS = []; let CHATS = []; const LANGSAM_MS = 3000;
const chatDaten = () => ({ id: T, betreff: "", gruppe: null, teilnehmer: [ICH, B], nachrichten: CHATS, gelesenBis: null, stand: String(CHATS.length), tippt: [], angeheftet: [], sendeEffekte: {} });
const nachricht = (id, text, zeit, x = {}) => ({ id, eigen: false, von: B.name, vonId: B.person_id, text, zeit, anlagen: [], reaktionen: [], erwaehnt: [], ...x });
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

// Nachgebaute Leitung: Beitritt bestätigen, Herzschlag beantworten; Anwesenheits-Nachrichten schickt der Test selbst (an das Club-Thema)
let LEITUNG = null;
function leitung(ws) {
  LEITUNG = ws;
  ws.onMessage((roh) => {
    let m; try { m = JSON.parse(String(roh)); } catch { return; }
    if (m.event === "phx_join" || m.event === "heartbeat") ws.send(JSON.stringify({ topic: m.topic, event: "phx_reply", ref: m.ref, payload: { status: "ok", response: {} } }));
  });
}
async function direkt(inhalt) { // wie der Club-Server: AES-GCM mit dem Schlüssel des Empfängers
  const iv = crypto.getRandomValues(new Uint8Array(12)), k = await crypto.subtle.importKey("raw", Buffer.alloc(32, 7), "AES-GCM", false, ["encrypt"]);
  const c = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: new TextEncoder().encode(RT_KANAL) }, k, new TextEncoder().encode(JSON.stringify(inhalt)));
  LEITUNG.send(JSON.stringify({ topic: "realtime:" + RT_KANAL, event: "broadcast", payload: { type: "broadcast", event: "neu", payload: { art: "direkt", v: 1, iv: Buffer.from(iv).toString("base64"), c: Buffer.from(c).toString("base64") } } }));
}
const sende = (id, text, express) => { const zeit = new Date().toISOString(); CHATS = [...CHATS, nachricht(id, text, zeit, express ? { express: true } : {})];
  return direkt({ typ: "nachricht", id, thread: T, zeit, vonId: B.person_id, von: B.name, chat: "", express, wichtig: false, text }); };
const fehler = [], melde = (t) => fehler.push(t);
// KC-TESTS-OHNE-ECHTSERVER: Netzsperre – die echten Server-Adressen zeigen ins Leere, auch an der Abschirmung vorbei
const OHNE_ECHTSERVER = "--host-resolver-rules=MAP *.supabase.co 0.0.0.0, MAP *.supabase.com 0.0.0.0, MAP *.workers.dev 0.0.0.0, MAP speed.cloudflare.com 0.0.0.0, MAP api.github.com 0.0.0.0";
const browser = await chromium.launch({ args: [OHNE_ECHTSERVER, "--no-proxy-server" /* hinter einem Proxy löst sonst der Proxy die Namen auf */] });
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin",
    userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36" });
  const seite = await ctx.newPage();
  seite.on("pageerror", (e) => melde("Programmfehler: " + String(e.message || e).slice(0, 200)));
  await seite.routeWebSocket(/realtime\/v1\/websocket/, leitung);
  await seite.route("**/*", (r) => {
    const u = new URL(r.request().url());
    if (u.origin === BASIS || u.protocol === "data:" || u.protocol === "blob:") return r.continue();
    if (/\/functions\/v1\/kc-club$/.test(u.pathname)) {
      let a = ""; try { const q = JSON.parse(r.request().postData() || "{}"); a = q.action; MESS.push(...(q.direkt_mess || [])); } catch {}
      if (a === "unterhaltung") { const d = chatDaten(); return setTimeout(() => r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(d) }).catch(() => {}), LANGSAM_MS); }
      const ant = a === "init" ? INIT : a === "nachricht_details" ? { id: "m1", zeit: new Date().toISOString(), von: "Du", eigen: true, wege: [], wegeSichtbar: true, empfaenger: [{ person_id: B.person_id, name: B.name, gelesen: true,
          quittung: { gelesen: new Date().toISOString() }, direkt: { weg: "direkt", gezeigt: "direkt", ms: 420, gemeldet: true } }] }
        : a === "direkt_schalter" ? { express: true, normal: true, lesbar: true } : a === "direkt_auswertung" ? { tage: 7, arten: { express: { direkt: 24, gemeldet: 23, alt: 2 }, normal: { direkt: 180, gemeldet: 171, alt: 36 } }, gruende: { inhalt: 30, aus: 6, fehler: 2 },
          zeiten: [{ weg: "direkt", art: "express", n: 23, mitte: 410, unter1: 96 }, { weg: "direkt", art: "normal", n: 90, mitte: 520, unter1: 93 }, { weg: "direkt", art: null, n: 113, mitte: 500, unter1: 94 }, { weg: "alt", art: null, n: 12, mitte: null, unter1: null }], seit: "2026-12-31T06:00:00Z" } : a === "online" ? { zeigen: true, online: [], gespraeche: [], anrufe: [], klopfen: [], antworten: [], verpasst: [], klopfVerpasst: [] } : { ok: true };
      return r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(ant) });
    }
    if (/\/functions\/v1\//.test(u.pathname)) return r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: "{}" });
    return r.abort(); // nichts nach draußen
  });
  await seite.goto(`${BASIS}/index.html?k=0123456789abcdef0123456789abcdef`);
  await seite.waitForFunction(() => typeof ICH !== "undefined" && !!ICH, null, { timeout: 30000 }).catch(() => melde("Start: nicht angemeldet"));
  const warte = async (fn, arg, ms, was) => { try { await seite.waitForFunction(fn, arg, { timeout: ms, polling: 200 }); return true; } catch { melde(was); return false; } };
  const zahl = (id) => seite.evaluate((x) => document.querySelectorAll(`#chat [data-id="${x}"], #chat [data-direkt="${x}"]`).length, id);
  if (await warte(() => RT.ok && INIT?.rtSchluessel, null, 20000, "Leitung steht nicht")) {
    if (await seite.evaluate(() => /rtSchluessel/.test(localStorage.getItem("kc_club_stand") || ""))) melde("Schlüssel liegt auf dem Gerät");
    let t0 = Date.now(); await sende("m1", "Beispiel eins", true);
    await warte(() => !!document.getElementById("expressBlatt"), null, 1000, "Express-Fenster nicht sofort da"); console.log(`Express-Fenster nach ${Date.now() - t0} ms`);
    await seite.evaluate((id) => { document.getElementById("expressBlatt").remove(); EXP.akt = null; EXP.weg.add("m1"); chatOeffnen(id); }, T);
    await warte(() => !!document.querySelector('#chat [data-id="m1"]'), null, 9000, "Chat nicht geladen");
    if ((await zahl("m1")) !== 1) melde("m1 doppelt oder weg");
    t0 = Date.now(); await sende("m2", "Beispiel zwei", true);
    await warte(() => !!document.querySelector('#chat [data-direkt="m2"]'), null, 1000, "Nachricht steht nicht sofort im offenen Chat"); console.log(`im offenen Chat nach ${Date.now() - t0} ms`);
    await warte(() => !!document.querySelector('#chat [data-id="m2"]'), null, 9000, "Abgleich fehlt");
    if ((await zahl("m2")) !== 1) melde("m2 doppelt nach dem Abgleich");
    await sende("m3", "Normale Nachricht", false); // vorbereitet: derselbe Weg ohne Express
    await warte(() => { const b = document.querySelector('#chat [data-direkt="m3"]'); return !!b && !/EXPRESS/.test(b.textContent); }, null, 1000, "normale Nachricht nicht direkt eingetragen");
    // andere Chats: normale Nachricht öffnet kein Fenster
    await seite.evaluate(() => zeige("start")); await sende("m4", "Noch eine normale", false); await seite.waitForTimeout(500);
    if (await seite.$("#expressBlatt")) melde("normale Nachricht öffnet das Express-Fenster");
    // 4.216.0 KC-CLUB-DIREKT-MESSUNG: Messungen liegen den ohnehin laufenden Anfragen bei
    await seite.evaluate(() => onlinePing()); await seite.waitForTimeout(300);
    const von = (id) => MESS.filter((x) => x.id === id), m1 = von("m1"), m2 = von("m2");
    if (m1.length !== 1 || m1[0].weg !== "direkt" || m1[0].vor > 500) melde("Messung Express-Fenster: " + JSON.stringify(m1));
    if (m2.length !== 1 || m2[0].weg !== "direkt" || !(m2[0].vor >= 300)) melde("Messung im Chat: " + JSON.stringify(m2));
    if (von("m4").length !== 1 || von("m4")[0].weg !== null) melde("Messung ohne Anzeige: " + JSON.stringify(von("m4")));
    await seite.evaluate(() => nachrichtInfo("m1"));
    await warte(() => /⚡ über direkte Leitung in 0,4 s/.test(document.getElementById("niFenster")?.textContent || ""), null, 3000, "Info zur Nachricht ohne Zeit");
    if (process.env.BILD) await seite.screenshot({ path: process.env.BILD + "/info.png" });
    await seite.evaluate(() => { document.getElementById("niFenster")?.remove(); rtBlatt(); });
    await seite.click("[data-auswertung]");
    await warte(() => /84 % gingen direkt/.test(document.getElementById("dirInhalt")?.textContent || "") && /zu wenig Daten \(12 von 20\)/.test(document.getElementById("dirInhalt").textContent), null, 3000, "Auswertung fehlt");
    if (await seite.evaluate(() => { const e = document.getElementById("dirInhalt"); return e && e.scrollWidth > e.clientWidth + 1; })) melde("Auswertung breiter als das Handy");
    if (process.env.BILD) await seite.screenshot({ path: process.env.BILD + "/auswertung.png" });
  }
} finally { await browser.close(); server.close(); }
if (fehler.length) { console.error("direkt (Browser): FEHLER\n- " + fehler.join("\n- ")); process.exit(1); }
console.log("direkt (Browser): alle Prüfungen bestanden");
