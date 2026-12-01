// KC-CLUB-ML-ALLE-EINE-SEITE (3.87.0, Hansi 01.12.2026: „im Programm wollte ich sie drucken, dann macht sie aber Seitenumbruch“):
// Mitgliederliste „Alle Daten“ und „Alle Daten + KFZ“ passen mit 17 Mitgliedern auf EINE A4-Seite quer (Drucker-Rand 10 mm).
// Echte Druckvorlage (CD-Kopf/-Fuß, Druck-CSS aus index.html, druckMitgliederliste aus teile/buero.js), aber nur ERFUNDENE Mitglieder
// mit langen Namen, Adressen und E-Mails – keine echten Daten. Ohne Server: jede Anfrage abgeschirmt, Netzsperre.
// Aufruf: node tests/ml-eine-seite.browser.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const OHNE_ECHTSERVER = "--host-resolver-rules=MAP *.supabase.co 0.0.0.0, MAP *.supabase.com 0.0.0.0, MAP *.workers.dev 0.0.0.0, MAP speed.cloudflare.com 0.0.0.0, MAP api.github.com 0.0.0.0";
const lies = (d) => fs.readFileSync(new URL("../" + d, import.meta.url), "utf8");
const buero = lies("teile/buero.js"), app = lies("app.js"), index = lies("index.html");
const ml = buero.slice(buero.indexOf("const ML_ARTEN = {"), buero.indexOf("// ---------- KC-CLUB-FREUD-LEID"));
const cd = app.slice(app.indexOf("const KC_CD = {"), app.indexOf("// ---------- KC-CLUB-SCHILDER (2.150.0"));
// Druck-CSS: der große @media-print-Block mit den #druck-Regeln, für den Test „immer“
let p = index.indexOf("@media print {", index.indexOf("#druck) { display: none !important; }") - 4000), tiefe = 0, q = p;
for (; q < index.length; q++) { if (index[q] === "{") tiefe++; else if (index[q] === "}" && --tiefe === 0) break; }
const css = index.slice(p, q + 1).replace("@media print {", "@media all {");
assert.ok(css.includes("#druck") && css.includes("cd-kopf"), "Druck-CSS gefunden");
const VN = ["Hans-Joachim", "Wilhelmine", "Klaus-Dieter", "Annegret", "Friedrich-Wilhelm", "Marianne", "Bernhard", "Reinhilde", "Karl-Heinz", "Christiane", "Maximilian", "Gertrud", "Hans-Peter", "Elisabeth", "Wolfgang", "Brunhilde", "Theodor"];
const NN = ["Musterkochmann", "Beispielhausen", "Testermann-Schulze", "Probelöffel", "Kochmützenträger", "Pfannenwender", "Suppenschöpfer", "Bratpfannhuber", "Rührlöffelmeyer", "Topfdeckelmann", "Würzmischer", "Kartoffelschäler", "Zwiebelschneider", "Bratenwender", "Knödelmacher", "Grünkohlstampfer", "Sauerkrautmeister"];
const liste = VN.map((v, i) => ({ name: `${v} ${NN[i]}`, vorname: v, nachname: NN[i], kennzeichen: `UN-KC ${100 + i}`,
  kontakt: { handy: `0170 1234567${i % 10}`, festnetz: `02389 12345${i % 10}`, mail: `${v}.${NN[i]}`.toLowerCase().replace(/[^a-z.]/g, "") + "@beispiel-musterdomain.de", adresse: `Lange Musterstraße ${100 + i}a, 59368 Werne-Stockum` } }));
const b = await chromium.launch({ args: [OHNE_ECHTSERVER, "--no-proxy-server"] });
let fehler = 0;
try {
  for (const art of ["alle", "kfz"]) {
    const c = await b.newContext();
    await c.route("**/*", (r) => (/^(data:|about:)/.test(r.request().url()) ? r.continue() : r.abort()));
    const s = await c.newPage();
    await s.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${css}</style><style id="pg"></style></head><body><div id="druck"></div></body></html>`);
    await s.addScriptTag({ content: `window.esc=(x)=>String(x??"").replace(/[&<>"]/g,(z)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[z]);window.MITGLIEDER=[];window.anfahrtText=()=>"";${cd};${ml};window.__ml={ML,druckMitgliederliste,cdKopf,cdFuss};` });
    const quer = await s.evaluate(({ liste, art }) => { const { ML, druckMitgliederliste, cdKopf, cdFuss } = window.__ml; ML.daten = { liste }; ML.art = art; ML.sort = "name"; ML.titel = "";
      const d = druckMitgliederliste(); document.getElementById("druck").innerHTML = `<div class="cd-blatt">${cdKopf(d.titel, d.unter, "01.12.26")}${d.html}${cdFuss("Gedruckt am 01.12.2026 · Köcheclub-App · " + d.fuss)}</div>`;
      document.getElementById("pg").textContent = `@page { size: A4 ${d.quer ? "landscape" : "portrait"}; }`; return d.quer; }, { liste, art });
    const pdf = await s.pdf({ preferCSSPageSize: true, margin: { top: "10mm", bottom: "10mm", left: "10mm", right: "10mm" }, printBackground: true });
    const seiten = (pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length;
    const ok = quer && seiten === 1; if (!ok) fehler++;
    console.log(`${ok ? "  OK  " : "FEHLER"}  „${art}“: quer, ${seiten} Seite(n) bei 17 Mitgliedern`);
    await c.close();
  }
} finally { await b.close(); }
assert.equal(fehler, 0, "Mitgliederliste passt nicht auf eine Seite");
console.log("ml-eine-seite: alle Prüfungen bestanden");
