// KC-CLUB-SPEICHER-URSACHE (4.99.0, Fund 20.12.2026: Chrome · Android 10 mit KC-F-013 + KC-F-017 „denied permission to use Service Worker“ + KC-F-015).
// Gesperrter Speicher heißt meist „Cookies blockiert“, nicht „privater Modus“ – Texte nennen beides. Aufruf: node tests/speicher-ursache.test.mjs
import { seiteText } from "./seite.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
import { programmText } from "./programm.mjs";
const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const app = programmText(), html = seiteText(), mig = lies("supabase/migrations/20261220_kc_fehler_speicher_cookies.sql");
const alt = lies("supabase/migrations/20261116_kc_club_fehler_katalog.sql");
// Fehlerprotokoll (eingebaute Texte)
assert.ok(/speicher: \["🔒", "Speicher gesperrt \(Cookies blockiert oder privater Modus\)", "[^"]*Cookies für sire65\.github\.io erlauben/.test(app), "speicher: Cookies als Ursache");
assert.ok(/sw: \["💾", "Offline-Speicher nicht eingerichtet", "„denied permission“ = Cookies\/Website-Daten blockiert/.test(app), "sw: denied permission = Cookies");
// Erkennung beim Start: Cookies aus wird eigens benannt
assert.ok(/navigator\.cookieEnabled === false \? "Speicher gesperrt – Cookies\/Website-Daten im Browser blockiert"/.test(html), "Startmeldung unterscheidet Cookies aus");
// Hilfe fürs Mitglied nennt Cookies und privaten Modus
assert.ok(/🍪 <b>Cookies gesperrt oder Privater Modus:<\/b>/.test(app) && /titel: "🔒 Speicher gesperrt"/.test(app) && /Website-Einstellungen → <b>Cookies<\/b> → <b>sire65\.github\.io<\/b> erlauben/.test(app), "Mitglieder-Hilfe mit Cookies");
// Katalog: nur Originaltexte werden ersetzt (Hansis Änderungen bleiben), keine neue Tabelle
for (const [s, id] of [["speicher", "KC-F-013"], ["sw", "KC-F-017"], ["ohne_link", "KC-F-015"]]) {
  assert.ok(new RegExp(`where schluessel = '${s}' and fehler_id = '${id}'`).test(mig), `${id} gezielt`);
  assert.ok(new RegExp(`^\\('${s}',\\s*'${id}'`, "m").test(alt), `${id} gibt es im Katalog`);
}
for (const t of ["Der Browser läuft im privaten Modus – die App vergisst den Zugang.", "Mitglied: App normal (nicht privat) öffnen.", "Privater Modus oder sehr alter Browser.", "Browser aktualisieren bzw. normal öffnen.", "Link neu schicken."])
  assert.ok(alt.includes(`'${t}'`) && mig.includes(`'${t}'`), "nur Originaltext ersetzen: " + t);
assert.ok(!/create table|drop |disable row level security|grant /i.test(mig), "nur Texte, Rechte unverändert");
console.log("speicher-ursache: ok");
