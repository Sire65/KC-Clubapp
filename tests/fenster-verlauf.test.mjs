// KC-CLUB-FENSTER-VERLAUF (3.94.0, Hansi 02.12.2026: „An vielen Stellen kann man die App einfach verlassen“ – Zurück-Knopf/Wischen, überall).
// Vertrag: jedes Fenster (.blatt) bekommt beim Öffnen einen eigenen Verlaufseintrag; „Zurück“ legt für solche Fenster nichts neu an
// (Android/Chrome überspringt ohne Antippen angelegte Einträge – so ging auf der Startseite der Basis-Eintrag verloren).
// Kein zweiter Mechanismus: alles hängt an der einen Zurück-Steuerung (popstate + zurueck()). Verhalten im Browser: tests/fenster-verlauf.browser.mjs
// Aufruf: node tests/fenster-verlauf.test.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
const app = fs.readFileSync(new URL("../app.js", import.meta.url), "utf8");

const i = app.indexOf("const FV = { zurueck: false, danach: null, plan: false, waechter: null, vor: false, vorUhr: 0, startHinweis: false };");
assert.ok(i > 0, "Merker FV für den Fenster-Verlauf");
const fv = app.slice(i, i + 6200);
assert.ok(/if \(offen && !s\.fenster\) \{\n[^\n]*\n    fvWaechterWeg\(\); history\.pushState\(\{ \.\.\.s, fenster: 1 \}, "", location\.href\);/.test(fv), "offenes Fenster ohne Eintrag → eigener Eintrag (gleiche Ansicht + fenster: 1)");
// 4.104.0 KC-CLUB-ZURUECK-AUSSTIEG: ohne Antippen geöffnet → kein Eintrag (Android überspränge ihn samt Eintrag darunter), sondern ein CloseWatcher
// 4.151.0 KC-CLUB-ZURUECK-NACHTIPP: „ohne Antippen“ ist auch „seit dem letzten Zurück der Taste nichts angetippt“ (isActive bleibt 5 s nach dem letzten Tipp wahr)
assert.ok(/const fvOhneAntippen = \(\) => \(typeof CloseWatcher === "function" \|\| !!navigator\.userAgentData\) && !!navigator\.userActivation && \(!navigator\.userActivation\.isActive \|\| VERLAUF\.nachZurueck\);/.test(fv), "ohne Antippen erkennen – auch nach Zurück ohne neuen Tipp");
assert.ok(/if \(fvOhneAntippen\(\)\) \{ fvWaechterAn\(\); return; \}/.test(fv), "ohne Antippen: nie ein Eintrag (CloseWatcher, sonst Rückfall fvVor)");
assert.ok(/fensterAlleZu\(offen\);\n[^\n]*\n      fvPlanen\(\); \};/.test(fv), "bleibt nach Zurück ein Fenster stehen (Rückfrage), bekommt es wieder einen Wächter");
assert.ok(/function fvVor\(\) \{\n  const st = VERLAUF\.state, url = VERLAUF\.url;\n  FV\.vor = true;[^\n]*\n  FV\.vorUhr = setTimeout\([^\n]*history\.pushState\(st, "", url\);[^\n]*\n  try \{ history\.forward\(\); \} catch \(e\) \{ stillFehler\(e\); \}\n\}/.test(fv), "Rückfall: verlassenen Eintrag wieder betreten (history.forward), nur ohne ihn neu anlegen");
{ // eine Quelle: Zurück der Taste merken, eigener history.back zählt nicht, ein echter Tipp hebt es auf
  const v = app.slice(app.indexOf("const VERLAUF = {"), app.indexOf("const VERLAUF = {") + 3600);
  assert.ok(/const VERLAUF = \{ state: null, url: "", eigen: 0, nachZurueck: false, getippt: false \};/.test(v), "Merker nachZurueck");
  assert.ok(/history\.back = \(\) => \{ VERLAUF\.eigen = Date\.now\(\); zurueckEigen\(\); \};/.test(v), "eigenes history.back wird erkannt");
  assert.ok(/const getippt = \(e\) => \{ if \(!e\.isTrusted\) return; VERLAUF\.nachZurueck = false;/.test(v) && /addEventListener\("pointerup", \(e\) => \{ if \(e\.pointerType !== "mouse"\) getippt\(e\); \}, true\); addEventListener\("mousedown", getippt, true\); addEventListener\("click", getippt, true\);/.test(v), "nur ein echter Tipp hebt es auf");
  assert.ok(/const verlaufUnsicher = \(\) => VERLAUF\.nachZurueck && \(typeof CloseWatcher === "function" \|\| !!navigator\.userAgentData\);/.test(v), "nur Chrome-Familie");
  assert.ok(/else if \(verlaufUnsicher\(\) && history\.state\?\.v && !history\.state\.fenster\) history\.replaceState\(\{ \.\.\.st, tiefe \}, "", location\.pathname \+ hash\);\n    else history\.pushState\(\{ \.\.\.st, tiefe: tiefe \+ 1 \}/.test(app), "Ansicht wechselt ohne Tipp nach Zurück → Eintrag ersetzen");
  assert.ok(/if \(verlaufUnsicher\(\) && history\.state\?\.v\) history\.replaceState\(\{ \.\.\.history\.state, eu: id \}, "", location\.href\);/.test(app), "Einstellungs-Bereich ebenso");
  // der Weihnachtsbaum gehört zur Zurück-Steuerung; vor „Weiter“ bleibt er stehen
  assert.ok(/el\.dataset\.vollfenster = ""; el\._zu = \(\) => \{ if \(knopf\.disabled\) melde\(`🎄 Gleich geht es weiter – noch \$\{rest\} s`\); else zu\(\); \};/.test(app), "Weihnachtsbaum: Zurück = Weiter, sobald frei");
}
assert.ok(/w\.onclose = \(\) => \{[^\n]*fensterAlleZu\(offen\)/.test(fv), "CloseWatcher schließt über dieselbe Regel wie die Zurück-Taste");
assert.ok(/if \(!offen\) \{ if \(fvStartWache\(s\)\) fvWaechterAn\(\); else fvWaechterWeg\(\); \}/.test(fv), "Fenster zu → Wächter weg (außer Startseite vor dem ersten Tipp)");
// 4.152.0 KC-CLUB-ZURUECK-START: Startseite vor dem ersten Tipp – erstes Zurück zeigt den Hinweis, nur Android, einmal je Start
assert.ok(/const fvStartWache = \(s\) => typeof CloseWatcher === "function" && IST_ANDROID && !VERLAUF\.getippt && !FV\.startHinweis && s\.v === "start" && !s\.fenster && aktuelleAnsicht === "start";/.test(fv), "Start-Wächter: Bedingungen");
assert.ok(/else if \(fvStartWache\(history\.state \|\| \{\}\)\) \{ FV\.startHinweis = true; verlassenFragen\(\(\) => melde\("Zum Beenden nochmal auf „Zurück“ tippen"\)\); \}/.test(fv), "Start-Wächter zeigt den Hinweis");
assert.ok(/if \(!VERLAUF\.getippt\) \{ VERLAUF\.getippt = true; try \{ fvPlanen\(\); \} catch \(e\) \{ stillFehler\(e\); \} \}/.test(app), "erster Tipp nimmt den Start-Wächter weg");
// 4.152.0 KC-CLUB-FENSTER-AUSWAHL / KC-CLUB-FRAGE-ZU
assert.ok(/\(typeof b\._ungesichert === "function" && !!b\._ungesichert\(\)\) \|\| /.test(app) && /frage\(b\._frage \|\| "Eingabe verwerfen\?/.test(app), "Fenster kann Ungesichertes selbst melden");
assert.ok(/wgF\._ungesichert = \(\) => !!WG && WG\.schritt > 1 && !WG\.geteilt; wgF\._frage = "Weihnachtsgruß verwerfen\?/.test(app), "Weihnachtsgruß: Zurück fragt nach der ersten Auswahl");
assert.ok(/const weg = "zu" in opt \? opt\.zu : false;\n    const taste = \(e\) => \{ if \(e\.key === "Escape"\) zu\(weg\); \};/.test(app) && /\(\) => zu\(weg\)\);/.test(app), "frage: eigener Wert beim Schließen ohne Antwort");
assert.ok(/nein: "⚙️ Abstellen \/ einstellen", zu: null \}\) === false\)/.test(fs.readFileSync(new URL("../teile/spiele.js", import.meta.url), "utf8")), "Spiele-Hinweis: Zurück schließt nur");
assert.ok(/else if \(!offen && s\.fenster\) \{ FV\.zurueck = true; history\.back\(\); \}/.test(fv), "Fenster anders geschlossen → Eintrag still weg");
assert.ok(/s\.sz !== SITZUNG/.test(fv) && /RG\.an/.test(fv) && /\$\("app"\)\?\.classList\.contains\("versteckt"\)/.test(fv), "nicht vor dem Start-Verlauf, nicht im Rundgang, nicht ohne App");
assert.ok(/queueMicrotask\(fvPruefen\)/.test(fv), "im selben Antipp-Moment anlegen (Mikrotask, kein Zeitgeber)");
assert.ok(/new MutationObserver\(fvPlanen\)\.observe\(document\.body, \{ childList: true, subtree: true \}\);/.test(fv), "zur Laufzeit gebaute Fenster");
assert.ok(/document\.querySelectorAll\("\.blatt\[data-fest\]"\)\.forEach\(\(b\) => new MutationObserver\(fvPlanen\)\.observe\(b, \{ attributes: true, attributeFilter: \["class"\] \}\)\);/.test(fv), "fest im HTML stehende Fenster");
// das Merkmal data-fest wird vorher gesetzt
assert.ok(app.indexOf('document.querySelectorAll(".blatt").forEach((b) => { b.dataset.fest = "1"; });') < i, "data-fest steht vor dem Beobachter");

const pop = app.slice(app.indexOf('window.addEventListener("popstate", (e) => {'), app.indexOf('window.addEventListener("popstate", (e) => {') + 5800);
assert.ok(/^window\.addEventListener\("popstate", \(e\) => \{\n  \/\/[^\n]*\n  if \(Date\.now\(\) - VERLAUF\.eigen < 1500\) VERLAUF\.eigen = 0; else VERLAUF\.nachZurueck = true;\n  if \(FV\.vor\) \{ FV\.vor = false; clearTimeout\(FV\.vorUhr\); VERLAUF\.state = e\.state; VERLAUF\.url = location\.href; fvPlanen\(\); return; \}/.test(pop), "Zurück der Taste merken; Rückweg von fvVor nur übernehmen");
assert.ok(/^window\.addEventListener\("popstate", \(e\) => \{\n(?:  [^\n]*\n){3}  \/\/[^\n]*\n  if \(FV\.zurueck\) \{ FV\.zurueck = false; VERLAUF\.state = e\.state; VERLAUF\.url = location\.href;/.test(pop), "stilles Zurück zuerst: nur Stand übernehmen");
assert.ok(/if \(VERLAUF\.state\.fenster\) \{ VERLAUF\.state = e\.state; VERLAUF\.url = location\.href; fvPlanen\(\); return; \}[^\n]*\n    fvVor\(\); return;/.test(pop), "Fenster mit eigenem Eintrag: nichts neu anlegen; Rückfall (Fenster ohne Eintrag) betritt den verlassenen Eintrag wieder");
assert.ok(!/history\.pushState\(/.test(pop), "im popstate wird kein Verlaufseintrag neu angelegt (Chrome überspränge danach alle)");
assert.ok(/fvWaechterWeg\(\); fensterAlleZu\(offen\);/.test(pop) && /function fensterAlleZu\(offen\) \{\n  const getippt = offen\.filter\(blattGeaendert\);/.test(fv), "Eingaben-Schutz (2.425.0) bleibt");
// 4.104.0: im popstate wird für Film und Dienstwünsche nichts mehr neu angelegt (beide Vollfenster mit eigenem Eintrag)
assert.ok(!/FILM_ZU\(\); if \(VERLAUF\.state\) history\.pushState/.test(pop) && !/dwFenster"\)\.inert && VERLAUF\.state\) \{ history\.pushState/.test(pop), "popstate legt für Film/Dienstwünsche nichts neu an");
assert.ok(/if \(s\.fenster\) \{ history\.back\(\); return; \}/.test(pop), "übrig gebliebener Fenster-Eintrag wird übersprungen");
assert.ok(pop.indexOf("if (s.fenster) { history.back(); return; }") > pop.indexOf("s.sz !== SITZUNG") && pop.indexOf("if (s.fenster) { history.back(); return; }") < pop.indexOf("if (s.basis) {"), "Reihenfolge: früherer Start → Fenster-Rest → Basis");
// Startseite: „Nochmal Zurück zum Verlassen“ bleibt
assert.ok(/melde\("Zum Beenden nochmal auf „Zurück“ tippen"\)/.test(pop), "Startseite: Hinweis vor dem Verlassen bleibt");

const zu = app.slice(app.indexOf("function zurueck(ziel) {"), app.indexOf("function zurueck(ziel) {") + 900);
assert.ok(/if \(FV\.waechter\) \{ fvWaechterWeg\(\); document\.querySelectorAll\(FENSTER_ZURUECK\)\.forEach\(fensterZu\); \}/.test(zu), "‹ schließt auch Fenster ohne eigenen Eintrag");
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
  ["teile", teile, 'd.id = "magHeftAnsicht"; d.dataset.vollfenster = "";'],
  ["app.js", app, 's.dataset.vollfenster = ""; s._zu = FILM_ZU;'], ["app.js", app, 'f.id = "dwFenster"; f.dataset.vollfenster = "dwZurueck";']]) assert.ok(text.includes(muster), `${wo}: Vollfenster markiert – ${muster}`);
// bewusst ohne Zurück-Schließen: App-PIN/Sichtschutz (Zurück darf nicht entsperren)
assert.ok(!/d\.id = "lsSperre";[^\n]*vollfenster/.test(app), "Sichtschutz/PIN bleibt bei Zurück zu");
assert.ok(/document\.querySelectorAll\("\[data-vollfenster\]"\)\.forEach\(\(b\) => new MutationObserver\(fvPlanen\)/.test(fv), "Vollfenster öffnen/schließen wird beobachtet");
assert.ok(/const offen = !!document\.querySelector\(FENSTER_ZURUECK\);/.test(fv), "Verlauf: Vollfenster bekommt eigenen Eintrag");
assert.ok(/const offen = \[\.\.\.document\.querySelectorAll\(FENSTER_ZURUECK\)\];\n  if \(offen\.length && VERLAUF\.state\)/.test(pop), "Zurück-Taste schließt auch Vollfenster");
assert.ok(/document\.querySelectorAll\(FENSTER_ZURUECK\)\.forEach\(fensterZu\); FV\.zurueck = true;/.test(zu), "‹ schließt auch Vollfenster");
assert.ok(/const FENSTER_OFFEN = "[^"]*\[data-vollfenster\]:not\(\.versteckt\)/.test(app), "automatische Hinweise warten auch bei offener Vorschau");
// 4.104.0 KC-CLUB-ZURUECK-AUSSTIEG: gesperrtes neues Fenster → nie mehr die App im selben Fenster ersetzen
assert.ok(/function extOeffnen\(url, name\) \{ const w = window\.open\(url, "_blank"\); if \(w\) w\.opener = null; else anlageLinkZeigen\(url, name \|\| "Datei"\); \}/.test(app), "extOeffnen: Knopf „Jetzt öffnen“ statt die App zu verlassen");
assert.ok(!/else location\.href = url;/.test(app), "kein Rückfall „im selben Fenster“");
// Archiv: Ordner mit Tiefe, ‹ geht im Verlauf zurück
assert.ok(/history\.pushState\(\{ v: "archiv", id, tiefe: \(history\.state\?\.tiefe \|\| 1\) \+ 1 \}/.test(app), "Archiv-Ordner mit Tiefe");
assert.ok(/AR\.ordner = null; arZeigen\(\); \} return; \}\n  zurueck\("start"\);/.test(app), "‹ im Archiv geht zurück statt neuen Eintrag anzulegen");
console.log("fenster-verlauf: ok");
