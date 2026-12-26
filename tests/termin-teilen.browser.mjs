// KC-CLUB-TERMIN-TEILEN (4.177.0): Klick-Rundgang „Wer sieht den Termin?“ im echten Browser – nur Testdaten, kein echter Server (wie tests/rundgang.browser.mjs).
// Prüft: Nur ich vorgewählt · Alle / Gruppe / Einzelne · ansehen / ändern · Klartext-Satz · nachträglich freigeben mit Hinweis auf Ort und Notiz · Rückfrage
// „alle dürfen ändern“ · Ansicht beim Empfänger · Konflikt (409) · ohne Freischaltung kein Teilen · 320 Punkte breit, große Schrift, dunkel: nichts ragt über den Rand.
// Aufruf: node tests/termin-teilen.browser.mjs   (BILDER=<Ordner> legt Bildschirmfotos ab)
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire(import.meta.url)("playwright");
const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), BILDER = process.env.BILDER || "";
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => {
  const p = path.normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, ""), datei = path.join(WURZEL, p || "index.html");
  if (!datei.startsWith(WURZEL) || !fs.existsSync(datei) || fs.statSync(datei).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "Content-Type": MIME[path.extname(datei)] || "application/octet-stream" }); fs.createReadStream(datei).pipe(res);
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const BASIS = `http://127.0.0.1:${server.address().port}`;
const in3 = new Date(Date.now() + 3 * 86400000).toISOString(), G = "66666666-2222-3333-4444-555555555555", T1 = "11111111-2222-3333-4444-555555555555", T2 = "22222222-2222-3333-4444-555555555555", T3 = "33333333-2222-3333-4444-555555555555";
const leer = { ende: null, ganztaegig: false, wiederholung: "keine", wiederholung_bis: null, ausnahmen: [], geaendert_am: in3 };
const PRIVAT = [{ ...leer, id: T1, titel: "Grillen", beginn: in3, ort: "Garten", notiz: "Code 1234", erinnerung_min: 0, startseite: false, frei: [] },
  { ...leer, id: T2, titel: "Aufbau Weihnachtsmarkt", beginn: in3, ort: "Marktplatz", notiz: "Handschuhe", fremd: true, besitzer: "KC-P-3", von: "Klaus", recht: "schreiben", geaendertVon: "Erika" },
  { ...leer, id: T3, titel: "Nur gucken", beginn: in3, ort: "", notiz: "", fremd: true, besitzer: "KC-P-3", von: "Klaus", recht: "lesen" }];
const INIT = (o) => ({ ok: true, ich: { person_id: "KC-P-TEST", vorname: "Test", name: "Test Teilen", admin: o.admin, vorstand: o.admin, aemter: [], rollen: [] }, freigaben: { termin_teilen: o.schalter },
  einstellungen: { begruessung: { gesehen: true }, unterstuetzung: "normal", einweisung: { an: false, gesehen: {} }, spiel_einladung: { an: false }, ansicht: { art: "erweitert", gewaehlt: true }, filme: { ansichtfilm: { wie: "ende", z: "2026-11-02T08:00:00.000Z" } } },
  mitglieder: [], treffen: [], chats: [], pinnwand: [], termine: [], zaehler: {}, kacheln: null });
const ANTW = { treffen_liste: { treffen: [], geburtstage: [] }, terminumfragen_liste: { umfragen: [] }, terminanfragen_liste: { anfragen: [] }, privattermine_liste: { privat: PRIVAT }, schulung_meine: { einladungen: [], unvollstaendig: [] },
  kalender: { treffen: [], aktionen: [], dienste: [], fristen: [], geburtstage: [], anfragen: [], schulungen: [], privat: PRIVAT }, todo_liste: { eintraege: [] },
  unterhaltungen: { unterhaltungen: [{ id: G, gruppe: { name: "Innovation", symbol: "💡" }, anzahl: 5, teilnehmer: [], letzte: null, ungelesen: 0 }] },
  mitglieder: { aemter: [], onlineSichtbar: true, mitglieder: ["Test Teilen", "Dieter <b>Probe</b>", "Erika Muster-Langername-Beispielhausen", "Klaus Beispiel"].map((name, i) => ({ person_id: i ? "KC-P-" + i : "KC-P-TEST", name, vorname: name.split(" ")[0], aemter: [] })) } };
const OHNE_ECHTSERVER = "--host-resolver-rules=MAP *.supabase.co 0.0.0.0, MAP *.supabase.com 0.0.0.0, MAP *.workers.dev 0.0.0.0, MAP speed.cloudflare.com 0.0.0.0, MAP api.github.com 0.0.0.0"; // zweite Sicherung neben route()
const browser = await chromium.launch({ args: [OHNE_ECHTSERVER, "--no-proxy-server"] });
const fehler = [];
async function starten(o) {
  const ctx = await browser.newContext({ viewport: { width: o.w, height: 800 }, hasTouch: true, isMobile: true, deviceScaleFactor: BILDER ? 2 : 1, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin", userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36" });
  const s = await ctx.newPage(), an = []; s.setDefaultTimeout(5000);
  s.on("pageerror", (e) => fehler.push(`[${o.name}] ${String(e.message || e).slice(0, 200)}`));
  await s.route("**/*", (r) => {
    const u = new URL(r.request().url()), gut = (b, status = 200) => r.fulfill({ status, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(b) });
    if (u.origin === BASIS || u.protocol === "data:" || u.protocol === "blob:") return r.continue();
    if (/\/functions\/v1\/kc-club$/.test(u.pathname)) {
      let d = {}; try { d = JSON.parse(r.request().postData() || "{}"); } catch {}
      if (/^privattermin/.test(d.action || "")) an.push(d);
      if (d.action === "privattermin_speichern") { if (o.konflikt) { o.konflikt = false; return gut({ error: "Der Termin wurde gerade von jemand anderem geändert." }, 409); } return gut({ ok: true, id: d.id || T1, informiert: d.bescheid ? 2 : 0 }); }
      if (d.action === "privattermin_holen") return gut({ termin: { ...PRIVAT[1], titel: "Aufbau (neu)", geaendert_am: "2026-12-26T12:00:00Z" } });
      return gut(d.action === "init" ? INIT(o) : ANTW[d.action] ?? { ok: true });
    }
    return /\/functions\/v1\//.test(u.pathname) ? gut({}) : r.abort();
  });
  await s.goto(`${BASIS}/index.html?k=0123456789abcdef0123456789abcdef`);
  await s.waitForFunction(() => typeof ICH !== "undefined" && !!ICH, null, { timeout: 30000 });
  await s.waitForTimeout(1500);
  if (o.gross) await s.addStyleTag({ content: "body { letter-spacing: .06em; }" }); // breitere Schrift: auf manchen Handys fehlt die Club-Schrift (Fund GitHub 26.12.2026)
  await s.evaluate((d) => { window.istNacht = () => !!d; anwendenDesign(); }, o.dunkel);
  if (o.gross) await s.evaluate(() => { document.documentElement.style.fontSize = "150%"; });
  await s.evaluate(() => { document.querySelectorAll(".blatt[data-dyn]").forEach((b) => b.remove()); termineArt = "liste"; zeige("termine"); });
  await s.waitForSelector("#privattermine .keintrag"); await s.waitForTimeout(400);
  const zu = () => s.evaluate(() => document.querySelectorAll(".blatt[data-dyn]").forEach((b) => { if (!/^pt|dlg/.test(b.id) && !b.querySelector(".dlg-knoepfe")) b.remove(); }));
  const quer = async (wo, seite = true) => { const r = await s.evaluate((breit) => { // breit = echte Breite: innerWidth wächst am Handy mit, wenn etwas übersteht
    const z = []; document.querySelectorAll("#treffenForm *, #privattermine *, #ptAnsicht *, #kalTag .keintrag *").forEach((e) => { const b = e.getBoundingClientRect(); if (b.width && b.right > breit + 1) z.push(e.tagName + "." + e.className); }); return { b: document.documentElement.scrollWidth > breit + 2, z: z.slice(0, 3) }; }, o.w); assert.ok(!(seite && r.b) && !r.z.length, `${o.name} – ${wo}: ragt über den Rand ${r.z}`); };
  const bild = async (n, sel) => { if (BILDER) await s.locator(sel).first().screenshot({ path: path.join(BILDER, `${o.name}-${n}.png`) }); };
  const letzte = () => an.filter((x) => x.action === "privattermin_speichern").at(-1), satz = () => s.textContent(".pt-satz"), dlg = () => s.textContent(".dlg-kopf");
  const nein = async () => { await s.waitForTimeout(500); const b = await s.locator(".dlg-knoepfe [data-w='0']").boundingBox(); await s.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); await s.waitForSelector(".dlg-blatt", { state: "detached" }); }; // echter Fingertipp nach dem Hereinfahren
  return { s, an, nein, zu, quer, bild, letzte, satz, dlg, ctx };
}
const ziel = (l) => l.freigaben.map((f) => `${f.ziel}:${f.id || ""}:${f.recht}`);
try {
  for (const o of [{ name: "Handy", w: 390, admin: true, schalter: "admin", konflikt: false }, { name: "Schmal-gross", w: 320, admin: false, schalter: "alle", gross: true }, { name: "Dunkel", w: 360, admin: false, schalter: "alle", dunkel: true }]) {
    const { s, an, nein, zu, quer, bild, letzte, satz, dlg, ctx } = await starten(o);
    assert.ok(an.some((x) => x.action === "privattermine_liste" && x.geteilt === true), "App meldet, dass sie Geteiltes kennt");
    const l = await s.textContent("#privattermine"); assert.match(l, /Mit mir geteilt/); assert.match(l, /von Klaus · ✏️ du darfst ändern/); assert.match(l, /👁️ ansehen/); await quer("Liste"); await bild("liste", "#privattermine");
    // neu: „Nur ich“ ist vorgewählt, „Mehr“ ist zu
    await s.evaluate(() => privatForm()); await zu();
    assert.equal(await s.getAttribute('[data-pt="ich"]', "aria-pressed"), "true"); assert.match(await satz(), /Nur du siehst/); assert.equal(await s.locator("#ptBescheid").count(), 0); assert.equal(await s.evaluate(() => $("ptMehr").open), false); await bild("neu", "#treffenForm");
    await s.fill("#ptTitel", "Chorprobe"); await s.click('[data-pt="alle"]'); assert.match(await satz(), /Alle Mitglieder sehen den Termin\. Ändern kannst nur du/); assert.equal(await s.isChecked("#ptBescheid"), false, "F3");
    await s.click(".pt-recht button:nth-child(2)"); await s.click("#treffenForm .knoepfe .knopf.haupt"); assert.match(await dlg(), /Wirklich alle dürfen ändern\?/); await quer("Rückfrage"); await nein(); assert.equal(letzte(), undefined, "ohne Bestätigung nichts gespeichert");
    await s.click('[data-pt="gruppe"]'); await s.locator("#ptAuswahl label").first().click(); assert.match(await satz(), /💡 Innovation sieht den Termin/); assert.equal(await s.isChecked("#ptBescheid"), true);
    await s.click('[data-pt="person"]'); await s.fill("#ptSuche", "erika"); await s.locator("#ptPersonen label").first().click(); assert.equal(await s.inputValue("#ptSuche"), "erika", "Suche bleibt stehen");
    await s.locator(".pt-ziel").nth(1).locator(".pt-recht button").nth(1).click(); assert.match(await satz(), /Innovation und Erika .* sehen den Termin\. Erika .* darf ihn auch ändern\./); await quer("Formular"); await bild("teilen", "#treffenForm");
    await s.fill("#ptSuche", "dieter"); assert.equal(await s.locator("#ptPersonen b").count(), 0, "Namen werden als Text gezeigt"); await s.click("#treffenForm .knoepfe .knopf.haupt"); await s.waitForFunction(() => $("treffenForm").classList.contains("versteckt"));
    assert.deepEqual(ziel(letzte()), [`gruppe:${G}:lesen`, "person:KC-P-2:schreiben"]); assert.equal(letzte().bescheid, true);
    // nachträglich freigeben: „👥 Teilen“ in der Liste, Hinweis zeigt Ort und Notiz; ohne Bestätigung wird nichts geteilt
    const vorher = an.length; await s.waitForSelector('#privattermine button:has-text("Teilen")'); await s.click('#privattermine button:has-text("Teilen")'); await zu(); await s.click('[data-pt="gruppe"]'); await s.locator("#ptAuswahl label").first().click(); await s.click("#treffenForm .knoepfe .knopf.haupt");
    assert.match(await dlg(), /Das sehen die anderen auch/); assert.match(await s.textContent(".dlg-text"), /📍 Garten[\s\S]*📝 Code 1234/); await nein(); assert.equal(await s.evaluate(() => document.activeElement.id), "ptNotiz"); assert.equal(an.filter((x) => x.action === "privattermin_speichern").length, 1);
    await s.fill("#ptNotiz", ""); await s.fill("#ptOrt", ""); await s.click("#treffenForm .knoepfe .knopf.haupt"); await s.waitForFunction(() => $("treffenForm").classList.contains("versteckt")); assert.deepEqual(ziel(letzte()), [`gruppe:${G}:lesen`]); assert.ok(letzte().stand && an.length > vorher);
    // Empfänger: ansehen ohne „Ändern“; mit ✏️ ändern, aber weder teilen noch löschen
    await s.waitForSelector("#privattermine .fremd .keintrag"); await s.locator("#privattermine .fremd .keintrag").nth(1).click(); assert.match(await s.textContent("#ptAnsicht"), /Du kannst ansehen/); assert.equal(await s.locator('#ptAnsicht button:has-text("Ändern")').count(), 0); await s.click('#ptAnsicht button:has-text("Schließen")');
    await s.locator("#privattermine .fremd .keintrag").nth(0).click(); assert.match(await s.textContent("#ptAnsicht"), /Geteilt von Klaus · ✏️ Du darfst ändern[\s\S]*zuletzt geändert von Erika/); await quer("Ansicht"); await bild("ansicht", "#ptAnsicht .blatt-innen"); await s.click('#ptAnsicht button:has-text("Ändern")'); await zu();
    assert.equal(await s.locator("#ptTeil, #ptErinnerung, #ptStart").count(), 0); assert.equal(await s.locator('#treffenForm button:has-text("Löschen")').count(), 0);
    // zwei ändern gleichzeitig: Eingaben bleiben stehen, erst danach bewusst speichern
    o.konflikt = true; await s.fill("#ptTitel", "Mein Titel"); await s.click("#treffenForm .knoepfe .knopf.haupt"); await s.waitForSelector(".dlg-kopf"); assert.match(await dlg(), /Erika hat den Termin gerade geändert/); await nein(); assert.equal(await s.inputValue("#ptTitel"), "Mein Titel");
    await s.waitForFunction(() => !document.querySelector("#treffenForm .knoepfe .knopf.haupt").disabled); await s.click("#treffenForm .knoepfe .knopf.haupt"); await s.waitForFunction(() => $("treffenForm").classList.contains("versteckt")); assert.equal(letzte().stand, "2026-12-26T12:00:00Z"); assert.ok(!("freigaben" in letzte()) && !("erinnerung_min" in letzte()) && !("startseite" in letzte()));
    // Kalender, Demnächst, Clubleitung
    await s.evaluate((tag) => zumTag(tag), new Date(in3).toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" })); await s.waitForSelector("#kalTag .keintrag"); const k = await s.textContent("#kalTag"); assert.match(k, /Grillen[\s\S]*nur du siehst das/); assert.match(k, /👥 .*Aufbau Weihnachtsmarkt[\s\S]*von Klaus/); await s.waitForTimeout(900); await quer("Kalender", o.w > 320);
    assert.match(await s.evaluate((p) => demnaechstListe({ privat: p }).map((x) => x.sym + x.text).join("|"), PRIVAT), /🔒Grillen\|👥Aufbau Weihnachtsmarkt \(von Klaus\)/);
    if (o.admin) { await s.evaluate(() => { termineArt = "liste"; treffenForm(); }); await s.waitForSelector("#treffenForm .pt-wahl"); await zu(); await quer("Clubleitung"); await bild("leitung", "#treffenForm"); await s.click('.pt-wahl button:has-text("Mein Termin")'); await s.waitForSelector("#ptTitel"); assert.equal(await s.inputValue("#ptTitel"), "Köcheclub-Sitzung", "Eingaben mitgenommen"); }
    await ctx.close();
  }
  { // ohne Freischaltung: alles wie bisher, kein Teilen
    const { s, letzte, zu } = await starten({ name: "Ohne Freischaltung", w: 390, admin: false, schalter: "admin" });
    assert.equal(await s.locator('#privattermine button:has-text("Teilen")').count(), 0); await s.evaluate(() => privatForm()); await zu(); assert.equal(await s.locator("#ptTeil").count(), 0); assert.match(await s.textContent("#treffenForm"), /Nur du siehst diesen Termin/);
    await s.fill("#ptTitel", "Arzt"); await s.click("#treffenForm .knoepfe .knopf.haupt"); await s.waitForFunction(() => $("treffenForm").classList.contains("versteckt")); assert.ok(!("freigaben" in letzte()));
  }
  assert.deepEqual(fehler, [], "keine Programmfehler");
  console.log("✅ Termine teilen im Browser: Handy, 320 Punkte mit großer Schrift, dunkel und ohne Freischaltung in Ordnung");
} finally { await browser.close(); server.close(); }
