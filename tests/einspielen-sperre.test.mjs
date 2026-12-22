// KC-EINSPIELEN-SPERRE (04.11.2026, Wunsch Hansi „Eigentlich hätte ja kein Update reingespielt werden dürfen … Anne, Wilfried und ich waren drin“
// – „Ja bauen oder ich sage es explizit: Einspielen“). Aufruf: node tests/einspielen-sperre.test.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
const wurzel = new URL("..", import.meta.url).pathname;
const server = fs.readFileSync(wurzel + "supabase/functions/kc-club/index.ts", "utf8");
const seite = fs.readFileSync(wurzel + ".github/workflows/seite-veroeffentlichen.yml", "utf8");
const srv = fs.readFileSync(wurzel + ".github/workflows/server-hochladen.yml", "utf8");
const agents = fs.readFileSync(wurzel + "AGENTS.md", "utf8");
// Server: nur eine Zahl, nur für die Einspiel-Abläufe, vor der normalen Anmeldung
assert.ok(/if \(a === "einspielen_ruhe"\) return await einspielenRuhe\(req\);/.test(server), "Frage vor der Anmeldung");
assert.ok(/async function einspielenRuhe\(req: Request\) \{\n\s+const quelle = await einspielenQuelle\(req\);\n\s+if \(!quelle\) return json\(\{ error: "nicht berechtigt" \}, 401\);/.test(server), "nur GitHub-Abläufe");
assert.ok(/\.select\("person_id"\)\.eq\("aktiv", true\)\s*\.gt\("zuletzt_gesehen", new Date\(Date\.now\(\) - 3 \* 60000\)/.test(server) && /return json\(\{ ok: true, drin: new Set/.test(server), "nur die Zahl, 3 Minuten wie AGENTS.md");
// Abläufe: Prüfung direkt vor dem Wartungsfenster (also kurz vor dem Ankommen)
for (const [n, y] of [["Seite", seite], ["Server", srv]]) {
  assert.ok(/- name: Termin und Ruhe abwarten[^]*?tools\/einspielen-ruhe\.sh "\$art" "\$neu"\n\s+(#[^\n]*\n\s+)?- name: Wartungsfenster an/.test(y), n + ": Sperre direkt vor dem Wartungsfenster");
  assert.ok(/\*"\[Notfall\]"\*\) art=notfall;; \*"\[Hansi: einspielen\]"\*\) art=hansi;;/.test(y) && /inputs:\n\s+art:/.test(y), n + ": Hansi/Notfall über Commit-Text oder Run workflow");
}
assert.ok(/git diff --quiet "\$VORHER" HEAD -- version\.json && neu=nein/.test(seite), "Seite: ohne neue Version kein Warten");
// Skript wirklich ausführen (mit Testwerten, ohne Netz)
const lauf = (args, env) => spawnSync("bash", [wurzel + "tools/einspielen-ruhe.sh", ...args], { env: { PATH: process.env.PATH, EINSPIEL_TAKT: "0", EINSPIEL_RUNDEN: "3", ...env }, encoding: "utf8" }).status;
const ruhig = { EINSPIEL_UTC: "1900", EINSPIEL_DRIN: "0" }; // KC-EINSPIELEN-NUR-ADMIN: Zahl ohne Admin, nur 0 ist ruhig
assert.equal(lauf(["termin", "ja"], { ...ruhig, EINSPIEL_UHR: "2355" }), 0, "23:55 Uhr, außer dem Admin niemand drin → einspielen");
assert.equal(lauf(["termin", "ja"], { ...ruhig, EINSPIEL_UHR: "0020" }), 0, "00:20 Uhr (Abendtermin über Mitternacht) → einspielen");
assert.equal(lauf(["termin", "ja"], { ...ruhig, EINSPIEL_UHR: "2000" }), 1, "KC-EINSPIELEN-ABENDTERMIN: 20 Uhr ist kein Termin mehr");
assert.equal(lauf(["termin", "ja"], { ...ruhig, EINSPIEL_UHR: "2300" }), 1, "23:00 → nein (Spiegel)");
assert.equal(lauf(["termin", "ja"], { ...ruhig, EINSPIEL_UHR: "0045" }), 1, "00:45 → nein");
assert.equal(lauf(["termin", "ja"], { ...ruhig, EINSPIEL_UHR: "1216" }), 0, "12 Uhr → einspielen");
assert.equal(lauf(["termin", "ja"], { ...ruhig, EINSPIEL_UHR: "1816" }), 1, "18:16 ohne Hansi → nein (Fall 2.858.0)");
assert.equal(lauf(["termin", "ja"], { ...ruhig, EINSPIEL_UHR: "0905" }), 1, "09:05 → nein");
assert.equal(lauf(["hansi", "ja"], { ...ruhig, EINSPIEL_UHR: "1816" }), 0, "Hansi sagt einspielen → ja");
assert.equal(lauf(["hansi", "ja"], { EINSPIEL_UTC: "1716", EINSPIEL_DRIN: "3" }), 1, "3 drin → warten, dann Abbruch");
assert.equal(lauf(["termin", "ja"], { EINSPIEL_UHR: "2350", EINSPIEL_UTC: "1315", EINSPIEL_DRIN: "0" }), 1, "Spiegelung läuft → warten");
// KC-SPIEGEL-SCHONEND (15.11.2026): Spiegel 04/13/22 UTC, Welle bis :40 → Sperre :05–:45; 16 UTC ist frei
assert.equal(lauf(["termin", "ja"], { EINSPIEL_UHR: "2350", EINSPIEL_UTC: "2244", EINSPIEL_DRIN: "0" }), 1, "Welle läuft bis :40 → warten");
assert.equal(lauf(["termin", "ja"], { EINSPIEL_UHR: "2350", EINSPIEL_UTC: "1615", EINSPIEL_DRIN: "0" }), 0, "16 UTC keine Spiegelung mehr");
assert.ok(/case "\$h" in 4\|13\|22\)/.test(fs.readFileSync(wurzel + "tools/einspielen-ruhe.sh", "utf8")), "Sperrzeiten wie der Spiegel-Zeitplan");
{ const mig = fs.readFileSync(wurzel + "supabase/migrations/20261115_kc_spiegel_schonend.sql", "utf8");
  assert.ok(mig.includes("schedule => '10 4,13,22 * * *'") && mig.includes("schedule => '11-40 4,13,22 * * *'"), "Zeitplan und Sperre passen zusammen"); }
assert.equal(lauf(["termin", "ja"], { EINSPIEL_UHR: "2350", EINSPIEL_UTC: "0150", EINSPIEL_DRIN: "0" }), 1, "FRA-Sicherung läuft → warten");
assert.equal(lauf(["notfall", "ja"], { EINSPIEL_UHR: "1816", EINSPIEL_DRIN: "9" }), 0, "Notfall → sofort");
assert.equal(lauf(["termin", "nein"], { EINSPIEL_UHR: "1816", EINSPIEL_DRIN: "9" }), 0, "keine neue Version → nichts abzuwarten");
// KC-EINSPIELEN-ABSTAND (13.11.2026): höchstens eine Version je 15 Min. – auch bei [Hansi: einspielen], nicht bei [Notfall]
const abst = (art, min) => spawnSync("bash", [wurzel + "tools/einspielen-ruhe.sh", art, "ja"], { env: { PATH: process.env.PATH, EINSPIEL_TAKT: "0", EINSPIEL_RUNDEN: "1", EINSPIEL_ABSTAND_SCHLAF: "0", EINSPIEL_UHR: "2350", ...ruhig, EINSPIEL_LETZTE_MIN: String(min) }, encoding: "utf8" });
assert.match(abst("termin", 5).stdout, /vor 5 Min\. live – warte noch 10 Min\./, "5 Min. nach der letzten Version → 10 Min. warten");
assert.match(abst("hansi", 14).stdout, /warte noch 1 Min\./, "auch bei Hansi: einspielen");
assert.match(abst("termin", 15).stdout, /Abstand eingehalten/, "ab 15 Min. kein Warten");
assert.doesNotMatch(abst("notfall", 1).stdout, /warte noch/, "Notfall wartet nicht");
for (const [n, y] of [["Seite", seite], ["Server", srv]]) assert.ok(/\n  actions: read/.test(y) && /- name: Termin und Ruhe abwarten\n\s+env:\n\s+GH_TOKEN: \$\{\{ github\.token \}\}/.test(y), n + ": darf die letzte Version nachsehen");
// Fund 13.11.2026 (2.945.0): die Kennung zählt nur im Titel (erste Zeile), nicht wenn der Text sie bloß erwähnt
for (const [n, y] of [["Seite", seite], ["Server", srv]]) assert.ok(/titel="\$\{NACHRICHT%%\$'\\n'\*\}"\n\s+case "\$titel" in \*"\[Notfall\]"\*\)/.test(y), n + ": nur der Titel zählt");
{ const r = spawnSync("bash", ["-c", `NACHRICHT=$'2.9 Titel\n\nnicht bei [Notfall]'; titel="\${NACHRICHT%%$'\\n'*}"; art=termin; case "$titel" in *"[Notfall]"*) art=notfall;; *"[Hansi: einspielen]"*) art=hansi;; esac; echo $art`], { encoding: "utf8" });
  assert.equal(r.stdout.trim(), "termin", "Erwähnung im Text ist kein Notfall"); }
{ const r = spawnSync("bash", ["-c", `NACHRICHT=$'2.9 Titel [Hansi: einspielen]\n\nText'; titel="\${NACHRICHT%%$'\\n'*}"; art=termin; case "$titel" in *"[Notfall]"*) art=notfall;; *"[Hansi: einspielen]"*) art=hansi;; esac; echo $art`], { encoding: "utf8" });
  assert.equal(r.stdout.trim(), "hansi", "Kennung im Titel wirkt"); }
// Regel steht in AGENTS.md
assert.ok(/KC-EINSPIELEN-SPERRE/.test(agents) && /\[Hansi: einspielen\]/.test(agents) && /\[Notfall\]/.test(agents), "Regel in AGENTS.md");
// 2.917.0 KC-CLUB-RUNDGANG-PFLICHT (Hansi 11.11.2026): veröffentlicht wird nur nach grünem Klick-Rundgang
assert.ok(/\n  rundgang:\n[\s\S]*?node tests\/rundgang\.browser\.mjs/.test(seite) && /\n  bauen:\n    needs: \[tests, rundgang\]/.test(seite), "Rundgang ist Pflicht vor dem Bauen");
// KC-EINSPIELEN-LIVE-VERGLEICH (16.11.2026): ein Doku-Push darf keine noch wartende App-Version außerhalb des Termins mitnehmen
{ const wf = fs.readFileSync(new URL("../.github/workflows/seite-veroeffentlichen.yml", import.meta.url), "utf8");
  assert.ok(/if \[ "\$neu" = nein \]; then[\s\S]{0,400}github\.io\/\$\{GITHUB_REPOSITORY#\*\/\}\/version\.json[\s\S]{0,200}if \[ -z "\$online" \] \|\| \[ "\$online" != "\$hier" \]; then[^\n]*neu=ja/.test(wf), "Vergleich mit der Version, die online läuft"); }
console.log("einspielen-sperre: alle Prüfungen bestanden");
// KC-EINSPIELEN-EINE-VERSION (19.11.2026, Wunsch Hansi „ja bündeln, EINE Version“): je Termin nur eine neue Version
{ const skript = fs.readFileSync(wurzel + "tools/einspielen-ruhe.sh", "utf8");
  const frei = { EINSPIEL_UHR: "2350", EINSPIEL_UTC: "1900", EINSPIEL_DRIN: "0", EINSPIEL_LETZTE_MIN: "30" };
  assert.equal(lauf(["termin", "ja"], { ...frei, EINSPIEL_TERMIN_BELEGT: "" }), 0, "Termin frei → einspielen");
  assert.equal(lauf(["termin", "ja"], { ...frei, EINSPIEL_TERMIN_BELEGT: "2.984.0" }), 1, "Termin schon belegt → nichts geht raus");
  assert.equal(lauf(["hansi", "ja"], { ...frei, EINSPIEL_TERMIN_BELEGT: "2.984.0" }), 0, "[Hansi: einspielen] ausgenommen");
  assert.equal(lauf(["notfall", "ja"], { ...frei, EINSPIEL_TERMIN_BELEGT: "2.984.0" }), 0, "[Notfall] ausgenommen");
  assert.ok(skript.includes('[ "$v" != "$vor" ] && [ "$v" != "$meine" ]'), "nur Läufe mit anderer, neuer Version zählen");
  assert.ok(/KC-EINSPIELEN-EINE-VERSION/.test(agents), "Regel steht in AGENTS.md"); }
console.log("einspielen-sperre (eine Version je Termin): ok");
// KC-EINSPIELEN-NUR-ADMIN (22.12.2026, Wunsch Hansi „Beim Einspielen von Updates darf keiner drin sein außer ich als Admin“)
assert.equal(lauf(["hansi", "ja"], { EINSPIEL_UTC: "1716", EINSPIEL_DRIN: "1" }), 1, "1 Mitglied (ohne Admin) drin → warten, dann Abbruch");
assert.equal(lauf(["hansi", "ja"], { EINSPIEL_UTC: "1716", EINSPIEL_DRIN: "0" }), 0, "nur der Admin drin → einspielen");
assert.equal(lauf(["notfall", "ja"], { EINSPIEL_UTC: "1716", EINSPIEL_DRIN: "5" }), 0, "Notfall wartet weiter nicht");
assert.ok(/ohneAdmin: alle\.filter\(\(id\) => !admins\.has\(id\)\)\.length/.test(server) && /admins = new Set\(await adminIds\(\)/.test(server), "Server zählt ohne Admins");
{ const sk = fs.readFileSync(wurzel + "tools/einspielen-ruhe.sh", "utf8");
  assert.ok(/if \.ohneAdmin != null then "\\\(\.ohneAdmin\) 0" elif \.drin != null then "\\\(\.drin\) 2"/.test(sk), "Skript: ohneAdmin mit Grenze 0, alter Server mit Grenze 2");
  assert.ok(/außer .{0,10}Admin/.test(agents) && /KC-EINSPIELEN-NUR-ADMIN/.test(agents), "Regel in AGENTS.md"); }
console.log("einspielen-sperre: nur Admin ok");
