// 4.106.0 – Hansi 21.12.2026 zu Mariannes Verlauf (iPhone, mal Chrome, mal Safari):
//   KC-CLUB-SPUR-HINWEIS-ART: in den Wegen steht der echte Hilfe-Hinweis (z. B. „📲 Mach die Club-App zu einer echten App“) statt immer „Hilfe: die App läuft nicht rund“.
//   KC-CLUB-BROWSER-SONST: Hinweis, nicht in zwei Browsern zu öffnen – auch wenn sie nicht gleichzeitig offen sind; gleiches Gerät über die System-FAMILIE
//   (Chrome meldete „iOS 26.1“, Safari „iOS ?“ – vorher nie als dasselbe Gerät erkannt).
// Aufruf: node tests/browser-sonst.test.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
const app = fs.readFileSync(new URL("../app.js", import.meta.url), "utf8");
const server = fs.readFileSync(new URL("../supabase/functions/kc-club/index.ts", import.meta.url), "utf8");

// 1. Hinweis-Art in den Wegen
assert.ok(app.includes('f.dataset.spurSelbst = "1"; spur("fenster", "fpFenster:" + h.id);'), "Hilfe-Hinweis meldet seine Art selbst");
assert.ok(/const fp = \/\^fpFenster:\(\[a-z_\]\+\)\$\/\.exec\(k \|\| ""\); if \(fp\) \{ const h = FP_HINWEISE\.find\(\(x\) => x\.id === fp\[1\]\); return "🩺 Hilfe-Hinweis: " \+ \(h \? h\.titel : fp\[1\]\); \}/.test(app), "Wege zeigen den echten Titel");
assert.ok(!app.includes('fpFenster: "🩺 Hilfe: die App läuft nicht rund"'), "alter, irreführender Name weg");
const ids = [...app.matchAll(/\{ id: "([a-z_]+)", wenn: \(\) =>/g)].map((m) => m[1]);
for (const id of ["installieren", "mehrfach", "privat"]) assert.ok(ids.includes(id), "Hinweis-Art " + id + " vorhanden");
for (const id of ids) assert.ok(/^[a-z_]+$/.test(id) && ("fpFenster:" + id).length <= 60, "Kennung passt zum Server (SPUR_KENNUNG): " + id);
const kennung = /const SPUR_KENNUNG = \/(.+)\/;/.exec(server); assert.ok(kennung, "Server-Regel für Kennungen");
const re = new RegExp(kennung[1]); for (const id of ids) assert.ok(re.test("fpFenster:" + id), "Server nimmt fpFenster:" + id);

// 2. Server: System-Familie, 14 Tage, browserSonst
const sysM = /const sysFamilie = \(s: unknown\) => String\(s \?\? ""\)\.replace\(\/(.+?)\/, ""\)\.trim\(\)\.toLowerCase\(\);/.exec(server);
assert.ok(sysM, "sysFamilie");
const sysFamilie = (s) => String(s ?? "").replace(new RegExp(sysM[1]), "").trim().toLowerCase();
assert.equal(sysFamilie("iOS 26.1"), sysFamilie("iOS ?"), "Chrome und Safari auf demselben iPhone");
assert.equal(sysFamilie("Android 10"), sysFamilie("Android 14"), "Chrome friert „Android 10“ ein");
assert.notEqual(sysFamilie("iOS 26.1"), sysFamilie("Android 14"));
assert.ok(/const FENSTER_BEHALTEN_MS = 14 \* 86400000;/.test(server) && /t - Number\(x\.t\) < FENSTER_BEHALTEN_MS\)/.test(server), "Fenster 14 Tage behalten");
const fa = server.slice(server.indexOf("async function fensterAbgleich("), server.indexOf("// ---------- KC-CLUB-FP-UEBERWACHUNG"));
assert.ok(/x\.n === netz && gleichesGeraet\(x\) && t - Number\(x\.t\) < FENSTER_SEK \* 1000/.test(fa), "gleichzeitig: weiter 3 Min., gleiches Netz, gleiches Gerät");
assert.ok(/const sonstX = anders \|\| ap \? null :/.test(fa) && /g && x\.g === g && gleichesGeraet\(x\) && \(x\.b !== b \|\| \(x\.a \|\| 0\) === 1\)/.test(fa), "sonst: nur bekannte Geräteart, anderer Browser oder App-Icon, nicht als App");
assert.ok(/\]\.slice\(0, 6\);/.test(fa), "höchstens 6 Einträge je Person");
assert.ok(/return json\(\{ fensterAnders: fensterAnders\?\.anders \?\? null, \.\.\.\(fensterAnders\?\.browserSonst \? \{ browserSonst: fensterAnders\.browserSonst \} : \{\}\),/.test(server), "online: fensterAnders wie bisher, dazu browserSonst");

// 3. App: Hinweis
assert.ok(app.includes("else if (r.browserSonst) browserSonstMelden(r.browserSonst); // 4.106.0 KC-CLUB-BROWSER-SONST"), "App zeigt den Hinweis (gleichzeitig offen hat Vorrang)");
const bs = app.slice(app.indexOf("function browserSonstMelden(a) {"), app.indexOf("async function onlinePing(opt) {"));
assert.ok(/if \(!a\?\.i \|\| fensterIstApp\(\) \|\| document\.querySelector\(FENSTER_OFFEN\) \|\| \$\("dlgBrowserSonst"\)\) return;/.test(bs), "nicht als App-Icon, nicht über offenen Fenstern");
assert.ok(/w === "anderes"/.test(bs) && /Date\.now\(\) \+ 7 \* 86400000/.test(bs), "„anderes Gerät“ = nie wieder; sonst höchstens alle 7 Tage");
assert.ok(/installJetzt\(\)/.test(bs) && /installNoetig\(\)/.test(bs), "Installieren direkt anbieten");
assert.ok(/dlgBrowserSonst: "📱 Hinweis: nicht in zwei Browsern"/.test(app), "Name für die Wege");
// iPhone mit „Desktop-Website“ (gibt sich als Mac aus) zählt als Handy
assert.ok(/if \(\/Macintosh\/\.test\(ua\) && tp > 1 && Math\.min\(screen\.width, screen\.height\) < 600\) return "handy";/.test(app), "iPhone im Desktop-Modus = Handy");
console.log("browser-sonst: ok");
