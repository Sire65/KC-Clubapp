// KC-CLUB-ORDNER-EINFACH Etappe 3: Aktenschrank = Ordner des Archivs, Werkzeuge getrennt, drei Blöcke im Archiv. Keine Funktion fällt weg, Rechte wie vorher.
import assert from "node:assert/strict";
import fs from "node:fs";
const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8"), obj = (t) => Function("return " + t)();
const app = lies("app.js"), bu = lies("teile/buero.js"), srv = lies("supabase/functions/kc-club/index.ts");
const feste = obj(srv.match(/const FESTE_ORDNER[^=]*= (\{[\s\S]*?\n\});/)[1]), ruecken = obj(app.match(/const AR_FEST_RUECKEN = (\{[\s\S]*?\});/)[1]);
const titel = obj(app.match(/const AR_FEST_TITEL = (\{[\s\S]*?\});/)[1]), farben = obj(app.match(/const AR_FARBEN = (\[.*?\]);/)[1]);
assert.deepEqual(ruecken, Object.fromEntries(Object.entries(feste).map(([k, f]) => [k, [f.sym, f.farbe, f.vorstand]])), "Zeichen, Farbe und Sicht wie im Server");
const code = bu.slice(bu.indexOf("const BU_REGAL = ["), bu.indexOf("const buTeile = ")), recht = bu.match(/const buRecht = [^\n]+/)[0];
const lauf = (ich, schreiben) => new Function("AR_FEST_RUECKEN", "AR_FEST_TITEL", "AR_FARBEN", "ICH", "buSchreiben", `${code}\n${recht}\nreturn { regal: BU_REGAL.filter(buRecht), werk: BU_WERKZEUGE.map((w) => ({ t: w.t, teile: w.teile.filter(buRecht).map((x) => x.fn || x.bereich) })).filter((w) => w.teile.length) };`)(ruecken, titel, farben, ich, () => schreiben);
const admin = lauf({ admin: true, vorstand: true }, true), leitung = lauf({ vorstand: true }, true), leser = lauf({}, false);
assert.deepEqual(admin.regal.map((o) => o.t), [...Object.entries(feste).filter(([k]) => k !== "protokolle").map(([, f]) => f.titel), "Inhaltsverzeichnis"], "7 Ordner und das Inhaltsverzeichnis");
assert.deepEqual(admin.werk.map((w) => w.t), ["Sitzung", "Kontakte", "Termine", "Freud & Leid", "Druckstudio", "Erstattung", "Freigaben"], "7 Werkzeuge");
// jeder Weg, den der alte Aktenschrank und das Archiv-Regal hatten, ist noch da
const wege = admin.werk.flatMap((w) => w.teile);
for (const w of ["sitzung", "nachher", "zeige('protokolle')", "buFeste()", "buFreudLeid()", "buListe()", "adbStart()", "buTermine()", "buBrief()", "schStart()", "anlStart()", "zeige('erstattung')", "buRechte()", "doStart()", "sprStart()", "dpdStart()", "kplStart()", "peStart()", "haStart()", "buDruckWahl()", "druckStarten('termine')", "druckStarten('feste')", "buPersonWahl('🖨️ Einrichtungskarte für wen?', '📲', einrichtungskarte)"]) assert.ok(wege.includes(w), "Weg fehlt: " + w);
// Rechte: Leitung ohne Admin-Teile; Büro nur zum Ansehen ohne interne Ordner
const lw = leitung.werk.flatMap((w) => w.teile); for (const w of ["sprStart()", "dpdStart()", "buRechte()", "buPersonWahl('🖨️ Einrichtungskarte für wen?', '📲', einrichtungskarte)"]) assert.ok(!lw.includes(w), "nur Admin: " + w);
assert.deepEqual(leser.regal.map((o) => o.t), ["Chronik & Presse", "Inhaltsverzeichnis"]);
assert.deepEqual(leser.werk, [{ t: "Sitzung", teile: ["sitzung", "zeige('protokolle')"] }, { t: "Freud & Leid", teile: ["buFeste()"] }, { t: "Druckstudio", teile: ["buFeste()", "druckStarten('termine')", "druckStarten('feste')", "buDruckWahl()"] }]);
// KC-CLUB-DRUCKSTUDIO: Werkzeug und Drucker zeigen dieselbe Liste
assert.match(bu, /if \(w\.fn\) return los\(w\);/); assert.match(bu, /function buDrucker\(\) \{\n  const da = BU_WERKZEUGE\.find\(\(w\) => w\.id === "druckstudio"\)\.teile\.filter\(buRecht\)/);
assert.ok(/"sprStart\(\)"\) \+ k\("dpdruck"/.test(bu), "Sprüche und Dienstplan auch in der Listenansicht");
// Archiv: drei Blöcke, ein Clubleben, keine Art-Knöpfe mehr
assert.ok(app.includes('block("🗄️ Für alle"') && app.includes('block("🔒 Nur Clubleitung"') && !/AR\.art\b/.test(app + lies("teile/videos.js")));
assert.match(app, /const alle = club\.filter\(\(o\) => !o\.nur_vorstand\), leitung = club\.filter\(\(o\) => o\.nur_vorstand\);/);
assert.match(app, /const AR_CLUBLEBEN = "auto:alle";/); assert.match(app, /onclick="arOrdnerNeu\(\)">＋ Ordner/, "vor einem neuen Ordner erst die vorhandenen");
assert.ok(lies(".github/workflows/tests.yml").includes("node tests/ordner-buero.test.mjs"), "läuft in der CI");
console.log("ordner-buero: ok");
