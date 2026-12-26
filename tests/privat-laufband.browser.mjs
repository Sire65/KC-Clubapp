// KC-CLUB-PRIVAT-LAUFBAND (4.178.0, Wunsch Hansi 26.12.2026): eigene Termine mit „📌 Auf der Startseite“ laufen in der rechten Terminkachel UND im Info-Laufband.
// Prüft im echten Browser: Text heute/morgen/in x Tagen · höchstens 3 · ohne 📌 und fremde nicht · antippen öffnet den Termin · Löschen wirkt sofort in Kachel und
// Laufband · spätere Termine (über 60 Tage) bleiben · Abstand unter der Karte. Nur Testdaten, kein echter Server (wie tests/rundgang.browser.mjs).
// Aufruf: node tests/privat-laufband.browser.mjs   (BILDER=<Ordner> legt Bildschirmfotos ab)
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
const ID = (n) => `${String(n).repeat(8)}-2222-3333-4444-555555555555`;
const tagBerlin = (n) => { const h = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date()); return new Date(Date.parse(h + "T12:00:00Z") + n * 86400000).toISOString().slice(0, 10); }; // Kalendertage – sonst nach 23 Uhr über die Zeitumstellung ein Tag zu viel (Fund 26.12.2026)
const um10 = (n) => `${tagBerlin(n)}T10:00:00Z`; // mittags in Deutschland – Kalendertag eindeutig
const T = (n, titel, tage, x = {}) => ({ id: ID(n), titel, beginn: um10(tage), ende: null, ganztaegig: false, ort: "", notiz: "", erinnerung_min: 0, wiederholung: "keine", wiederholung_bis: null, ausnahmen: [], startseite: true, geaendert_am: um10(0), frei: [], ...x });
let db = [T(1, "Zahnarzt", 1), T(2, "Präsentation Musterstadt", 24), T(3, "Ohne Häkchen", 5, { startseite: false }), T(4, "Urlaub Nordsee", 100, { ganztaegig: true }), T(6, "Vierter Termin", 110)];
const fremd = T(5, "Fremder Termin", 2, { fremd: true, von: "Klaus", recht: "lesen", frei: undefined });
const kurz = (x) => ({ id: x.id, titel: x.titel, beginn: x.beginn, ganztaegig: x.ganztaegig });
const init = { ok: true, ich: { person_id: "KC-P-TEST", vorname: "Test", name: "Test Laufband", admin: false, vorstand: true, aemter: [], rollen: [] }, freigaben: { termin_teilen: "alle" },
  einstellungen: { begruessung: { gesehen: true }, unterstuetzung: "normal", einweisung: { an: false, gesehen: {} }, spiel_einladung: { an: false }, ansicht: { art: "erweitert", gewaehlt: true }, filme: { ansichtfilm: { wie: "ende", z: "2026-11-02T08:00:00.000Z" } } },
  mitglieder: [], treffen: [], chats: [], pinnwand: [], termine: [], zaehler: {}, kacheln: null };
const antwort = (d) => {
  if (d.action === "init") return init;
  if (d.action === "countdowns") return { reisen: [], geburtstage: [], veranstaltungen: [], termine: [], privat: db.filter((x) => x.startseite).map(kurz) };
  if (d.action === "privattermine_liste") return { privat: [...db.filter((x) => Date.parse(x.beginn) < Date.now() + 60 * 86400000), fremd] };
  if (d.action === "privattermin_holen") { const x = db.find((y) => y.id === d.id); return x ? { termin: x } : null; }
  if (d.action === "privattermin_loeschen") { db = db.filter((x) => x.id !== d.id); return { ok: true, informiert: 0 }; }
  return { treffen_liste: { treffen: [], geburtstage: [] }, terminumfragen_liste: { umfragen: [] }, terminanfragen_liste: { anfragen: [] }, mitglieder: { aemter: [], mitglieder: [] }, unterhaltungen: { unterhaltungen: [] }, todo_liste: { eintraege: [] }, schulung_meine: { einladungen: [], unvollstaendig: [] } }[d.action] ?? { ok: true };
};
const OHNE_ECHTSERVER = "--host-resolver-rules=MAP *.supabase.co 0.0.0.0, MAP *.supabase.com 0.0.0.0, MAP *.workers.dev 0.0.0.0, MAP speed.cloudflare.com 0.0.0.0, MAP api.github.com 0.0.0.0"; // zweite Sicherung neben route()
const browser = await chromium.launch({ args: [OHNE_ECHTSERVER, "--no-proxy-server"] }), fehler = [];
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true, deviceScaleFactor: BILDER ? 2 : 1, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
  const s = await ctx.newPage(); s.setDefaultTimeout(8000); s.on("pageerror", (e) => fehler.push(String(e.message || e).slice(0, 200)));
  await s.route("**/*", (r) => {
    const u = new URL(r.request().url()), gut = (b, status = 200) => r.fulfill({ status, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(b) });
    if (u.origin === BASIS || u.protocol === "data:" || u.protocol === "blob:") return r.continue();
    if (/\/functions\/v1\/kc-club$/.test(u.pathname)) { let d = {}; try { d = JSON.parse(r.request().postData() || "{}"); } catch {} const a = antwort(d); return a ? gut(a) : gut({ error: "Nicht gefunden" }, 404); }
    return /\/functions\/v1\//.test(u.pathname) ? gut({}) : r.abort();
  });
  await s.goto(`${BASIS}/index.html?k=0123456789abcdef0123456789abcdef`);
  await s.waitForFunction(() => typeof ICH !== "undefined" && !!ICH, null, { timeout: 30000 });
  await s.waitForFunction(() => (CD.daten?.privat || []).length === 4, null, { timeout: 15000 }); // „countdowns“ kommt 4 s nach dem Start
  const zu = () => s.evaluate(() => document.querySelectorAll(".blatt[data-dyn]").forEach((b) => { if (!b.querySelector(".dlg-knoepfe")) b.remove(); }));
  const lauf = () => s.evaluate(() => { ilZeigen(); return IL.alle.filter((m) => String(m.id).startsWith("privat:")).map((m) => [m.t, m.u, m.stufe]); });
  const kachel = () => s.evaluate(() => cdListe("—").filter((e) => /^p/.test(e.id)).map((e) => [e.text, e.zahl]));
  await zu();
  const l = await lauf();
  assert.deepEqual(l.map((x) => x[0]), ["Zahnarzt", "Präsentation Musterstadt", "Urlaub Nordsee"], "Laufband: nur eigene mit 📌, höchstens 3");
  assert.match(l[0][1], /^Morgen 1[12]:00 Uhr$/); assert.match(l[1][1], /^in 24 Tagen · \S+ \d\d\.\d\d\.$/); assert.match(l[2][1], /^in 100 Tagen · /);
  assert.deepEqual(l.map((x) => x[2]), ["gold", "weiss", "weiss"]);
  assert.ok(await s.evaluate(() => IL.liste.filter((m) => String(m.id).startsWith("privat:")).length === 3), "laufen wirklich durch, nicht nur in der Rollliste");
  assert.deepEqual((await kachel()).map((x) => x[1]), ["Morgen", "24 Tage", "100 Tage", "110 Tage"], "Terminkachel");
  // so sieht es aus: Laufband auf der Meldung, Kachel auf demselben Termin
  await s.evaluate(() => { IL.halt = Date.now() + 60000; IL.i = IL.liste.findIndex((m) => m.t.startsWith("Präs")); ilZeigen(); CD.i = cdListe(CD.bisTreffen).findIndex((e) => e.text.includes("Präs")); cdFrisch(); });
  assert.match(await s.textContent("#infoLaufband"), /Präsentation Musterstadt/); assert.match(await s.textContent("#cdKachel"), /Präsentation.*24 Tage/);
  const eng = await s.evaluate(() => [...document.querySelectorAll("#infoLaufband .il-text small, #infoLaufband .il-text b")].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent)); assert.deepEqual(eng, [], "nichts abgeschnitten");
  if (BILDER) { await s.evaluate(() => { let e = $("tdtTesten"); while (e && getComputedStyle(e).position !== "fixed") e = e.parentElement; if (e) e.style.display = "none"; }); await s.screenshot({ path: path.join(BILDER, "privat-start.png") }); }
  // antippen öffnet genau diesen Termin – aus dem Laufband und aus der Kachel
  await s.evaluate(() => document.querySelector("#infoLaufband .il-inhalt").click()); await s.waitForFunction(() => $("ptTitel")?.value === "Präsentation Musterstadt"); await s.waitForTimeout(900);
  assert.equal(await s.inputValue("#ptTitel"), "Präsentation Musterstadt", "bleibt offen, wenn die Liste fertig lädt"); assert.equal(await s.isChecked("#ptStart"), true);
  await s.evaluate(() => { $("treffenForm").classList.add("versteckt"); $("treffenForm").innerHTML = ""; termineArt = "liste"; treffenLaden(); }); await s.waitForSelector("#privattermine .keintrag"); await s.waitForTimeout(300); await zu();
  assert.deepEqual((await kachel()).map((x) => x[1]), ["Morgen", "24 Tage", "100 Tage", "110 Tage"], "Liste (60 Tage) nimmt spätere Termine nicht weg");
  const luft = await s.evaluate(() => { const k = document.querySelector(".lt-startknopf").getBoundingClientRect(), o = [...document.querySelectorAll("#privattermine > details")].at(-1).getBoundingClientRect(); return k.top - o.bottom; }); assert.ok(luft >= 8, `Abstand zwischen Karte und Live-Abstimmung: ${luft}`);
  if (BILDER) await s.screenshot({ path: path.join(BILDER, "privat-termine.png") });
  // löschen: sofort weg aus beiden (vorher bis zu 6 Stunden sichtbar)
  await s.evaluate((id) => privatLoeschenTun(id, "", "Gelöscht"), ID(1)); await s.waitForFunction(() => !CD.daten.privat.some((p) => p.titel === "Zahnarzt"));
  assert.ok(!(await lauf()).some((x) => x[0] === "Zahnarzt")); assert.ok(!(await kachel()).some((x) => /Zahnarzt/.test(x[0])));
  // gibt es ihn nicht mehr (auf einem anderen Gerät gelöscht), sagt die App das und nimmt ihn weg
  db = db.filter((x) => x.id !== ID(4)); await s.evaluate((id) => ptVonStart(id, null), ID(4)); assert.ok(!(await lauf()).some((x) => x[0] === "Urlaub Nordsee"));
  assert.deepEqual(fehler, [], "keine Skriptfehler");
  console.log("✅ Eigene Termine mit 📌: Terminkachel, Info-Laufband, Antippen, Löschen und Abstand in Ordnung");
} finally { await browser.close(); server.close(); }
