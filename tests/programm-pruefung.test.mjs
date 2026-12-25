// KC-CLUB-PRUEFWERKZEUG (25.12.2026, Prüfbericht „automatisches Prüfwerkzeug für Tippfehler und ungenutzten Code“)
// Liest app.js, teile/*.js, sw.js und kc-traffic-guard-ui.js mit ESLint (kostenlos, MIT) und meldet:
//   • Namen, die es nirgends gibt (Tippfehler in Funktions-/Variablennamen)        → no-undef
//   • doppelte Schlüssel/Fälle, unerreichbarer Code, Vergleiche, die nie stimmen    → Regeln unten
//   • Variablen in Funktionen, die nie gelesen werden                               → no-unused-vars
//   • Funktionen auf oberster Ebene, die nirgends mehr aufgerufen werden            → eigene Zählung (auch onclick="…" in HTML-Texten zählt)
// Was am 25.12.2026 schon da war, steht in tests/programm-pruefung-altbestand.json (harmlos, geprüft) – rot wird der Test nur bei NEUEN Funden.
// Verschwindet ein alter Fund, bittet der Test, die Liste zu kürzen:  node tests/programm-pruefung.test.mjs --altbestand-schreiben
// Braucht einmalig:  npm install --ignore-scripts --no-save --no-package-lock eslint@10.17.0 globals@16.5.0   (wie Playwright nicht im Repository)
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const req = createRequire(path.join(WURZEL, "x.js"));
let ESLint, globals, espree;
try { ({ ESLint } = req("eslint")); globals = req("globals"); espree = createRequire(req.resolve("eslint"))("espree"); }
catch (e) { console.error("❌ Prüfwerkzeug fehlt. Einmal ausführen:\n   npm install --ignore-scripts --no-save --no-package-lock eslint@10.17.0 globals@16.5.0\n(" + String(e.message).split("\n")[0] + ")"); process.exit(1); }

const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const teile = fs.readdirSync(path.join(WURZEL, "teile")).filter((f) => f.endsWith(".js")).sort().map((f) => "teile/" + f);
const SEITE = ["app.js", ...teile, "kc-traffic-guard-ui.js"]; // laufen zusammen in der Seite und teilen sich ihre Namen
const ALLE = [...SEITE, "sw.js"];

// Namen der obersten Ebene (in der Seite für alle Dateien sichtbar) + Funktionen der obersten Ebene je Datei
const eigene = {}, funktionen = [];
const namen = (p, f) => { if (!p) return; if (p.type === "Identifier") f(p.name); else if (p.type === "ObjectPattern") p.properties.forEach((q) => namen(q.value || q.argument, f)); else if (p.type === "ArrayPattern") p.elements.forEach((q) => namen(q, f)); else if (p.type === "AssignmentPattern") namen(p.left, f); else if (p.type === "RestElement") namen(p.argument, f); };
for (const d of SEITE) {
  const ast = espree.parse(lies(d), { ecmaVersion: "latest", sourceType: "script", loc: true });
  for (const n of ast.body) {
    if (n.type === "FunctionDeclaration") { eigene[n.id.name] = "writable"; funktionen.push({ name: n.id.name, datei: d }); }
    else if (n.type === "ClassDeclaration") eigene[n.id.name] = "writable";
    else if (n.type === "VariableDeclaration") for (const v of n.declarations) namen(v.id, (x) => { eigene[x] = "writable"; });
  }
}
// Namen aus anderen Quellen: Fehlerprotokoll (index.html), QR-Bibliothek (lib/qrcode), Lichtsensor (nur manche Browser)
const FREMD = { KCFP: "readonly", qrcode: "readonly", AmbientLightSensor: "readonly" };

const regeln = {
  "no-undef": "error", "no-unused-vars": ["error", { vars: "local", args: "none", caughtErrors: "none", ignoreRestSiblings: true }],
  "no-unreachable": "error", "no-dupe-keys": "error", "no-dupe-args": "error", "no-dupe-else-if": "error", "no-duplicate-case": "error", "no-dupe-class-members": "error",
  "no-self-assign": "error", "no-const-assign": "error", "use-isnan": "error", "valid-typeof": "error", "no-unsafe-negation": "error", "no-constant-binary-expression": "error",
  "no-loss-of-precision": "error", "no-sparse-arrays": "error", "no-unsafe-optional-chaining": "error", "getter-return": "error", "no-setter-return": "error",
  "for-direction": "error", "no-compare-neg-zero": "error", "no-cond-assign": "error",
};
const eslint = new ESLint({ cwd: WURZEL, overrideConfigFile: true, overrideConfig: [
  { files: SEITE, languageOptions: { ecmaVersion: "latest", sourceType: "script", globals: { ...globals.browser, ...FREMD, ...eigene } }, linterOptions: { reportUnusedDisableDirectives: "off" }, rules: regeln },
  { files: ["sw.js"], languageOptions: { ecmaVersion: "latest", sourceType: "script", globals: { ...globals.serviceworker } }, linterOptions: { reportUnusedDisableDirectives: "off" }, rules: regeln },
] });
const funde = []; // ohne Zeilennummer – die verschiebt sich bei jeder Änderung; gleiche Funde je Datei werden gezählt
const wo = new Map();
for (const r of await eslint.lintFiles(ALLE)) {
  const d = path.relative(WURZEL, r.filePath).replace(/\\/g, "/");
  for (const m of r.messages) { const t = `${d} · ${m.ruleId ?? "syntax"} · ${m.message}`; funde.push(t); wo.set(t, [...(wo.get(t) ?? []), m.line]); }
}
// Funktionen der obersten Ebene, deren Name im ganzen Programm (samt Seite und Service Worker) nur ein einziges Mal steht = nie aufgerufen
const alles = [...ALLE, "index.html"].map(lies).join("\n");
const zahl = new Map(); for (const m of alles.matchAll(/[A-Za-z_$][\w$]*/g)) zahl.set(m[0], (zahl.get(m[0]) ?? 0) + 1);
for (const f of funktionen) if (zahl.get(f.name) === 1) funde.push(`${f.datei} · ungenutzt · Funktion ${f.name} wird nirgends aufgerufen`);

const zaehle = (liste) => { const z = {}; for (const t of liste) z[t] = (z[t] ?? 0) + 1; return z; };
const ist = zaehle(funde), ALT_DATEI = path.join(WURZEL, "tests/programm-pruefung-altbestand.json");
if (process.argv.includes("--altbestand-schreiben")) {
  fs.writeFileSync(ALT_DATEI, JSON.stringify(Object.fromEntries(Object.entries(ist).sort(([a], [b]) => a.localeCompare(b))), null, 1) + "\n");
  console.log(`Altbestand geschrieben: ${funde.length} Funde`); process.exit(0);
}
const alt = JSON.parse(fs.readFileSync(ALT_DATEI, "utf8"));
const neu = Object.entries(ist).filter(([t, n]) => n > (alt[t] ?? 0)), weg = Object.entries(alt).filter(([t, n]) => (ist[t] ?? 0) < n);
if (neu.length) {
  console.error(`❌ Programm-Prüfung: ${neu.length} neue(r) Fund(e):\n` + neu.map(([t, n]) => `  ${t}${wo.has(t) ? `  (Zeile ${wo.get(t).join(", ")})` : ""}${(alt[t] ?? 0) ? `  – ${n}× statt ${alt[t]}×` : ""}`).join("\n"));
  process.exit(1);
}
if (weg.length) {
  console.error(`❌ Programm-Prüfung: ${weg.length} alte(r) Fund(e) sind behoben – bitte die Liste kürzen:\n   node tests/programm-pruefung.test.mjs --altbestand-schreiben\n` + weg.map(([t]) => "  " + t).join("\n"));
  process.exit(1);
}
console.log(`programm-pruefung: ok (${ALLE.length} Dateien, ${Object.keys(eigene).length} Namen, kein neuer Fund; Altbestand ${funde.length})`);
