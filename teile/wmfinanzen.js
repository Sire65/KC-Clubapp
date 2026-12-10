// ---------- 4.39.0 KC-CLUB-WM-FINANZEN (Wunsch Hansi 10.12.2026 „Baue in das Büro in den Ordner Weihnachtsmarkt 2026 ein Register Finanzen den
// Finanzbericht ein, der sich automatisch an die neuesten Zahlen anpasst, wenn Zahlen sich ändern“; „umbauen“ nach dem PDF „Kassenbericht Weihnachtsmarkt
// 2026“ vom 08.12. mit Diagrammen). Büro → 🎄 Weihnachtsmarkt → „<Jahr> › Finanzen“. Quelle: Server „wm_finanzen“ (nur lesen; Freigabe wie Kassen live).
// Abruf beim Öffnen und alle 2 Min., solange das Register offen ist und die App nicht ruht. Vorläufige Zahlen, Schätzungen und fehlende Quellen sind
// sichtbar markiert – unbekannt ist nie 0 (Regel 11).
const WMF = { daten: null, jahr: 0, fehler: "", geholt: 0, uhr: 0, laedt: false };
const WMF_TAKT_MS = 120000, WMF_ALT_MIN = 30;
const WMF_FARBE = { rot: "#7b1f2b", beige: "#f4ece0", k: ["#2f6fd6", "#e8692e", "#2e8b57", "#8e44ad"], ohne: "#d4900f" };
const wmfEuro = (x) => (typeof x === "number" ? x.toLocaleString("de-DE", { style: "currency", currency: "EUR" }) : "–");
const wmfEuroKurz = (x) => (typeof x === "number" ? x.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "–");
const wmfZahl = (x) => (typeof x === "number" ? x.toLocaleString("de-DE") : "–");
const wmfTag = (t) => new Date(t + "T12:00:00Z").toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit", timeZone: "UTC" });
const wmfUhr = (iso) => (iso ? new Date(iso).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" }) : "–");
const wmfWann = (iso) => (iso ? new Date(iso).toLocaleString("de-DE", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" }) : "unbekannt");
const wmfKasse = (k) => { const m = /^KASSE-0*(\d+)$/i.exec(String(k || "")); return m ? `Kasse ${Number(m[1])}` : String(k || "?"); };
const wmfFeld = (s, f) => (s && s[f] != null ? `${wmfEuro(s[f])}${(s.luecken || []).includes(f) ? "*" : ""}` : "–");
const wmfMarke = (t, art = "gelb") => `<span class="wmf-marke ${art}">${esc(t)}</span>`;
const wmfDiff = (x) => (x == null ? "–" : `<span class="${x > 0 ? "wmf-plus" : x < 0 ? "wmf-minus" : ""}">${x > 0 ? "+" : ""}${wmfEuro(x)}</span>`);
function wmfKassenListe(r) { return [...new Set((r.tage || []).flatMap((d) => Object.keys(d.kassen || {})))].sort(); }

// ---- Diagramme (SVG, ohne Bibliothek) ----
function wmfSaeulen(r) {
  const tage = (r.tage || []).filter((d) => d.summe), kassen = wmfKassenListe(r).filter((k) => tage.some((d) => d.kassen[k]?.umsatz));
  if (!tage.length || !kassen.length) return '<p class="hinweis">Noch keine Umsätze.</p>';
  const max = Math.max(...tage.flatMap((d) => kassen.map((k) => d.kassen[k]?.umsatz || 0)), 1), schritt = [100, 250, 500, 1000, 2500, 5000].find((s) => max / s <= 6) || 10000;
  const oben = Math.ceil(max / schritt) * schritt, B = 640, H = 230, L = 52, U = 40, T = 16, gb = (B - L - 8) / tage.length, sb = Math.min(34, (gb - 14) / kassen.length);
  const y = (v) => T + (H - T - U) * (1 - v / oben);
  let svg = "";
  for (let v = 0; v <= oben; v += schritt) svg += `<line x1="${L}" x2="${B - 8}" y1="${y(v)}" y2="${y(v)}" class="wmf-gitter"/><text x="${L - 6}" y="${y(v) + 3}" text-anchor="end" class="wmf-ax">${wmfZahl(v)} €</text>`;
  tage.forEach((d, i) => {
    const x0 = L + i * gb + (gb - sb * kassen.length) / 2;
    kassen.forEach((k, j) => {
      const z = d.kassen[k], v = z?.umsatz, x = x0 + j * sb;
      if (v == null) { if (d.vorlaeufig) svg += `<text x="${x + sb / 2}" y="${y(0) - 4}" text-anchor="middle" class="wmf-ax">offen</text>`; return; }
      svg += `<rect x="${x + 1}" y="${y(v)}" width="${sb - 2}" height="${Math.max(0, y(0) - y(v))}" rx="3" fill="${WMF_FARBE.k[j % 4]}"${z.quelle === "abschluss" ? "" : ' fill-opacity=".5" stroke-dasharray="3 2" stroke="#555"'}><title>${esc(wmfKasse(k))} ${esc(wmfTag(d.tag))}: ${esc(wmfEuro(v))}</title></rect>
        <text x="${x + sb / 2}" y="${y(v) - 4}" text-anchor="middle" class="wmf-wert">${wmfEuroKurz(v)}</text>`;
    });
    svg += `<text x="${L + i * gb + gb / 2}" y="${H - U + 16}" text-anchor="middle" class="wmf-tagtxt">${esc(wmfTag(d.tag))}</text>
      <text x="${L + i * gb + gb / 2}" y="${H - U + 30}" text-anchor="middle" class="wmf-ax">gesamt ${wmfEuroKurz(d.summe.umsatz)} €${d.vorlaeufig ? " (vorl.)" : ""}</text>`;
  });
  return `<div class="wmf-leg">${kassen.map((k, j) => `<span><i style="background:${WMF_FARBE.k[j % 4]}"></i>${esc(wmfKasse(k))}</span>`).join("")}<span><i class="wmf-i-vl"></i>vorläufig</span></div>
    <svg viewBox="0 0 ${B} ${H}" class="wmf-svg" role="img" aria-label="Umsatz je Markttag und Kasse">${svg}</svg>`;
}
function wmfBalkenOhneBon(r) {
  const tage = (r.tage || []).filter((d) => d.ohneBon);
  if (!tage.length) return '<p class="hinweis">Noch kein abgeschlossener Tag mit Zählung.</p>';
  const max = Math.max(...tage.map((d) => d.ohneBon.gesamt), 1), B = 640, L = 64, R = 150, zh = 30, H = tage.length * zh + 26, w = (v) => ((B - L - R) * v) / max;
  let svg = "";
  tage.forEach((d, i) => {
    const y0 = 6 + i * zh, g = d.summe.umsatz, o = d.ohneBon.schaetzung;
    svg += `<text x="${L - 6}" y="${y0 + 15}" text-anchor="end" class="wmf-tagtxt">${esc(wmfTag(d.tag))}</text>
      <rect x="${L}" y="${y0 + 2}" width="${w(g)}" height="18" rx="3" fill="${WMF_FARBE.k[0]}"><title>gebucht ${esc(wmfEuro(g))}</title></rect>
      <rect x="${L + w(g) + 1}" y="${y0 + 2}" width="${w(o)}" height="18" rx="3" fill="${WMF_FARBE.ohne}"><title>ohne Bon ${esc(wmfEuro(o))}</title></rect>
      <text x="${L + w(g) + w(o) + 6}" y="${y0 + 10}" class="wmf-wert">${wmfEuroKurz(d.ohneBon.gesamt)} €</text>
      <text x="${L + w(g) + w(o) + 6}" y="${y0 + 21}" class="wmf-ax">davon ohne Bon ${d.ohneBon.unsicher ? "≈ " : ""}${wmfEuroKurz(o)} € (${d.ohneBon.anteil ?? "–"} %)</text>`;
  });
  return `<div class="wmf-leg"><span><i style="background:${WMF_FARBE.k[0]}"></i>in der Kasse gebucht</span><span><i style="background:${WMF_FARBE.ohne}"></i>ohne Bon (geschätzt)</span></div>
    <svg viewBox="0 0 ${B} ${H}" class="wmf-svg" role="img" aria-label="Umsatz je Markttag: gebucht und ohne Bon">${svg}</svg>`;
}

// ---- Abschnitte ----
function wmfKopfHtml(r) {
  const g = r.gesamt || {}, tage = (r.tage || []).filter((d) => d.summe), von = tage[0]?.tag, bis = tage[tage.length - 1]?.tag;
  const kachel = (w, t, u, art = "") => `<div class="wmf-kachel ${art}"><b>${w}</b><span>${t}</span>${u ? `<small>${u}</small>` : ""}</div>`;
  const ob = g.ohneBon;
  return `<div class="wmf-band"><img src="kc-kochmuetze-weiss.webp" alt=""><div><h3>Wechselgeld &amp; Kasseneinnahmen</h3>
      <div>Weihnachtsmarkt ${esc(String(r.jahr))}${von ? ` · Markttage ${esc(wmfTag(von))}–${esc(wmfTag(bis))}` : ""} · ${esc(wmfKassenListe(r).map(wmfKasse).join(", ") || "keine Kasse")} · Geldkassette</div></div></div>
    <div class="wmf-kacheln">
      ${kachel(wmfEuro(g.wechselgeld), "Wechselgeld an die Kassen", `${g.uebergaben || 0} Ausgaben`)}
      ${kachel(wmfFeld(g, "umsatz"), "Umsatz laut Kasse", `${wmfZahl(g.bons)} Bons${g.vorlaeufig ? " · mit vorläufigen Zahlen" : ""}`)}
      ${kachel(wmfFeld(g, "trinkgeld"), "Trinkgeld in der Kasse", "")}
      ${kachel(wmfFeld(g, "personal"), "Personalverkauf", g.personalAnzahl != null ? `${wmfZahl(g.personalAnzahl)} Buchungen` : "")}
      ${kachel(wmfFeld(g, "unbar"), "auf Konto (unbar)", "")}
      ${ob ? kachel(`≈ ${wmfEuro(ob.schaetzung)}`, "Einnahmen ohne Bon", `geschätzt, ${esc(wmfTag(ob.von))}–${esc(wmfTag(ob.bis))} · ${ob.anteil ?? "–"} %`, "ohne") : ""}
    </div>`;
}
function wmfGesternHtml(r) {
  const x = new Date(r.heute + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() - 1);
  const gestern = x.toISOString().slice(0, 10), mit = (r.tage || []).filter((d) => d.summe || d.wechselgeld != null);
  const d = (r.tage || []).find((t) => t.tag === gestern) || mit[mit.length - 1]; if (!d) return "";
  const heute = (r.tage || []).find((t) => t.tag === r.heute);
  const k = (t, w, u) => `<div class="wmf-kachel klein"><b>${w}</b><span>${t}</span>${u ? `<small>${u}</small>` : ""}</div>`;
  return `<h4 class="wmf-h">${d.tag === gestern ? "Gestern" : "Letzter Markttag"} · ${esc(wmfTag(d.tag))} ${d.vorlaeufig ? wmfMarke("vorläufig – Abschluss fehlt noch") : wmfMarke("abgeschlossen", "gruen")}</h4>
    <div class="wmf-kacheln">${k("Einnahmen (Umsatz)", wmfFeld(d.summe, "umsatz"), d.summe ? `bar ${wmfFeld(d.summe, "bar")} · unbar ${wmfFeld(d.summe, "unbar")}` : "")}
      ${k("Wechselgeld (Money Butler)", wmfEuro(d.wechselgeld), d.uebergaben.length ? d.uebergaben.map((u) => `${esc(u.art)} ${esc(wmfUhr(u.um))} Uhr`).join(" · ") : "keine Sendung bekannt")}
      ${k("Kassette gezählt", d.kassette ? wmfEuro(d.kassette.betrag) : "–", d.kassette ? `${esc(d.kassette.art)} · ${esc(wmfWann(d.kassette.um))}` : "noch keine Zählung")}
      ${k("Trinkgeld / Entnahmen", `${wmfFeld(d.summe, "trinkgeld")} / ${wmfFeld(d.summe, "entnahme")}`, d.summe?.personal != null ? `Personal ${wmfFeld(d.summe, "personal")}` : "")}</div>
    ${heute && heute.tag !== d.tag && (heute.wechselgeld != null || heute.summe) ? `<p class="hinweis">Heute (${esc(wmfTag(heute.tag))}): Wechselgeld ${wmfEuro(heute.wechselgeld)}${heute.summe ? ` · Umsatz bisher ${wmfFeld(heute.summe, "umsatz")} ${wmfMarke("vorläufig")}` : ""}</p>` : ""}`;
}
function wmfSollHtml(r) {
  const zeilen = (r.tage || []).filter((d) => d.summe || d.kassette).map((d) => {
    const a = d.abgleich, hinweis = [d.vorlaeufig ? "Abschluss fehlt noch" : "", a?.quelle === "gerechnet" ? "kein Abgleich im System – selbst gerechnet" : "",
      (d.ohneAbschluss || []).length ? `${d.ohneAbschluss.map(wmfKasse).join(", ")} ohne Abschluss` : "", !d.kassette && !d.vorlaeufig ? "noch keine Zählung" : ""].filter(Boolean).join(" · ");
    return `<tr><th scope="row">${esc(wmfTag(d.tag))} <small>${esc(d.kassette?.art || "")}</small></th><td>${d.kassette ? `<b>${wmfEuro(d.kassette.betrag)}</b>` : "–"}</td>
      <td>${a?.soll != null ? wmfEuro(a.soll) : "–"}</td><td>${wmfDiff(a?.differenz)}</td><td class="wmf-hw">${esc(hinweis)}</td></tr>`;
  }).join("");
  return `<div class="wmf-tab"><table><thead><tr><th>Tag</th><th>Gezählt</th><th>Soll</th><th>Differenz</th><th>Hinweis</th></tr></thead><tbody>${zeilen || '<tr><td colspan="5">Noch keine Zählung.</td></tr>'}</tbody></table></div>`;
}
function wmfWechselgeldHtml(r) {
  const kassen = wmfKassenListe(r).filter((k) => (r.tage || []).some((d) => d.uebergaben.some((u) => u.kassen[k])));
  const zeilen = (r.tage || []).filter((d) => d.uebergaben.length).map((d) => d.uebergaben.map((u, i) => {
    const best = Object.keys(u.kassen || {}), hw = best.length ? `bestätigt ${best.map((k) => `${wmfKasse(k)} ${wmfUhr(u.kassen[k].um)}`).join(", ")}` : "keine Empfangsbestätigung im System";
    return `<tr><th scope="row">${i ? "" : esc(wmfTag(d.tag))}</th><td>${esc(wmfUhr(u.um))}</td><td>${esc(u.art)}</td><td><b>${wmfEuro(u.betrag)}</b></td>
      ${kassen.map((k) => `<td>${u.kassen[k]?.betrag != null ? wmfEuro(u.kassen[k].betrag) : "–"}</td>`).join("")}<td class="wmf-hw">${esc(hw)}</td></tr>`;
  }).join("") + `<tr class="wmf-summe"><td></td><td colspan="2">Summe ${esc(wmfTag(d.tag))}</td><td><b>${wmfEuro(d.wechselgeld)}</b></td>${kassen.map(() => "<td></td>").join("")}<td></td></tr>`).join("");
  return `<div class="wmf-tab"><table><thead><tr><th>Tag</th><th>Uhrzeit</th><th>Art</th><th>Betrag</th>${kassen.map((k) => `<th>${esc(wmfKasse(k))}</th>`).join("")}<th>Hinweis</th></tr></thead>
    <tbody>${zeilen || `<tr><td colspan="${5 + kassen.length}">Noch keine Sendung.</td></tr>`}</tbody>
    ${zeilen ? `<tfoot><tr><th scope="row" colspan="3">Wechselgeld gesamt</th><td>${wmfEuro(r.gesamt?.wechselgeld)}</td>${kassen.map(() => "<td></td>").join("")}<td></td></tr></tfoot>` : ""}</table></div>`;
}
function wmfEinnahmenHtml(r) {
  const sp = (z, f) => `<td>${wmfFeld(z, f)}</td>`;
  const zeilen = (r.tage || []).filter((d) => d.summe).map((d) => Object.entries(d.kassen).sort(([a], [b]) => a.localeCompare(b)).map(([k, z], i) => {
    const art = z.quelle === "abschluss" ? (z.abschluesse.length > 1 ? `${z.abschluesse.length} Abschlüsse (${z.abschluesse.map((a) => wmfUhr(a.um)).join(", ")})` : `Abschluss ${wmfUhr(z.abschluesse[0]?.um)}`)
      : z.quelle === "teilweise" ? `Abschluss + ${wmfZahl(z.offen?.bons)} Bons danach` : d.vorlaeufig ? "noch kein Abschluss" : "ohne Abschluss";
    return `<tr><th scope="row">${i ? "" : esc(wmfTag(d.tag))}</th><td>${esc(wmfKasse(k))}${z.quelle === "abschluss" ? "" : " " + wmfMarke(d.vorlaeufig ? "vorläufig" : "ohne Abschluss")}</td><td class="wmf-hw">${esc(art)}</td>
      <td>${wmfZahl(z.bons)}</td><td><b>${wmfEuro(z.umsatz)}</b></td>${sp(z, "bar")}${sp(z, "unbar")}<td>${wmfFeld(z, "personal")} <small>${z.personalAnzahl != null ? `(${z.personalAnzahl})` : ""}</small></td>${sp(z, "helfer")}${sp(z, "trinkgeld")}${sp(z, "entnahme")}</tr>`;
  }).join("") + `<tr class="wmf-summe"><td></td><td colspan="2">Summe ${esc(wmfTag(d.tag))}${d.vorlaeufig ? " " + wmfMarke("vorläufig") : ""}</td><td>${wmfZahl(d.summe.bons)}</td><td><b>${wmfFeld(d.summe, "umsatz")}</b></td>${sp(d.summe, "bar")}${sp(d.summe, "unbar")}${sp(d.summe, "personal")}${sp(d.summe, "helfer")}${sp(d.summe, "trinkgeld")}${sp(d.summe, "entnahme")}</tr>`).join("");
  const g = r.gesamt || {};
  return `<div class="wmf-tab"><table><thead><tr><th>Tag</th><th>Kasse</th><th>Abschluss</th><th>Bons</th><th>Umsatz</th><th>davon bar</th><th>auf Konto</th><th>Personal (Anz.)</th><th>Helfer</th><th>Trinkgeld</th><th>Entnahmen</th></tr></thead>
    <tbody>${zeilen || '<tr><td colspan="11">Noch keine Einnahmen.</td></tr>'}</tbody>
    ${zeilen ? `<tfoot><tr><th scope="row" colspan="3">Gesamt</th><td>${wmfZahl(g.bons)}</td><td>${wmfFeld(g, "umsatz")}</td>${sp(g, "bar")}${sp(g, "unbar")}${sp(g, "personal")}${sp(g, "helfer")}${sp(g, "trinkgeld")}${sp(g, "entnahme")}</tr></tfoot>` : ""}</table></div>`;
}
function wmfOhneBonHtml(r) {
  const tage = (r.tage || []).filter((d) => d.ohneBon), ob = r.gesamt?.ohneBon;
  const zeilen = tage.map((d) => { const o = d.ohneBon; return `<tr><th scope="row">${esc(wmfTag(d.tag))}</th><td>${wmfEuro(d.summe.umsatz)}</td><td>${wmfDiff(o.ueberschuss)}</td><td>${o.erklaerbar ? "−" + wmfEuro(o.erklaerbar) : "–"}</td>
    <td class="wmf-ohne"><b>${o.unsicher ? "≈ " : ""}${wmfEuro(o.schaetzung)}</b></td><td><b>${wmfEuro(o.gesamt)}</b></td><td>${o.anteil ?? "–"} %</td><td class="wmf-hw">${o.unsicher ? "unsicherer: Abgleich selbst gerechnet oder Kasse ohne Abschluss" : ""}</td></tr>`; }).join("");
  return `${wmfBalkenOhneBon(r)}<div class="wmf-tab"><table><thead><tr><th>Markttag</th><th>Umsatz laut Kasse</th><th>Überschuss Zählung</th><th>davon erklärbar</th><th>ohne Bon (geschätzt)</th><th>geschätzter Gesamtumsatz</th><th>Anteil ohne Bon</th><th>Hinweis</th></tr></thead>
    <tbody>${zeilen || '<tr><td colspan="8">Noch kein abgeschlossener Tag mit Zählung.</td></tr>'}</tbody>
    ${ob ? `<tfoot><tr><th scope="row">${esc(wmfTag(ob.von))}–${esc(wmfTag(ob.bis))}</th><td>${wmfEuro(ob.umsatz)}</td><td></td><td></td><td class="wmf-ohne">≈ ${wmfEuro(ob.schaetzung)}</td><td>${wmfEuro(ob.gesamt)}</td><td>${ob.anteil ?? "–"} %</td><td></td></tr></tfoot>` : ""}</table></div>
    <div class="wmf-kasten"><b>Was die Schätzung kann – und was nicht</b><ul>
      <li>Sie zeigt den <b>Geldbetrag</b>, der ohne Bon in die Kassette kam – nicht, welche Artikel. Artikelstatistik und Bestand bleiben unvollständig.</li>
      <li>Sie unterstellt, dass der Überschuss aus Verkäufen ohne Bon stammt. Abgezogen wird nur, was sich in den Daten erklärt: Wechselgeld des Money Butlers, das in keinem Abschluss steht (z. B. Nachschub nach dem Abschluss), und Bargeld gebuchter Verkäufe ohne Abschluss. Restgeld vom Vortag oder ungebuchtes Trinkgeld stecken ebenfalls im Überschuss.</li>
      <li>Die Kassette wird für alle Kassen gemeinsam gezählt – welche Kasse wie viel ohne Bon eingenommen hat, ist nicht bestimmbar.</li>
      <li>Bareinnahmen müssen vollständig aufgezeichnet werden: die Schätzung mit dem Kassenwart abstimmen und als Einnahme verbuchen.</li></ul></div>`;
}
function wmfQuellenHtml(r) {
  const q = r.quellen || {}, alt = (iso) => iso && (Date.now() - Date.parse(iso)) / 60000 > WMF_ALT_MIN;
  const z = (t, iso) => `<li>${t}: ${iso ? `Stand ${esc(wmfWann(iso))}${alt(iso) ? " " + wmfMarke("älter als 30 Min.") : ""}` : wmfMarke("unbekannt")}</li>`;
  const ok = (t, x) => `<li>${t}: ${x ? "abgerufen" : wmfMarke("nicht abrufbar")}</li>`;
  return `<details class="wmf-quellen"><summary>Woher kommen die Zahlen?</summary><ul>
    ${z("Kassenabschlüsse (Mini-PC)", q.abschluesse)}${z("Trinkgeld/Entnahmen ohne Abschluss (Mini-PC)", q.bargeld)}${z("Empfangsbestätigungen Wechselgeld (Mini-PC)", q.wechselgeld_kasse)}
    ${ok("Wechselgeld-Sendungen (Money Butler)", q.money_butler)}${ok("Kassettenzählung (Money Butler)", q.kassette)}${ok("Abgleich (Money Butler)", q.abgleich)}${ok("Live-Buchungen für vorläufige Zahlen", q.buchungen)}</ul>
    <p class="hinweis"><small><b>Umsatz</b> = Gesamtumsatz laut Kasse (alle Abschlüsse des Tages, auch Zwischenabschlüsse; ohne Personal/Helfer) · <b>auf Konto</b> = auf Rechnung ·
    <b>Personal</b> = Verkauf an Mitglieder/Personal · <b>Helfer</b> = Bühnenpersonal/Künstler · <b>Soll</b> = Wechselgeld + Barumsatz + Trinkgeld − Entnahmen laut Abschlüssen ·
    <b>vorläufig</b> = Abschluss fehlt noch, Zahlen aus den Live-Buchungen · <b>*</b> = nicht für alle Kassen bekannt. Nur lesend abgefragt, nichts geändert.</small></p></details>`;
}
const WMF_STIL = `.wmf{padding:0;overflow:hidden;--wr:${WMF_FARBE.rot};--wb:${WMF_FARBE.beige}}.wmf>.wmf-innen{padding:10px 12px 12px}
  .wmf .wmf-zeile{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;justify-content:space-between;margin:0 0 8px}
  .wmf .wmf-band{display:flex;gap:12px;align-items:center;background:var(--wr);color:#fff;border-radius:12px;padding:10px 14px;margin:0 0 10px}.wmf .wmf-band img{width:46px;height:auto}
  .wmf .wmf-band h3{margin:0;font-size:1.25rem;color:#fff}.wmf .wmf-band div div{font-size:.85rem;opacity:.9}
  .wmf .wmf-h{margin:14px 0 6px;color:var(--wr)}.wmf .wmf-kacheln{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px}
  .wmf .wmf-kachel{display:flex;flex-direction:column;align-items:center;text-align:center;gap:2px;padding:10px 8px;border-radius:12px;background:var(--wb);color:#2b1a1c}
  .wmf .wmf-kachel b{font-size:1.3rem;color:var(--wr)}.wmf .wmf-kachel.klein b{font-size:1.1rem}.wmf .wmf-kachel span{font-size:.85rem}.wmf .wmf-kachel small{font-size:.75rem;opacity:.75}
  .wmf .wmf-kachel.ohne{background:#fff6dc;outline:1px solid #f0d58a}.wmf .wmf-kachel.ohne b{color:#9a6200}
  .wmf .wmf-marke{display:inline-block;border-radius:6px;padding:0 6px;font-size:.75rem;font-weight:600;vertical-align:1px}.wmf .wmf-marke.gelb{background:#f7dc6f;color:#5a4300}.wmf .wmf-marke.gruen{background:#d5f0dc;color:#1d6b35}
  .wmf .wmf-diagramm{border:1px solid #ecdcc6;border-radius:12px;padding:8px 10px;background:#fff}
  .wmf .wmf-svg{width:100%;height:auto;display:block}.wmf .wmf-gitter{stroke:#e6ddd0;stroke-width:1}.wmf .wmf-ax{font-size:9px;fill:#6b5b55}.wmf .wmf-wert{font-size:10px;font-weight:700;fill:#2b1a1c}.wmf .wmf-tagtxt{font-size:11px;font-weight:700;fill:#2b1a1c}
  .wmf .wmf-leg{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:.85rem;margin:0 0 4px}.wmf .wmf-leg i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:5px;vertical-align:-1px}
  .wmf .wmf-i-vl{background:#bbb;opacity:.6;outline:1px dashed #555}
  .wmf .wmf-tab{overflow-x:auto;margin:4px 0}.wmf table{border-collapse:collapse;font-size:.82rem;width:100%;background:#fff}
  .wmf thead th{background:var(--wr);color:#fff;font-weight:600}.wmf th,.wmf td{padding:5px 7px;text-align:right;white-space:nowrap;border-bottom:1px solid #eadfce}
  .wmf th:first-child,.wmf td:first-child,.wmf th:nth-child(2),.wmf td:nth-child(2){text-align:left}.wmf thead th:last-child{text-align:left}.wmf .wmf-hw{text-align:left;white-space:normal;min-width:180px;font-size:.75rem;color:#5d4d47}
  .wmf tbody th{color:#2b1a1c;background:#fff}.wmf .wmf-summe td{background:var(--wb);font-weight:600}.wmf tfoot th,.wmf tfoot td{background:#ead9c3;font-weight:700;color:var(--wr)}
  .wmf .wmf-plus{color:#1d7a3a;font-weight:700}.wmf .wmf-minus{color:#b03a2e;font-weight:700}.wmf .wmf-ohne{color:#9a6200}
  .wmf .wmf-kasten{margin:8px 0;padding:8px 12px;border-left:4px solid #e6b325;background:#fff8e1;border-radius:6px;font-size:.85rem}.wmf .wmf-kasten ul{margin:4px 0 0;padding-left:18px}
  .wmf .wmf-quellen{margin-top:12px}`;
function wmfZeichnen() {
  const el = document.getElementById("wmFin"); if (!el) return wmfStopp();
  const r = WMF.daten;
  el.innerHTML = `<div class="karte wmf"><style>${WMF_STIL}</style><div class="wmf-innen">
    <div class="wmf-zeile"><b>💶 Finanzbericht · live</b><span class="hinweis">${WMF.laedt ? "Wird geladen …" : r ? `Stand ${esc(wmfWann(r.jetzt))} · alle 2 Min. neu` : ""}</span>
      <button type="button" class="knopf klein" data-wmfneu>↻ Neu laden</button></div>
    ${WMF.fehler ? `<p class="hinweis" style="color:#b03a2e">⚠️ ${esc(WMF.fehler)}${r ? " – unten der letzte Stand." : ""}</p>` : ""}
    ${r ? `${wmfKopfHtml(r)}${wmfGesternHtml(r)}
      <h4 class="wmf-h">Umsatz je Markttag und Kasse</h4><div class="wmf-diagramm">${wmfSaeulen(r)}</div>
      <h4 class="wmf-h">Gezählt gegen Soll (Geldkassette, alle Kassen)</h4>${wmfSollHtml(r)}
      <h4 class="wmf-h">1 · Wechselgeld an die Kassen</h4><p class="hinweis">Ausgegeben über den Money Butler aus der Geldkassette. „Bestätigt“ = die Kasse hat den Empfang quittiert.</p>${wmfWechselgeldHtml(r)}
      <h4 class="wmf-h">2 · Einnahmen je Tag und Kasse</h4><p class="hinweis">Alle Abschlüsse eines Tages zusammen (Zwischenabschlüsse eingeschlossen, Leerabschlüsse ohne Bons weggelassen).</p>${wmfEinnahmenHtml(r)}
      <h4 class="wmf-h">3 · Geschätzte Einnahmen ohne Bon</h4><div class="wmf-diagramm">${wmfOhneBonHtml(r)}</div>
      ${wmfQuellenHtml(r)}` : WMF.fehler ? "" : '<p class="hinweis">Zahlen werden geholt …</p>'}</div></div>`;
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
