// 4.64.0 KC-CLUB-GEBURTSTAGSBLUME (Wunsch Hansi 16.12.2026): Geburtstagsgeschenk = Samentütchen für eine ganz seltene Blume, für alle Geburtstage,
// Frist 5 Tage zum Aussäen, die Blume ist immer als Geburtstagsblume erkennbar. Aufruf: node tests/geburtstagsblume.test.mjs (offline)
import assert from "node:assert/strict";
import fs from "node:fs";
const gt = fs.readFileSync("teile/garten.js", "utf8"), srv = fs.readFileSync("supabase/functions/kc-club/index.ts", "utf8"), app = fs.readFileSync("app.js", "utf8") + "\n" + fs.readFileSync("teile/hilfetexte.js", "utf8") /* KC-CLUB-TEILE Stufe 6: Hilfetexte */;
const umgebung = { localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, esc: (t) => String(t), heuteIso: () => "2026-12-17", blattAuf() {},
  document: { getElementById: () => null, createElement: () => ({}), head: { appendChild() {} } } };
const G = new Function(...Object.keys(umgebung), gt + "; return { GT_ARTEN, GT_GRUPPEN, GT_BEETE, gtSvg, gtGeschenkOffen, gtGebZeile, gtGebFrist, gtLage, GT };")(...Object.values(umgebung));
// 1) Mehr seltene Blumen (12), nur als Geschenk: nicht im normalen Samentütchen, Server lehnt sie beim normalen Säen ab
const geb = G.GT_ARTEN.filter((a) => a.gruppe === "geburtstag");
assert.equal(geb.length, 12, "12 seltene Geburtstagsblumen");
assert.ok(geb.every((a) => a.info && a.tage === 42 && a.fertig === "blüht"), "jede mit kurzer Beschreibung");
assert.ok(!G.GT_GRUPPEN.some(([gr]) => gr === "geburtstag"), "nie im normalen Samentütchen");
const srvGeb = Object.keys(Object.fromEntries([...srv.match(/const GARTEN_GEB_ARTEN[^{]*\{([^}]*)\}/)[1].matchAll(/(\w+): (\d+)/g)].map((m) => [m[1], m[2]])));
assert.deepEqual(srvGeb.sort(), geb.map((a) => a.id).sort(), "Server kennt dieselben Geburtstagsblumen");
assert.ok(!/const GARTEN_ARTEN[^{]*\{[^}]*edelweiss/.test(srv), "garten_saeen (GARTEN_ARTEN) kennt sie nicht → normales Säen abgelehnt");
// 2) Immer erkennbar: goldene 🎂-Schleife am Topf in jeder Stufe, Zeile „🎂 Geburtstagsblume <Jahr>“, eigenes Beet im Club-Garten
for (const a of geb) for (const st of [0, 1, 2, 3, 4]) { const s = G.gtSvg(a.id, st); assert.ok(s.includes("gt-geb-band") && s.includes("🎂"), `${a.id} Stufe ${st} mit Schleife`); }
assert.ok(!G.gtSvg("rose", 4).includes("gt-geb-band"), "normale Blumen ohne Schleife");
assert.ok(G.gtGebZeile({ geb: "2026-12-17" }, geb[0]).includes("🎂 Geburtstagsblume 2026"));
assert.equal(G.gtGebZeile({}, G.GT_ARTEN[0]), "");
assert.equal(G.GT_BEETE[0][0], "geburtstag", "Club-Garten: Beet 🎂 Geburtstagsblumen");
assert.ok(/\.\.\.\(q\.geb \? \{ geb: q\.geb \} : \{\}\)/.test(srv), "Club-Garten liefert das Geburtstagsjahr mit");
// 3) Angebot nur, wenn das Geschenk offen ist (Server rechnet die 5 Tage)
const g = (gs, pflanzen = []) => ({ geschenk: gs, pflanzen });
assert.equal(G.gtGeschenkOffen(g(null)), false);
assert.equal(G.gtGeschenkOffen(g({ tag: "2026-12-17", rest: 5, genommen: false })), true);
assert.equal(G.gtGeschenkOffen(g({ tag: "2026-12-17", rest: 0, genommen: true })), false, "nur eine je Geburtstag");
assert.equal(G.gtGebFrist({ tag: "2026-12-17", rest: 0 }), "nur noch heute");
assert.ok(G.gtGebFrist({ tag: "2026-12-17", rest: 5 }).startsWith("noch 6 Tage Zeit (bis 22.12"));
// 4) Server: Frist über gbvTageNach (0–5 Tage), Geburtsdatum direkt (alle Geburtstage), eine je Geburtstag, kostet kein Tütchen, Protokoll ohne Inhalte
const tn = srv.match(/function gbvTageNach\(md: string, heute: string\): number \| null \{\n([\s\S]*?)\n\}/)[1].replace(/: number/g, "");
const tageNach = new Function("md", "heute", "GBV_NACH_TAGE", tn);
assert.deepEqual(["2026-12-16", "2026-12-17", "2026-12-22", "2026-12-23"].map((h) => tageNach("12-17", h, 5)), [null, 0, 5, null], "Frist 5 Tage");
const fall = srv.match(/\} else if \(a === "garten_geschenk_saeen"\) \{[\s\S]*?\} else if \(a === "garten_pflege"\)/)[0];
assert.ok(/GARTEN_GEB_ARTEN\[art\]/.test(fall) && /gs\.genommen/.test(fall) && /geb: gs\.tag/.test(fall) && !/geoeffnet/.test(fall), "eine je Geburtstag, kein Tütchen verbraucht");
assert.ok(/protokoll\(ich\.person_id, "garten_geburtstag_gesaet", \{ art, geb: gs\.tag \}\)/.test(fall));
assert.ok(/async function gartenGeschenk\(pid: string, g: any\)[\s\S]*?select\("birth_date"\)\.eq\("person_id", pid\)[\s\S]*?gbvTageNach\(bd\.slice\(5, 10\), heute\)/.test(srv), "Geburtsdatum direkt – gilt für alle Geburtstage");
assert.ok(/case "garten_geschenk_saeen": \{/.test(srv) && /garten: \{ \.\.\.gartenAus\(g\), geschenk(, [^\n]*)? \}/.test(srv));
for (const q of [srv, app]) assert.ok(/"garten_clubgarten", "garten_geschenk_saeen"/.test(q), "auch Aushilfen (Garten-Paket)");
// 5) App: Vogel bringt das Geschenk (ohne Karte), Knopf auf der Geburtstagskarte, Hinweis beim Start, Hilfe
assert.ok(/return gebGeschenkDa\(\) \? \{ garten: true,/.test(app) && /if \(karte\.garten\) return gartenGeschenk\(\);/.test(app));
assert.ok(/data-w="geschenk"/.test(app) && /\(fensterZu\(f\), gartenGeschenk\(\)\)/.test(app));
assert.ok(/if \(gtGeschenkOffen\(g\)\) return gtHinweis\(/.test(gt), "Start-Hinweis");
assert.ok(/api\("garten_geschenk_saeen", \{ art \}\)/.test(gt));
assert.ok(/id: "geburtstagsblume", thema: "privat"/.test(app), "Hilfe-Eintrag");
console.log("geburtstagsblume: ok");
