// KC-CLUB-ADVENT-LETZTE (Hansi 14.12.2026: „Hier die letzten Süßigkeiten für die 3 fehlenden Tage“): 16., 18., 22. mit Foto, Name und Meldeknopf.
// Aufruf: node tests/advent-letzte.test.mjs
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
const app = readFileSync(new URL("../app.js", import.meta.url), "utf8"), srv = readFileSync(new URL("../supabase/functions/kc-club/index.ts", import.meta.url), "utf8");
for (const [tag, name, foto] of [[16, "Karamellkeks", "suess-karamellkeks"], [18, "Kokos-Praline", "suess-kokos-praline"], [22, "Toffee-Küsschen", "suess-kuesschen-toffee"]]) {
  const z = app.split("\n").find((x) => x.trim().startsWith(`s${tag}: {`)) || "";
  assert.ok(z.includes(`name: "${name}"`) && z.includes(`foto: "advent/${foto}.webp"`) && !z.includes("folgt"), `App Türchen ${tag}: ${name} mit Foto, ohne Platzhalter`);
  assert.ok(existsSync(new URL(`../advent/${foto}.webp`, import.meta.url)), `Foto ${foto}`);
  assert.ok(srv.includes(`${tag}: "${name}"`), `Server Türchen ${tag}: ${name}`);
}
assert.ok(!/for \(const t of \[16, 18, 22\]\) AK_PREISE/.test(app), "keine Platzhalter mehr für 16./18./22.");
console.log("advent-letzte: ok");
