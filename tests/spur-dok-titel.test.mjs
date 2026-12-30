// KC-CLUB-SPUR-DOK-TITEL (Wunsch Hansi 30.12.2026: „Welches Dokument hat Willfried sich angesehen?“ – in „Wege der Mitglieder“ stand nur
// „Dokument gelesen“). Statische Prüfung (offline).
import fs from "node:fs";
import assert from "node:assert/strict";
import { programmText } from "./programm.mjs";
const app = programmText(), srv = fs.readFileSync(new URL("../supabase/functions/kc-club/index.ts", import.meta.url), "utf8");

// App: nur die Kennung geht mit, nie der Titel; Chat-Anlagen und Tipp-Blätter (keine reine Kennung) bleiben ohne
const z = /DOKA\.spur = (\/\^anl:[^\n]*?\/i)\.test\(String\(d\.id\)\) \|\| DOKUMENTE\.some\(\(x\) => x\.id === d\.id\) \? String\(d\.id\) : "";\n\s*zeige\("dokansicht", ausHistorie\);/.exec(app);
assert.ok(z, "die Kennung wird vor dem Anzeigen gemerkt");
const re = new Function("return " + z[1])();
assert.ok(re.test("anl:0a1b2c3d-1111-2222-3333-444455556666") && !re.test("anl:Mein Dokument") && !re.test("tipp:https://x"), "nur anl: + Kennung");
assert.ok(/spur\(v, v === "dokansicht" \? DOKA\.spur \|\| undefined : undefined\);/.test(app), "der Schritt „Dokument gelesen“ trägt die Kennung");
assert.ok(/if \(w === "dokansicht"\) \{ const d = DOKUMENTE\.find\(\(x\) => x\.id === k\); return d \? `„\$\{d\.t\}“` : ""; \}/.test(app), "Dokumente der App nennt die App selbst; Unbekanntes bleibt leer");

// Server: die Kennung ist erlaubt; der Titel kommt nur für Club-Ordner oder vom Admin selbst geschickte Dokumente
const kennung = new Function("return " + /const SPUR_KENNUNG = (\/[^\n]*?\/);/.exec(srv)[1])();
assert.ok(kennung.test("anl:0a1b2c3d-1111-2222-3333-444455556666"), "„anl:<Kennung>“ wird angenommen");
const s = srv.slice(srv.indexOf("// KC-CLUB-SPUR-DOK-TITEL"), srv.indexOf('case "spur_uebersicht"'));
assert.ok(/from\("kc_club_archiv_dokumente"\)\.select\("attachment_id,titel,hochgeladen_von,ordner_id"\)\.in\("attachment_id", dokIds\)/.test(s), "Titel aus dem Archiv");
assert.ok(/return club \|\| d\.hochgeladen_von === ich\.person_id \? `„\$\{String\(d\.titel \|\| "ohne Titel"\)\.slice\(0, 80\)\}“` : "🔒 \(eigenes Dokument aus dem Archiv\)";/.test(s), "eigene Dokumente der Mitglieder bleiben ohne Titel");
assert.ok(/x\.w === "dokansicht" && \/\^anl:\/\.test\(x\.mit\) \? dokName\(x\.mit\) : null/.test(s), "als „mit“ in der Liste");
assert.ok(/\|\| \/\^anl:\/\.test\(String\(x\[2\]\)\) \? "" : String\(x\[2\]\);/.test(srv), "„Was nutzt jeder?“ zählt weiter nur „Dokument gelesen“");
console.log("spur-dok-titel: ok");
