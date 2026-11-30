// 3.73.0 KC-CLUB-ADVENT-KONTRAST (Hansi 30.11.2026 mit Bildschirmfoto: „In vielen Fenstern stimmt der Kontrast nicht. Checke jedes Fenster auf Fehler und Kontrast“)
// Öffnet den Adventskalender in der ECHTEN App mit erfundenen Beispieldaten (tools/film/gemeinsam.mjs) – in allen Designs, je Tag und Nacht, als Admin
// (Vorschau aller Türchen) und im Dezember als Mitglied – und prüft jedes Fenster: Raster, jedes der 24 Türchen, „Alle Bastel- und Naschideen“,
// „Wer bekommt was“, „Mitnehmen zum Markt“. Gemessen wird mit axe-core (Regel color-contrast, WCAG AA 4,5:1 bzw. 3:1 für große Schrift)
// plus eigener Messung für Knöpfe (Schrift gegen tatsächlichen Hintergrund) und Überlappung von Texten. Nie gegen den echten Server (Netzsperre, abgeschirmt).
// Start: AXE=/pfad/zu/axe.min.js node tools/hilfe/advent-kontrast-browser.mjs   (Bericht: KONTRAST_BERICHT=datei.json, Bilder: BILDER=ordner)
import fs from "node:fs";
import { serverStarten, browserStarten, antworten, ICH, aufraeumen, PORT } from "../film/gemeinsam.mjs";
const OHNE_ECHTSERVER = "--host-resolver-rules=MAP *.supabase.co 0.0.0.0, MAP *.supabase.com 0.0.0.0, MAP *.workers.dev 0.0.0.0, MAP speed.cloudflare.com 0.0.0.0, MAP api.github.com 0.0.0.0"; // KC-TESTS-OHNE-ECHTSERVER (gilt über browserStarten)
const AXE = process.env.AXE; if (!AXE || !fs.existsSync(AXE)) { console.log("AXE=…/axe-core/axe.min.js fehlt"); process.exit(2); }
const DESIGNS = (process.env.DESIGNS || "klassik,kuechengruen,nordsee,schiefer,lagune,disko,regenbogen").split(",");
const MODI = (process.env.MODI || "tag,nacht").split(",");
const srv = serverStarten(), browser = await browserStarten();
const funde = [];
async function lauf(design, modus, admin, datum) {
  const seite = await browser.newPage({ viewport: { width: 412, height: 900 } });
  const fehler = []; seite.on("pageerror", (e) => fehler.push(String(e)));
  if (datum) await seite.clock.setFixedTime(new Date(datum));
  const antw = antworten({ einstellungen: { design: { design, modus } } });
  antw.init = { ...antw.init, ich: { ...ICH, admin }, freigaben: { ...(antw.init.freigaben || {}), adventskalender: "alle" } };
  antw.advent_preise_meine = { ok: true, preise: [] }; antw.advent_gadget_stand = { ok: true }; antw.advent_preise_liste = { ok: true, liste: [] }; antw.advent_mitnehmen = { ok: true, tage: [] };
  await seite.route("**/*", (r) => (/^(http:\/\/localhost:\d+\/|data:|blob:)/.test(r.request().url()) ? r.continue() : r.abort())); // KC-TESTS-OHNE-ECHTSERVER
  await seite.routeWebSocket(/.*/, (ws) => ws.close());
  await seite.route("**/functions/v1/**", async (r) => { let a = ""; try { a = JSON.parse(r.request().postData() || "{}").action; } catch {}
    await r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*" }, body: JSON.stringify(antw[a] ?? { ok: true }) }); });
  await seite.route("**/notbetrieb.json*", (r) => r.fulfill({ status: 200, contentType: "application/json", body: '{"modus":"aus","url":""}' }));
  await seite.addInitScript(() => { try { localStorage.setItem("kc_club_key", "a".repeat(32)); localStorage.setItem("kc_club_begruesst_P1", "1"); localStorage.setItem("kc_club_version_gesehen", "9.9.9"); localStorage.setItem("kc_club_kuckuck", "0"); } catch {} });
  await seite.goto(`http://localhost:${PORT}/index.html`); await seite.waitForTimeout(3500); await aufraeumen(seite);
  await seite.addScriptTag({ path: AXE });
  const pruefe = async (wo, wurzel) => {
    const r = await seite.evaluate(async (w) => { const el = document.querySelector(w); if (!el) return { fehlt: true };
      const a = await axe.run(el, { runOnly: ["color-contrast"], resultTypes: ["violations"] });
      const v = (a.violations[0]?.nodes || []).map((n) => ({ ziel: n.target.join(" "), text: (document.querySelector(n.target[0])?.textContent || "").trim().slice(0, 60), info: (n.any[0]?.message || "").slice(0, 160) }));
      // eigene Messung (axe überspringt Text vor Fotos/Verläufen): Schrift gegen den tatsächlichen Hintergrund – die nächste deckende Hintergrundfarbe
      // darunter, halbtransparente Schichten verrechnet; Deckkraft (opacity) mindert die Schrift. Liegt dazwischen ein Bild ohne deckende Farbe → nicht messbar.
      const rgba = (c) => { const m = String(c).match(/rgba?\(([^)]+)\)/); if (!m) return [0, 0, 0, 0]; const t = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return [t[0], t[1], t[2], t[3] ?? 1]; };
      const lum = ([r, g, b]) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
      const misch = (o, u) => [0, 1, 2].map((i) => o[i] * o[3] + u[i] * (1 - o[3])).concat(1);
      const eigene = [];
      for (const n of el.querySelectorAll("*")) {
        if (![...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim().length > 1)) continue;
        if (!/[\p{L}\p{N}]/u.test(n.textContent)) continue; // nur Sinnbilder (Emoji) – kein Lesetext
        if (n.closest(".ak-tuer.auf .ak-zahl")) continue; // aufgeklappte Tür: Zahl ist weggedreht (backface hidden), nicht zu sehen
        const rr = n.getBoundingClientRect(); if (!rr.width || !rr.height || getComputedStyle(n).visibility === "hidden") continue;
        let deck = 1; for (let x = n; x; x = x.parentElement) deck *= Number(getComputedStyle(x).opacity || 1);
        const fg0 = rgba(getComputedStyle(n).color); let schichten = [], bild = false;
        for (let x = n; x; x = x.parentElement) { const cs = getComputedStyle(x), b = rgba(cs.backgroundColor);
          if (b[3] > 0) { schichten.push(b); if (b[3] >= 0.999) break; }
          if (cs.backgroundImage && cs.backgroundImage !== "none") { bild = true; break; } }
        if (bild && !(schichten.some((b) => b[3] >= 0.85))) continue; // vor Foto ohne deckende Fläche: nicht messbar (Schatten sorgt dort für Lesbarkeit)
        let bg = [255, 255, 255, 1]; for (const b of schichten.reverse()) bg = misch(b, bg);
        const fg = misch([fg0[0], fg0[1], fg0[2], fg0[3] * deck], bg);
        const L1 = lum(fg), L2 = lum(bg), q = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
        const gr = parseFloat(getComputedStyle(n).fontSize), fett = Number(getComputedStyle(n).fontWeight) >= 700, gross = gr >= 24 || (fett && gr >= 18.66);
        if (q < (gross ? 3 : 4.5)) eigene.push({ ziel: (n.id ? "#" + n.id : n.tagName.toLowerCase() + "." + [...n.classList].join(".")), text: n.textContent.trim().slice(0, 50),
          info: `eigene Messung ${q.toFixed(2)}:1 (Schrift ${getComputedStyle(n).color} auf ${"rgb(" + bg.slice(0, 3).map(Math.round).join(",") + ")"})` });
      }
      v.push(...eigene);
      // App-Kopf überdeckt das Fenster? (Fund Hansi: oben verschwindet die Legende unter „Uhr zur vollen Stunde“/dem Kopf)
      const kopfEl = el.querySelector(".ak-kopf"), rk = kopfEl?.getBoundingClientRect();
      if (rk) { const oben = document.elementFromPoint(rk.left + rk.width / 2, rk.top + 4); if (oben && !el.contains(oben)) v.push({ ziel: ".ak-kopf", text: "", info: "Fenster-Kopf überdeckt von " + (oben.id || oben.className || oben.tagName) }); }
      // eigene Messung: Überlappung von Textzeilen in der Kopfzeile/Legende (Fund Hansi: „Süßigkeit · Basteln“ unter dem Tipp-Text)
      const leg = el.querySelector(".ak-legende"), r1 = leg?.getBoundingClientRect(); let ueber = null;
      if (r1) for (const x of document.elementsFromPoint(r1.left + 10, r1.top + 5)) { if (x === leg || leg.contains(x) || x.contains(leg) || x.closest?.(".ak-kopf")) break; /* 3.73.0: der stehende Kopf (deckend) darf beim Blättern darüberliegen */ if (x.textContent?.trim()) { ueber = (x.className || x.tagName) + ""; break; } }
      return { v, ueber };
    }, wurzel);
    if (r.fehlt) return;
    for (const x of r.v) funde.push({ design, modus, admin, datum: datum || "heute", wo, ...x });
    if (r.ueber) funde.push({ design, modus, admin, datum: datum || "heute", wo, ziel: ".ak-legende", text: "überdeckt von " + r.ueber, info: "Überlappung" });
  };
  await seite.evaluate(() => akZeigen()); await seite.waitForTimeout(500);
  if (process.env.BILDER) await seite.screenshot({ path: `${process.env.BILDER}/${design}-${modus}-${admin ? "admin" : "mitglied"}-raster.png` });
  await pruefe("Raster", "#akBlatt");
  for (let n = 1; n <= 24; n++) {
    const auf = await seite.evaluate((n) => { try { akTuer(n); return !!document.querySelector("#akInhalt")?.textContent?.trim(); } catch (e) { return String(e); } }, n);
    if (auf === true) { await seite.waitForTimeout(150); await pruefe("Türchen " + n, "#akBlatt"); if (process.env.BILDER && [2, 3, 4, 5, 8, 24].includes(n)) await seite.screenshot({ path: `${process.env.BILDER}/${design}-${modus}-${admin ? "admin" : "mitglied"}-t${n}.png`, fullPage: false }); }
    else if (auf !== false) funde.push({ design, modus, admin, wo: "Türchen " + n, ziel: "-", text: "", info: "Programmfehler: " + auf });
  }
  await seite.evaluate(() => { document.querySelector("#akBlatt .blatt-innen")?.scrollTo?.(0, 0); document.querySelector("#akBlatt")?.scrollTo?.(0, 0); });
  await pruefe("Raster nach dem Öffnen", "#akBlatt .ak-raster");
  if (process.env.BILDER) await seite.screenshot({ path: `${process.env.BILDER}/${design}-${modus}-${admin ? "admin" : "mitglied"}-raster-offen.png` });
  await seite.evaluate(() => akNaschFach()); await seite.waitForTimeout(200); await pruefe("Alle Bastel- und Naschideen", "#akBlatt");
  if (admin) {
    await seite.evaluate(async () => { try { await akPreisListe(); } catch {} }); await seite.waitForTimeout(400); await pruefe("Wer bekommt was", "#akPreisBlatt");
    await seite.evaluate(async () => { try { await akMitnehmen(); } catch {} }); await seite.waitForTimeout(400); await pruefe("Mitnehmen zum Markt", "#akMitBlatt");
  }
  for (const f of fehler) funde.push({ design, modus, admin, wo: "Seite", ziel: "-", text: "", info: "Programmfehler: " + f.slice(0, 160) });
  await seite.close();
}
for (const d of DESIGNS) for (const m of MODI) {
  await lauf(d, m, true, null);                          // Admin, Vorschau (wie Hansis Bild)
  await lauf(d, m, false, "2026-12-10T10:00:00+01:00");  // Mitglied am 10. Dezember
  console.log(`${d}/${m}: ${funde.length} Funde bisher`);
}
await browser.close(); srv.close();
const gruppiert = {}; for (const f of funde) { const k = `${f.wo.replace(/\d+$/, "#")} | ${f.ziel} | ${f.info.replace(/[\d.]+:1/g, "x:1").slice(0, 90)}`; (gruppiert[k] ||= []).push(`${f.design}/${f.modus}${f.admin ? "/admin" : ""}`); }
for (const [k, v] of Object.entries(gruppiert).sort((a, b) => b[1].length - a[1].length)) console.log(`${String(v.length).padStart(3)} × ${k}  [${[...new Set(v)].slice(0, 6).join(", ")}${new Set(v).size > 6 ? " …" : ""}]`);
if (process.env.KONTRAST_BERICHT) fs.writeFileSync(process.env.KONTRAST_BERICHT, JSON.stringify(funde, null, 1));
console.log(funde.length ? `\n${funde.length} FUNDE` : "\nALLE FENSTER OHNE KONTRAST-FUNDE");
process.exit(funde.length ? 1 : 0);
