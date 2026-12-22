// 4.116.0 KC-CLUB-VERANSTALTUNG-ZUSAGE (Hansi 22.12.2026: „Nachbesprechung ist ein Stadtmarketing-Termin für alle Marktbeschicker. Clubtreffen ist ein
// interner Termin nur für Clubmitglieder“ → Veranstaltung mit Schalter „Zu- und Absage erfragen“). Aufruf: node tests/veranstaltung-zusage.test.mjs (offline)
import fs from "node:fs";
import assert from "node:assert/strict";
const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const app = lies("app.js"), srv = lies("supabase/functions/kc-club/index.ts"), mig = lies("supabase/migrations/20261222_kc_club_veranstaltung_zusage.sql");
// Datenbank: eine Spalte, Standard aus, RLS bleibt an
assert.ok(mig.includes("alter table public.kc_club_treffen add column if not exists zusage_erfragen boolean not null default false;") && mig.includes("alter table public.kc_club_treffen enable row level security;"));
assert.ok(!/disable row level security/i.test(mig) && /Rückweg: alter table public\.kc_club_treffen drop column if exists zusage_erfragen;/.test(mig));
// Server: nur Veranstaltungen können es haben; geht an die App; Einladung bittet dann um Antwort
assert.ok(srv.includes('zusage_erfragen: p.art === "veranstaltung" && !!p.zusage_erfragen };'), "speichern");
assert.ok(srv.includes('zusageErfragen: t.art === "veranstaltung" && !!t.zusage_erfragen,'), "an die App");
const tt = srv.slice(srv.indexOf("function treffenText("), srv.indexOf("\n}\n", srv.indexOf("function treffenText(")));
assert.ok(tt.includes("const zu = !va || !!t.zusage_erfragen;") && tt.includes('!zu ? "" : ". Bitte in der App zu- oder absagen."') && tt.includes("!zu ? `Alle Termine in der Köcheclub-App"), "Einladungstext");
const js = tt.replace("(t: any, gastgeber: string, anlass: \"neu\" | \"geaendert\" | \"abgesagt\")", "(t, gastgeber, anlass)") + "\n}";
const gl = new Function("APP_URL", "wann", js + "\nreturn treffenText;")("https://x/", (b) => b);
assert.match(gl({ art: "veranstaltung", zusage_erfragen: true, titel: "N", beginn: "B", ort: "O" }, "", "neu").kurz, /Bitte in der App zu- oder absagen/);
assert.doesNotMatch(gl({ art: "veranstaltung", titel: "N", beginn: "B", ort: "O" }, "", "neu").kurz, /zu- oder absagen/, "ohne Schalter wie bisher");
assert.doesNotMatch(gl({ art: "veranstaltung", zusage_erfragen: true, titel: "N", beginn: "B" }, "", "neu").text, /Köcheclub-Treffen/, "kein „Köcheclub-Treffen“");
// Antworten speichert der Server für jeden Termin (keine Sperre nach Art); Sitzungs-Abfragen (nächstes Clubtreffen, Erinnerung, Protokoll) bleiben art = 'treffen'
assert.ok(!/case "treffen_antwort": \{[^]{0,600}art/.test(srv));
assert.ok(srv.includes('nurNaechstes ? q.gte("beginn", new Date(Date.now() - 3 * 3600000).toISOString()).eq("status", "geplant").eq("art", "treffen").limit(1)'), "nächstes Clubtreffen nur Sitzungen");
// App: Karte, Kachel, Druckliste und Formular
assert.ok(app.includes("const zu = !va || !!t.zusageErfragen;") && app.includes("${offen && zu ? `<div class=\"antworten\">") && app.includes("${!zu ? \"\" : `<div class=\"namen\">"), "Karte: Knöpfe und Namen");
assert.ok(app.includes("zu = !va || !!t.zusageErfragen; // 4.116.0") && app.includes("const meine = !zu || ab || !offen ?") && app.includes("${zu && !ab ? `<span class=\"mk-unter\">✅ ${t.ja}"), "Terminkachel");
assert.ok(app.includes('va = t.art === "veranstaltung" && !t.zusageErfragen; // 4.116.0'), "Teilnehmerliste");
assert.ok(app.includes('id="tfZusageZeile"') && app.includes('id="tfZusage" ${t?.zusageErfragen ? "checked" : ""}') && app.includes('$("tfZusageZeile")?.classList.toggle("versteckt", art !== "veranstaltung");'), "Schalter nur bei Veranstaltungen");
assert.ok(app.includes('zusage_erfragen: art === "veranstaltung" && !!$("tfZusage")?.checked,') && app.includes("zusageErfragen: !!t.zusageErfragen, link:"), "Speichern und Ändern");
// Mitfahrt bei Veranstaltungen weiter ohne Zusage möglich
assert.ok(app.includes('mitfahrtBlock("treffen", t.id, t.mitfahrten || [], offen, t.mitfahrtSuche || [], va || t.meine === "ja")'));
console.log("veranstaltung-zusage: ok");
