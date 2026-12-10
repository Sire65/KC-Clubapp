// ---------- 4.39.0 KC-CLUB-WM-FINANZEN (Wunsch Hansi 10.12.2026 „Baue in das Büro in den Ordner Weihnachtsmarkt 2026 ein Register Finanzen den
// Finanzbericht ein, der sich automatisch an die neuesten Zahlen anpasst, wenn Zahlen sich ändern“). Büro → 🎄 Weihnachtsmarkt → „<Jahr> › Finanzen“.
// Quelle: Server „wm_finanzen“ (nur lesen; gleiche Freigabe wie Kassen live). Abruf beim Öffnen und alle 2 Min., solange das Register offen und die App
// sichtbar ist. Vorläufige Zahlen (Tag ohne Tagesabschluss) und fehlende Quellen sind sichtbar markiert – unbekannt ist nie 0 (Regel 11).
const WMF = { daten: null, jahr: 0, fehler: "", geholt: 0, uhr: 0, laedt: false };
const WMF_TAKT_MS = 120000, WMF_ALT_MIN = 30;
const wmfEuro = (x) => (typeof x === "number" ? x.toLocaleString("de-DE", { style: "currency", currency: "EUR" }) : "–");
const wmfZahl = (x) => (typeof x === "number" ? x.toLocaleString("de-DE") : "–");
const wmfTag = (t) => { const d = new Date(t + "T12:00:00Z"); return d.toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit", timeZone: "UTC" }); };
const wmfUhr = (iso) => (iso ? new Date(iso).toLocaleString("de-DE", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "unbekannt");
const wmfKasse = (k) => { const m = /^KASSE-0*(\d+)$/i.exec(String(k || "")); return m ? `Kasse ${Number(m[1])}` : String(k || "?"); };
const wmfFeld = (s, f) => (s && s[f] != null ? `${wmfEuro(s[f])}${(s.luecken || []).includes(f) ? " *" : ""}` : "–");
// Kassette minus Soll (Tagesabschlüsse) – nur, wenn beides bekannt und der Tag abgeschlossen ist; sonst „–“
function wmfDifferenz(d) {
  if (d.abgleich?.differenz != null) return d.abgleich.differenz;
  if (d.vorlaeufig || d.kassette?.betrag == null || d.summe?.soll == null || (d.summe.luecken || []).includes("soll")) return null;
  return Math.round((d.kassette.betrag - d.summe.soll) * 100) / 100;
}
function wmfKopfHtml(r) {
  const tage = (r.tage || []).filter((d) => d.summe), letzter = tage[tage.length - 1] || null;
  const gestern = (() => { const x = new Date(r.heute + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() - 1); return x.toISOString().slice(0, 10); })();
  const g = (r.tage || []).find((d) => d.tag === gestern) || letzter;
  const kachel = (t, w, u) => `<div class="wmf-kachel"><small>${t}</small><b>${w}</b>${u ? `<small>${u}</small>` : ""}</div>`;
  return `${g ? `<h4 class="wmf-h">${g.tag === gestern ? "Gestern" : "Letzter Markttag"} · ${esc(wmfTag(g.tag))}${g.vorlaeufig ? ' <span class="marke gelb">vorläufig</span>' : ""}</h4>
    <div class="wmf-kacheln">${kachel("Einnahmen (Umsatz)", wmfFeld(g.summe, "umsatz"), g.summe ? `bar ${wmfFeld(g.summe, "bar")} · unbar ${wmfFeld(g.summe, "unbar")}` : "")}
      ${kachel("Wechselgeld (Money Butler)", wmfEuro(g.wechselgeld), g.wechselgeldAnzahl ? `${g.wechselgeldAnzahl}× · ${esc(wmfUhr(g.wechselgeldZuletzt))}` : "keine Sendung bekannt")}
      ${kachel("Kassette gezählt", g.kassette ? wmfEuro(g.kassette.betrag) : "–", g.kassette ? esc(wmfUhr(g.kassette.um)) : "noch keine Zählung")}
      ${kachel("Trinkgeld / Entnahmen", `${wmfFeld(g.summe, "trinkgeld")} / ${wmfFeld(g.summe, "entnahme")}`, "")}</div>` : ""}
    <h4 class="wmf-h">Weihnachtsmarkt ${esc(String(r.jahr))} gesamt${r.gesamt?.vorlaeufig ? ' <span class="marke gelb">mit vorläufigen Zahlen</span>' : ""}</h4>
    <div class="wmf-kacheln">${kachel("Einnahmen gesamt", wmfFeld(r.gesamt, "umsatz"), `${r.gesamt?.markttage || 0} Markttage · ${wmfZahl(r.gesamt?.bons)} Bons`)}
      ${kachel("davon bar / unbar", `${wmfFeld(r.gesamt, "bar")}`, `unbar ${wmfFeld(r.gesamt, "unbar")}`)}
      ${kachel("Wechselgeld ausgegeben", wmfEuro(r.gesamt?.wechselgeld), "Summe aller Sendungen")}
      ${kachel("Trinkgeld / Entnahmen", `${wmfFeld(r.gesamt, "trinkgeld")} / ${wmfFeld(r.gesamt, "entnahme")}`, "")}</div>`;
}
function wmfTabelleHtml(r) {
  const zeilen = (r.tage || []).map((d) => {
    const diff = wmfDifferenz(d), s = d.summe;
    const kassen = Object.entries(d.kassen || {}).sort(([a], [b]) => a.localeCompare(b)).map(([k, z]) => `<tr class="wmf-kasse"><td>↳ ${esc(wmfKasse(k))}${z.quelle === "abschluss" ? "" : ' <span class="marke gelb">vorläufig</span>'}</td>
      <td>${wmfZahl(z.bons)}</td><td>${wmfEuro(z.umsatz)}</td><td>${wmfEuro(z.bar)}</td><td>${wmfEuro(z.unbar)}</td><td>${wmfEuro(z.trinkgeld)}</td><td>${wmfEuro(z.entnahme)}</td>
      <td>${wmfEuro(z.wechselgeld)}</td><td>${wmfEuro(z.soll)}</td><td></td><td></td></tr>`).join("");
    return `<tr class="wmf-tag"><th scope="row">${esc(wmfTag(d.tag))}${d.vorlaeufig && s ? ' <span class="marke gelb">vorläufig</span>' : ""}</th>
      <td>${wmfZahl(s?.bons)}</td><td>${wmfFeld(s, "umsatz")}</td><td>${wmfFeld(s, "bar")}</td><td>${wmfFeld(s, "unbar")}</td><td>${wmfFeld(s, "trinkgeld")}</td><td>${wmfFeld(s, "entnahme")}</td>
      <td>${wmfEuro(d.wechselgeld)}</td><td>${wmfFeld(s, "soll")}</td><td>${d.kassette ? wmfEuro(d.kassette.betrag) : "–"}</td><td>${diff == null ? "–" : `${diff > 0 ? "+" : ""}${wmfEuro(diff)}`}</td></tr>${kassen}`;
  }).join("");
  const g = r.gesamt || {};
  return `<div class="wmf-tab"><table><thead><tr><th>Tag</th><th>Bons</th><th>Umsatz</th><th>bar</th><th>unbar</th><th>Trinkgeld</th><th>Entnahme</th><th>Wechselgeld (MB)</th><th>Soll Kassen</th><th>Kassette gezählt</th><th>Kassette − Soll</th></tr></thead>
    <tbody>${zeilen || '<tr><td colspan="11">Für dieses Jahr liegen noch keine Zahlen vor.</td></tr>'}</tbody>
    ${zeilen ? `<tfoot><tr><th scope="row">Gesamt</th><td>${wmfZahl(g.bons)}</td><td>${wmfFeld(g, "umsatz")}</td><td>${wmfFeld(g, "bar")}</td><td>${wmfFeld(g, "unbar")}</td><td>${wmfFeld(g, "trinkgeld")}</td><td>${wmfFeld(g, "entnahme")}</td><td>${wmfEuro(g.wechselgeld)}</td><td></td><td></td><td></td></tr></tfoot>` : ""}</table></div>`;
}
function wmfQuellenHtml(r) {
  const q = r.quellen || {}, alt = (iso) => iso && (Date.now() - Date.parse(iso)) / 60000 > WMF_ALT_MIN;
  const z = (t, iso) => `<li>${t}: ${iso ? `Stand ${esc(wmfUhr(iso))}${alt(iso) ? ' <span class="marke gelb">älter als 30 Min.</span>' : ""}` : '<span class="marke gelb">unbekannt</span>'}</li>`;
  const ok = (t, x) => `<li>${t}: ${x ? "abgerufen" : '<span class="marke gelb">nicht abrufbar</span>'}</li>`;
  return `<details class="wmf-quellen"><summary>Woher kommen die Zahlen?</summary><ul>
    ${z("Tagesabschlüsse der Kassen (Mini-PC)", q.abschluesse)}${z("Trinkgeld/Entnahmen heute (Mini-PC)", q.bargeld)}${z("Wechselgeld an der Kasse bestätigt (Mini-PC)", q.wechselgeld_kasse)}
    ${ok("Wechselgeld-Sendungen (Money Butler)", q.money_butler)}${ok("Kassettenzählung (Money Butler)", q.kassette)}${ok("Live-Buchungen für vorläufige Tage", q.buchungen)}</ul>
    <p class="hinweis"><small><b>vorläufig</b> = für diesen Tag/diese Kasse gibt es noch keinen Tagesabschluss; die Zahlen kommen aus den Live-Buchungen (ohne Personal/Helfer, wie im Abschluss) und ändern sich noch.
    <b>*</b> = nicht für alle Kassen bekannt. <b>Soll Kassen</b> = Wechselgeld + bar + Trinkgeld − Entnahmen laut Tagesabschluss. <b>Kassette − Soll</b> zeigt nur den Abstand der beiden Zahlen, keine Bewertung.</small></p></details>`;
}
function wmfZeichnen() {
  const el = document.getElementById("wmFin"); if (!el) return wmfStopp();
  const r = WMF.daten;
  el.innerHTML = `<div class="karte wmf">
    <div class="wmf-zeile"><b>💶 Finanzbericht Weihnachtsmarkt ${esc(String(WMF.jahr))}</b><span class="hinweis">${WMF.laedt ? "Wird geladen …" : r ? `aktualisiert ${esc(wmfUhr(r.jetzt))} · alle 2 Min. neu` : ""}</span>
      <button type="button" class="knopf klein" data-wmfneu>↻ Neu laden</button></div>
    ${WMF.fehler ? `<p class="hinweis" style="color:#b03a2e">⚠️ ${esc(WMF.fehler)}${r ? " – unten der letzte Stand." : ""}</p>` : ""}
    ${r ? wmfKopfHtml(r) + `<h4 class="wmf-h">Je Markttag</h4>` + wmfTabelleHtml(r) + wmfQuellenHtml(r) : WMF.fehler ? "" : '<p class="hinweis">Zahlen werden geholt …</p>'}
    <style>.wmf .wmf-zeile{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;justify-content:space-between}.wmf .wmf-h{margin:12px 0 6px}
      .wmf .wmf-kacheln{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}.wmf .wmf-kachel{display:flex;flex-direction:column;gap:2px;padding:8px 10px;border-radius:10px;background:var(--karte2,#efe5d6)}
      .wmf .wmf-kachel b{font-size:1.15rem}.wmf .wmf-tab{overflow-x:auto}.wmf table{border-collapse:collapse;font-size:.85rem;width:100%}
      .wmf th,.wmf td{padding:4px 6px;text-align:right;white-space:nowrap;border-bottom:1px solid var(--rand,#bfb3a3)}.wmf th:first-child,.wmf td:first-child{text-align:left}
      .wmf .wmf-kasse td{font-size:.8rem;opacity:.8;border-bottom-style:dotted}.wmf tfoot th,.wmf tfoot td{font-weight:700;border-top:2px solid var(--rand,#bfb3a3)}.wmf .wmf-quellen{margin-top:10px}</style></div>`;
  el.querySelector("[data-wmfneu]")?.addEventListener("click", () => wmfLaden());
}
async function wmfLaden() {
  if (WMF.laedt) return; WMF.laedt = true; wmfZeichnen();
  try { const r = await api("wm_finanzen", { jahr: WMF.jahr }, { warten: !WMF.daten }); if (r.jahr === WMF.jahr) { WMF.daten = r; WMF.geholt = Date.now(); WMF.fehler = ""; } }
  catch (e) { WMF.fehler = e?.message || "Finanzbericht gerade nicht abrufbar."; }
  finally { WMF.laedt = false; }
  wmfZeichnen();
}
function wmfStopp() { if (WMF.uhr) clearInterval(WMF.uhr); WMF.uhr = 0; document.removeEventListener("visibilitychange", wmfSichtbar); }
function wmfSichtbar() { if (!ruht() && document.getElementById("wmFin") && Date.now() - WMF.geholt > WMF_TAKT_MS) wmfLaden(); }
// Einstieg (app.js arOrdnerListe): zeichnet in #wmFin und hält den Bericht aktuell, solange das Register offen ist
function wmFinStart(jahr) {
  const j = Number(jahr) || new Date().getFullYear();
  if (WMF.jahr !== j) { WMF.daten = null; WMF.fehler = ""; WMF.geholt = 0; }
  WMF.jahr = j; wmfStopp(); wmfZeichnen();
  if (!WMF.daten || Date.now() - WMF.geholt > 15000) wmfLaden();
  WMF.uhr = setInterval(() => { if (!document.getElementById("wmFin")) return wmfStopp(); if (!ruht()) wmfLaden(); }, WMF_TAKT_MS);
  document.addEventListener("visibilitychange", wmfSichtbar);
}
window.wmFinStart = wmFinStart;
