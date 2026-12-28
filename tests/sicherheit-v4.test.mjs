// 4.191.0 KC-CLUB-SICHERHEIT-V4: Film und PDF „Sicherheit & Datenschutz“ sind vorhanden, eingebunden und passen zum Standard des Servers
import assert from "node:assert/strict"; import fs from "node:fs";
const app = fs.readFileSync("app.js", "utf8"), srv = fs.readFileSync("supabase/functions/kc-club/index.ts", "utf8");
for (const muster of [/id: "sicherheitsfilm"[^\n]*datei: "([^"?]+)/, /id: "sicherheitskonzept"[^\n]*datei: "([^"?]+)/]) {
  const datei = app.match(muster)?.[1];
  assert.ok(datei && fs.statSync(datei).size > 100000, `${datei}: Datei fehlt oder ist leer`);
}
assert.ok(app.includes("Sicherheit_und_Datenschutz_V4.pdf") && app.includes("sicherheit-datenschutz.mp4?v=4"), "neue Fassung eingebunden");
// Aussagen im Film – ändert sich hier etwas, müssen Film und PDF neu erstellt werden
assert.ok(srv.includes("online: (w) => ({ zeigen: w?.zeigen !== false })"), "Film sagt: Online-Status ab Werk an");
assert.ok(/art: "spiegel", [^\n]*std: \[4, 13, 22\]/.test(srv), "PDF sagt: Spiegel dreimal am Tag");
console.log("sicherheit-v4: ok");
