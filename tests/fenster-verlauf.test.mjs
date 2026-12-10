// KC-CLUB-FENSTER-VERLAUF (3.94.0, Hansi 02.12.2026: „An vielen Stellen kann man die App einfach verlassen“ – Zurück-Knopf/Wischen, überall).
// Vertrag: jedes Fenster (.blatt) bekommt beim Öffnen einen eigenen Verlaufseintrag; „Zurück“ legt für solche Fenster nichts neu an
// (Android/Chrome überspringt ohne Antippen angelegte Einträge – so ging auf der Startseite der Basis-Eintrag verloren).
// Kein zweiter Mechanismus: alles hängt an der einen Zurück-Steuerung (popstate + zurueck()). Verhalten im Browser: tests/fenster-verlauf.browser.mjs
// Aufruf: node tests/fenster-verlauf.test.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
const app = fs.readFileSync(new URL("../app.js", import.meta.url), "utf8");

const i = app.indexOf("const FV = { zurueck: false, danach: null, plan: false };");
assert.ok(i > 0, "Merker FV für den Fenster-Verlauf");
const fv = app.slice(i, i + 2200);
assert.ok(/if \(offen && !s\.fenster\) history\.pushState\(\{ \.\.\.s, fenster: 1 \}, "", location\.href\);/.test(fv), "offenes Fenster ohne Eintrag → eigener Eintrag (gleiche Ansicht + fenster: 1)");
assert.ok(/else if \(!offen && s\.fenster\) \{ FV\.zurueck = true; history\.back\(\); \}/.test(fv), "Fenster anders geschlossen → Eintrag still weg");
assert.ok(/s\.sz !== SITZUNG/.test(fv) && /RG\.an/.test(fv) && /\$\("app"\)\?\.classList\.contains\("versteckt"\)/.test(fv), "nicht vor dem Start-Verlauf, nicht im Rundgang, nicht ohne App");
assert.ok(/queueMicrotask\(fvPruefen\)/.test(fv), "im selben Antipp-Moment anlegen (Mikrotask, kein Zeitgeber)");
assert.ok(/new MutationObserver\(fvPlanen\)\.observe\(document\.body, \{ childList: true, subtree: true \}\);/.test(fv), "zur Laufzeit gebaute Fenster");
assert.ok(/document\.querySelectorAll\("\.blatt\[data-fest\]"\)\.forEach\(\(b\) => new MutationObserver\(fvPlanen\)\.observe\(b, \{ attributes: true, attributeFilter: \["class"\] \}\)\);/.test(fv), "fest im HTML stehende Fenster");
// das Merkmal data-fest wird vorher gesetzt
assert.ok(app.indexOf('document.querySelectorAll(".blatt").forEach((b) => { b.dataset.fest = "1"; });') < i, "data-fest steht vor dem Beobachter");

const pop = app.slice(app.indexOf('window.addEventListener("popstate", (e) => {'), app.indexOf('window.addEventListener("popstate", (e) => {') + 5000);
assert.ok(/^window\.addEventListener\("popstate", \(e\) => \{\n  \/\/[^\n]*\n  if \(FV\.zurueck\) \{ FV\.zurueck = false; VERLAUF\.state = e\.state; VERLAUF\.url = location\.href;/.test(pop), "stilles Zurück zuerst: nur Stand übernehmen");
assert.ok(/if \(VERLAUF\.state\.fenster\) \{ VERLAUF\.state = e\.state; VERLAUF\.url = location\.href; return; \}\n    history\.pushState\(VERLAUF\.state, "", VERLAUF\.url\); return;/.test(pop), "Fenster mit eigenem Eintrag: nichts neu anlegen; Rückfall bleibt für Fenster ohne Eintrag");
assert.ok(/offen\.filter\(blattGeaendert\)/.test(pop), "Eingaben-Schutz (2.425.0) bleibt");
assert.ok(/if \(s\.fenster\) \{ history\.back\(\); return; \}/.test(pop), "übrig gebliebener Fenster-Eintrag wird übersprungen");
assert.ok(pop.indexOf("if (s.fenster) { history.back(); return; }") > pop.indexOf("s.sz !== SITZUNG") && pop.indexOf("if (s.fenster) { history.back(); return; }") < pop.indexOf("if (s.basis) {"), "Reihenfolge: früherer Start → Fenster-Rest → Basis");
// Startseite: „Nochmal Zurück zum Verlassen“ bleibt
assert.ok(/melde\("Zum Beenden nochmal auf „Zurück“ tippen"\)/.test(pop), "Startseite: Hinweis vor dem Verlassen bleibt");

const zu = app.slice(app.indexOf("function zurueck(ziel) {"), app.indexOf("function zurueck(ziel) {") + 600);
assert.ok(/if \(history\.state\?\.fenster && !FV\.zurueck\) \{ document\.querySelectorAll\(FENSTER_ZURUECK\)\.forEach\(fensterZu\); FV\.zurueck = true; FV\.danach = \(\) => zurueck\(ziel\); history\.back\(\); return; \}/.test(zu), "‹ mit Fenster-Eintrag: erst still weg, dann eine Ansicht zurück");
assert.ok(/if \(\(history\.state\?\.tiefe \|\| 0\) > 1\) history\.back\(\); else zeige\(ziel \|\| "start"\);/.test(zu), "‹ wie bisher (KC-CLUB-ZURUECK-KNOPF)");
// KC-CLUB-VOLLFENSTER-ZURUECK (4.46.0, Fund Hansi 10.12.2026: Kontoauszug-Vorschau → „Zurück“ → raus aus der App): ganzseitige Fenster ohne .blatt
// (data-vollfenster) zählen für Zurück, Escape und Fenster-Verlauf mit – über dieselbe eine Steuerung, kein zweiter Mechanismus
const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
assert.ok(/id="druckVorschau" data-vollfenster="druckVorschauZu"/.test(html), "Druckvorschau ist als Vollfenster mit Schließen-Funktion markiert");
assert.ok(app.includes('const FENSTER_ZURUECK = ".blatt:not(.versteckt), [data-vollfenster]:not(.versteckt)";'), "eine Auswahl für Zurück/Escape/Verlauf");
assert.ok(app.includes('document.querySelectorAll("[data-vollfenster]").forEach((b) => { b.dataset.fest = "1"; });'), "feste Vollfenster werden versteckt, nicht entfernt");
assert.ok(app.includes('else if (b.dataset.vollfenster && typeof window[b.dataset.vollfenster] === "function") window[b.dataset.vollfenster]();'), "fensterZu ruft die Schließen-Funktion des Vollfensters");
// alle Vollfenster sind markiert – mit der Funktion, die auch ihr eigener Schließen-Knopf nimmt
const teile = fs.readdirSync(new URL("../teile", import.meta.url)).map((f) => fs.readFileSync(new URL("../teile/" + f, import.meta.url), "utf8")).join("\n");
for (const [wo, text, muster] of [["index.html", html, 'id="anrufSchirm" data-vollfenster="anrufKlein"'], ["index.html", html, 'id="appKamera" data-vollfenster="appKameraZu"'],
  ["app.js", app, 'f.className = "einmal-schirm"; f.dataset.vollfenster = "einmalSchliessen";'], ["app.js", app, 'class="spg-schirm" data-vollfenster="vfBeenden"'],
  ["teile", teile, 's.className = "rose-schicht"; s.dataset.vollfenster = "";'], ["teile", teile, 's.dataset.vollfenster = ""; s._zu = zu;'],
  ["teile", teile, 'd.id = "magHeftAnsicht"; d.dataset.vollfenster = "";']]) assert.ok(text.includes(muster), `${wo}: Vollfenster markiert – ${muster}`);
// bewusst ohne Zurück-Schließen: App-PIN/Sichtschutz (Zurück darf nicht entsperren)
assert.ok(!/d\.id = "lsSperre";[^\n]*vollfenster/.test(app), "Sichtschutz/PIN bleibt bei Zurück zu");
assert.ok(/document\.querySelectorAll\("\[data-vollfenster\]"\)\.forEach\(\(b\) => new MutationObserver\(fvPlanen\)/.test(fv), "Vollfenster öffnen/schließen wird beobachtet");
assert.ok(/const offen = !!document\.querySelector\(FENSTER_ZURUECK\);/.test(fv), "Verlauf: Vollfenster bekommt eigenen Eintrag");
assert.ok(/const offen = \[\.\.\.document\.querySelectorAll\(FENSTER_ZURUECK\)\];\n  if \(offen\.length && VERLAUF\.state\)/.test(pop), "Zurück-Taste schließt auch Vollfenster");
assert.ok(/document\.querySelectorAll\(FENSTER_ZURUECK\)\.forEach\(fensterZu\); FV\.zurueck = true;/.test(zu), "‹ schließt auch Vollfenster");
assert.ok(/const FENSTER_OFFEN = "[^"]*\[data-vollfenster\]:not\(\.versteckt\)/.test(app), "automatische Hinweise warten auch bei offener Vorschau");
console.log("fenster-verlauf: ok");
