// KC-CLUB-SILVESTER-SCHOENER (Hansi 31.12.2026: „Die Disco an Silvester und das Feuerwerk sieht nicht gut aus. Die Spiegelkugel und Spot sollen tiefer
// und besser zu sehen sein. Und erst ab 16.00 Uhr aktivieren. Das Feuerwerk muss besser sein und auch in der Mitte, nicht nur am Rand“ + „evtl. noch
// einen kurzen Laser-Effekt“). Statische Prüfung (offline).
import fs from "node:fs";
import assert from "node:assert/strict";
import { programmText } from "./programm.mjs";
const lies = (d) => fs.readFileSync(new URL("../" + d, import.meta.url), "utf8");
const app = programmText(), sz = lies("teile/szenen.js"), css = lies("gestaltung.css");

// Disco zu Silvester: am 31.12. erst ab 16 Uhr deutscher Zeit, der 1.1. ganztags
assert.ok(/DISCO_SILVESTER_AB = 16/.test(app), "ab 16 Uhr");
assert.ok(/if \(jahreszeitArt\(d\) === "silvester"\) return HW_TAG\.format\(d\)\.slice\(5\) === "12-31" && berlinStunde\(d\) >= DISCO_SILVESTER_AB;/.test(app), "Disco nur am 31.12. ab 16 Uhr (KC-CLUB-NEUJAHR-WINTER: am 1.1. nicht mehr)");
// Kugel im Kopf tiefer und größer, mit Lichthof und Spots schon beim Tanzen; Bühne („Nur Musik hören“) bleibt bei der alten Lage
assert.ok(/function discoMalen\(c, D, w, h, k, T, a = 1, o = \{\}\)/.test(sz) && /ky = o\.kugelY \?\? 14 \* k, kr = o\.kugelR \?\? 10 \* k/.test(sz), "Lage und Größe einstellbar, Standard wie bisher oben");
assert.ok(/discoMalen\(c, F\.ds, JZB\.w, JZB\.h, JZB\.k, JZB\.T, 1, \{ kugelY: JZB\.h \* \.24, kugelR: 18 \* JZB\.k \}\)/.test(sz), "im Kopf tiefer und größer");
assert.ok(/discoMalen\(c, DISCO_B\.D, w, h, k, DISCO_B\.T\);/.test(sz), "Bühne unverändert");
assert.ok(/createRadialGradient\(kx, ky, kr \* \.6, kx, ky, kr \* 2\.4\)/.test(sz) && /if \(tanz && !strobo\) \{ c\.save\(\); c\.globalCompositeOperation = "lighter"; \/\/ Spots/.test(sz), "Lichthof + Spots");
// Laser: zwei kurze Einsätze je Lauf
const laser = new Function(sz.match(/const DISCO_LASER = [^;]+;/)[0] + " return DISCO_LASER;")();
assert.ok(laser.length === 2 && laser.every(([a, b]) => b - a === 5 && a > 4 && b < 38), "zweimal 5 Sekunden, während getanzt wird und vor dem Nebel");
assert.ok(/for \(const \[von, bis\] of DISCO_LASER\) \{ if \(t < von \|\| t > bis\) continue;/.test(sz), "Laser nur in seinen Zeiten");
// Feuerwerk: eigene Fläche über dem Kopf, Tippen geht hindurch, Raketen abwechselnd Mitte und Seiten, hört auf, wenn die Schicht weg ist
const f = app.slice(app.indexOf("function jzFeuerwerk(h)"), app.indexOf("function jahreszeitUmschalten("));
assert.ok(/\.hero > \.jz-fw \{[^}]*pointer-events: none;[^}]*z-index: 6;/.test(css), "über den Karten, Tippen geht hindurch");
assert.ok(/const mitte = n\+\+ % 2 === 0, x = xFest \?\? w \* \(mitte \? \.3 \+ Math\.random\(\) \* \.4 :/.test(f), "jede zweite Rakete in der Mitte");
assert.ok(/if \(!cv\.isConnected\) return;/.test(f) && /if \(document\.hidden \|\| aktuelleAnsicht !== "start" \|\| jetzt - letzt < 32\) return;/.test(f), "läuft nur, solange der Kopf zu sehen ist; höchstens ~30 Bilder/Sek.");
assert.ok(/grenze = \(\) => \(gross \? 700 : 320\) \* \(sparsam \? \.5 : 1\)/.test(f) && /funken\.length < grenze\(\)/.test(f), "Obergrenze für Funken, auf langsamen Geräten die Hälfte");
assert.ok(/h\.querySelector\("\.jz-fw"\)\?\.remove\(\);/.test(app) && /if \(art === "silvester"\) try \{ if \(jzFeuerwerk\(h\)\) s\.remove\(\); \}/.test(app), "wird mit der Schicht weggeräumt; Emoji nur noch als Ersatz");
// KC-CLUB-DISCO-STROBO (Hansi 31.12.2026: „nur kurz, nicht zu oft, nicht zusammen mit Laser“ → „vor Nebel, Schalter an, trotzdem laufen“)
{
  const von = sz.indexOf("const DISCO_STROBO = "), bis = sz.indexOf("function discoStroboZeit");
  const S = new Function(sz.slice(von, bis).replace(/const discoStroboAn[^\n]*\n/, "") + " return { discoStrobo, DISCO_STROBO, DISCO_STROBO_HZ, DISCO_STROBO_HELL, DISCO_STROBO_DUNKEL };")();
  const nebel = new Function("return " + sz.match(/DISCO_NEBEL = (\[[^\]]+\])/)[1])();
  assert.deepEqual(S.DISCO_STROBO, [41, 44], "einmal je Lauf, 3 Sekunden (nachgebessert: kam mit 2 Sekunden nicht zur Geltung)");
  assert.ok(laser.every(([a, b]) => b <= S.DISCO_STROBO[0] || a >= S.DISCO_STROBO[1]), "nie zusammen mit dem Laser");
  assert.ok(S.DISCO_STROBO[0] >= nebel[0] + 2 && S.DISCO_STROBO[1] <= nebel[1], "im Nebel (Hansi: „sollte kommen, wenn der Nebel da ist“)");
  assert.ok(sz.indexOf("const sb = discoStroboAn()") > sz.indexOf("if (dicht > .55)"), "Blitz liegt über dem Nebel");
  assert.ok(/const discoNebelOrt = \(w, h, k\) => \(\{ x: w \* \.04 \+ Math\.min\(70 \* k, w \* \.2\) \+ 6 \* k/.test(sz) && /const m = discoNebelOrt\(w, h, k\); Object\.assign\(n, \{ an: true, x: m\.x \+ 30 \* k/.test(sz) && /vx: \(26 \+ Math\.random\(\) \* 26\) \* k/.test(sz), "Nebel kommt aus der Maschine rechts neben dem DJ und zieht nach rechts");
  assert.ok(S.DISCO_STROBO_HZ <= 3 && S.DISCO_STROBO_HELL < 1 && S.DISCO_STROBO_DUNKEL >= .8, "höchstens 3 Blitze je Sekunde (die Grenze bleibt), dazwischen fast schwarz");
  let blitze = 0, vorher = 0; for (let t = 0; t < 60; t += .01) { const x = S.discoStrobo(t); if (x > 0 && vorher <= 0) blitze++; vorher = x; if (t < 40.999 || t >= 44.001) assert.equal(x, 0, `außerhalb aus (${t.toFixed(2)})`); }
  assert.equal(blitze, 9, "9 Blitze in 3 Sekunden");
  assert.ok(/if \(tanz && !strobo\) \{ c\.save\(\); c\.globalCompositeOperation = "lighter"; \/\/ Spots/.test(sz) && /tanz \? Tt : 0, solo \? 3 : d\.art/.test(sz), "Spots aus, Tänzer nur von Blitz zu Blitz");
  assert.ok(/const sb = discoStroboAn\(\) \? discoStrobo\(t\) : 0;/.test(sz) && /einst\("discoStrobo", true\)/.test(sz), "Schalter, ab Werk an");
  const html = lies("index.html"); assert.ok(/id="setDiscoStrobo"[^>]*onchange="einstellung\('discoStrobo', this\.checked\)"/.test(html) && /\$\("setDiscoStrobo"\)\.checked = einst\("discoStrobo", true\)/.test(app), "Schalter in den Einstellungen");
}
// KC-CLUB-FEUERWERK-MITTERNACHT (Hansi 31.12.2026: „um 0 Uhr mehr Feuerwerk, unten rechts und links stehende Funkensonnen, bei einigen Raketen mehr
// Leuchtspuren“ → „Ja so bauen. Das große Feuerwerk 10 Minuten“)
{
  const von = app.indexOf("const JZ_FW_GROSS = "), bis = app.indexOf("function jzFwGrossVorschau");
  const merk = new Map(), G = new Function("TZ", "HW_TAG", "localStorage", app.slice(von, bis) + " return { jzFwGrossRest, jzFwNachholen, jzFwGesehen, JZ_FW_GROSS };")(
    "Europe/Berlin", new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }), { getItem: (k) => merk.get(k) ?? null, setItem: (k, v) => merk.set(k, v) });
  const R = (iso) => Math.round(G.jzFwGrossRest(new Date(iso)));
  assert.equal(G.JZ_FW_GROSS.min, 10, "10 Minuten");
  assert.equal(R("2026-12-31T22:59:59Z"), 0, "23:59:59 noch nicht");
  assert.equal(R("2026-12-31T23:00:00Z"), 600, "Punkt 0 Uhr: 10 Minuten");
  assert.equal(R("2026-12-31T23:09:30Z"), 30); assert.equal(R("2026-12-31T23:10:00Z"), 0, "0:10 Uhr vorbei"); assert.equal(R("2027-01-01T11:00:00Z"), 0);
  assert.equal(R("2027-01-01T23:00:00Z"), 0, "am 2.1. um 0 Uhr nicht noch einmal");
  assert.equal(G.jzFwNachholen(new Date("2026-12-31T20:00:00Z")), false, "an Silvester selbst kein Nachholen");
  assert.equal(G.jzFwNachholen(new Date("2027-01-01T09:00:00Z")), true, "am 1.1. beim ersten Öffnen");
  assert.equal(R("2027-01-01T09:00:10Z"), 50, "60 Sekunden");
  assert.equal(G.jzFwNachholen(new Date("2027-01-01T09:05:00Z")), true, "KC-CLUB-FEUERWERK-GESEHEN: solange es nicht wirklich zu sehen war, wird es wieder nachgeholt");
  G.jzFwGesehen(new Date("2027-01-01T09:05:20Z")); G.JZ_FW_GROSS.bis = 0;
  assert.equal(G.jzFwNachholen(new Date("2027-01-01T09:30:00Z")), false, "wirklich gesehen → nicht noch einmal");
  assert.ok(/frei = !!oben && h\.contains\(oben\)/.test(app) && /if \(gross && frei && \(freiSek \+= \.5\) >= JZ_FW_GROSS\.gesehenSek && !gesehen\)/.test(app) && !/kc_club_fw_gross"/.test(app), "gilt erst nach 10 Sekunden freier Sicht als gesehen (nicht, wenn eine Karte darüber liegt)");
  assert.ok(/discoTag\(d\) && !jzFwGrossRest\(d\)/.test(app), "beim großen Feuerwerk keine Disco");
  assert.ok(/if \(gross && !war\) \{[^\n]*for \(let i = 0; i < 5; i\+\+\) start\(w \* \(\.14 \+ i \* \.18\)\);/.test(f), "Auftakt: Salve aus fünf");
  assert.ok(/if \(gross\) spruehen\(dt\);/.test(f) && /for \(const \[sx, neig\] of \[\[w \* \.07, \.16\], \[w \* \.93, -\.16\]\]\)/.test(f), "Funkensonnen unten links und rechts, nur beim großen Feuerwerk");
  assert.ok(/const JZ_FW_REGEN = \{ goldregen: \[[^\]]+\], silberregen: \[[^\]]+\] \};/.test(app) && /if \(regen\) \{ p\.sp\.push\(p\.x, p\.y\); if \(p\.sp\.length > 24\)/.test(f) && /fall = regen \? 150 : 70/.test(f), "KC-CLUB-GOLDREGEN: Gold- und Silberregen mit langen feinen Schweifen, die herabfallen");
  assert.ok(/const JZ_FW_ARTEN = \["goldregen", "silberregen", "goldregen", "silberregen", "komet", "knister"\];/.test(app) && /const art = Math\.random\(\) < \(gross \? \.45 : \.34\) \?/.test(f) && /sp: r\.art \? \[\] : null/.test(f), "etwa jede dritte Rakete mit Leuchtspur");
  assert.ok(/if \(schnitt > 48\) sparsam = true;/.test(f), "Bremse für ältere Handys");
  { const J = new Function("HW_TAG", app.match(/const jzFwJahr = [^\n]*?\};/)[0] + " return jzFwJahr;")(new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }));
    assert.equal(J(new Date("2026-12-31T20:00:00Z")), 2027, "Vorschau an Silvester zeigt schon das neue Jahr"); assert.equal(J(new Date("2026-12-31T23:00:30Z")), 2027, "um 0 Uhr"); assert.equal(J(new Date("2027-01-01T10:00:00Z")), 2027);
    assert.ok(/if \(gross \|\| nurJahr\) \{ const jt = /.test(f) && /c\.strokeText\(text, mx, my\)/.test(f) && /F R O H E S   N E U E S   J A H R/.test(f) && !/drawImage|new Image/.test(f), "KC-CLUB-FEUERWERK-JAHR: Jahreszahl selbst gezeichnet, nur im großen Feuerwerk, kein fremdes Bild"); }
  assert.ok(/const JZ_FW_SONNE = \{ dauer: 6, duesen: 4, dreh: 8\.5, max: 220 \};/.test(app) && /sonnen\.length < \(gross \? 2 : 1\)/.test(f) && /gross \? 5000 \+ Math\.random\(\) \* 4000 : 14000 \+ Math\.random\(\) \* 10000/.test(f) && /dreh\.length < JZ_FW_SONNE\.max \* \(sparsam \? \.5 : 1\)/.test(f), "KC-CLUB-SONNENRAD: drehende Sonne auch im normalen Feuerwerk, mit Obergrenze");
  assert.ok(!/new Audio|AudioContext|\.play\(/.test(f), "kein Ton");
}
// KC-CLUB-NEUJAHR-WINTER (Hansi 1.1.2027: „Schalte das Feuerwerk aus, wenn die Mitglieder es gesehen haben. Blende heute immer mal wieder die 2027 ein.
// Ansonsten wieder normal auf Winterbetrieb“)
{
  const von = app.indexOf("const jzFwSchonGesehen = "), bis = app.indexOf("const jzFwNurJahr = ");
  const merk = new Map(), art = (d) => { const s = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(d).slice(5); return s === "12-31" || s === "01-01" ? "silvester" : "winter"; };
  const W = new Function("HW_TAG", "localStorage", "jahreszeitArt", app.slice(von, bis) + " return { jzAutoArt, jzFwSchonGesehen };")(new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }), { getItem: (k) => merk.get(k) ?? null }, art);
  const neujahr = new Date("2027-01-01T09:00:00Z");
  assert.equal(W.jzAutoArt(neujahr), "silvester", "am 1.1. noch nicht gesehen → Silvesterkopf mit Feuerwerk");
  merk.set("kc_club_fw_gesehen", "2027");
  assert.equal(W.jzAutoArt(neujahr), "winter", "gesehen → Winter");
  assert.equal(W.jzAutoArt(new Date("2026-12-31T15:00:00Z")), "silvester", "an Silvester bleibt es Silvester"); assert.equal(W.jzAutoArt(new Date("2027-01-02T09:00:00Z")), "winter");
  assert.ok(/jzWahl\(\) === "auto" \? jzAutoArt\(d\) : jzWahl\(\)/.test(app) && /const jzFwNurJahr = \(\) => jzNeujahrstag\(\) && \(JZB\.vorschau \|\| jahreszeitAktuell\(\)\) !== "silvester";/.test(app), "Automatik nutzt die Regel; Jahreszahl nur am 1.1. über dem Winterkopf");
  assert.ok(/if \(!nurJahr && jetzt >= naechste\)/.test(f) && /if \(!nurJahr && jetzt >= sonneAb/.test(f) && /if \(!nurJahr && jetzt - grossGeprueft > 500\)/.test(f), "über dem Winterkopf keine Raketen, keine Sonne, kein Nachholen");
  assert.ok(/if \(war && !gross && jzNeujahrstag\(\) && jzFwSchonGesehen\(\)\) setTimeout/.test(f), "nach dem gesehenen Feuerwerk schaltet der Kopf auf Winter");
  assert.ok(/pause: 90, kurz: 9/.test(app), "Jahreszahl alle 90 Sekunden für 9 Sekunden");
}
console.log("silvester-schoener: ok");
