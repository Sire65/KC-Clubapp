// KC-CLUB-CLOUDFLARE-PAKET-VOLL (20.12.2026, Wunsch Hansi): das Cloudflare-Paket (tools/cloudflare/paket-bauen.mjs) enthält alles,
// was die App im Browser braucht. Anlass: die Positivliste stammte vom 07.10. – 38 von 45 Dateien, die der Service Worker beim Einrichten lädt,
// fehlten (teile/, Mützen, Abzeichen, Töne …); nach einem Umzug wäre die App nicht gestartet. Liest nur Dateien, baut nichts.
import assert from "node:assert";
import fs from "node:fs";
import { execFileSync } from "node:child_process";

const W = new URL("../", import.meta.url), lies = (f) => fs.readFileSync(new URL(f, W), "utf8");
const pk = lies("tools/cloudflare/paket-bauen.mjs");
const liste = (name) => JSON.parse(pk.match(new RegExp(`const ${name} = (\\[[\\s\\S]*?\\]);`))[1].replace(/\/\/[^\n]*/g, "").replace(/,\s*\]/, "]"));
const OEFFENTLICH = liste("OEFFENTLICH"), PRIVAT = liste("PRIVAT");
const NIE = [/^supabase\//, /^tests\//, /^tools\//, /^docs\//, /^google\//, /^notbetrieb\//, /\.md$/i, /\.sql$/i, /(^|\/)\./];
const imPaket = (f) => OEFFENTLICH.some((o) => f === o || f.startsWith(o + "/")) && !NIE.some((r) => r.test(f));

// 1. Jeder Eintrag im Hauptordner (laut Git) ist eingeordnet – genau einmal
const oben = [...new Set(execFileSync("git", ["ls-files"], { cwd: W, encoding: "utf8" }).split("\n").filter(Boolean).map((f) => f.split("/")[0]))];
for (const n of oben) assert.ok(OEFFENTLICH.includes(n) !== PRIVAT.includes(n), `${n}: genau in OEFFENTLICH oder PRIVAT eintragen (tools/cloudflare/paket-bauen.mjs)`);
assert.ok(/nicht eingeordnet \(in OEFFENTLICH oder PRIVAT eintragen\)/.test(pk) && /throw new Error\("nicht eingeordnet/.test(pk), "Bau bricht bei nicht eingeordneten Einträgen ab");
for (const p of ["supabase", "tests", "tools", "docs", "notbetrieb", "notfall-tresor", "google"]) assert.ok(PRIVAT.includes(p) && !OEFFENTLICH.includes(p), `${p} bleibt privat`);

// 2. Alles, was der Service Worker beim Einrichten lädt, liegt im Paket (sonst bricht die Einrichtung ab: alles oder nichts)
const sw = lies("sw.js");
const DATEIEN = new Function(sw.slice(0, sw.indexOf("const istProgramm")) + ";return DATEIEN;")();
assert.ok(DATEIEN.length > 30, "Service-Worker-Liste gelesen");
for (const u of DATEIEN.filter((u) => u !== "./").map((u) => u.split("?")[0])) {
  assert.ok(fs.existsSync(new URL(u, W)), `${u}: Datei fehlt im Repository`);
  assert.ok(imPaket(u), `${u}: lädt der Service Worker, fehlt aber im Cloudflare-Paket`);
}

// 3. Was Seite und Programm mit fester Adresse laden (src/href/url), liegt im Paket
const quellen = ["index.html", "app.js", "termin.html", "antwort.html", "dienstwunsch.html", "eltern/index.html", "manifest.webmanifest",
  ...fs.readdirSync(new URL("teile/", W)).filter((f) => f.endsWith(".js")).map((f) => "teile/" + f)];
let geprueft = 0;
for (const q of quellen) {
  const t = lies(q), basis = q.includes("/") ? q.slice(0, q.lastIndexOf("/") + 1) : "";
  for (const m of t.matchAll(/["'(]((?:\.\.\/|\.\/)?[a-z0-9_-]+(?:\/[a-z0-9_.-]+)*\.(?:webp|png|jpg|svg|mp3|mp4|woff2|css|js|json|pdf|html))(?:\?[^"')]*)?["')]/gi)) {
    let f = m[1].replace(/^\.\//, "");
    if (basis && !q.startsWith("teile/") && !f.startsWith("../")) f = basis + f; // teile/ laufen in der Seite: Adressen ab Hauptordner
    f = f.replace(/^[^/]+\/\.\.\//, "").replace(/^\.\.\//, "");
    if (!fs.existsSync(new URL(f, W)) || fs.statSync(new URL(f, W)).isDirectory()) continue; // nur echte Dateien im Repository
    if (f.startsWith("supabase/") || f.startsWith("tools/") || f.startsWith("tests/") || f.startsWith("docs/")) continue;
    geprueft++;
    assert.ok(imPaket(f), `${f} (aus ${q}): wird geladen, fehlt aber im Cloudflare-Paket`);
  }
}
assert.ok(geprueft > 20, "Adressen aus Seite und Programm geprüft");
assert.ok(/GRENZE = 25 \* 1048576/.test(pk) && /WARNUNG – \$\{zuGross\.length\} Datei/.test(pk), "Dateien über 25 MB (Cloudflare-Grenze) werden gemeldet, nicht still weggelassen");
assert.ok(lies(".github/workflows/tests.yml").includes("node tests/cloudflare-paket.test.mjs"), "läuft in der CI");
console.log(`OK – Cloudflare-Paket vollständig: ${oben.length} Einträge eingeordnet, ${DATEIEN.length} Service-Worker-Dateien und ${geprueft} Adressen im Paket`);
