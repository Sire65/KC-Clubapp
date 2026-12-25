// KC-CLUB-STILL-FEHLER (25.12.2026, Prüfbericht „leere Fehlerabfänge“): macht aus jedem leeren Abfang  catch {}  in app.js, sw.js und teile/*.js
//   catch (e) { stillFehler(e); }      und aus  .catch(() => {})  /  .catch(() => null)   →   .catch(stillFehler)  /  .catch(stillNull)
// stillFehler (app.js) schreibt echte Programmfehler (TypeError, ReferenceError, RangeError) einmal je Gerät und Version als Hinweis „still“
// ins Fehlerprotokoll – erwartete Ausnahmen (Speicher voll, Ton gesperrt, kaputtes JSON, Netz weg) bleiben wie bisher unbemerkt.
// Wiederholbar (ändert nichts, wenn schon alles umgestellt ist). Aufruf: node tools/still-fehler.mjs   – trägt danach die Fingerabdrücke der Teile neu ein.
// Wirklich gewollt still? Dann  catch { /* still */ }  schreiben – das lässt das Werkzeug stehen (der Test tests/still-fehler.test.mjs auch).
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const url = (p) => new URL("../" + p, import.meta.url);
const dateien = ["app.js", "sw.js", ...fs.readdirSync(url("teile")).filter((f) => f.endsWith(".js")).sort().map((f) => "teile/" + f)];
let summe = 0, teilGeaendert = false;
for (const d of dateien) {
  const alt = fs.readFileSync(url(d), "utf8");
  let n = 0;
  // der eine leere Abfang in stillFehler selbst trägt die Marke /* still */ und bleibt
  const neu = alt.replace(/\bcatch(?: \((?:e|_|x|err)\))? ?\{ ?\}/g, () => { n++; return "catch (e) { stillFehler(e); }"; });
  // 25.12.2026 (Freigabe Hansi „Ja, machen“): auch verschluckte Fehler von Versprechen – .catch(() => {}) und .catch(() => null)
  const neu2 = neu.replace(/\.catch\(\(\) => \{\}\)/g, () => { n++; return ".catch(stillFehler)"; }).replace(/\.catch\(\(\) => null\)/g, () => { n++; return ".catch(stillNull)"; });
  if (n) { fs.writeFileSync(url(d), neu2); summe += n; if (d.startsWith("teile/")) teilGeaendert = true; console.log(`${d}: ${n}`); }
}
if (teilGeaendert) execFileSync(process.execPath, [fileURLToPath(url("tools/teile-pruefsumme.mjs"))], { stdio: "inherit" });
console.log(summe ? `OK – ${summe} leere Abfänge umgestellt` : "OK – nichts zu tun");
