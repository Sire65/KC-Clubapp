// 4.75.0 KC-CLUB-SPRUNGKNOPF-KONTRAST (Fund Hansi 17.12.2026): Sprungknöpfe in Nachrichten mit festen, kontrastreichen Farben.
// Aufruf: node tests/sprungknopf-kontrast.test.mjs (offline)
import { seiteText } from "./seite.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
const h = seiteText(), a = fs.readFileSync("app.js", "utf8");
const m = h.match(/\.na-sprung, \.na-sprung:visited \{ background: (#[0-9a-f]{3,6}); color: (#[0-9a-f]{6});/);
assert.ok(m, "feste Farben für .na-sprung");
const lum = (hex) => { if (hex.length === 4) hex = "#" + [...hex.slice(1)].map((c) => c + c).join(""); const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const [l1, l2] = [lum(m[1]), lum(m[2])].sort((x, y) => y - x), k = (l1 + 0.05) / (l2 + 0.05);
assert.ok(k >= 7, "Kontrast mindestens 7:1 (WCAG AAA), ist " + k.toFixed(1));
assert.ok(/class="knopf klein na-sprung"/.test(a), "Sprungknopf nutzt die Klasse");
console.log("sprungknopf-kontrast: ok (" + k.toFixed(1) + ":1)");
