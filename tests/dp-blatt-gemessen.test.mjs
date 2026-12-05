// 4.16.0 KC-CLUB-DP-BLATT-GEMESSEN / -GANZ-SICHTBAR / KC-CLUB-DP-EIN-TAG (Fund Hansi 05.12.2026 „Samstag auf eigene Seite – im PDF verschoben“): Vertrag, offline.
// Der Browser-Test tests/dp-blatt-gemessen.browser.mjs prüft das Ergebnis im echten Druck; hier: die Bausteine, die es tragen.
// Aufruf: node tests/dp-blatt-gemessen.test.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
import { programmText } from "./programm.mjs";
const app = programmText();
const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");

// 1. Dienstplan-Blatt ohne flex-Streckung, Fußzeile fest unten (nur Tagesblätter)
assert.ok(!/#druck \.dpd\.plan \.dpd-blatt \{ display: flex/.test(html), "Dienstplan-Blatt darf keine flex-Spalte mehr sein (Tabelle wird im Druck sonst kleiner als ihre Zeilen)");
assert.ok(!/\.dpd\.plan \.dpd-blatt > \.dpd-raster \{ flex: 1/.test(html), "Tabelle darf nicht per flex auf die Blatthöhe gezogen werden");
assert.ok(/#druck \.dpd\.plan \.dpd-blatt:has\(> \.dpd-raster\) > \.dpd-fuss \{ position: absolute;[^}]*bottom: 7mm/.test(html), "Fußzeile fest unten im Tagesblatt");
// 2. gleiche Kästchenmaße in Druck, Messrahmen, PDF und iPhone-Teilen
assert.ok(/#druck \.dpd \*, #druck \.dpd \*::before, #druck \.dpd \*::after \{ box-sizing: border-box; \}/.test(html), "box-sizing für #druck .dpd fehlt");
// 3. Einpassen misst im echten Layout, füllt über --zh, verkleinert Übersichtsblätter, lässt zu lange weiterlaufen
const ein = app.slice(app.indexOf("function dpdBlaetterEinpassen("), app.indexOf("async function dpdEinpassenImRahmen("));
assert.ok(ein.length > 500, "dpdBlaetterEinpassen fehlt");
assert.ok(!/style\.display = "block"/.test(ein), "Messung darf nicht auf display:block umschalten (misst sonst anders als der Druck)");
assert.ok(/querySelectorAll\("tr"\)/.test(ein), "jede Tabellenzeile muss mitgemessen werden");
assert.ok(/DPD_ZH_MAX/.test(ein) && /zh \+ DPD_ZH_SCHRITT <= DPD_ZH_MAX/.test(ein), "Blatt wird gemessen über --zh gefüllt");
assert.ok(/transform = z < 1 \? `scale\(/.test(ein) && !/style\.zoom/.test(ein), "Übersichtsblätter mit transform: scale verkleinern (nicht zoom)");
assert.ok(/classList\.add\("dpd-lang"\)/.test(ein) && /#druck \.dpd-blatt\.dpd-lang \{ height: auto; min-height: 210mm; overflow: visible; \}/.test(html), "zu lange Blätter laufen weiter statt abgeschnitten");
// 4. Nur einen Tag drucken
const wahl = app.slice(app.indexOf("function dpdBreitWahl("), app.indexOf("async function dpdFreiZeigen("));
assert.ok(/id="dpdTag"/.test(wahl) && /type="date"/.test(wahl), "Auswahl „Nur einen Tag drucken“ (Datum) fehlt");
const bau = app.slice(app.indexOf("async function dpdBauen("), app.indexOf("function dpdBlaetterEinpassen("));
assert.ok(/nurTag && !d\.tage\.some\(\(t\) => t\.d === nurTag\)/.test(bau), "Datum ohne Markttag muss abgefangen werden");
assert.ok(/for \(const t of tage\.filter\(nurDer\)\)/.test(bau), "nur der gewählte Tag kommt auf die Blätter");
assert.ok(/html = \(nurTag \? "" :/.test(bau) && /\+ \(nurTag \? "" : \(art === "wunsch"/.test(bau), "bei einem Tag keine Übersichts-/Auswertungsblätter");
// 5. Browser-Test läuft in der CI
assert.ok(fs.readFileSync(new URL("../.github/workflows/tests.yml", import.meta.url), "utf8").includes("node tests/dp-blatt-gemessen.browser.mjs"), "Browser-Test nicht in der CI");
console.log("dp-blatt-gemessen: Vertrag ✓");
