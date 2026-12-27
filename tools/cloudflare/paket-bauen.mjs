// KC-CLUB-CLOUDFLARE-UMZUG (Vorbereitung, 07.10.2026, Wunsch Hansi): baut das Veröffentlichungs-Paket für Cloudflare Pages.
// NUR BAUEN – veröffentlicht nichts. Ins Paket kommt nur, was die App im Browser braucht; Server-Code (supabase/), Tests, Werkzeuge,
// Dokumentation und Notbetrieb-Quellen bleiben draußen (sie wären nach dem Umzug in einem PRIVATEN Repository).
// Aufruf: node tools/cloudflare/paket-bauen.mjs [Zielordner, Standard: dist-cloudflare]
import fs from "node:fs"; import path from "node:path"; import { createHash } from "node:crypto";
const wurzel = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../.."), ziel = path.resolve(wurzel, process.argv[2] || "dist-cloudflare");
// Positivliste (Registry): neue öffentliche Datei/Ordner = hier eintragen. Alles andere bleibt privat.
const OEFFENTLICH = ["index.html", "gestaltung.css", "app.js", "sw.js", "version.json", "verlauf.json", "manifest.webmanifest", "termin.html", "antwort.html", "dienstwunsch.html", "notbetrieb.json",
  "icon-192.png", "icon-512.png", "kc-kochmuetze-weiss.webp", "entwickler-hans-joachim-koch.webp", "lib", "dp2", "dp2-club", "dokumente",
  // KC-CLUB-CLOUDFLARE-PAKET-VOLL (20.12.2026, Wunsch Hansi „repariere das mit Cloudflare“): seit 07.10. dazugekommen – ohne sie bricht das
  // Einrichten des Service Workers ab (alles oder nichts: teile/, Mützen, Abzeichen, Töne, Magazin) bzw. fehlen Schriften, Bilder, Seiten
  "teile", "kc-kochmuetze-weinrot.webp", "badge-anruf.png", "badge-muetze.png", "badge-video.png", "kc-traffic-guard-ui.js", "weihnachtsbaum.webp", "weihnachtskrippe.webp", "weihnachtstafel.webp", "gluecksschwein.webp",
  "hahn-ruf.mp3", "kuckuck-ruf.mp3", "simjue-orgel.mp3", "simjue-orgel.webp", "uhr-berlin.mp3", "uhr-bigben-melodie.mp3", "uhr-bigben-schlag.mp3",
  "uhr-carillon-melodie.mp3", "uhr-carillon-schlag.mp3", "uhr-freiburg.mp3", "uhr-kiel.mp3", "uhr-roehren-schlag.mp3", "uhr-standuhr-schlag.mp3",
  "uhr-standuhr-ticken.mp3", "advent", "avatare", "bilder", "eltern", "film", "magazin", "raetsel", "schriften", "stimmen", "vorlagen", "weihnachtskarten"]; // KC-CLUB-WEIHNACHTSGRUSS: Kartenvorlagen
// Bewusst NICHT im Paket. Jeder Eintrag im Hauptordner steht in genau einer der beiden Listen – sonst bricht der Bau ab
// (so kann eine neue Datei nicht mehr unbemerkt fehlen; Test tests/cloudflare-paket.test.mjs).
const PRIVAT = ["supabase", "tests", "tools", "docs", "google", "notbetrieb", "notfall-tresor", "AGENTS.md", "CHANGELOG.md", "CLAUDE.md", "README.md",
  ".github", ".gitignore", ".git", "dist-cloudflare", "node_modules",
  "sz1.png", "sz2.png"]; // sz1/sz2: von keiner Seite benutzt
const NIE = [/^supabase\//, /^tests\//, /^tools\//, /^docs\//, /^google\//, /^notbetrieb\//, /\.md$/i, /\.sql$/i, /(^|\/)\./];
const offen = fs.readdirSync(wurzel).filter((n) => !OEFFENTLICH.includes(n) && !PRIVAT.includes(n) && !path.join(wurzel, n).startsWith(ziel));
if (offen.length) throw new Error("nicht eingeordnet (in OEFFENTLICH oder PRIVAT eintragen): " + offen.join(", "));
fs.rmSync(ziel, { recursive: true, force: true }); fs.mkdirSync(ziel, { recursive: true });
const liste = [], zuGross = [], GRENZE = 25 * 1048576;
function kopiere(rel) {
  const q = path.join(wurzel, rel); if (!fs.existsSync(q)) throw new Error("fehlt: " + rel);
  if (fs.statSync(q).isDirectory()) { for (const n of fs.readdirSync(q)) kopiere(path.join(rel, n)); return; }
  if (NIE.some((r) => r.test(rel))) return;
  if (fs.statSync(q).size > GRENZE) { zuGross.push([rel, fs.statSync(q).size]); return; } // Cloudflare Pages: höchstens 25 MiB je Datei
  fs.mkdirSync(path.dirname(path.join(ziel, rel)), { recursive: true }); fs.copyFileSync(q, path.join(ziel, rel));
  liste.push([rel, fs.statSync(q).size, createHash("sha256").update(fs.readFileSync(q)).digest("hex").slice(0, 16)]);
}
OEFFENTLICH.forEach(kopiere);
// Cloudflare-Kopfzeilen: Service Worker, Version und Seite nie lange zwischenspeichern (atomares Update, AGENTS Regel 16), Sicherheits-Kopfzeilen
fs.writeFileSync(path.join(ziel, "_headers"), `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: interest-cohort=()
/sw.js
  Cache-Control: no-cache
/version.json
  Cache-Control: no-store
/notbetrieb.json
  Cache-Control: no-store
/index.html
  Cache-Control: no-cache
/
  Cache-Control: no-cache
`);
const v = JSON.parse(fs.readFileSync(path.join(wurzel, "version.json"), "utf8")).version;
fs.writeFileSync(path.join(ziel, "PAKET.txt"), `Köcheclub-App ${v} – Paket für Cloudflare Pages (nur gebaut, nicht veröffentlicht)\n${liste.length} Dateien\n${zuGross.length ? `NICHT im Paket (über 25 MB): ${zuGross.map((x) => x[0]).join(", ")}\n` : ""}\n${liste.map((x) => x.join("  ")).join("\n")}\n`);
const mb = liste.reduce((s, x) => s + x[1], 0) / 1048576;
if (zuGross.length) console.log(`WARNUNG – ${zuGross.length} Datei(en) über 25 MB, Cloudflare nimmt sie nicht an (nicht im Paket, vor dem Umzug anders ablegen – docs/UMZUG_CLOUDFLARE.md):\n` +
  zuGross.map(([f, g]) => `  ${f} (${(g / 1048576).toFixed(0)} MB)`).join("\n"));
console.log(`OK – Paket ${v}: ${liste.length} Dateien, ${mb.toFixed(1)} MB → ${path.relative(wurzel, ziel)}`);
