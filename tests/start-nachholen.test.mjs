// 3.65.0 KC-CLUB-START-NACHHOLEN: Start-Meldungen, die auf die Startseite gewartet haben, kommen beim Zurückkommen dorthin. Aufruf: node tests/start-nachholen.test.mjs
import assert from "node:assert/strict";
import { programmText } from "./programm.mjs";
const app = programmText();
const teil = (name) => { const a = app.indexOf(`function ${name}(`); assert.ok(a >= 0, name); return app.slice(a, app.indexOf("\n}\n", a)); };
for (const [f, z] of [["startHinweisPruefen", "SH_START"], ["dankeHinweis", "SH_START"], ["filmHinweisPruefen", "FILM_START"]]) {
  const t = teil(f);
  assert.ok(new RegExp(`aktuelleAnsicht !== "start"\\) \\{ ${z}\\.offen = true;`).test(t), f + ": merkt, dass er wartet");
  assert.ok(new RegExp(`return; \\}[^\\n]*\\n  ${z}\\.offen = false;`).test(t), f + ": gezeigt → nicht mehr offen");
}
assert.ok(app.includes('if (v === "start") try { if (SH_START.offen) { SH_START.offen = false; SH_START.versuche = 0; setTimeout(startHinweisPruefen, 2000); } if (FILM_START.offen) { FILM_START.offen = false; FILM_START.versuche = 0; setTimeout(filmHinweisPruefen, 3500); } } catch (e) { stillFehler(e); }'), "Startseite → nachholen");
console.log("start-nachholen: ok");
