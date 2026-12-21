// KC-CLUB-ABSTIMMUNG-ZEITPUNKT: Browser-Test des echten app.js (Chromium über playwright-core) – Abstimmung mit „Freischalten ab“ anlegen (was geht an den Server),
// Abschnitt „Geplante Abstimmungen“, Kachel mit Zeitpunkt, Fenster mit „Jetzt freischalten“. Start: node tools/abstimmung-zeitpunkt/az-browser.mjs (Bilder: AZ_BILD=<Ordner>)
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW_CORE || "playwright-core");
// KC-TESTS-OHNE-ECHTSERVER (2.856.0): Netzsperre + Abschirmung – nie gegen den echten Club-Server. Jeder neue Kontext bricht alles ab, was nicht
// an die eigene Seite geht; die Testdaten-Antworten dieses Skripts (seite.route) haben Vorrang und bleiben wie sie sind.
const OHNE_ECHTSERVER = "--host-resolver-rules=MAP *.supabase.co 0.0.0.0, MAP *.supabase.com 0.0.0.0, MAP *.workers.dev 0.0.0.0, MAP speed.cloudflare.com 0.0.0.0, MAP api.github.com 0.0.0.0";
const abschirmen = async (z) => { await z.route("**/*", (r) => (/^(https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/|data:|blob:|file:)/.test(r.request().url()) ? r.continue() : r.abort())); await z.routeWebSocket(/realtime\/v1\/websocket/, (ws) => ws.close()); };
const schirmeAb = (b) => { const nc = b.newContext.bind(b); b.newContext = async (...a) => { const c = await nc(...a); await abschirmen(c); return c; }; return b; };
const wurzel = path.resolve(new URL("../..", import.meta.url).pathname);
const typ = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/json" };
const srv = http.createServer((q, a) => { const f = path.join(wurzel, decodeURIComponent(q.url.split("?")[0]).replace(/^\/+/, "") || "index.html"); fs.readFile(fs.existsSync(f) && fs.statSync(f).isFile() ? f : path.join(wurzel, "index.html"), (e, d) => { a.writeHead(e ? 404 : 200, { "content-type": typ[path.extname(f)] || "application/octet-stream" }); a.end(d); }); }).listen(8799);
const browser = schirmeAb(await chromium.launch({ args: [OHNE_ECHTSERVER, "--no-proxy-server"], executablePath: process.env.PW_CHROME || "/opt/pw-browsers/chromium-1194/chrome-linux/chrome" }));
const seite = await browser.newPage({ viewport: { width: 400, height: 820 } }); const fehler = []; seite.on("pageerror", (e) => fehler.push(String(e)));
await seite.route(/supabase\.co/, (r) => r.fulfill({ status: 200, contentType: "application/json", body: '{"error":"test"}' }));
await seite.goto("http://localhost:8799/index.html"); await seite.waitForTimeout(2500);
const ok = (b, t) => { if (!b) { console.error("FEHLER:", t); process.exit(1); } console.log("ok:", t); };
const bild = async (n) => { if (process.env.AZ_BILD) await seite.screenshot({ path: path.join(process.env.AZ_BILD, n + ".png"), fullPage: false }); };
await seite.evaluate(() => {
  ICH = { ...(ICH || {}), person_id: "P1", name: "Hansi Test", admin: true, vorstand: true }; MITGLIEDER = []; MG_GRUPPEN = [];
  const ab = "2026-12-23T23:01:00Z";
  window.__liste = [
    { id: "G1", art: "abstimmung", titel: "Einladung zum Frühstück – bist du dabei?", beschreibung: null, optionen: ["Ja, gern", "Vielleicht", "Leider nein"], geheim: false, anlagen: [],
      status: "geplant", sichtbarAb: ab, freigabePush: false, darfFreischalten: true, frist: null, erstellt_am: "2026-12-21T16:00:00Z", von: { person_id: "P1", name: "Hansi Test" }, treffen: null,
      abgestimmt: false, meine: null, stimmen: 0, berechtigt: 14, ergebnis: [], ziel: null, fuerMich: true, darfAbschliessen: false, darfZurueckziehen: false, darfBearbeiten: false, darfLoeschen: true, paket: null },
    { id: "O1", art: "abstimmung", titel: "Grillfest im Mai?", beschreibung: null, optionen: ["Ja", "Nein"], geheim: false, anlagen: [], status: "offen", frist: null, erstellt_am: "2026-12-20T08:00:00Z",
      von: { person_id: "P1", name: "Hansi Test" }, treffen: null, abgestimmt: false, meine: null, stimmen: 0, berechtigt: 14, ergebnis: [{ option: "Ja", anzahl: 0, namen: [] }, { option: "Nein", anzahl: 0, namen: [] }],
      ziel: null, fuerMich: true, darfAbschliessen: true, darfZurueckziehen: true, darfBearbeiten: true, darfLoeschen: true, paket: null },
  ];
  window.__api = []; api = async (a, p) => { __api.push([a, p]);
    if (a === "vorschlaege_liste") return { vorschlaege: __liste, treffen: [], spenden: { empfaenger: [], betraege: [50], max: 100 } };
    if (a === "vorschlag_freischalten") { const v = __liste.find((x) => x.id === p.id); v.status = "offen"; v.sichtbarAb = null; v.darfFreischalten = false; return { ok: true, versand: null }; }
    if (a === "vorschlag_speichern") return { ok: true, id: "N1", versand: null };
    return {}; };
  frage = async () => true; neuLaden = () => {}; window.__melde = []; const m0 = melde; melde = (t, f) => { __melde.push(t); return m0(t, f); };
  $("gesperrt").classList.add("versteckt"); $("app").classList.remove("versteckt");
});
const r1 = await seite.evaluate(async () => {
  const warte = (t) => new Promise((x) => setTimeout(x, t)), e = {};
  zeige("vorschlaege"); await warte(500);
  const h = [...document.querySelectorAll("#vorschlagListe h3")].map((x) => x.textContent.trim());
  e.abschnitte = h; e.geplantAbschnitt = h.includes("⏳ Geplante Abstimmungen");
  const k = [...document.querySelectorAll("#vorschlagListe .mini-kachel")].find((x) => /Frühstück/.test(x.textContent));
  e.kachel = k?.textContent.replace(/\s+/g, " ").trim(); e.kachelAb = /⏳ ab/.test(e.kachel || "");
  e.nichtErledigt = !/Frühstück/.test(document.querySelector("#vorschlagListe details")?.textContent || "");
  return e;
});
ok(r1.geplantAbschnitt, "Abschnitt „Geplante Abstimmungen“"); ok(r1.kachelAb, "Kachel zeigt „⏳ ab …“: " + r1.kachel); ok(r1.nichtErledigt, "nicht unter erledigt");
await bild("1-liste");
await seite.evaluate(() => [...document.querySelectorAll("#vorschlagListe .mini-kachel")].find((x) => /Frühstück/.test(x.textContent)).click()); await seite.waitForTimeout(300);
await bild("2-fenster");
const r2 = await seite.evaluate(async () => {
  const warte = (t) => new Promise((x) => setTimeout(x, t)), e = {}, f = $("vorschlagInfo");
  e.marke = /wird am .* freigeschaltet/.test(f.textContent); e.keineWahl = !f.querySelector(".wahl button");
  const k = [...f.querySelectorAll("button")].find((b) => /Jetzt freischalten/.test(b.textContent)); e.knopf = !!k;
  k.click(); await warte(500);
  e.api = __api.find((x) => x[0] === "vorschlag_freischalten")?.[1]; e.meldung = __melde.at(-1);
  e.jetztOffen = [...document.querySelectorAll("#vorschlagListe h3")].every((x) => x.textContent.trim() !== "⏳ Geplante Abstimmungen");
  return e;
});
ok(r2.marke && r2.keineWahl, "Fenster: „wird am … freigeschaltet“, noch keine Antwortknöpfe"); ok(r2.knopf, "Knopf „Jetzt freischalten“");
ok(r2.api?.id === "G1" && /Freigeschaltet/.test(r2.meldung || ""), "freischalten an den Server: " + JSON.stringify(r2.api)); ok(r2.jetztOffen, "danach kein geplanter Abschnitt mehr");
const r3 = await seite.evaluate(async () => {
  const warte = (t) => new Promise((x) => setTimeout(x, t)), e = {};
  $("vorschlagInfo")?.remove(); vorschlagForm("abstimmung", false); await warte(200);
  e.feld = !!$("vfAbDatum") && $("vfAbZeit").value === "00:01";
  $("vfTitel").value = "Testfrage"; $("vfAbDatum").value = "2027-01-05"; $("vfAbZeit").value = "09:30";
  $("vfFristDatum").value = "2027-01-04"; await vorschlagSpeichern(document.createElement("button")); await warte(200);
  e.fristFalsch = /Frist muss nach dem Freischalten/.test(__melde.at(-1) || "") && !__api.some((x) => x[0] === "vorschlag_speichern");
  $("vfFristDatum").value = ""; await vorschlagSpeichern(document.createElement("button")); await warte(300);
  const p = __api.find((x) => x[0] === "vorschlag_speichern")?.[1]; e.gesendet = p?.sichtbar_ab; e.meldung = __melde.at(-1);
  vorschlagForm("abstimmung", true); await warte(200); e.paketOhneFeld = !$("vfAbDatum");
  return e;
});
ok(r3.feld, "Feld „Freischalten ab“ mit 00:01"); ok(r3.fristFalsch, "Frist vor dem Freischalten wird abgewiesen");
ok(new Date(r3.gesendet).getTime() === new Date("2027-01-05T09:30:00+01:00").getTime(), "sichtbar_ab an den Server: " + r3.gesendet); ok(/Geplant – wird am/.test(r3.meldung || ""), "Meldung: " + r3.meldung);
ok(r3.paketOhneFeld, "bei mehreren Fragen kein Feld");
ok(!fehler.length, "keine Fehler im Browser " + fehler.join(" | "));
await browser.close(); srv.close(); console.log("ERGEBNIS: GRÜN");
