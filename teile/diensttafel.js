// 4.27.0 KC-CLUB-DIENST-TAFEL (Wunsch Hansi 07.12.2026 „ein Anwesenheitstableau – wer sich am Stand eingeloggt hat … grün wenn anwesend, mit dem Dienstplan
// abgleichen, Zeitbalken, der langsam von grün über gelb bis rot runterläuft, LED in den 3 Farben, grau wenn abwesend, komplett rot über der geplanten Zeit,
// unterscheiden ob über Stechuhr oder nur per Dienstplan gekommen, Laufbalken wie lange noch bis der Nächste kommt, Vollbild fürs Tablet, Prozente gut“).
// Konzept: KICC docs/KONZEPT-CLUB-DIENST-TAFEL.md. Daten vom Server (Aktion „dienst_tafel“: Stempelbuch + Plan, nur Zeiten) – einordnen, Balken und LED
// rechnet dieses Teil mit der Uhr: Neu zeichnen alle 30 s ohne Abfrage, neu laden höchstens alle 2 Min. und nur, solange die Tafel offen und sichtbar ist.
// „Nur laut Plan“ (nicht gestempelt) ist nie grün (KC-Vertrag Punkt 11); Daten älter als 5 Min. sind sichtbar als veraltet markiert.
// Nach jeder Änderung: node tools/teile-pruefsumme.mjs
// 4.28.0 KC-CLUB-DIENST-TAFEL-GEHEN-FEHLT (Fund Hansi 07.12.2026 „Thomas spontan am Stand? Seit 11 Uhr??“ – Kommen am 06.12. 11:00 an der Kasse, Gehen nie gestempelt):
// ein offenes Kommen von einem früheren Tag oder älter als 12 Std. (wie DS.gehenMaxStd) heißt „Gehen fehlt“ – grau, nicht „am Stand“; „✋ spontan“ nur, wenn so gestempelt.
// 4.34.0 KC-CLUB-DIENST-TAFEL-KASSE-OFFEN (Fund Hansi 08.12.2026: Ruth an der Kasse eingestempelt, Tafel zeigte „nur Plan – nicht gestempelt“, weil die Buchung
// noch nicht im Stempelbuch angekommen war): Der Server liefert je Person „kasseOffen“ = Kassen-Buchungen, die der Mini-PC meldet, die aber noch nicht übertragen
// sind. Offenes Kommen → eigene Gruppe „⏳ an der Kasse gestempelt – noch nicht übertragen“ (gelb, hohl, nie grün: unbestätigt ist nicht OK, Vertrag Punkt 11).
const DTF_C = { gehenMaxStd: 12, gelb: 0.5, rot: 0.2, fehltMin: 15, kommtStd: 2, abloeseMin: 30, puenktlichMin: 5, fruehMin: 120, veraltetMin: 5, ladenMs: 120000, zeichnenMs: 30000, kommtZeigen: 3 };
const DTF_S = { r: null, geladen: 0, uhr: null, laedt: false, sperre: null, fehler: null };
const DTF_HER = { kasse: "⏱️ Stechuhr", app: "📱 App", planer: "✍️ nachgetragen" };
const DTF_LED_TEXT = { gruen: "grün", gelb: "gelb", rot: "rot", grau: "grau" };
const dtfUhrF = new Intl.DateTimeFormat("de-DE", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const dtfUhr = (ms) => dtfUhrF.format(new Date(ms));
const dtfTagF = new Intl.DateTimeFormat("de-DE", { timeZone: TZ, weekday: "short", day: "2-digit", month: "2-digit" }), dtfTagS = new Intl.DateTimeFormat("sv-SE", { timeZone: TZ });
const dtfGleicherTag = (a, b) => dtfTagS.format(new Date(a)) === dtfTagS.format(new Date(b));
const dtfZeitpunkt = (ms, t) => (dtfGleicherTag(ms, t) ? dtfUhr(ms) : `${dtfTagF.format(new Date(ms))} ${dtfUhr(ms)}`); // nicht heute → mit Tag
function dtfDauer(min) { min = Math.max(0, Math.round(min)); const h = Math.floor(min / 60), m = min % 60; return `${h ? `${h} Std.` : ""}${h && m ? " " : ""}${m || !h ? `${m} Min.` : ""}`; }
const dtfDienste = (z) => (z?.dienste || []).map((d) => ({ ...d, s: Date.parse(d.start), e: Date.parse(d.ende) })).filter((d) => Number.isFinite(d.s) && Number.isFinite(d.e) && d.e > d.s).sort((a, b) => a.s - b.s);
// Restanteil → Farbe (Grenzen 50 % / 20 %, Entscheidung Hansi 07.12.2026)
const dtfFarbe = (rest) => (rest > DTF_C.gelb ? "gruen" : rest > DTF_C.rot ? "gelb" : "rot");
// fließender Farbton für den Balken, passend zum Lämpchen: grün (120°) → gelb (50°) bei 50 % → orange-gelb (32°) kurz vor 20 % → rot (15° … 0°) ab 20 %
function dtfFarbton(rest) {
  const r = Math.min(1, Math.max(0, rest));
  return r > DTF_C.gelb ? Math.round(50 + ((r - DTF_C.gelb) / (1 - DTF_C.gelb)) * 70) : r > DTF_C.rot ? Math.round(32 + ((r - DTF_C.rot) / (DTF_C.gelb - DTF_C.rot)) * 18) : Math.round((r / DTF_C.rot) * 15);
}

// Eine Person einordnen (rein, ohne Netz – tests/dienst-tafel.test.mjs). z: Zeile vom Server, t: jetzt (ms).
// art: ueberzeit | anwesend | frueh | spontan | gehen_fehlt | kasse_offen | nur_plan | kommt | gegangen · led: gruen/gelb/rot/grau · rest: Restanteil des Dienstes (1 … 0)
// letzte noch nicht übertragene Kassen-Buchung (Kommen oder Gehen) – null, wenn keine
function dtfKasseLetzte(z) {
  const l = (z?.kasseOffen || []).map((x) => ({ ...x, ms: Date.parse(x.zeit) })).filter((x) => Number.isFinite(x.ms) && (x.art === "kommen" || x.art === "gehen")).sort((a, b) => a.ms - b.ms);
  return l[l.length - 1] || null;
}
function dtfEinordnen(z, t) {
  const o = dtfEinordnenOhneKasse(z, t), k = dtfKasseLetzte(z), st = z?.stand || {};
  if (!k) return o;
  if (k.art === "gehen") return st.an && k.ms >= Date.parse(st.seit) ? { ...o, kasseGehen: k.ms } : o;
  // offenes Kommen an der Kasse: zählt nur, wenn danach nichts Neueres im Stempelbuch steht
  const spaeter = (z.paare || []).some((p) => Date.parse(p.gehen || p.kommen) >= k.ms) || (st.an && Date.parse(st.seit) >= k.ms);
  if (spaeter || t - k.ms > DTF_C.gehenMaxStd * 3600000) return o;
  const l = dtfDienste(z), d = l.find((x) => k.ms >= x.s - DTF_C.fruehMin * 60000 && k.ms < x.e) || l.find((x) => t >= x.s && t < x.e) || null;
  return { art: "kasse_offen", d, rest: null, led: "gelb", seit: k.ms, kasse: k.kasse || null };
}
function dtfEinordnenOhneKasse(z, t) {
  const l = dtfDienste(z), st = z?.stand || {};
  if (st.an) {
    const seit = Date.parse(st.seit);
    const d = l.find((x) => st.dienst && x.ref === st.dienst) || l.find((x) => seit >= x.s - DTF_C.fruehMin * 60000 && seit < x.e) || l.find((x) => t >= x.s && t < x.e) || null;
    if (!(t - seit <= DTF_C.gehenMaxStd * 3600000) || (!d && !dtfGleicherTag(seit, t))) return { art: "gehen_fehlt", d: null, rest: null, led: "grau", seit };
    if (!d) return { art: "spontan", d: null, rest: null, farbe: "gruen", led: "gruen" };
    if (t >= d.e) return { art: "ueberzeit", d, rest: 0, farbe: "rot", led: "rot", ueberMin: Math.floor((t - d.e) / 60000) };
    if (t < d.s) return { art: "frueh", d, rest: 1, farbe: "gruen", led: "gruen", bisMin: Math.ceil((d.s - t) / 60000) };
    const rest = (d.e - t) / (d.e - d.s), f = dtfFarbe(rest);
    return { art: "anwesend", d, rest, farbe: f, led: f, restMin: Math.ceil((d.e - t) / 60000) };
  }
  const lauf = l.find((x) => t >= x.s && t < x.e);
  if (lauf) {
    // 4.38.0 KC-CLUB-DIENST-TAFEL-GEHEN-VORGESTELLT (Fund Hansi 10.12.2026): an der Kasse um 20:54 ausgestempelt, die Uhr dabei auf 21:30 gestellt –
    // bis 21:30 stand die Person als „nur Plan – nicht gestempelt“ da. Ein gebuchtes Gehen zählt jetzt sofort, ein vorgestelltes wird genannt.
    const p = (z.paare || []).filter((x) => x.kommen && x.gehen && Date.parse(x.gehen) > lauf.s - DTF_C.fruehMin * 60000).sort((a, b) => Date.parse(b.gehen) - Date.parse(a.gehen))[0];
    if (p) return { art: "gegangen", d: lauf, rest: null, led: "grau", frueher: true, ...(Date.parse(p.gehen) > t ? { vorgestellt: Date.parse(p.gehen) } : {}) };
    const spaetMin = Math.floor((t - lauf.s) / 60000);
    return { art: "nur_plan", d: lauf, rest: (lauf.e - t) / (lauf.e - lauf.s), farbe: "grau", led: "grau", warn: spaetMin >= DTF_C.fehltMin, spaetMin, restMin: Math.ceil((lauf.e - t) / 60000) };
  }
  const naechst = l.find((x) => x.s > t);
  if (naechst) {
    const vor = naechst.s - t, fenster = DTF_C.kommtStd * 3600000;
    return { art: "kommt", d: naechst, rest: null, led: "grau", ankunft: vor <= fenster ? 1 - vor / fenster : null, inMin: Math.ceil(vor / 60000) };
  }
  return { art: "gegangen", d: l[l.length - 1] || null, rest: null, led: "grau" };
}
// Ablöse: wer beginnt im selben Bereich um das Dienstende herum (±30 Min.)? Sonst Lücke – außer jemand bleibt länger oder es ist das Tagesende.
function dtfAbloeser(zeilen) {
  const alle = (zeilen || []).flatMap((z) => dtfDienste(z).map((d) => ({ ...d, id: z.id, name: z.name })));
  const tagEnde = alle.length ? Math.max(...alle.map((d) => d.e)) : 0, gleich = (a, b) => (a.bereich || "") === (b.bereich || ""), fenster = DTF_C.abloeseMin * 60000;
  return (z, d) => {
    if (!d) return null;
    const nach = alle.filter((x) => x.id !== z.id && gleich(x, d) && x.s >= d.e - fenster && x.s <= d.e + fenster).sort((a, b) => a.s - b.s)[0];
    if (nach) return { name: nach.name, s: nach.s };
    if (d.e >= tagEnde || alle.some((x) => x.id !== z.id && gleich(x, d) && x.s <= d.e && x.e > d.e)) return null;
    return { luecke: true, ab: d.e, bereich: d.bereich || null };
  };
}
// Abweichung Kommen ↔ Plan in Worten
function dtfAbweichung(seitMs, d) {
  if (!d || !Number.isFinite(seitMs)) return "";
  const m = Math.round((seitMs - d.s) / 60000);
  return Math.abs(m) <= DTF_C.puenktlichMin ? "pünktlich" : m > 0 ? `+${dtfDauer(m)} später` : `${dtfDauer(-m)} früher`;
}
const dtfVeraltet = (t) => !DTF_S.geladen || t - DTF_S.geladen > DTF_C.veraltetMin * 60000;

async function dtfStart() {
  if (!(ICH?.admin || INIT?.dienstTafelDarf)) return melde("Die Tafel „Wer ist am Stand?“ ist für dich nicht freigeschaltet.", true);
  dtfStil();
  const f = blattAuf("dtfBlatt", `<div id="dtfInhalt"><h3 style="margin:0">🧑‍🍳 Wer ist am Stand?</h3><p class="hinweis">Wird geladen …</p></div>`);
  f.classList.add("dtf-blatt");
  await dtfLaden();
  dtfUhrStarten();
}
async function dtfLaden() {
  if (DTF_S.laedt) return; DTF_S.laedt = true;
  try { DTF_S.r = await api("dienst_tafel", {}, { warten: true }); DTF_S.geladen = Date.now(); DTF_S.fehler = null; }
  catch (e) { DTF_S.fehler = fehlerText(e, "Nicht geladen"); }
  finally { DTF_S.laedt = false; }
  dtfZeichnen();
}
function dtfUhrStarten() {
  clearInterval(DTF_S.uhr);
  DTF_S.uhr = setInterval(() => {
    if (!$("dtfBlatt")) return dtfAus();
    dtfZeichnen();
    if (!ruht() && Date.now() - DTF_S.geladen >= DTF_C.ladenMs) dtfLaden(); // ruht(): Bildschirm aus / Schlafmodus → keine Abfrage
  }, DTF_C.zeichnenMs);
}
function dtfAus() {
  clearInterval(DTF_S.uhr); DTF_S.uhr = null;
  try { DTF_S.sperre?.release(); } catch (e) { stillFehler(e); } DTF_S.sperre = null;
  document.removeEventListener("visibilitychange", dtfSichtbar);
}
function dtfZu() { if (document.fullscreenElement) document.exitFullscreen?.().catch(stillFehler); dtfAus(); fensterZu($("dtfBlatt")); }

function dtfZeileHtml(z, o, abl, t, admin) {
  const st = z.stand || {}, her = st.an ? `${st.nachgetragen ? DTF_HER.planer : DTF_HER[st.quelle] || "📱 App"}${st.quelle === "app" && st.vorOrt === true ? " 📍" : ""}${st.quelle === "app" && st.vorOrt === false ? " (nicht vor Ort)" : ""}${st.spontan ? " · ✋ spontan" : ""}`
    : o.art === "nur_plan" ? "🗓️ nur Plan – nicht gestempelt" : o.art === "kasse_offen" ? "⏳ an der Kasse gestempelt – noch nicht übertragen" : "";
  const plan = o.d ? `Plan ${dtfUhr(o.d.s)}–${dtfUhr(o.d.e)}${o.d.bereich ? ` · ${esc(o.d.bereich)}` : ""}` : "ohne Plan";
  const seit = o.art === "kasse_offen" ? `Kasse ${dtfZeitpunkt(o.seit, t)}${o.d ? ` (${dtfAbweichung(o.seit, o.d)})` : ""}` : st.an ? `seit ${dtfZeitpunkt(Date.parse(st.seit), t)}${o.d ? ` (${dtfAbweichung(Date.parse(st.seit), o.d)})` : ""}` : "";
  let balken = "", text = "";
  if (o.art === "ueberzeit") { balken = `<div class="dtf-balken"><i style="width:100%;background:hsl(0 78% 45%)"></i></div>`; text = `<b class="dtf-rot">+${dtfDauer(o.ueberMin)} über der Zeit</b>`; }
  else if (o.art === "anwesend") { balken = `<div class="dtf-balken"><i style="width:${(o.rest * 100).toFixed(1)}%;background:hsl(${dtfFarbton(o.rest)} 78% 42%)"></i></div>`; text = `noch ${dtfDauer(o.restMin)}`; }
  else if (o.art === "frueh") { balken = `<div class="dtf-balken"><i style="width:100%;background:hsl(120 60% 38%)"></i></div>`; text = `früh da – Dienst ab ${dtfUhr(o.d.s)}`; }
  else if (o.art === "nur_plan") { balken = `<div class="dtf-balken dtf-plan"><i style="width:${(o.rest * 100).toFixed(1)}%"></i></div>`; text = o.warn ? `❗ seit ${dtfUhr(o.d.s)} erwartet (${dtfDauer(o.spaetMin)})` : `noch ${dtfDauer(o.restMin)} laut Plan`; }
  else if (o.art === "spontan") text = "ohne Plan – kein Balken";
  else if (o.art === "gehen_fehlt") text = `<b class="dtf-rot">Gehen fehlt</b>`;
  else if (o.art === "kasse_offen") text = `noch nicht im Stempelbuch (seit ${dtfDauer((t - o.seit) / 60000)})`;
  if (o.kasseGehen) text += `<div><small>⏳ an der Kasse gegangen ${dtfUhr(o.kasseGehen)} – noch nicht übertragen</small></div>`;
  const a = abl ? abl(z, o.d) : null;
  const ablText = a?.name ? `<div class="dtf-abl">↪ Ablöse: <b>${esc(a.name)}</b> ${a.s > t ? `in ${dtfDauer((a.s - t) / 60000)}` : `seit ${dtfUhr(a.s)}`}</div>` : "";
  const led = `<span class="dtf-led dtf-led-${o.led}${o.art === "ueberzeit" ? " dtf-blink" : ""}${o.art === "nur_plan" || o.art === "kasse_offen" ? " dtf-hohl" : ""}" role="img" aria-label="Lämpchen ${DTF_LED_TEXT[o.led]}"></span>`;
  return `<div class="dtf-z dtf-${o.art}">${led}<div class="dtf-mitte"><div><b>${esc(z.name)}</b> <small>${her}</small></div>
    <small class="hinweis">${[seit, plan].filter(Boolean).join(" · ")}</small>${balken}${ablText}</div><div class="dtf-rest">${text}</div></div>`;
}
function dtfKommtHtml(z, o, abl, t, zeilen) {
  // wen löst die Person ab? (deren Dienst im selben Bereich um diesen Beginn herum endet)
  const vor = zeilen.find((y) => y.id !== z.id && dtfDienste(y).some((d) => (d.bereich || "") === (o.d.bereich || "") && Math.abs(d.e - o.d.s) <= DTF_C.abloeseMin * 60000 && d.e > t));
  return `<div class="dtf-z dtf-kommt"><span class="dtf-led dtf-led-grau dtf-hohl" role="img" aria-label="Lämpchen grau"></span><div class="dtf-mitte"><div><b>${esc(z.name)}</b> <small>Plan ${dtfUhr(o.d.s)}–${dtfUhr(o.d.e)}${o.d.bereich ? ` · ${esc(o.d.bereich)}` : ""}</small></div>
    ${o.ankunft != null ? `<div class="dtf-balken dtf-ankunft"><i style="width:${(o.ankunft * 100).toFixed(1)}%"></i></div>` : ""}${vor ? `<div class="dtf-abl">löst <b>${esc(vor.name)}</b> ab</div>` : ""}</div>
    <div class="dtf-rest">noch ${dtfDauer(o.inMin)}</div></div>`;
}
function dtfGegangenHtml(z, o, admin) {
  const p = (z.paare || []).map((x) => `${x.kommen ? dtfUhr(Date.parse(x.kommen)) : "?"}–${x.gehen ? dtfUhr(Date.parse(x.gehen)) : "…"} (${esc(DTF_HER[x.qKommen || x.qGehen] || "")})${admin && x.grund ? ` · ${esc(x.grund)}` : ""}`).join(", ");
  return `<div class="dtf-z dtf-gegangen"><span class="dtf-led dtf-led-grau" role="img" aria-label="Lämpchen grau"></span><div class="dtf-mitte"><div><b>${esc(z.name)}</b>${o.vorgestellt ? ` <small>gegangen – Gehen auf ${dtfUhr(o.vorgestellt)} vorgestellt</small>` : o.frueher ? " <small>vor Dienstende gegangen</small>" : ""}</div>
    <small class="hinweis">${p || (o.d ? `Plan ${dtfUhr(o.d.s)}–${dtfUhr(o.d.e)} · nicht gestempelt` : "")}</small></div></div>`;
}
function dtfZeichnen(jetzt) {
  const el = $("dtfInhalt"); if (!el) return;
  const t = Number.isFinite(jetzt) ? jetzt : Date.now(), r = DTF_S.r, voll = !!document.fullscreenElement || $("dtfBlatt")?.classList.contains("dtf-voll");
  const kopf = `<div class="dtf-kopf"><h3 style="margin:0">🧑‍🍳 Wer ist am Stand?</h3><div class="dtf-knoepfe">
      <button class="knopf klein" onclick="dtfLaden()" aria-label="Neu laden">🔄</button><button class="knopf klein" onclick="dtfVoll()" aria-label="Vollbild">${voll ? "✕ Vollbild" : "⛶ Vollbild"}</button></div></div>`;
  const alt = dtfVeraltet(t);
  const stand = DTF_S.geladen ? `<div class="dtf-stand${alt ? " dtf-veraltet" : ""}">${new Intl.DateTimeFormat("de-DE", { timeZone: TZ, weekday: "short", day: "2-digit", month: "2-digit" }).format(new Date(t))} · Stand ${dtfUhr(DTF_S.geladen)} (vor ${dtfDauer((t - DTF_S.geladen) / 60000)})${alt ? " · ⚠️ veraltet – 🔄 neu laden" : ""}${DTF_S.fehler ? ` · ⚠️ ${esc(DTF_S.fehler)}` : ""}</div>`
    : DTF_S.fehler ? `<div class="karte ta-st-nein">⚠️ ${esc(DTF_S.fehler)}</div>` : "";
  if (!r) { el.innerHTML = kopf + stand; return; }
  const zeilen = r.zeilen || [], abl = dtfAbloeser(zeilen), liste = zeilen.map((z) => ({ z, o: dtfEinordnen(z, t) }));
  const RANG = { ueberzeit: 0, anwesend: 1, frueh: 2, spontan: 3 };
  const da = liste.filter((x) => x.o.art in RANG).sort((a, b) => RANG[a.o.art] - RANG[b.o.art] || (a.o.rest ?? 2) - (b.o.rest ?? 2) || String(a.z.name).localeCompare(b.z.name, "de"));
  const plan = liste.filter((x) => x.o.art === "nur_plan").sort((a, b) => Number(b.o.warn) - Number(a.o.warn) || a.o.d.s - b.o.d.s);
  const kommt = liste.filter((x) => x.o.art === "kommt").sort((a, b) => a.o.d.s - b.o.d.s);
  const fehlt = liste.filter((x) => x.o.art === "gehen_fehlt").sort((a, b) => a.o.seit - b.o.seit);
  const offen = liste.filter((x) => x.o.art === "kasse_offen").sort((a, b) => a.o.seit - b.o.seit);
  const weg = liste.filter((x) => x.o.art === "gegangen").sort((a, b) => String(a.z.name).localeCompare(b.z.name, "de"));
  // Lücken (je Bereich und Uhrzeit nur einmal)
  const luecken = new Map();
  for (const x of [...da, ...plan]) { const a = abl(x.z, x.o.d); if (a?.luecke && a.ab > t) luecken.set(`${a.bereich || ""}|${a.ab}`, a); }
  const lueckeHtml = [...luecken.values()].sort((a, b) => a.ab - b.ab).map((a) => `<div class="dtf-luecke">⚠️ ab ${dtfUhr(a.ab)} ${a.bereich ? `im Bereich ${esc(a.bereich)} ` : ""}niemand eingeplant</div>`).join("");
  const z = (x) => dtfZeileHtml(x.z, x.o, abl, t, r.admin);
  el.innerHTML = `${kopf}${stand}<div class="${alt ? "dtf-alt" : ""}">
    <div class="dtf-zahl">🟢 ${da.length} am Stand${offen.length ? ` · ⏳ ${offen.length} an der Kasse, noch nicht übertragen` : ""}${plan.length ? ` · ◌ ${plan.length} nur laut Plan` : ""}${kommt.length ? ` · ⏳ ${kommt.length} kommen noch` : ""}</div>${lueckeHtml}
    ${fehlt.length ? `<div class="dtf-luecke">⚠️ Gehen nicht gestempelt – zählt nicht als „am Stand“${r.admin ? " (im Dienst-Fenster unter „👥 Wer ist im Dienst“ nachtragen)" : ""}:</div>${fehlt.map(z).join("")}` : ""}
    ${offen.length ? `<div class="dtf-luecke">⏳ An der Kasse gestempelt, aber noch nicht ins Stempelbuch übertragen – die Kasse hat die Buchung gespeichert und überträgt sie nach:</div>${offen.map(z).join("")}` : ""}
    ${da.length || plan.length ? [...da, ...plan].map(z).join("") : offen.length ? "" : '<p class="hinweis">Gerade ist niemand am Stand gestempelt oder eingeplant.</p>'}
    ${kommt.length ? `<h4 class="dtf-h">⏳ Als Nächstes kommt</h4>${kommt.slice(0, DTF_C.kommtZeigen).map((x) => dtfKommtHtml(x.z, x.o, abl, t, zeilen)).join("")}
      ${kommt.length > DTF_C.kommtZeigen ? `<details><summary>▸ später heute (${kommt.length - DTF_C.kommtZeigen})</summary>${kommt.slice(DTF_C.kommtZeigen).map((x) => dtfKommtHtml(x.z, x.o, abl, t, zeilen)).join("")}</details>` : ""}` : ""}
    ${weg.length ? `<details class="dtf-weg"><summary>▸ Schon gegangen (${weg.length})</summary>${weg.map((x) => dtfGegangenHtml(x.z, x.o, r.admin)).join("")}</details>` : ""}
    <details class="dtf-legende"><summary>▸ Was bedeuten die Farben?</summary><p class="hinweis">Das <b>Lämpchen</b> zeigt, wie viel vom geplanten Dienst noch übrig ist: <b>grün</b> mehr als die Hälfte, <b>gelb</b> bis ein Fünftel,
      <b>rot</b> weniger. <b>Komplett rot und blinkend:</b> die geplante Zeit ist um, die Person ist noch da. <b>Grau:</b> nicht gestempelt bzw. nicht da.
      ⏱️ Stechuhr = an der Kasse gestempelt · ⏳ an der Kasse gestempelt, noch nicht übertragen = die Kasse hat die Buchung, sie ist aber noch nicht in der Cloud (gelb, zählt noch nicht als „da“) · 📱 App = „Dienst beginnen“ in der App (📍 vor Ort geprüft) · ✍️ nachgetragen · 🗓️ nur Plan = steht im Dienstplan, hat sich aber nicht gestempelt (zählt nie als „da“).
      Der Balken unter „Als Nächstes kommt“ füllt sich in den 2 Stunden vor Dienstbeginn.</p></details></div>
    <div class="knoepfe">${r.admin ? '<button class="knopf" onclick="dtfWer()">🔑 Wer darf die Tafel sehen?</button>' : ""}<button class="knopf" onclick="dtfZu()">Schließen</button></div>`;
}

// Vollbild fürs Tablet am Stand (Hansi 07.12.2026: ja) – große Schrift, Bildschirm bleibt an (wenn das Gerät es kann)
async function dtfVoll() {
  const f = $("dtfBlatt"); if (!f) return;
  if (document.fullscreenElement || f.classList.contains("dtf-voll")) {
    f.classList.remove("dtf-voll"); if (document.fullscreenElement) await document.exitFullscreen?.().catch(stillFehler);
    try { await DTF_S.sperre?.release(); } catch (e) { stillFehler(e); } DTF_S.sperre = null; document.removeEventListener("visibilitychange", dtfSichtbar);
  } else {
    f.classList.add("dtf-voll");
    try { await f.requestFullscreen?.(); } catch (e) { stillFehler(e); }
    await dtfWach(); document.addEventListener("visibilitychange", dtfSichtbar);
  }
  dtfZeichnen();
}
async function dtfWach() { try { if (navigator.wakeLock && !DTF_S.sperre) { DTF_S.sperre = await navigator.wakeLock.request("screen"); DTF_S.sperre.addEventListener?.("release", () => { DTF_S.sperre = null; }); } } catch { DTF_S.sperre = null; } }
function dtfSichtbar() { if (!document.hidden && $("dtfBlatt")?.classList.contains("dtf-voll")) { dtfWach(); if (Date.now() - DTF_S.geladen >= DTF_C.ladenMs) dtfLaden(); } }
document.addEventListener("fullscreenchange", () => { const f = $("dtfBlatt"); if (f && !document.fullscreenElement && f.classList.contains("dtf-voll")) { f.classList.remove("dtf-voll"); try { DTF_S.sperre?.release(); } catch (e) { stillFehler(e); } DTF_S.sperre = null; dtfZeichnen(); } });

// Admin: wer darf die Tafel außer dem Admin sehen? (einzeln freischalten – wird protokolliert)
async function dtfWer() {
  if (!ICH?.admin) return melde("Das darf nur der Admin.", true);
  blattAuf("dtfWerBlatt", `<h3 style="margin-top:0">🔑 Wer darf die Tafel sehen?</h3><div id="dtfWerInhalt"><p class="hinweis">Wird geladen …</p></div>`);
  let r; try { r = await api("dienst_tafel_wer", {}, { warten: true }); } catch (e) { if ($("dtfWerInhalt")) $("dtfWerInhalt").innerHTML = `<div class="karte ta-st-nein">⚠️ ${esc(fehlerText(e, "Nicht geladen"))}</div>`; return; }
  const el = $("dtfWerInhalt"); if (!el) return;
  el.innerHTML = `<p class="hinweis" style="margin:0 0 10px">Du siehst die Tafel immer. Freigeschaltete sehen sie im Register <b>Admin</b> unter „🧑‍🍳 Wer ist am Stand?“ – ohne Gründe für Abweichungen. Gilt beim nächsten Öffnen der App.</p>
    <div style="display:grid;gap:4px">${(r.personen || []).map((x) => `<label class="schalter"><div>${esc(x.name)}</div><input type="checkbox" ${x.an ? "checked" : ""} onchange="dtfFreigabe(${jsArg(x.id)}, this)"></label>`).join("") || "<p>Keine weiteren aktiven Mitglieder.</p>"}</div>
    <div class="knoepfe" style="margin-top:12px"><button class="knopf" onclick="fensterZu($('dtfWerBlatt'))">Fertig</button></div>`;
}
async function dtfFreigabe(pid, box) {
  const an = !!box.checked; box.disabled = true;
  try { await api("dienst_tafel_freigabe", { person_id: pid, an }, { warten: true }); melde(an ? "🔑 Freigeschaltet" : "🔒 Freigabe entfernt"); }
  catch (e) { box.checked = !an; meldeFehler(e); }
  finally { box.disabled = false; }
}

function dtfStil() {
  if (document.getElementById("dtfStil")) return;
  const s = document.createElement("style"); s.id = "dtfStil";
  s.textContent = `.dtf-kopf{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}.dtf-knoepfe{display:flex;gap:6px}
.dtf-stand{font-size:.85em;color:var(--grau);margin:4px 0 8px}.dtf-veraltet{color:#b45309;font-weight:600}.dtf-alt .dtf-led{opacity:.4}
.dtf-zahl{font-weight:600;margin:4px 0 8px}.dtf-h{margin:14px 0 4px}
.dtf-z{display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center;padding:8px 10px;margin:6px 0;border-radius:12px;background:var(--karte);border:1px solid var(--linie)}
.dtf-ueberzeit{border-color:#d32f2f;box-shadow:inset 4px 0 0 #d32f2f}.dtf-gehen_fehlt{border-style:dashed;opacity:.85}.dtf-nur_plan{border-style:dashed;opacity:.92}.dtf-gegangen{opacity:.7}
.dtf-led{width:18px;height:18px;border-radius:50%;display:inline-block;flex:none;box-shadow:inset 0 -2px 3px rgba(0,0,0,.25)}
.dtf-led-gruen{background:#22a845;box-shadow:0 0 8px #22a845aa,inset 0 -2px 3px rgba(0,0,0,.25)}.dtf-led-gelb{background:#f2c200;box-shadow:0 0 8px #f2c200aa,inset 0 -2px 3px rgba(0,0,0,.2)}
.dtf-led-rot{background:#d32f2f;box-shadow:0 0 9px #d32f2fcc,inset 0 -2px 3px rgba(0,0,0,.25)}.dtf-led-grau{background:#9e9e9e}.dtf-hohl{background:transparent;border:3px solid #9e9e9e;box-shadow:none}
.dtf-blink{animation:dtfBlink 1.6s ease-in-out infinite}@keyframes dtfBlink{50%{opacity:.35}}@media (prefers-reduced-motion:reduce){.dtf-blink{animation:none}}
.dtf-balken{height:9px;border-radius:5px;background:var(--linie);overflow:hidden;margin-top:5px}.dtf-balken i{display:block;height:100%;border-radius:5px;transition:width 1s linear}
.dtf-plan i{background:repeating-linear-gradient(90deg,#9e9e9e 0 8px,transparent 8px 13px)}.dtf-ankunft i{background:#3b82c4}
.dtf-rest{text-align:right;font-size:.9em;white-space:nowrap}.dtf-rot{color:#d32f2f}:root.dunkel .dtf-rot{color:#ff7a7a}.dtf-abl{font-size:.85em;margin-top:3px}
.dtf-luecke{padding:6px 10px;margin:6px 0;border-radius:10px;background:var(--gelbbg,#fff4cc);color:var(--text,#222);font-weight:600}
.dtf-weg,.dtf-legende{margin-top:10px}
.dtf-voll{background:#111!important;align-items:stretch!important;justify-content:stretch!important}
.dtf-voll .blatt-innen{max-height:100vh!important;height:100vh;max-width:none!important;width:100%!important;border-radius:0!important;font-size:1.4em;background:#161616;color:#f2f2f2}
.dtf-voll .dtf-z{background:#222;border-color:#333}.dtf-voll .dtf-luecke{background:#4a3c00;color:#ffe9a6}.dtf-voll .dtf-led{width:28px;height:28px}.dtf-voll .dtf-balken{height:16px;background:#333}.dtf-voll .hinweis,.dtf-voll .dtf-stand{color:#bbb}
.dtf-voll .dtf-legende,.dtf-voll .knoepfe{display:none}`;
  document.head.appendChild(s);
}
