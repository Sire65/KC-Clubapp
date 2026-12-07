// 4.16.0 KC-CLUB-DP-BLATT-GEMESSEN + KC-CLUB-DP-EIN-TAG (Fund Hansi 05.12.2026: „ich will den Samstag drucken, aber auf eigene Seite – hier ist das PDF verschoben“,
// „auch auf iPhone muss es passen! Bitte genau prüfen!“): Dienstplan-Druck im echten Browser mit ausgedachten Daten (kein echter Server, keine echten Namen).
// Je Gerät (Android, iPhone, PC – iPhone als Bildschirm/Kennung nachgestellt, Chromium) und Fall (alle Tage, sehr volle Tage, 2 Blätter breit, große Schrift,
// Wunschplan, nur ein Tag) wird geprüft:
//   • im Druck-Layout endet auf jedem Blatt jede Zeile über der Fußzeile bzw. der Innenkante unten, die Fußzeile steht im Blatt,
//   • das Browser-PDF (wie „Drucken → Als PDF speichern“) und das App-PDF („📄 PDF“, iPhone/Android) haben genau so viele Seiten wie Blätter,
//   • „nur ein Tag“ druckt genau diesen Tag auf einem eigenen Blatt.
// Vorher (4.14.0, 4.15.0) lief bei Fr 04.12. + Sa 05.12. das Blatt um ~20 mm über die Fußzeile (Leon und Ampel weg). Aufruf: node tests/dp-blatt-gemessen.browser.mjs
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const { chromium } = createRequire(import.meta.url)("playwright");
const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Ausgedachter Plan wie beim Weihnachtsmarkt: Fr 04.12. ohne Einteilung (hohe Tag-Spalte, wenige Zeilen) + volle Wochenenden, eine Person mit zwei Diensten
function plan(schwer = false) {
  const N = ["Anna Probe", "Bernd Muster", "Carla Beispiel", "Dieter Test", "Erika Platzhalter", "Fritz Schablone", "Gisela Vorlage", "Hans-Peter Langername",
    "Ingrid Muster", "Jürgen Probe", "Karin Beispiel", "Ludwig Test", "Monika Vorlage", "Norbert Schablone"];
  const tage = [];
  for (let i = 0; i < 20; i++) {
    const dt = new Date(Date.UTC(2026, 11, 4 + i)), d = dt.toISOString().slice(0, 10), wd = dt.getUTCDay(), we = wd === 0 || wd === 6;
    const start = we ? 11 : 15, n = i === 0 ? 0 : we ? (schwer ? 18 : 10) : (schwer ? 11 : 6);
    const bedarf = Array.from({ length: 30 }, (_, k) => { const h = 8 + k / 2; return h >= start && h < 23 ? (h >= 17 ? 6 : 3) : 0; });
    const leute = [];
    for (let j = 0; j < n; j++) { const a = Math.min(22, start + (j * 1.5) % 8), b = Math.min(23, a + 3 + (j % 4)); leute.push({ n: N[(j + i) % N.length] + (j >= N.length ? " " + j : ""), s: [a, b], z: j % 3 ? "vorne+hinten" : "vorne", w: "-".repeat(30) }); }
    if (i === 0) for (let j = 0; j < 4; j++) leute.push({ n: N[j], z: "vorne", w: "a".repeat(30) });
    if (we) leute.push({ n: "Hans Zwei-Dienste", s: [9, 11], z: "vorne+hinten", w: "-".repeat(30) }, { n: "Hans Zwei-Dienste", s: [17.5, 23], z: "vorne+hinten", zusatz: true, w: "-".repeat(30) });
    const besetzt = bedarf.map((_, k) => leute.filter((p) => p.s && 8 + k / 2 >= p.s[0] && 8 + k / 2 < p.s[1]).length);
    tage.push({ d, art: "WM", leute, ber: [{n:"Bereitschaft Probe",s:[18,23],quelle:"dp2"}], bedarf, besetzt, fehlt: bedarf.map((x, k) => Math.max(0, x - besetzt[k])) });
  }
  return { titel: "Weihnachtsmarkt Probe", von: 8, bis: 23, stand: "2026-12-05T14:39:00Z", tage, frei: { am: "2026-12-01T10:00:00Z", stand: "x", dp2: "2026-12-05T14:39:00Z" } };
}
const FAELLE = [
  { name: "alle Tage", art: "dpPlan" },
  { name: "sehr volle Tage", art: "dpPlan", schwer: true },
  { name: "2 Blätter breit", art: "dpPlan", opt: { dpdBreit: "2" } },
  { name: "große Schrift", art: "dpPlan", gross: true },
  { name: "Wunschplan", art: "dpWunsch" },
  { name: "nur Sa 05.12.", art: "dpPlan", opt: { dpdTag: "2026-12-05" }, einTag: "Sa 05.12." },
  { name: "nur Sa 05.12., sehr voll", art: "dpPlan", schwer: true, opt: { dpdTag: "2026-12-05" }, einTag: "Sa 05.12." },
];
const GERAETE_ALLE = [
  { name: "Android", w: 412, h: 915, dpr: 2.6, mobile: true, ua: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36" },
  { name: "iPhone", w: 390, h: 844, dpr: 3, mobile: true, ua: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1" },
  { name: "PC", w: 1366, h: 900, dpr: 1, mobile: false, ua: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36" },
];
const GERAETE = GERAETE_ALLE.filter((g) => !process.env.GERAET || g.name === process.env.GERAET); // GERAET=iPhone: nur ein Gerät (schneller beim Nachsehen)
const INIT = { ok: true, ich: { person_id: "KC-P-TEST-DRUCK", vorname: "Test", name: "Test Druck", admin: true, vorstand: true, aemter: ["Admin"], rollen: [] },
  einstellungen: { begruessung: { gesehen: true }, ansicht: { art: "erweitert", gewaehlt: true }, einweisung: { an: false, gesehen: {} }, spiel_einladung: { an: false } },
  mitglieder: [], treffen: [], chats: [], pinnwand: [], termine: [], zaehler: {}, kacheln: null };

const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".css": "text/css", ".json": "application/json",
  ".webmanifest": "application/manifest+json", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".mp3": "audio/mpeg", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => {
  const p = path.normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
  const datei = path.join(WURZEL, p || "index.html");
  if (!datei.startsWith(WURZEL) || !fs.existsSync(datei) || fs.statSync(datei).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "Content-Type": MIME[path.extname(datei)] || "application/octet-stream" }); fs.createReadStream(datei).pipe(res);
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const BASIS = `http://127.0.0.1:${server.address().port}`;
const pdfSeiten = (buf) => Math.max(0, ...[...buf.toString("latin1").matchAll(/\/Count\s+(\d+)/g)].map((m) => +m[1])); // Wurzel des Seitenbaums = größte Zahl

const fehler = [];
const OHNE_ECHTSERVER = "--host-resolver-rules=MAP *.supabase.co 0.0.0.0, MAP *.supabase.com 0.0.0.0, MAP *.workers.dev 0.0.0.0, MAP speed.cloudflare.com 0.0.0.0, MAP api.github.com 0.0.0.0";
const browser = await chromium.launch({ args: [OHNE_ECHTSERVER, "--no-proxy-server"] });
try {
  for (const g of GERAETE) {
    const ctx = await browser.newContext({ viewport: { width: g.w, height: g.h }, deviceScaleFactor: g.dpr, isMobile: g.mobile, hasTouch: g.mobile, userAgent: g.ua,
      serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
    const seite = await ctx.newPage(); let schwer = false;
    seite.on("pageerror", (e) => fehler.push(`[${g.name}] Programmfehler: ${String(e.message || e).slice(0, 200)}`));
    await seite.route("**/*", (r) => {
      const u = new URL(r.request().url());
      if (u.origin === BASIS || u.protocol === "data:" || u.protocol === "blob:") return r.continue();
      if (/\/functions\/v1\/kc-club$/.test(u.pathname)) {
        let a = ""; try { a = JSON.parse(r.request().postData() || "{}").action; } catch {}
        return r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(a === "init" ? INIT : a === "dp_plaene" ? plan(schwer) : { ok: true }) });
      }
      if (/\/functions\/v1\//.test(u.pathname)) return r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: "{}" });
      return r.abort(); // nichts nach draußen
    });
    await seite.goto(`${BASIS}/index.html?k=0123456789abcdef0123456789abcdef`);
    await seite.waitForFunction(() => typeof ICH !== "undefined" && !!ICH, null, { timeout: 30000 });
    await seite.waitForTimeout(1500);
    for (const f of FAELLE) {
      const wo = `[${g.name} · ${f.name}]`; schwer = !!f.schwer;
      await seite.emulateMedia({ media: "screen" });
      const gebaut = await seite.evaluate(async ({ art, opt, gross }) => {
        document.documentElement.classList.toggle("gross", !!gross); DPD.tag = ""; DPD.breit = "1";
        DRUCK = { art, param: { frei: true } }; $("druckOptionen").innerHTML = DRUCKARTEN[art].optionen();
        for (const [k, v] of Object.entries(opt || {})) { const el = document.querySelector(`[name="${k}"][value="${v}"]`) || document.getElementById(k); if (!el) return `Auswahl „${k}“ fehlt`; if (el.type === "radio") el.checked = true; else el.value = v; }
        return await druckSeiteBauen(); }, f);
      if (gebaut !== true) { fehler.push(`${wo} Druckseite nicht gebaut${gebaut ? ": " + gebaut : ""}`); continue; }
      // App-PDF („📄 PDF“) – zuerst, im Bildschirm-Modus wie in der App
      const app = await seite.evaluate(async () => { const b = new Uint8Array(await (await druckPdfBlob()).arrayBuffer()); let t = ""; for (let i = 0; i < b.length; i += 8192) t += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(t); });
      await seite.emulateMedia({ media: "print" });
      const blaetter = await seite.evaluate(() => { const mm = 96 / 25.4; return [...document.querySelectorAll("#druck .dpd-blatt")].map((b) => {
        const r = b.getBoundingClientRect(), pad = parseFloat(getComputedStyle(b).paddingBottom) || 0, fuss = b.querySelector(":scope > .dpd-fuss, :scope > .cd-fuss");
        const unten = Math.max(0, ...[...b.querySelectorAll("table, tbody, tr")].map((k) => k.getBoundingClientRect().bottom));
        const grenze = fuss ? fuss.getBoundingClientRect().top : r.bottom - pad;
        return { lang: b.classList.contains("dpd-lang"), fussUnten: fuss ? +((fuss.getBoundingClientRect().bottom - r.bottom + pad) / mm).toFixed(1) : 0, luft: +((grenze - unten) / mm).toFixed(1), fussDrin: !fuss || fuss.getBoundingClientRect().bottom <= r.bottom - pad + 0.5, hoehe: +(r.height / mm).toFixed(1),
          tage: [...b.querySelectorAll("tbody.dpd-tag th.tag b")].map((x) => x.textContent.trim()) }; }); });
      blaetter.forEach((b, i) => {
        if (b.luft < 0) fehler.push(`${wo} Blatt ${i + 1} (${b.tage.join(", ") || "Übersicht"}): Inhalt ${-b.luft} mm über der Fußzeile/Unterkante`);
        if (!b.fussDrin) fehler.push(`${wo} Blatt ${i + 1}: Fußzeile ragt aus dem Blatt (${b.fussUnten} mm)`);
        if (b.lang ? b.hoehe < 209.4 || b.tage.length : Math.abs(b.hoehe - 210) > 0.6) fehler.push(`${wo} Blatt ${i + 1}: ${b.hoehe} mm hoch statt 210${b.lang ? " (weiterlaufend)" : ""}`);
      });
      // Seiten: je Blatt eine; ein weiterlaufendes Übersichtsblatt (dpd-lang) braucht so viele Seiten, wie es lang ist (App-PDF: mit Kopf ab Seite 2 eher eine mehr)
      const soll = blaetter.reduce((n, b) => n + (b.lang ? Math.ceil(b.hoehe / 210 - 0.01) : 1), 0), lang = blaetter.some((b) => b.lang);
      const druck = await seite.pdf({ preferCSSPageSize: true, printBackground: true }), nDruck = pdfSeiten(druck), nApp = pdfSeiten(Buffer.from(app, "base64"));
      if (nDruck !== soll) fehler.push(`${wo} Browser-PDF ${nDruck} Seiten, erwartet ${soll}`);
      if (lang ? nApp < soll || nApp > soll + blaetter.filter((b) => b.lang).length : nApp !== soll) fehler.push(`${wo} App-PDF ${nApp} Seiten, erwartet ${soll}`);
      if (f.einTag) {
        const tage = [...new Set(blaetter.flatMap((b) => b.tage))], soll = f.opt.dpdBreit === "2" ? 2 : 1;
        if (blaetter.length !== soll || tage.length !== 1 || tage[0] !== f.einTag) fehler.push(`${wo} erwartet ${soll} Blatt nur mit ${f.einTag}, bekommen ${blaetter.length}: ${tage.join(", ")}`);
      } else if (!blaetter.some((b) => b.tage.includes("Sa 05.12."))) fehler.push(`${wo} Sa 05.12. fehlt`);
    }
    await ctx.close();
  }
} finally { await browser.close(); server.close(); }
assert.deepEqual(fehler, [], "Dienstplan-Druck:\n" + fehler.join("\n"));
console.log(`dp-blatt-gemessen: ${GERAETE.length} Geräte × ${FAELLE.length} Fälle – jedes Blatt passt, PDF-Seiten = Blätter ✓`);
