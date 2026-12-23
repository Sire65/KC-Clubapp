// KC-CLUB-WEIHNACHTSGRUSS-FRAGE (Wunsch Hansi 23.12.2026): beim Start einmal fragen „Möchtest du eine Weihnachtskarte versenden?“ – Ja führt direkt hin.
// Aufruf: node tests/wg-frage.test.mjs (offline)
import assert from "node:assert/strict";
import fs from "node:fs";
const app = fs.readFileSync("app.js", "utf8");
const a = app.indexOf("const WGF = { versuche: 0 }"), e = app.indexOf("// KC-CLUB-WEIHNACHTSBAUM-VORSCHAU", a);
assert.ok(a > 0 && e > a, "Baustein vorhanden");
const code = app.slice(a, e);
assert.ok(/setTimeout\(wgPostPruefen, 9500\)[^\n]*setTimeout\(wgFragePruefen, 12500\)/.test(app), "beim Start, nach „Du hast Weihnachtspost“");
assert.ok(/async function wgStart\(\)[\s\S]{0,1600}\n  wgFrageMerken\(\);/.test(app), "Sende-Fenster geöffnet → nicht mehr fragen");
assert.ok(/wg_frage: "[^"]+", wg_frage_ja: "[^"]+", wg_frage_nein: "[^"]+Nein, danke", wg_frage_weg: "[^"]+ohne Antwort geschlossen"/.test(app), "Wege benannt – auch Nein und Wegtippen (4.139.0)");

function welt({ tag = { j: 2026, m: 12, t: 23 }, zugang = "mitglied", ich = true, offenesFenster = false, ansicht = "start", merk = {}, post = false } = {}) {
  const w = { fenster: [], gestartet: 0, meldungen: [], spuren: [], warten: 0, merk };
  const knoepfe = {};
  const f = new Function("ICH", "wgNurEmpfang", "wgOffen", "akBerlin", "akJetzt", "localStorage", "document", "FENSTER_OFFEN", "aktuelleAnsicht", "setTimeout", "spur", "dlgOeffnen", "wgStart", "melde", "wgPostWartet",
    code + "return { wgFragePruefen, wgFrageDran, wgFrageGemerkt, wgFrageMerken };");
  const api = f(ich ? { zugang } : null, () => zugang === "gast", () => (tag.m === 12 && tag.t >= 15) || (tag.m === 1 && tag.t === 1), () => tag, () => 0,
    { getItem: (k) => merk[k] ?? null, setItem: (k, v) => { merk[k] = v; } }, { querySelector: () => (offenesFenster ? {} : null) }, ".blatt", ansicht, () => { w.warten++; },
    (s) => w.spuren.push(s), (html, beiZu) => { w.fenster.push(html); w.beiZu = beiZu; return { remove() { w.zu = true; }, querySelector: (q) => (knoepfe[q] ||= {}) }; }, () => { w.gestartet++; }, (m) => w.meldungen.push(m), () => post);
  return Object.assign(w, api, { tippe: (wahl) => knoepfe[`[data-w="${wahl}"]`].onclick() });
}
// heute (23.12.), Mitglied: Frage kommt einmal, „Ja“ führt direkt ins Sende-Fenster
{ const w = welt(); w.wgFragePruefen();
  assert.equal(w.fenster.length, 1); assert.ok(w.fenster[0].includes("Möchtest du eine Weihnachtskarte versenden?") && w.fenster[0].includes('data-w="ja"') && w.fenster[0].includes('data-w="nein"'));
  assert.equal(w.merk.kc_club_wg_frage, "2026", "gemerkt je Gerät und Jahr"); assert.deepEqual(w.spuren, ["wg_frage"]);
  w.tippe("ja"); assert.equal(w.gestartet, 1, "Ja → wgStart()"); assert.ok(w.zu); assert.deepEqual(w.spuren, ["wg_frage", "wg_frage_ja"]);
  w.wgFragePruefen(); assert.equal(w.fenster.length, 1, "kein zweites Mal"); }
// „Nein, danke“: nichts öffnen, kurzer Hinweis, wo es steht
{ const w = welt(); w.wgFragePruefen(); w.tippe("nein"); assert.equal(w.gestartet, 0); assert.ok(w.zu); assert.ok(/Kachel „🎄 Weihnachtsgrüße“/.test(w.meldungen[0]));
  assert.deepEqual(w.spuren, ["wg_frage", "wg_frage_nein"], "4.139.0 KC-CLUB-WEIHNACHTSGRUSS-FRAGE-NEIN: Nein steht in den Wegen"); }
// 4.139.0: ohne Antwort geschlossen (daneben getippt, Zurück) → eigener Weg, genau einmal; nach einer Antwort kein zweiter Eintrag
{ const w = welt(); w.wgFragePruefen(); w.beiZu(); w.beiZu(); assert.ok(w.zu); assert.equal(w.gestartet, 0); assert.deepEqual(w.spuren, ["wg_frage", "wg_frage_weg"]); }
{ const w = welt(); w.wgFragePruefen(); w.tippe("ja"); w.beiZu(); assert.deepEqual(w.spuren, ["wg_frage", "wg_frage_ja"]); }
// Aushilfe ja; Gast, nicht angemeldet, schon gemerkt: nein
{ const w = welt({ zugang: "aushilfe" }); w.wgFragePruefen(); assert.equal(w.fenster.length, 1); }
for (const fall of [{ zugang: "gast" }, { ich: false }, { merk: { kc_club_wg_frage: "2026" } }]) { const w = welt(fall); w.wgFragePruefen(); assert.equal(w.fenster.length, 0, JSON.stringify(fall)); }
// nächstes Jahr wieder
{ const w = welt({ tag: { j: 2027, m: 12, t: 20 }, merk: { kc_club_wg_frage: "2026" } }); w.wgFragePruefen(); assert.equal(w.fenster.length, 1); }
// Zeitraum 15.–26.12.
for (const [m, t, dran] of [[12, 14, false], [12, 15, true], [12, 24, true], [12, 26, true], [12, 27, false], [1, 1, false], [6, 20, false]]) {
  const w = welt({ tag: { j: 2026, m, t } }); w.wgFragePruefen(); assert.equal(w.fenster.length, dran ? 1 : 0, `${t}.${m}.`); }
// anderes Fenster offen oder nicht auf der Startseite: warten, nicht merken, später noch einmal versuchen
for (const fall of [{ offenesFenster: true }, { ansicht: "nachrichten" }]) { const w = welt(fall); w.wgFragePruefen(); assert.equal(w.fenster.length, 0); assert.equal(w.warten, 1); assert.equal(w.merk.kc_club_wg_frage, undefined); }
// ohne Gerätespeicher nicht bei jedem Start fragen
{ const w = welt(); const kaputt = new Function("akBerlin", "akJetzt", "localStorage", code + "return wgFrageGemerkt;")(() => ({ j: 2026 }), () => 0, { getItem() { throw new Error("gesperrt"); } }); assert.equal(kaputt(), true); assert.ok(w); }
console.log("wg-frage: ok");
// 4.141.0 KC-CLUB-WEIHNACHTSGRUSS-POST-ZUERST: wartet neue Weihnachtspost, kommt die Frage in diesem Start nicht – und gilt nicht als gestellt
{ const w = welt({ post: true }); w.wgFragePruefen();
  assert.equal(w.fenster.length, 0, "keine Frage, solange neue Post wartet"); assert.equal(w.merk.kc_club_wg_frage, undefined, "nicht gemerkt – kommt beim nächsten Start"); assert.equal(w.warten, 0, "kein Nachfassen in diesem Start"); }
{ const merk = {}; welt({ post: true, merk }).wgFragePruefen(); const w = welt({ merk }); w.wgFragePruefen(); assert.equal(w.fenster.length, 1, "Post gelesen → beim nächsten Start kommt die Frage"); }
console.log("wg-frage: Post zuerst ok");
