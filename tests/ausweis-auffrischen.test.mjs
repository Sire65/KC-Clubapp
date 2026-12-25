// 4.11.0 KC-CLUB-AUSWEIS-AUFFRISCHEN (Fund 04./05.12.2026: Nummern KC-0013 … KC-0017 am 03.12. zentral korrigiert – gemerkte Ausweise zeigten ohne Netz
// noch die alte Nummer, die Kasse erkannte sie nicht): gemerkten Ausweis beim Start mit Netz auffrischen (sparsam), ohne Netz den Stand deutlich zeigen.
// Aufruf: node tests/ausweis-auffrischen.test.mjs (offline, ohne Browser, ohne Server)
import fs from "node:fs";
import assert from "node:assert/strict";
const app = fs.readFileSync(new URL("../app.js", import.meta.url), "utf8");
const teil = app.slice(app.indexOf("function ausweisAltHtml("), app.indexOf("// 3.42.0 KC-CLUB-AUSWEIS-PSEUDONYM (Wunsch Hansi 26.11.2026 „der Pseudoname"));
assert.ok(teil.includes("function ausweisAuffrischen("), "Auffrischen vorhanden");

function umgebung({ gemerkt, antwort, fehler = false, offline = false }) {
  const speicher = new Map(), aufrufe = [];
  if (gemerkt) speicher.set("kc_club_ausweis_P1", JSON.stringify(gemerkt));
  const localStorage = { getItem: (k) => speicher.get(k) ?? null, setItem: (k, v) => speicher.set(k, v), removeItem: (k) => speicher.delete(k) };
  const api = async (aktion) => { aufrufe.push(aktion); if (fehler) throw new Error("ohne Netz"); return antwort; };
  const ausweisSpeicher = () => "kc_club_ausweis_P1";
  const ausweisGemerkt = () => { const x = JSON.parse(localStorage.getItem(ausweisSpeicher()) || "null"); return x && /^KC-\d{3,5}$/.test(x.nummer) && x.svg ? x : null; };
  const f = new Function("localStorage", "api", "ausweisSpeicher", "ausweisGemerkt", "qrLaden", "ausweisSvg", "ICH", "INIT", "wann", "esc",
    teil + "; return { ausweisAuffrischen, ausweisAltHtml, AUSWEIS_PRUEF_MS };");
  const fns = f(localStorage, api, ausweisSpeicher, ausweisGemerkt, async () => {}, (n) => `<svg>${n}</svg>`, { person_id: "P1" },
    offline ? { _offline: 1 } : {}, (iso) => `W(${iso.slice(0, 10)})`, (s) => String(s));
  return { ...fns, speicher, aufrufe, gelesen: () => JSON.parse(speicher.get("kc_club_ausweis_P1") || "null") };
}

// 1) alter Stand ohne Zeitstempel (vor 4.11.0) mit alter Nummer → wird beim Start einmal geprüft und ersetzt
{
  const u = umgebung({ gemerkt: { nummer: "KC-0013", pseudonym: "Alt", svg: "<svg>KC-0013</svg>" }, antwort: { nummer: "KC-0015", pseudonym: "Neu" } });
  assert.equal(await u.ausweisAuffrischen(), "neu");
  const x = u.gelesen();
  assert.equal(x.nummer, "KC-0015"); assert.equal(x.svg, "<svg>KC-0015</svg>", "QR mit neuer Nummer"); assert.equal(x.pseudonym, "Neu"); assert.ok(x.am > 0, "Prüfzeit gemerkt");
  assert.deepEqual(u.aufrufe, ["mein_ausweis"]);
}
// 2) frisch geprüft (< 6 Std.) → keine Abfrage (sparsam)
{
  const u = umgebung({ gemerkt: { nummer: "KC-0001", svg: "s", am: Date.now() - 3600e3 }, antwort: { nummer: "KC-0001" } });
  assert.equal(u.ausweisAuffrischen(), null); assert.equal(u.aufrufe.length, 0);
}
// 3) älter als 6 Std., gleiche Nummer → QR bleibt, Zeitstempel neu
{
  const u = umgebung({ gemerkt: { nummer: "KC-0001", svg: "alt-svg", am: Date.now() - 7 * 3600e3 }, antwort: { nummer: "KC-0001", pseudonym: "P" } });
  assert.equal(await u.ausweisAuffrischen(), "gleich");
  assert.equal(u.gelesen().svg, "alt-svg"); assert.ok(Date.now() - u.gelesen().am < 5000);
}
// 4) kein Ausweis gemerkt → keine Abfrage (wer nie geöffnet hat, bekommt beim Öffnen mit Netz ohnehin den frischen)
{
  const u = umgebung({ gemerkt: null, antwort: { nummer: "KC-0001" } });
  assert.equal(u.ausweisAuffrischen(), null); assert.equal(u.aufrufe.length, 0);
}
// 5) Server liefert keine Nummer mehr → gemerkter Ausweis wird entfernt (nie ein geratener/alter Wert)
{
  const u = umgebung({ gemerkt: { nummer: "KC-0004", svg: "s" }, antwort: { nummer: null } });
  assert.equal(await u.ausweisAuffrischen(), "entfernt"); assert.equal(u.gelesen(), null);
}
// 6) ohne Netz / Fehler → alter Stand bleibt unverändert
{
  const alt = { nummer: "KC-0002", svg: "s" };
  const u = umgebung({ gemerkt: alt, fehler: true });
  assert.equal(await u.ausweisAuffrischen(), "fehler"); assert.deepEqual(u.gelesen(), alt);
}
// 7) App läuft im Offline-Stand → keine Abfrage
{
  const u = umgebung({ gemerkt: { nummer: "KC-0002", svg: "s" }, antwort: { nummer: "KC-0002" }, offline: true });
  assert.equal(u.ausweisAuffrischen(), null); assert.equal(u.aufrufe.length, 0);
}
// 8) Hinweis ohne Netz: deutlich, mit Stand – auch ohne Zeitstempel nie als „frisch“
{
  const u = umgebung({});
  const mit = u.ausweisAltHtml({ am: Date.UTC(2026, 11, 2, 12) });
  assert.ok(mit.includes("ausweis-alt") && mit.includes("W(2026-12-02)") && mit.includes("mit Internet öffnen"), mit);
  assert.ok(u.ausweisAltHtml({}).includes("unbekannt"), "ohne Zeitstempel: Stand unbekannt");
}
// Einbindung: nach dem Start (nicht im Startweg), Prüfzeit beim Öffnen, Stil vorhanden, CI
assert.ok(/setTimeout\(\(\) => \{ try \{ ausweisAuffrischen\(\); \} catch \(e\) \{ stillFehler\(e\); \} \}, 8000\)/.test(app), "nach dem Start aufgerufen");
assert.ok(/ausweisSvg\(nummer\)\), am: Date\.now\(\) \} : null;/.test(app), "Öffnen merkt die Prüfzeit");
assert.ok(/\$\{frisch \? "" : ausweisAltHtml\(x\)\}/.test(app), "Hinweis ohne Netz angezeigt");
assert.ok(fs.readFileSync(new URL("../index.html", import.meta.url), "utf8").includes(".ausweis-alt {"), "Stil vorhanden");
assert.ok(fs.readFileSync(new URL("../.github/workflows/tests.yml", import.meta.url), "utf8").includes("node tests/ausweis-auffrischen.test.mjs"), "läuft in der CI");
console.log("ausweis-auffrischen: ok");
