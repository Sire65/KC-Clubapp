// 3.63.0 KC-CLUB-ADVENTSGRUSS (Wunsch Hansi 29.11.2026): an den 4 Adventssonntagen beim ersten Start einmal ein Gruß. Aufruf: node tests/adventsgruss.test.mjs
import assert from "node:assert/strict";
import { programmText } from "./programm.mjs";

const app = programmText();
const stueck = (name) => { const a = app.indexOf(`function ${name}(`); assert.ok(a >= 0, name); return app.slice(a, app.indexOf("\n}\n", a) + 2); };
const adventSonntag = new Function(stueck("agAdvent") + "\n" + app.slice(app.indexOf("function adventSonntag("), app.indexOf("\n", app.indexOf("function adventSonntag("))) + "\nreturn adventSonntag;")();
const t = (s) => new Date(s + "T10:00:00");
assert.equal(adventSonntag(t("2026-11-29")), 1, "29.11.2026 = 1. Advent");
assert.equal(adventSonntag(t("2026-11-30")), 0, "Montag danach: kein Gruß");
assert.equal(adventSonntag(t("2026-12-06")), 2);
assert.equal(adventSonntag(t("2026-12-13")), 3);
assert.equal(adventSonntag(t("2026-12-20")), 4);
assert.equal(adventSonntag(t("2026-12-27")), 0, "nach Heiligabend nichts");
assert.equal(adventSonntag(t("2026-11-22")), 0, "Totensonntag: noch kein Advent");
assert.equal(adventSonntag(t("2027-11-28")), 1, "2027: 1. Advent am 28.11.");
// einmal je Sonntag und Gerät, wartet auf freie Startseite, kein Server
const g = stueck("adventGrussPruefen");
assert.ok(/localStorage\.getItem\("kc_club_advent_gruss"\) === tag\) return;/.test(g) && /localStorage\.setItem\("kc_club_advent_gruss", tag\)/.test(g), "einmal je Advent und Gerät");
assert.ok(/aktuelleAnsicht !== "start"\) \{ ADV_GRUSS\.offen = true; if \(\+\+ADV_GRUSS\.versuche < 100\) setTimeout\(adventGrussPruefen, 3000\); return; \}/.test(g), "wartet auf freie Startseite");
assert.ok(!/api\(/.test(g), "kein Server-Aufruf");
assert.ok(g.includes("wir wünschen dir einen schönen ${n}. Advent") && g.includes("wir wünschen dir eine schöne ${n}. Adventswoche"), "Text wie gewünscht");
// 3.64.0 KC-CLUB-ADVENTSWOCHE: Sonntag = Advent, Mo–Sa = Adventswoche, gleicher Merker (ein Gruß je Woche)
assert.ok(/const n = agAdvent\(\), sonntag = n && adventSonntag\(\) === n; if \(!n \|\| !ICH\) return;/.test(g), "jeden Tag der Adventswoche, Sonntag eigener Text");
assert.ok(/const tag = `\$\{new Date\(\)\.getFullYear\(\)\}-\$\{n\}`;/.test(g), "ein Merker je Adventswoche");
assert.ok(app.includes("setTimeout(adventGrussPruefen, 7000); /* 3.63.0 KC-CLUB-ADVENTSGRUSS */"), "beim Start eingehängt");
assert.ok(app.includes('if (v === "start") try { if (ADV_GRUSS.offen) { ADV_GRUSS.versuche = 0; setTimeout(adventGrussPruefen, 1500); } } catch (e) { stillFehler(e); }') && /ADV_GRUSS\.offen = true;/.test(g), "Gruß beim Zurückkommen auf die Startseite nachholen");
console.log("adventsgruss: ok");
