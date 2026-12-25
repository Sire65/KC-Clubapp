// KC-CLUB-ML-ALLE-EINE-SEITE (3.87.0, Hansi 01.12.2026: „im Programm wollte ich sie drucken, dann macht sie aber Seitenumbruch“):
// Mitgliederliste „Alle Daten“ und „Alle Daten + KFZ“ passen mit 17 Mitgliedern auf EINE A4-Seite quer (Drucker-Rand 10 mm).
// Echte Druckvorlage (CD-Kopf/-Fuß, Druck-CSS aus index.html, druckMitgliederliste aus teile/buero.js), aber nur ERFUNDENE Mitglieder
// mit langen Namen, Adressen und E-Mails – keine echten Daten. Ohne Server: jede Anfrage abgeschirmt, Netzsperre.
// 4.15.0 KC-CLUB-ML-GROSS (Hansi 05.12.2026 „die Schrift ist zu klein … nutze die komplette A4 aus“): alle Listenarten werden mit mlEinpassen
// vergrößert und müssen trotzdem auf EINE Seite passen – mit 10 mm und mit 12 mm Drucker-Rand; die Schrift muss größer werden als die Grundschrift.
// Aufruf: node tests/ml-eine-seite.browser.mjs
import { seiteText } from "./seite.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const OHNE_ECHTSERVER = "--host-resolver-rules=MAP *.supabase.co 0.0.0.0, MAP *.supabase.com 0.0.0.0, MAP *.workers.dev 0.0.0.0, MAP speed.cloudflare.com 0.0.0.0, MAP api.github.com 0.0.0.0";
const lies = (d) => fs.readFileSync(new URL("../" + d, import.meta.url), "utf8");
const buero = lies("teile/buero.js"), app = lies("app.js"), index = seiteText();
const ml = buero.slice(buero.indexOf("const ML_ARTEN = {"), buero.indexOf("// ---------- KC-CLUB-FREUD-LEID"));
const cd = app.slice(app.indexOf("const KC_CD = {"), app.indexOf("// ---------- KC-CLUB-SCHILDER (2.150.0"));
// Druck-CSS: der große @media-print-Block mit den #druck-Regeln, für den Test „immer“
let p = index.indexOf("@media print {", index.indexOf("#druck) { display: none !important; }") - 4000), tiefe = 0, q = p;
for (; q < index.length; q++) { if (index[q] === "{") tiefe++; else if (index[q] === "}" && --tiefe === 0) break; }
const css = index.slice(p, q + 1).replace("@media print {", "@media all {");
assert.ok(css.includes("#druck") && css.includes("cd-kopf"), "Druck-CSS gefunden");
const VN = ["Hans-Joachim", "Wilhelmine", "Klaus-Dieter", "Annegret", "Friedrich-Wilhelm", "Marianne", "Bernhard", "Reinhilde", "Karl-Heinz", "Christiane", "Maximilian", "Gertrud", "Hans-Peter", "Elisabeth", "Wolfgang", "Brunhilde", "Theodor"];
const NN = ["Musterkochmann", "Beispielhausen", "Testermann-Schulze", "Probelöffel", "Kochmützenträger", "Pfannenwender", "Suppenschöpfer", "Bratpfannhuber", "Rührlöffelmeyer", "Topfdeckelmann", "Würzmischer", "Kartoffelschäler", "Zwiebelschneider", "Bratenwender", "Knödelmacher", "Grünkohlstampfer", "Sauerkrautmeister"];
const liste = VN.map((v, i) => ({ name: `${v} ${NN[i]}`, vorname: v, nachname: NN[i], kennzeichen: `UN-KC ${100 + i}`, aemter: i < 3 ? ["Vorstand", "Kassenwart"] : [], eintritt: `${1990 + i}-03-01`,
  kontakt: { handy: `0170 1234567${i % 10}`, festnetz: `02389 12345${i % 10}`, mail: `${v}.${NN[i]}`.toLowerCase().replace(/[^a-z.]/g, "") + "@beispiel-musterdomain.de", adresse: `Lange Musterstraße ${100 + i}a, 59368 Werne-Stockum` } }));
// 4.15.0: zweite Liste mit üblich langen Angaben (alles erfunden) – dort muss auch „Alle Daten“/„KFZ“ größer werden;
// bei den extra langen Angaben oben reicht es, wenn alles auf eine Seite passt (Breite ist schon bei der Grundschrift voll).
const VN2 = ["Klaus", "Anne", "Peter", "Maria", "Uwe", "Petra", "Jürgen", "Heike", "Frank", "Sabine", "Dieter", "Ute", "Rolf", "Karin", "Bernd", "Doris", "Horst"];
const NN2 = ["Muster", "Beispiel", "Probe", "Testmann", "Koch", "Pfanne", "Löffel", "Topf", "Brater", "Sieb", "Kelle", "Gabel", "Teller", "Messer", "Schale", "Krug", "Deckel"];
const liste2 = VN2.map((v, i) => ({ name: `${v} ${NN2[i]}`, vorname: v, nachname: NN2[i], kennzeichen: `UN-K ${10 + i}`, aemter: [], eintritt: `${2000 + i}-05-01`,
  kontakt: { handy: `0171 98765${i % 10}`, festnetz: `02389 7${100 + i}`, mail: `${v[0]}.${NN2[i]}`.toLowerCase().replace(/[^a-z.]/g, "") + "@web.de", adresse: `Kirchstraße ${1 + i}, 59368 Werne` } }));
const b = await chromium.launch({ args: [OHNE_ECHTSERVER, "--no-proxy-server"] });
const SEITE = "http://seite.test/"; // erfundene Adresse (nie im Netz, wird unten selbst beantwortet) – die Druckvorlage baut daraus die Logo-Adresse
let fehler = 0;
try {
  const ARTEN = { uebersicht: false, telefon: false, adressen: false, alle: true, kfz: true, unterschrift: false, abhaken: false, anfahrt: false };
  for (const [art, querSoll] of Object.entries(ARTEN)) for (const [daten, l] of [["lang", liste], ["üblich", liste2]]) for (const rand of [10, 12]) {
    const c = await b.newContext();
    await c.route("**/*", (r) => (r.request().url() === SEITE ? r.fulfill({ status: 200, contentType: "text/html", body: "<!doctype html>" }) : /^(data:|about:)/.test(r.request().url()) ? r.continue() : r.abort()));
    const s = await c.newPage(); await s.goto(SEITE);
    await s.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${css}</style><style id="pg"></style></head><body><div id="druck"></div></body></html>`);
    await s.addScriptTag({ content: `window.esc=(x)=>String(x??"").replace(/[&<>"]/g,(z)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[z]);window.stillFehler=(e)=>{if(e instanceof TypeError||e instanceof ReferenceError||e instanceof RangeError)(window.__still||=[]).push(String(e));};window.MITGLIEDER=[];window.anfahrtText=()=>"";${cd};${ml};window.__ml={ML,druckMitgliederliste,cdKopf,cdFuss,mlEinpassen};` });
    const { quer, g, g0, br } = await s.evaluate(({ liste, art }) => { const { ML, druckMitgliederliste, cdKopf, cdFuss, mlEinpassen } = window.__ml; ML.daten = { liste }; ML.art = art; ML.sort = "name"; ML.titel = "";
      const d = druckMitgliederliste(); document.getElementById("druck").innerHTML = `<div class="cd-blatt">${cdKopf(d.titel, d.unter, "01.12.26")}${d.html}${cdFuss("Gedruckt am 01.12.2026 · Köcheclub-App · " + d.fuss)}</div>`;
      document.getElementById("pg").textContent = `@page { size: A4 ${d.quer ? "landscape" : "portrait"}; }`;
      const { g, br } = mlEinpassen(document, d.quer); return { quer: !!d.quer, g, br, g0: parseFloat(document.querySelector("table.ml-druck").dataset.g0) }; }, { liste: l, art });
    // stillFehler wie in der App: erwartete Ausnahmen (z. B. gesperrter Speicher) still, echte Programmfehler lassen den Test scheitern
    assert.deepEqual(await s.evaluate(() => window.__still || []), [], `„${art}“: Programmfehler in der Druckvorlage`);
    const pdf = await s.pdf({ preferCSSPageSize: true, margin: { top: rand + "mm", bottom: rand + "mm", left: rand + "mm", right: rand + "mm" }, printBackground: true });
    const seiten = (pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length;
    const ok = quer === querSoll && seiten === 1 && (g > g0 || (querSoll && daten === "lang" && g === g0)); if (!ok) fehler++;
    console.log(`${ok ? "  OK  " : "FEHLER"}  „${art}“ (${daten}, ${quer ? "quer" : "hochkant"}, Rand ${rand} mm): Schrift ${g0} → ${g} mm (Anschrift ${br}), ${seiten} Seite(n) bei 17 Mitgliedern`);
    await c.close();
  }
} finally { await b.close(); }
assert.equal(fehler, 0, "Mitgliederliste passt nicht auf eine Seite oder wird nicht größer");
console.log("ml-eine-seite: alle Prüfungen bestanden");
