// KC-CLUB-FILM-ZURUECK (2.895.0, Fund Hansi 08.11.2026): die Zurück-Taste schließt zuerst den Film (wie ✕) – nicht die App. Aufruf: node tests/film-zurueck.test.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
const app = fs.readFileSync(new URL("../app.js", import.meta.url), "utf8");
assert.ok(/let FILM_ZU = null;/.test(app), "Merker für den offenen Film");
const fz = app.slice(app.indexOf("function filmZeigen(id)"), app.indexOf("function filmZeigen(id)") + 3500);
assert.ok(/FILM_ZU = \(\) => s\.querySelector\("\[data-zu\]"\)\?\.click\(\);/.test(fz), "Zurück = derselbe Weg wie ✕ (Wege-Eintrag, „kurz“ unter 60 s)");
assert.ok(/s\.remove\(\); document\.body\.style\.overflow = ""; FILM_ZU = null;/.test(fz), "nach dem Schließen nichts mehr offen");
// 4.104.0 KC-CLUB-ZURUECK-AUSSTIEG: der Film ist ein Vollfenster – eigener Verlaufseintrag beim Öffnen; die Zurück-Taste schließt ihn über die
// Fenster-Regel (fensterZu → _zu = FILM_ZU = ✕), statt im popstate einen Eintrag neu anzulegen (den Android beim nächsten Zurück übersprang)
assert.ok(/s\.dataset\.vollfenster = ""; s\._zu = FILM_ZU;/.test(fz), "Film ist ein Vollfenster, Schließen = ✕");
const pop = app.slice(app.indexOf('window.addEventListener("popstate", (e) => {'), app.indexOf('window.addEventListener("popstate", (e) => {') + 900);
assert.ok(!/FILM_ZU\(\); if \(VERLAUF\.state\) history\.pushState/.test(pop), "kein Neu-Anlegen im popstate");
console.log("film-zurueck: ok");
