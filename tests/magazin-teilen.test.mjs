// KC-CLUB-MAGAZIN-TEILEN (4.100.0, Wunsch Hansi 20.12.2026 „Club-Magazin teilen … als fertige A5-Version als PDF, als E-Mail senden, speichern“;
// Konzept KICC docs/club-app-magazin-teilen/KONZEPT.md, Tests T1–T17): ein Knopf „📤 Teilen“ (Menü, Leseansicht, Archiv), A5-Heft aus dem vorhandenen
// Heftsatz, Wege nur wenn das Gerät sie kann, Zwischenspeicher je Gerät (Nr. + Version + Prüfsumme), Entwurf mit Aufdruck, kein Senden ohne ➤.
// Aufruf: node tests/magazin-teilen.test.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
const lies = (f) => fs.readFileSync(new URL("../" + f, import.meta.url), "utf8");
const teil = lies("teile/magazin.js"), app = lies("app.js"), html = lies("index.html");
const stueck = (text, anf, ende) => { const i = text.indexOf(anf); assert.ok(i >= 0, anf); const j = text.indexOf(ende, i + anf.length); assert.ok(j > i, ende); return text.slice(i, j); };

// ---------- Ablauf mit nachgebildeter Umgebung ----------
const code = stueck(teil, "// ---------- KC-CLUB-MAGAZIN-TEILEN", "// PC = kein Handy/Tablet");
const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const HANDY = "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36";
const PC = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36";

function umgebung({ ua = HANDY, canShare = true, admin = false, redaktion = false, erschienen = [1, 2, 3], termine = [{ t: "Sitzung" }], groesse = 3.4 * 1048576, store = new Map(), ausgaben = null } = {}) {
  const log = [], el = {};
  const neuEl = () => ({ textContent: "", innerHTML: "", style: {} });
  const leinwand = () => { const c = { width: 1120, height: 1580, texte: [] };
    c.getContext = () => ({ save() {}, restore() {}, translate() {}, rotate() {}, drawImage() {}, fillText: (t) => c.texte.push(t), set font(v) {}, set textAlign(v) {}, set textBaseline(v) {}, set fillStyle(v) {} });
    c.toDataURL = () => "data:image/jpeg;base64,titel"; return c; };
  const abs = (u) => (String(u).startsWith("http") ? String(u) : "https://sire65.github.io" + u);
  const cache = {
    keys: async () => [...store.keys()].map((url) => ({ url })),
    match: async (u) => { const x = store.get(abs(u)); return x ? { blob: async () => x.body, text: async () => x.body, headers: { get: (h) => x.headers[h] ?? null } } : undefined; },
    put: async (u, r) => { store.delete(abs(u)); store.set(abs(u), { body: r.body, headers: r.headers }); },
  };
  cache.delete = async (u) => store.delete(typeof u === "string" ? abs(u) : u.url);
  const ctx = {
    MAG: { jahr: 0, monat: 0 }, MAG_MONATE: MONATE, MAG_START: { jahr: 2026, monat: 12 }, MAG_AUSGABEN: ausgaben || { 1: { vorwort: "a" }, 2: { vorwort: "b" }, 3: { vorwort: "c" }, 4: { vorwort: "d" } },
    magJahrMonat: (nr) => [2026 + Math.floor((nr + 10) / 12), ((nr + 10) % 12) + 1], magErschienen: (nr) => erschienen.includes(nr), magNeueste: () => Math.max(0, ...erschienen),
    istMagRedaktion: () => admin || redaktion, ICH: { admin, person_id: "p1", name: "Hansi Test" }, frei: () => true, APP_VERSION: "4.100.0",
    navigator: { userAgent: ua, maxTouchPoints: ua === HANDY ? 5 : 0, canShare: () => canShare },
    magAmPC: () => !/Android|iPhone|iPad|iPod|Mobile/i.test(ua),
    $: (id) => el[id] || null,
    blattAuf: (id, h) => { log.push("blatt:" + id); el.magTeilenStand = neuEl(); el.magTeilenKnoepfe = neuEl(); el.magTeilenTitel = neuEl(); el.magTeilenBlatt = { html: h }; },
    fensterZu: () => log.push("zu"), melde: (t) => log.push("melde:" + t), meldeFehler: (e) => log.push("fehler:" + e.message),
    magHeftStand: (t) => { if (el.magTeilenStand) el.magTeilenStand.textContent = t; },
    magDaten: async () => ({ termine, rezept: null }),
    magHeftSeiten: async (nr, d) => { log.push("setzen:" + nr); assert.ok(d, "Daten weitergereicht (nur einmal geholt)"); return [leinwand(), leinwand(), leinwand(), leinwand()]; },
    pdfAusCanvas: (c, quer, seiten, masse, opt) => { log.push({ pdf: { quer, n: seiten.length, masse, opt } }); return { size: groesse, pdf: true }; },
    File: class { constructor(teile, name, o) { this.name = name; this.size = teile[0].size; this.type = o.type; } },
    Response: class { constructor(body, o) { this.body = body; this.headers = o.headers; } },
    caches: { open: async () => cache, delete: async () => { log.push("cache-weg"); store.clear(); } },
    URL: Object.assign(function (u) { return new URL(u); }, { createObjectURL: () => "blob:x", revokeObjectURL() {} }),
    document: { createElement: () => leinwand() },
    teilenMitRueckfall: async (d) => log.push({ teilen: d }), magHeftSpeichern: (d) => log.push("speichern:" + d.name),
    location: { href: "" }, setTimeout: (f) => f(),
    MAGHP: { url: null, datei: null }, magHeftDrucken: () => log.push("druckansicht"),
    anlageHochladen: async (d) => { log.push("hochladen:" + d.name); return { id: "a1", name: d.name }; },
    anlageInNeueNachricht: async (l) => log.push({ neueNachricht: l }), BL: { offen: true }, blZu: () => log.push("blZu"),
    DRUCKARTEN: { magazin: { ablegen: { register: ["Club-Magazin", "Club-Küche", "Sonstiges"], stichworte: "Club-Küche, Magazin" } } },
    pdfInMeinenOrdner: async (d, o) => log.push({ ordner: { name: d.name, ...o } }),
  };
  const namen = Object.keys(ctx);
  const f = new Function(...namen, code + "; return { magTeilen, magTeilenWeg, magTeilenVergessen, MAGT, MAG_TEILEN_WEGE, MAGT_TEXT, MAGT_HINWEIS };")(...namen.map((n) => ctx[n]));
  return { ...f, log, el, ctx, store };
}
const knoepfe = (u) => [...u.el.magTeilenKnoepfe.innerHTML.matchAll(/magTeilenWeg\('(\w+)'/g)].map((m) => m[1]);

// T1: erschienene Ausgabe → Fenster, Heft gesetzt, A5-PDF mit Angaben, Dateiname ohne Umlaute
let u = umgebung();
await u.magTeilen(3);
assert.ok(u.log.includes("blatt:magTeilenBlatt") && u.log.includes("setzen:3"), "T1: Fenster und Heftsatz");
const pdf = u.log.find((x) => x.pdf).pdf;
assert.deepEqual(pdf.masse, [419.53, 595.28], "T1: A5 (419,53 × 595,28 pt)");
assert.equal(pdf.quer, false); assert.equal(pdf.n % 4, 0, "T1: Seitenzahl durch 4 teilbar (Heftsatz)");
assert.equal(pdf.opt.titel, "Club-Küche Nr. 3 · Februar 2027"); assert.equal(pdf.opt.autor, "Köcheclub Werne"); assert.ok(pdf.opt.qualitaet < 0.88, "T12: Teilen-Fassung kleiner als Copyshop");
assert.equal(u.MAGT.datei.name, "Club-Kueche_Nr3_Februar_2027_A5.pdf");
assert.match(u.el.magTeilenStand.textContent, /✅ Fertig · 4 Seiten A5 · 3,4 MB/);
assert.ok(u.el.magTeilenTitel.style.backgroundImage.includes("data:image/jpeg"), "Titelbild im Fenster");
assert.ok(u.el.magTeilenBlatt.html.includes(u.MAGT_HINWEIS) && /Namen und Fotos von Mitgliedern/.test(u.MAGT_HINWEIS), "Datenschutz-Hinweis im Fenster");
u = umgebung({ store: new Map() }); await u.magTeilen(2); assert.equal(u.MAGT.datei.name, "Club-Kueche_Nr2_Januar_2027_A5.pdf");
const mz = umgebung({ erschienen: [4] }); await mz.magTeilen(4); assert.equal(mz.MAGT.datei.name, "Club-Kueche_Nr4_Maerz_2027_A5.pdf", "Umlaut im Dateinamen ersetzt");

// T2/T3: Zwischenspeicher – zweites Mal ohne Neusatz; geänderter Inhalt → neu, alter Stand weg
const store = new Map();
u = umgebung({ store }); await u.magTeilen(3);
u = umgebung({ store }); await u.magTeilen(3);
assert.ok(!u.log.includes("setzen:3") && u.MAGT.datei.name.endsWith("_A5.pdf") && u.MAGT.seiten === 4, "T2: aus dem Zwischenspeicher, kein Neusatz");
assert.match(u.el.magTeilenStand.textContent, /✅ Fertig · 4 Seiten/);
const geaendert = { 3: { vorwort: "neu" } };
u = umgebung({ store, ausgaben: geaendert }); await u.magTeilen(3);
assert.ok(u.log.includes("setzen:3"), "T3: Inhalt geändert → neu gesetzt");
assert.equal([...store.keys()].filter((k) => /\/kcclub-magazin-heft\/3\?/.test(k) && !k.includes("&teil=")).length, 1, "T3: alter Stand verworfen");
assert.ok([...store.keys()].every((k) => k.includes("v=4.100.0")), "Schlüssel mit App-Version");
// höchstens 3 Hefte
u = umgebung({ store, erschienen: [1, 2, 3, 4] }); for (const n of [1, 2, 4]) await u.magTeilen(n);
const hefte = new Set([...store.keys()].map((k) => new URL(k).pathname));
assert.equal(hefte.size, 3, "höchstens 3 Hefte"); assert.ok(!hefte.has("/kcclub-magazin-heft/3"), "das älteste fällt heraus");

// T4: Mitglied, nicht erschienen → neueste erschienene; gar keine → Meldung
u = umgebung({ erschienen: [2] }); await u.magTeilen(4);
assert.ok(u.log.includes("setzen:2") && u.log.some((x) => /noch nicht erschienen – geteilt wird die neueste/.test(x)), "T4: neueste erschienene");
u = umgebung({ erschienen: [] }); await u.magTeilen(1);
assert.ok(!u.log.includes("blatt:magTeilenBlatt") && u.log.some((x) => /erste Ausgabe der Club-Küche erscheint/.test(x)), "T4: nichts erschienen");

// T5: Entwurf nur Admin/Redaktion, mit Aufdruck und _ENTWURF
for (const rolle of [{ admin: true }, { redaktion: true }]) {
  u = umgebung({ ...rolle, erschienen: [1] });
  await u.magTeilen(4);
  assert.equal(u.MAGT.datei.name, "Club-Kueche_Nr4_Maerz_2027_A5_ENTWURF.pdf", "T5: _ENTWURF im Namen");
  assert.ok(u.log.includes("setzen:4") && u.el.magTeilenBlatt.html.includes("Entwurf (mit Aufdruck „ENTWURF“)"), "T5: Entwurf gesetzt, Hinweis im Fenster");
}
{ // Aufdruck auf jeder Seite
  const f = new Function("c", stueck(teil, "function magEntwurfStempel(c) {", "\n}\n").replace("function magEntwurfStempel(c) {", "") + "\n");
  const c = { width: 1120, height: 1580, texte: [] }; c.getContext = () => ({ save() {}, restore() {}, translate() {}, rotate() {}, fillText: (t) => c.texte.push(t) });
  f(c); assert.deepEqual(c.texte, ["ENTWURF"], "T5: Aufdruck");
  assert.ok(/if \(magTeilenEntwurf\(nr\)\) seiten\.forEach\(magEntwurfStempel\);/.test(code), "T5: auf allen Seiten");
}

// T6: Handy kann Dateien teilen → ✉️/📲 öffnen das Teilen-Menü mit PDF, Betreff und Text; Teilen zuerst
u = umgebung(); await u.magTeilen(3);
assert.deepEqual(knoepfe(u), ["teilen", "mail", "speichern", "app", "ordner", "drucken"], "T6: Handy-Reihenfolge, alle Wege");
await u.magTeilenWeg("mail");
const geteilt = u.log.find((x) => x.teilen).teilen;
assert.equal(geteilt.files[0].name, "Club-Kueche_Nr3_Februar_2027_A5.pdf"); assert.equal(geteilt.title, "Club-Küche Nr. 3 – Februar 2027");
assert.equal(geteilt.text, "Hallo! Anbei die neue Club-Küche, das Magazin des Köcheclubs Werne (A5-Heft als PDF). Viel Spaß beim Lesen!", "freigegebener Text");
u.log.length = 0; await u.magTeilenWeg("teilen"); assert.ok(u.log.some((x) => x.teilen), "📲 Teilen");
u.log.length = 0; await u.magTeilenWeg("drucken"); assert.ok(u.log.some((x) => x.teilen) && !u.log.includes("druckansicht"), "Handy: Drucken über das Teilen-Menü");

// T7: Handy ohne Datei-Teilen → 📲 und 🖨️ ausgeblendet, ✉️ = speichern + Mail-Programm + Hinweis
u = umgebung({ canShare: false }); await u.magTeilen(3);
assert.deepEqual(knoepfe(u), ["mail", "speichern", "app", "ordner"], "T7: nur was das Gerät kann");
await u.magTeilenWeg("mail");
assert.ok(u.log.includes("speichern:Club-Kueche_Nr3_Februar_2027_A5.pdf") && u.ctx.location.href.startsWith("mailto:?subject=Club-K%C3%BCche%20Nr.%203"), "T7/T8: speichern + mailto");
assert.ok(u.ctx.location.href.includes(encodeURIComponent("Viel Spaß beim Lesen!")) && u.log.some((x) => /als Anhang dazulegen/.test(x)), "Mail-Text und Hinweis");

// T8: PC → Drucken oben, große PDF-Ansicht
u = umgebung({ ua: PC, canShare: false }); await u.magTeilen(3);
assert.deepEqual(knoepfe(u), ["drucken", "mail", "speichern", "app", "ordner"], "T8: PC-Reihenfolge");
await u.magTeilenWeg("drucken"); assert.ok(u.log.includes("druckansicht") && u.ctx.MAGHP.datei === u.MAGT.datei, "T8: PDF-Ansicht mit Drucker-Symbol");
u.log.length = 0; await u.magTeilenWeg("speichern"); assert.ok(u.log.includes("speichern:Club-Kueche_Nr3_Februar_2027_A5.pdf"), "💾 Speichern");

// T9: Teilen abgebrochen → keine Fehlermeldung
u = umgebung(); await u.magTeilen(3);
const w = u.MAG_TEILEN_WEGE.find((x) => x.id === "teilen"); const los = w.los; w.los = async () => { const e = new Error("abgebrochen"); e.name = "AbortError"; throw e; };
await u.magTeilenWeg("teilen"); assert.ok(!u.log.some((x) => /^fehler:/.test(x)), "T9: kein Fehler bei Abbruch"); w.los = los;

// T10: In der Club-App senden → hochladen, „Neue Nachricht“, Leseansicht zu, nichts gesendet
u = umgebung(); await u.magTeilen(3); u.log.length = 0;
const kn = { disabled: false, textContent: "💬 In der Club-App senden" };
await u.magTeilenWeg("app", kn);
assert.ok(u.log.includes("hochladen:Club-Kueche_Nr3_Februar_2027_A5.pdf") && u.log.includes("blZu") && u.log.some((x) => x.neueNachricht), "T10: Neue Nachricht mit Anlage");
assert.ok(!/api\(["']nachricht_senden|senden\(\)/.test(stueck(code, "async function magTeilenInApp", "\n}\n")), "T10: kein automatisches Senden");
assert.equal(kn.textContent, "💬 In der Club-App senden"); assert.equal(kn.disabled, false);

// T11: Ablegen → gemeinsamer Baustein, Register der Druckart magazin
u = umgebung(); await u.magTeilen(3); await u.magTeilenWeg("ordner");
const ab = u.log.find((x) => x.ordner).ordner;
assert.deepEqual(ab.register, ["Club-Magazin", "Club-Küche", "Sonstiges"]); assert.equal(ab.titel, "Club-Küche Nr. 3 · Februar 2027"); assert.equal(ab.name, "Club-Kueche_Nr3_Februar_2027_A5.pdf");

// T12: über 8 MB → Hinweis
u = umgebung({ groesse: 9.5 * 1048576 }); await u.magTeilen(3);
assert.ok(/9,5 MB groß – für eine E-Mail vielleicht zu groß/.test(u.el.magTeilenKnoepfe.innerHTML), "T12: Hinweis bei großer Datei");
u = umgebung(); await u.magTeilen(3); assert.ok(!/zu groß/.test(u.el.magTeilenKnoepfe.innerHTML));

// T13/T14: Termine nicht geladen (ohne Netz) → gespeichertes Heft, sonst Meldung und „Nochmal versuchen“
const st2 = new Map(); u = umgebung({ store: st2 }); await u.magTeilen(3);
u = umgebung({ store: st2, termine: null }); await u.magTeilen(3);
assert.ok(!u.log.includes("setzen:3") && u.MAGT.datei && u.MAGT.seiten === 4, "T13: offline aus dem Speicher");
u = umgebung({ termine: null }); await u.magTeilen(3);
assert.ok(!u.log.includes("setzen:3") && u.log.some((x) => /^fehler:Das Heft konnte nicht vollständig geladen werden/.test(x)), "T14: kein halbes Heft");
assert.ok(/onclick="magTeilen\(3\)">📤 Nochmal versuchen/.test(u.el.magTeilenKnoepfe.innerHTML), "T14: nochmal versuchen");

// T15: Text ohne Mitgliedsnamen und ohne App-Links
assert.ok(!u.MAGT_TEXT.includes("Hansi") && !/https?:|sire65/.test(u.MAGT_TEXT), "T15");
// Gespeicherte Hefte löschen
u = umgebung(); await u.magTeilenVergessen(); assert.ok(u.log.includes("cache-weg") && u.log.some((x) => /Gespeicherte Hefte auf diesem Gerät gelöscht/.test(x)));
// Kein Zählen, kein Melden an den Server
assert.ok(!/\bapi\(|spur\(/.test(code), "nichts wird gezählt oder gemeldet");

// ---------- Einbau an den drei Stellen, A4-Knopf umbenannt (Entscheidungen 20.12.2026) ----------
assert.ok(/onclick="fensterZu\(\$\('magMenueBlatt'\)\);magTeilen\(\$\{nr\}\)">📤 Teilen<\/button>/.test(teil), "Menü");
assert.ok(/\{ text: "📤 Teilen", onclick: `magTeilen\(\$\{nr\}\)` \}/.test(teil), "Leseansicht");
assert.ok(/<button class="knopf klein" onclick="magTeilen\(\$\{nr\}\)"[^>]*>📤 Teilen<\/button>/.test(teil), "Archiv-Kachel");
assert.ok(/onclick="magDrucken\(\$\{nr\}\)"[^>]*>🖨️ A4 drucken<\/button>/.test(teil) && !teil.includes("🖨️ Drucken / Teilen</button>"), "A4-Knopf heißt „🖨️ A4 drucken“");
assert.ok(teil.includes(`onclick="fensterZu($('magMenueBlatt'));magHeft(\${nr})">📖 Als Heft drucken (Broschüre)</button>`), "„Als Heft drucken“ bleibt");
assert.ok(/"magDruck", "magTeilen"\]/.test(app), "Einstieg magTeilen");
// Blättern: Knopf oben, beim Schließen weg
assert.ok(html.includes('<b id="blTitel"></b><span id="blAktion"></span>'), "Platz für den Knopf in der Leiste");
assert.ok(/function blOeffnen\(titel, seiten, register, aktion = null\)/.test(app) && /function blZu[\s\S]{0,400}const ak = \$\("blAktion"\); if \(ak\) ak\.innerHTML = "";/.test(app), "Knopf gesetzt und beim Schließen entfernt");
// gemeinsamer Ordner-Baustein, Abmelden löscht gespeicherte Hefte, Fenstername, Hilfe
assert.ok(/async function pdfInMeinenOrdner\(pdf, \{ titel, name, register: vorschlag = \[\], stichworte = "" \}\)/.test(app), "pdfInMeinenOrdner");
assert.ok(/async function geraetAbmelden[\s\S]{0,2500}caches\.delete\("kcclub-magazin-heft"\)/.test(app), "Abmelden löscht gespeicherte Hefte");
assert.ok(app.includes('magTeilenBlatt: "📤 Club-Küche teilen"'), "Fenstername");
const hilfe = app.split("\n").find((z) => z.includes('{ id: "club_kueche_teilen",')) || "";
assert.ok(hilfe && /seit: "4\.100\.0"/.test(hilfe) && /📤 Teilen/.test(hilfe) && /🖨️ A4 drucken/.test(hilfe) && /nicht öffentlich posten/.test(hilfe), "Hilfethema");
assert.ok(!/admin|Admin|Redaktion/.test(hilfe), "Hilfe erwähnt keinen Admin");
// Keine fremden Dienste
assert.ok(!/https?:\/\//.test(code), "keine fremden Adressen");

// ---------- pdfAusCanvas: Angaben im PDF, ohne Angabe wie bisher ----------
{
  const pdfCode = stueck(app, "function pdfAusCanvas(", "\n}\n") + "\n}";
  const atob = (s) => Buffer.from(s, "base64").toString("binary");
  const mk = () => ({ width: 100, height: 141, toDataURL: (t, q) => { mk.q = q; return "data:image/jpeg;base64," + Buffer.from("JPEG").toString("base64"); } });
  const lauf = (...a) => new Function("document", "atob", "TextEncoder", "Blob", pdfCode + "; return pdfAusCanvas;")({}, atob, TextEncoder, class { constructor(t) { this.text = Buffer.concat(t.map((x) => Buffer.from(x))).toString("latin1"); } })(...a);
  const s = [mk(), mk()];
  let b = lauf(s[0], false, s, [419.53, 595.28], { qualitaet: 0.8, titel: "Club-Küche Nr. 3 · Februar 2027", autor: "Köcheclub Werne" }).text;
  assert.equal(mk.q, 0.8, "Qualität übernommen");
  assert.ok(b.includes("/MediaBox [0 0 419.53 595.28]") && b.includes("/Count 2"), "A5, 2 Seiten");
  const u16 = (t) => "<FEFF" + [...t].map((z) => z.codePointAt(0).toString(16).toUpperCase().padStart(4, "0")).join("") + ">";
  assert.ok(b.includes(`/Title ${u16("Club-Küche Nr. 3 · Februar 2027")}`) && b.includes(`/Author ${u16("Köcheclub Werne")}`), "Titel und Verfasser (UTF-16)");
  assert.ok(/trailer\n<< \/Size 10 \/Root 1 0 R \/Info 9 0 R >>/.test(b), "Info im Trailer, Größe stimmt");
  // xref zeigt auf echte Objekte
  const xref = +b.match(/startxref\n(\d+)/)[1], tab = b.slice(xref).split("\n").slice(3, 12).map((z) => +z.slice(0, 10));
  tab.forEach((o, i) => assert.ok(b.slice(o).startsWith(`${i + 1} 0 obj`), `xref Objekt ${i + 1}`));
  b = lauf(s[0], false, s).text;
  assert.equal(mk.q, 0.88, "ohne Angabe: Qualität wie bisher");
  assert.ok(b.includes("/MediaBox [0 0 595.28 841.89]") && /<< \/Size 9 \/Root 1 0 R >>/.test(b) && !b.includes("/Info"), "ohne Angabe: A4 ohne Info wie bisher");
}
console.log("magazin-teilen: alle Prüfungen bestanden");
