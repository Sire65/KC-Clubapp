import { seiteText } from "./seite.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const read = (f) => fs.readFileSync(fileURLToPath(new URL("../" + f, import.meta.url)), "utf8");
const style = read("magazin/premium.css");
const index = seiteText();
const worker = read("sw.js");
const magazin = read("teile/magazin.js");

test("Premium-Stylesheet ist in der App eingebunden und fuer Offline-Erststart vorgeladen", () => {
  assert.match(index, /<link rel="stylesheet" href="magazin\/premium\.css">/);
  assert.match(worker, /const DATEIEN = \[[^\n]+"magazin\/premium\.css"/);
  assert.equal((index.match(/href="magazin\/premium\.css"/g) || []).length, 1);
});

test("Editorial-Komponenten fuer Cover, Rubriken, Rezepte, Bilder und Roman", () => {
  for (const selector of [
    ".mag-titel:not(.wm-titel)", ".mag-schlagzeilen", ".mag-inhalt",
    ".mag-rezept", ".mag-fakten", ".mag-fotos", ".mag-roman",
    ".mag-roman-bild", ".mag-h", ".mag-kasten",
  ]) assert.ok(style.includes(selector), "Fehlt im Premium-CSS: " + selector);
  assert.match(style, /@media \(max-width: 520px\)/);
  assert.match(style, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(style, /@media print/);
});

test("Weihnachtsmarkt-Prospekt bleibt gruen und unveraendert im Look", () => {
  assert.match(style, /\.mag-titel:not\(\.wm-titel\)/);
  // Weihnachtsmarkt-Prospekt: keine eigenen Regeln (eine Nachbildung wich in Schrift/Zeilenhöhe ab) – nur Ausschlüsse :not(.wm-seite)/:not(.wm-titel)
  assert.doesNotMatch(style.replace(/\/\*[\s\S]*?\*\//g, ""), /(^|[\s,}])\.wm-(seite|titel)\b(?!\))/m, "keine Regeln, die den Weihnachtsmarkt-Prospekt gestalten");
  assert.doesNotMatch(style, /@import\s+url\(/);
});

test("Magazinlogik fuer Blättern, Roman, Archiv und A5-Druck bleibt vorhanden", () => {
  for (const name of [
    "magStart(", "magSeiten(", "magRomanHtml(", "magArchiv(",
    "magHeftSeiten(", "magHeftPdf(", "magErschienen(",
  ]) assert.ok(magazin.includes(name), name + " fehlt");
  // Die grafische Aufwertung greift ausschliesslich in CSS/HTML-Kopfleiste ein,
  // nicht in die Manuskriptdatei oder die zeitgesteuerte Veröffentlichung.
  assert.match(magazin, /2027-01-01/);
  assert.match(magazin, /2027-12-01/);
});

test("CSS-Syntax: geschlossene Blockklammern ausserhalb von Kommentaren und Strings", () => {
  let level = 0, inComment = false, quote = null;
  for (let i = 0; i < style.length; i++) {
    const ch = style[i], next = style[i + 1];
    if (inComment) { if (ch === "*" && next === "/") { inComment = false; i++; } continue; }
    if (quote) { if (ch === "\\") i++; else if (ch === quote) quote = null; continue; }
    if (ch === "/" && next === "*") { inComment = true; i++; continue; }
    if (ch === "'" || ch === '"') { quote = ch; continue; }
    if (ch === "{") level++;
    if (ch === "}") { level--; assert.ok(level >= 0, "Unerwartete schliessende Klammer an Zeichen " + i); }
  }
  assert.equal(level, 0, "Nicht geschlossene CSS-Blöcke");
  assert.equal(inComment, false, "Unbeendeter CSS-Kommentar");
  assert.equal(quote, null, "Unbeendeter CSS-String");
});

test("KC-CLUB-MAGAZIN-TITEL-HELL: Titelblatt und Rückseite weiß mit Weinrot und Gold (Tinte sparen), Rückseite mit Kochmütze und „since 1991“", () => {
  const t0 = magazin.indexOf('register: "Titel", titel: "", html: `<div class="mag-titel">'), titel = magazin.slice(t0, magazin.indexOf("register: \"Vorwort\"", t0));
  assert.match(titel, /kc-kochmuetze-weinrot\.webp/, "weinrote Kochmütze auf dem Titel");
  assert.match(titel, /class="mag-ueber">Köcheclub Werne</);
  assert.match(titel, /class="mag-motto">Genuss · Handwerk · Geschichten · Gemeinschaft</);
  const basis = index.slice(index.indexOf("KC-CLUB-MAGAZIN-TITEL-HELL"), index.indexOf(".mag-motto {", index.indexOf("KC-CLUB-MAGAZIN-TITEL-HELL")));
  assert.match(basis, /\.mag-titel:not\(\.wm-titel\) \{[^}]*background: #fff/, "Titel im Druck weiß");
  assert.match(basis, /::before \{[^}]*border: 1\.5px solid #c9a44c/, "Goldrahmen");
  const bild = style.slice(style.indexOf("/* 2. Aufmacher"), style.indexOf("/* 3. Inhaltsverzeichnis"));
  assert.doesNotMatch(bild, /linear-gradient\(156deg|#2e1019|#54131f/, "kein dunkles Weinrot mehr auf dem Bildschirm-Titel");
  assert.match(bild, /background: var\(--mag-paper\)/);
  assert.match(magazin, /\.rueck \{ position: relative;[^\n]*background: #fff;/, "Rückseite weiß");
  assert.match(magazin, /ruecken = await magDatenUrl\("kc-kochmuetze-weinrot\.webp"\)/);
  assert.match(magazin, /<div class="rueck">[\s\S]{0,600}since 1991/, "„since 1991“ auf der Rückseite");
  assert.match(worker, /"kc-kochmuetze-weinrot\.webp"/, "weinrote Mütze im Offline-Speicher");
  assert.ok(fs.existsSync(fileURLToPath(new URL("../kc-kochmuetze-weinrot.webp", import.meta.url))));
});
