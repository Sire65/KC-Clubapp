// KC-CLUB-TA-AENDERN (12.11.2026): Terminanfrage ändern/ergänzen und Angefragten Bescheid geben
import fs from "node:fs";
import assert from "node:assert/strict";
import { programmText } from "./programm.mjs";
const app = programmText(), server = fs.readFileSync(new URL("../supabase/functions/kc-club/index.ts", import.meta.url), "utf8");
const c = server.slice(server.indexOf('case "terminanfrage_aendern"'), server.indexOf("// ----- KC-CLUB-STANDORT (0.92.0) -----"));
assert.ok(c.length > 500, "Server-Aktion terminanfrage_aendern da");
// KC-CLUB-TA-AENDERN-ALLES (29.11.2026, Antwort Hansi F2): wer angefragt hat oder der Admin
assert.match(c, /const alsAdmin = a\.erstellt_von !== ich\.person_id;\s*if \(alsAdmin && !ich\.admin\) throw new Fehler\("Ändern kann, wer angefragt hat, oder der Admin\.", 403\);/, "Anfragender oder Admin");
assert.match(c, /if \(a\.status === "abgesagt"\)/, "nicht bei Absage");
// KC-CLUB-TA-AENDERN-ALLES: jetzt auch Zeit und Frist (Wunsch Hansi 29.11.2026 „Nicht neu erstellen, sondern alles ändern“)
assert.match(c, /const werte: Record<string, unknown> = \{ anlass, ort, notiz, beginn, ende, frist, erinnerung_min: erinnerungMin, geaendert_am: stand \};/, "alle Felder");
assert.match(c, /filter\(\(e: any\) => zeitNeu \|\| e\.antwort !== "nein"\)/, "Bescheid nicht an die, die abgelehnt haben – außer bei neuer Zeit");
assert.match(c, /if \(p\.informieren !== false\)/, "Bescheid abwählbar");
assert.match(c, /Neu dazugekommen:/, "neue Zeilen im Bescheid");
assert.match(c, /protokoll\(ich\.person_id, "terminanfrage_geaendert", \{ anfrage: a\.id, neue_zeilen: neu\.length, informiert: empfaenger, versand, zeit: zeitNeu, ort: ortNeu, text: textNeu,/, "Protokoll ohne Inhalt");
assert.ok(!/notiz_(alt|neu)|anlass_(alt|neu)/.test(c), "Anlass/Notiz nicht im Protokoll");
// neue Zeilen erkennen
const z = /const zeilen = (\(t: string \| null\) => [^;]+);/.exec(c); assert.ok(z);
const zeilen = new Function("return " + z[1].replace(": string | null", ""))();
const alt = new Set(zeilen("1. A\n- B\n")), neu = zeilen("1. A\n- B\n- Neuer Finger-Barcode-Reader\n- Seltene Nutzung").filter((x) => !alt.has(x));
assert.deepEqual(neu, ["- Neuer Finger-Barcode-Reader", "- Seltene Nutzung"]);
// App
assert.match(app, /\$\{\(a\.vonMir \|\| ICH\?\.admin\) && !ab \? `<div class="knoepfe">\$\{a\.spiel \? "" : `<button class="knopf klein" onclick="taAendern\('\$\{a\.id\}'\)">✏️ Ändern/, "Knopf bei eigener Anfrage oder Admin, nicht bei Partie");
assert.match(app, /api\("terminanfrage_aendern", \{ id, \.\.\.w, informieren: !!info\?\.checked, hinweis: /);
assert.match(app, /Bescheid geben<\/label>/);
assert.match(app, /✏️ ergänzt am /);
console.log("ta-aendern: ok");
