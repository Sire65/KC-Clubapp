// 4.120.0 KC-CLUB-TERMINE-BALD (Hansi 22.12.2026: „Es soll pulsieren, wenn ein Termin ansteht, egal ob Zusage oder nicht. 34 Tage vorher gelb, 2 Tag vorher rot“
// → Rückfrage → „4 Tage gelb, 2 Tage rot, so bauen“). Aufruf: node tests/termine-bald.test.mjs (offline)
import { seiteText } from "./seite.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const app = lies("app.js"), srv = lies("supabase/functions/kc-club/index.ts"), html = seiteText();
// Server: Liste der nächsten Tage mit meiner Antwort, an die App
assert.ok(srv.includes("const TB_TAGE = 5;"));
assert.ok(srv.includes('.eq("status", "geplant").in("art", ["treffen", "veranstaltung"])') && srv.includes("Date.now() + TB_TAGE * 86400000"), "Abfrage");
assert.ok(srv.includes('meine: (tn ?? []).find((x: any) => x.treffen_id === t.id)?.antwort ?? null }));') && srv.includes("schwerZeiten: SCHWER_ZEITEN, termineBald: await pBald, /* 4.120.0 KC-CLUB-TERMINE-BALD */"), "Antwort");
assert.ok(/const pBald = \(async \(\) => \{[^]*?\}\)\(\)\.catch\(\(e\) => \{ console\.error\("termine bald", String\(e\)\); return \[\]; \}\);/.test(srv), "Fehler → leere Liste");
// App-Logik nachrechnen
const block = app.slice(app.indexOf("const TB_GELB_TAGE = 4, TB_ROT_TAGE = 2;"), app.indexOf("const KZ_KLASSE = { termine: termineBaldStufe };"));
assert.ok(block.length > 100);
const heute = "2027-01-16";
const tage = (iso) => Math.round((Date.parse(iso + "T12:00:00Z") - Date.parse(heute + "T12:00:00Z")) / 86400000);
const mach = (INIT, einfach = false) => {
  const KZ_KACHELN = { termine: () => 1 }; // 1 = z. B. offene Terminfindung
  return new Function("INIT", "einfach", "cdTageBis", "berlinIso", "KZ_KACHELN", block + "\nreturn { termineBald, termineBaldZahl, termineBaldStufe, zahl: KZ_KACHELN.termine };")(INIT, () => einfach, tage, (iso) => iso.slice(0, 10), KZ_KACHELN);
};
const T = (id, tag, art, meine = null) => ({ id, titel: id, beginn: tag + "T17:00:00Z", art, meine });
let f = mach({ termineBald: [T("weit", "2027-01-21", "veranstaltung")] });
assert.equal(f.termineBaldZahl(), 0); assert.equal(f.termineBaldStufe(), ""); assert.equal(f.zahl(), 1, "5 Tage: noch nichts");
f = mach({ termineBald: [T("vier", "2027-01-20", "veranstaltung", "ja")] });
assert.equal(f.termineBaldZahl(), 1, "auch mit Zusage"); assert.equal(f.termineBaldStufe(), "tb-gelb"); assert.equal(f.zahl(), 2);
f = mach({ termineBald: [T("drei", "2027-01-19", "treffen", "vielleicht"), T("zwei", "2027-01-18", "veranstaltung")] });
assert.equal(f.termineBaldStufe(), "tb-rot", "2 Tage → rot"); assert.equal(f.termineBaldZahl(), 2);
f = mach({ termineBald: [T("heute", "2027-01-16", "veranstaltung")] });
assert.equal(f.termineBaldStufe(), "tb-rot", "heute → rot");
f = mach({ termineBald: [T("abgesagt", "2027-01-17", "veranstaltung", "nein")] });
assert.equal(f.termineBaldZahl(), 0, "Kann nicht → keine Erinnerung"); assert.equal(f.termineBaldStufe(), "");
f = mach({ termineBald: [T("sitzung-offen", "2027-01-17", "treffen", null)] });
assert.equal(f.termineBaldZahl(), 0, "Sitzung ohne Antwort zählt kz.termine schon"); assert.equal(f.termineBaldStufe(), "tb-rot", "aber rot gefärbt");
f = mach({ termineBald: [T("vier", "2027-01-20", "veranstaltung")] }, true);
assert.equal(f.termineBaldZahl(), 0); assert.equal(f.termineBaldStufe(), "", "einfache Ansicht ohne Zahlen");
f = mach({});
assert.equal(f.termineBaldZahl(), 0, "alter Server ohne Liste");
// Anzeige: Klasse an der Zahl, Farben im CSS, Pulsieren bleibt (Ruhe/ohne Effekte/weniger Bewegung)
assert.ok(app.includes('const z = k.zahl ? k.zahl() : 0, zk = z && k.zahlKlasse ? k.zahlKlasse() : "";') && app.includes('`<span class="zahl${zk ? " " + zk : ""}">${z}</span>`'));
assert.ok(app.includes("if (KZ_KLASSE[k.id] && !k.zahlKlasse) k.zahlKlasse = KZ_KLASSE[k.id];"));
assert.ok(html.includes('#raster > .kachel[data-id="termine"] > .zahl.tb-gelb { background: #f5c400;') && html.includes('#raster > .kachel[data-id="termine"] > .zahl.tb-rot { background: #e3241b;'));
assert.ok(html.includes(':root.ohne-anim #raster > .kachel[data-id="termine"] > .zahl { animation: none; }'));
console.log("termine-bald: ok");
