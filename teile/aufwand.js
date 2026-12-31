// ---------- KC-CLUB-VORSCHUSS (Wunsch Hansi 29.12.2026: „Der Vorschuss muss zwischendurch eingegeben werden können. Pro Person unterschiedlich“ – „erstmal
// nur für Admin“). Büro → 🎄 Weihnachtsmarkt → „<Jahr> › Aufwandsentschädigungen“. Mitglieder sehen und bekommen noch nichts.
// ---------- KC-CLUB-AUFWAND-BLATT (Hansi 30.12.2026: „bereite das Abrechnungsblatt vor … Eingabefeld für den Betrag, damit das änderbar ist“) ----------
// Gerechnet wird nur auf dem Server (aufwandStunden/aufwandRechnen). Bis zum Festschreiben steht „Entwurf“ auf dem Blatt.
// ---------- KC-CLUB-AUFWAND-ABSCHLUSS (Hansi 31.12.2026: „bau Festschreiben, Ausgezahlt und Doppelt-Sperre“) – die Sperre sitzt in der Datenbank ----------
// Konzept: KICC docs/club-app-aufwandsentschaedigung.
// Nichts wird gelöscht: Storno mit Grund. Nicht geladen heißt „nicht geladen“, nie 0 € (Regel 11). Nach jeder Änderung: node tools/teile-pruefsumme.mjs
const AEV = { jahr: 0, daten: null, abr: null, satzText: null, fehler: "", laedt: false, sendet: false, form: null, zahlt: null };
const aevTag = (d) => { const [j, m, t] = String(d || "").slice(0, 10).split("-"); return t ? `${t}.${m}.${j}` : "–"; };
const aevArt = (a) => (a === "bar" ? "💶 bar" : "🏦 Überweisung");
// Deutsche Schreibweise: „50“, „50,5“, „1.250,00“, auch „50.00“. „1.250“ sind 1250 €. Alles andere → null (nie raten)
function aevBetrag(text, max = 5000) {
  const t = String(text ?? "").replace(/[\s€]/g, "");
  let n = NaN;
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(t)) n = Number(t.replace(/\./g, "").replace(",", "."));
  else if (/^\d+([.,]\d{1,2})?$/.test(t)) n = Number(t.replace(",", "."));
  return Number.isFinite(n) && n > 0 && n <= max ? Math.round(n * 100) / 100 : null;
}
const aevSumme = (liste) => liste.filter((x) => !x.storno).reduce((c, x) => c + Math.round(x.betrag * 100), 0) / 100; // in Cent addiert
const aevNeu = () => ({ id: sqNeueId(), person: "", betrag: "", datum: heuteIso(), art: "bar", notiz: "" });
function aevFormMerken() { if (AEV.zahlt && $("aevZDatum")) Object.assign(AEV.zahlt, { datum: $("aevZDatum").value, art: $("aevZArt").value }); if ($("aevSatz")) AEV.satzText = $("aevSatz").value; if (!AEV.form || !$("aevPerson")) return; Object.assign(AEV.form, { person: $("aevPerson").value, betrag: $("aevBetrag").value, datum: $("aevDatum").value, art: $("aevArt").value, notiz: $("aevNotiz").value }); }
function aevFormHtml(d) {
  const f = AEV.form;
  return `<div class="karte" style="margin:8px 0"><b>➕ Vorschuss eintragen</b>
    <label class="feld">Mitglied<select id="aevPerson"><option value="">– bitte wählen –</option>${d.mitglieder.map((m) => `<option value="${esc(m.id)}"${m.id === f.person ? " selected" : ""}>${esc(m.name)}</option>`).join("")}</select></label>
    <label class="feld">Betrag in Euro<input id="aevBetrag" type="text" inputmode="decimal" autocomplete="off" maxlength="12" placeholder="z. B. 50,00" value="${esc(f.betrag)}"></label>
    <label class="feld">Ausgezahlt am<input id="aevDatum" type="date" min="${AEV.jahr}-01-01" max="${heuteIso()}" value="${esc(f.datum)}"></label>
    <label class="feld">Wie<select id="aevArt"><option value="bar"${f.art === "bar" ? " selected" : ""}>💶 bar</option><option value="ueberweisung"${f.art === "ueberweisung" ? " selected" : ""}>🏦 Überweisung</option></select></label>
    <label class="feld">Notiz (freiwillig)<input id="aevNotiz" type="text" maxlength="200" value="${esc(f.notiz)}"></label>
    <div class="knoepfe"><button type="button" class="knopf haupt" data-aev="speichern"${AEV.sendet ? " disabled" : ""}>💾 Vorschuss speichern</button></div></div>`;
}
const aevZahl = (n) => String(n).replace(".", ","), aevSatzFeld = () => (AEV.abr?.satz == null ? "" : AEV.abr.satz.toFixed(2).replace(".", ","));
function aevSatzHtml(a) {
  return `<div class="karte" style="margin:8px 0"><b>⏱️ Betrag je Stunde</b>
    <p class="hinweis" style="margin:4px 0">${a.satz == null ? "<b>Noch nicht festgelegt</b> – ohne ihn gibt es keine Auszahlungsbeträge." : `Gilt für alle: <b>${eur(a.satz)}</b> (seit ${esc(aevTag(a.satzSeit))}). Du kannst ihn jederzeit ändern; festgeschriebene Abrechnungen bleiben, wie sie sind.`}</p>
    <label class="feld">Betrag je Stunde in Euro<input id="aevSatz" type="text" inputmode="decimal" autocomplete="off" maxlength="8" placeholder="noch offen" value="${esc(AEV.satzText ?? aevSatzFeld())}"></label>
    <div class="knoepfe"><button type="button" class="knopf haupt" data-aev="satz"${AEV.sendet ? " disabled" : ""}>💾 Betrag speichern</button></div></div>`;
}
// Knöpfe je Person: Entwurf → festschreiben; festgeschrieben → drucken, ausgezahlt, stornieren; ausgezahlt → drucken, stornieren
function aevStandHtml(x) {
  const k = (was, text, haupt) => `<button type="button" class="knopf klein${haupt ? " haupt" : ""}" data-aev="${was}" data-id="${esc(x.id)}"${AEV.sendet ? " disabled" : ""}>${text}</button>`, a = x.abr, zurueck = x.auszahlung < 0;
  if (!a) return `<div class="knoepfe">${k("blatt", "📄 Entwurf ansehen")}${x.sperrt || x.auszahlung == null ? "" : k("fest", "🔒 Festschreiben", 1)}</div>`;
  const zahlt = AEV.zahlt?.id === a.id && !a.ausgezahlt ? `<div style="border-top:1px solid var(--linie, #ddd);padding-top:8px;margin-top:8px">
      <label class="feld">${zurueck ? "Zurückgezahlt am" : "Ausgezahlt am"}<input id="aevZDatum" type="date" min="${AEV.jahr}-01-01" max="${heuteIso()}" value="${esc(AEV.zahlt.datum)}"></label>
      <label class="feld">Wie<select id="aevZArt"><option value="bar"${AEV.zahlt.art === "bar" ? " selected" : ""}>💶 bar</option><option value="ueberweisung"${AEV.zahlt.art === "ueberweisung" ? " selected" : ""}>🏦 Überweisung</option></select></label>
      <div class="knoepfe">${k("zahlen", `✅ ${eur(Math.abs(x.auszahlung))} ${zurueck ? "erhalten" : "ausgezahlt"}`, 1)}${k("zahltweg", "Abbrechen")}</div></div>` : "";
  return `<p style="margin:4px 0">${a.ausgezahlt ? `✅ <b>${esc(a.nummer)}</b> · ${zurueck ? "zurückgezahlt" : "ausgezahlt"} am ${esc(aevTag(a.ausgezahlt))} · ${aevArt(a.art)}` : `🔒 <b>${esc(a.nummer)}</b> · festgeschrieben am ${esc(aevTag(a.am))} · noch nicht ${zurueck ? "zurückgezahlt" : "ausgezahlt"}`}</p>
    <div class="knoepfe">${k("blatt", "🖨️ Blatt")}${a.ausgezahlt || zahlt ? "" : k("zahlt", zurueck ? "✅ Zurückgezahlt" : "✅ Ausgezahlt", 1)}${k("abrstorno", "🚫 Stornieren")}</div>${zahlt}`;
}
const aevPerson = (id) => AEV.abr?.personen.find((x) => x.id === id);
// Eine Aktion senden: Doppeltippen sperren, danach frisch laden (auch nach „Zahlen haben sich geändert“)
async function aevTun(fn) {
  if (AEV.sendet) return; aevFormMerken(); AEV.sendet = true;
  try { await fn(); } catch (e) { meldeFehler(e); if (e?.status === 409) await aevLaden(); }
  finally { AEV.sendet = false; aevZeichnen(); }
}
const aevFestschreiben = (pid) => aevTun(async () => {
  const x = aevPerson(pid); if (!x || x.abr || x.auszahlung == null || x.sperrt) return;
  const hinweise = x.hinweise.map((h) => `⚠️ ${h.text}`).join("\n");
  if (!(await frage(`Abrechnung festschreiben?\n\n${x.name}: ${x.auszahlung < 0 ? `Rückzahlung ${eur(-x.auszahlung)}` : eur(x.auszahlung)}\n${hinweise ? `\n${hinweise}\n` : ""}\nDanach sind die Zahlen fest. Die Anträge darin und die Vorschüsse von ${x.name} sind gesperrt. Ändern geht nur mit Storno.`, { ja: "🔒 Festschreiben", nein: "Abbrechen" }))) return;
  AEV.festId = AEV.festId?.pid === pid ? AEV.festId : { pid, id: sqNeueId() }; // gleiche Kennung beim zweiten Versuch: nie zwei Nummern
  const r = await api("aufwand_festschreiben", { id: AEV.festId.id, jahr: AEV.jahr, person: pid, erwartet: x.auszahlung }, { warten: true });
  AEV.festId = null; melde(`🔒 ${r.nummer} festgeschrieben – jetzt drucken und unterschreiben lassen`); await aevLaden();
});
const aevAuszahlen = (pid) => aevTun(async () => {
  const x = aevPerson(pid), z = AEV.zahlt; if (!x?.abr || x.abr.ausgezahlt || z?.id !== x.abr.id) return;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(z.datum) || z.datum > heuteIso() || z.datum < `${AEV.jahr}-01-01`) return melde("Bitte ein gültiges Datum wählen (nicht in der Zukunft).", true);
  await api("aufwand_auszahlen", { id: x.abr.id, datum: z.datum, art: z.art }, { warten: true });
  AEV.zahlt = null; melde(`✅ ${x.abr.nummer} als ${x.auszahlung < 0 ? "zurückgezahlt" : "ausgezahlt"} eingetragen`); await aevLaden();
});
const aevAbrStorno = (pid) => aevTun(async () => {
  const x = aevPerson(pid), a = x?.abr; if (!a) return;
  if (a.ausgezahlt && !(await frage(`${a.nummer} ist schon als ${x.auszahlung < 0 ? "zurückgezahlt" : "ausgezahlt"} eingetragen.\n\nNur stornieren, wenn kein Geld geflossen ist oder es zurückgegeben wurde – sonst wird der Betrag noch einmal abgerechnet.`, { ja: "Weiter zum Storno", nein: "Abbrechen" }))) return;
  const grund = await eingabe(`Abrechnung stornieren: ${a.nummer}, ${x.name}, ${eur(x.auszahlung)}.\n\nWarum?`, "", { vorschlaege: ["Zahlen waren falsch", "Vorschuss fehlte", "Stunden nachgetragen", "Versehentlich"] });
  if (grund === null) return;
  if (!grund.trim()) return melde("Bitte kurz den Grund angeben.", true);
  await api("aufwand_stornieren", { id: a.id, grund: grund.trim() }, { warten: true });
  AEV.zahlt = null; melde(`🚫 ${a.nummer} storniert – neu festschreiben ist möglich`); await aevLaden();
});
function aevPersonenHtml(a) {
  const mit = a.personen.filter((x) => x.stunden || x.fahrten.length || x.auslagen.length || x.vorschuesse.length || x.erstattet.length || x.hinweise.length || x.abr), ohne = a.personen.length - mit.length;
  const fest = mit.filter((x) => x.abr), bezahlt = fest.filter((x) => x.abr.ausgezahlt);
  return `<h4 style="margin:14px 0 4px">📄 Abrechnung je Person</h4>${fest.length ? `<p class="hinweis" style="margin:4px 0">🔒 ${fest.length} festgeschrieben · ✅ ${bezahlt.length} erledigt</p>${fest.some((x) => x.abr.satz !== a.satz) ? `<p class="hinweis" role="alert" style="margin:4px 0">⚠️ Anderer Betrag je Stunde als jetzt eingestellt: ${fest.filter((x) => x.abr.satz !== a.satz).map((x) => `${esc(x.name)} (${eur(x.abr.satz)})`).join(", ")}</p>` : ""}` : ""}${mit.map((x) => `<div class="karte" style="margin:8px 0">
    <div style="display:flex;justify-content:space-between;gap:10px"><b>${esc(x.name)}</b><b style="white-space:nowrap">${x.sperrt ? "⚠️ klären" : x.auszahlung == null ? "Betrag offen" : eur(x.auszahlung)}</b></div>
    <p class="hinweis" style="margin:4px 0">${aevZahl(x.stunden)} Std. · ${aevZahl(Math.round(x.fahrten.reduce((n, f) => n + f.km, 0) * 10) / 10)} km · Auslagen ${eur(x.auslagenSumme)}${x.vorschuesse.length ? ` · Vorschuss ${eur(aevSumme(x.vorschuesse))}` : ""}${x.erstattet.length ? ` · schon erstattet ${eur(aevSumme(x.erstattet))}` : ""}</p>
    ${x.hinweise.map((h) => `<p class="hinweis" style="margin:2px 0">${h.sperrt ? "⛔" : "⚠️"} ${esc(h.text)}</p>`).join("")}
    ${aevStandHtml(x)}</div>`).join("") || '<p class="hinweis">Noch keine Stunden, Fahrten oder Auslagen.</p>'}${ohne && mit.length ? `<p class="hinweis">${ohne} ${ohne === 1 ? "Mitglied" : "Mitglieder"} ohne Stunden, Fahrten und Auslagen.</p>` : ""}`;
}
// Das Blatt: Anschrift, Betreff, Anrede, 1. Stunden, 2. Fahrtkosten, 3. Auslagen, Abzüge, Unterschrift. Kopfbogen und Fußzeile kommen aus der Druckvorschau (KC_CD)
function aevBlattHtml(b, jahr, satz) {
  const o = "border:0;padding:1.3mm 2mm", r = `${o};text-align:right;white-space:nowrap;width:34mm;font-variant-numeric:tabular-nums`, offen = "noch offen";
  const z = (t, w, stil = "") => `<tr><td style="${o};${stil}">${t}</td><td style="${r};${stil}">${w}</td></tr>`, kopf = (t) => z(`<b>${t}</b>`, "", `background:${KC_CD.beige};color:${KC_CD.weinrot}`), ein = "padding-left:7mm";
  const minus = (n) => (n < 0 ? `+ ${eur(-n)}` : `− ${eur(n)}`), zurueck = b.auszahlung != null && b.auszahlung < 0, zahl = b.auszahlung == null ? offen : eur(Math.abs(b.auszahlung));
  const zeilen = [kopf("1. Einsatzstunden"), z(`${aevZahl(b.stunden)} Stunden × ${satz == null ? "Betrag je Stunde (noch nicht festgelegt)" : eur(satz)}`, b.stundenBetrag == null ? offen : eur(b.stundenBetrag), ein),
    kopf("2. Fahrtkosten"), ...(b.fahrten.length ? b.fahrten.map((f) => z(f.satz ? `${aevZahl(f.km)} km × ${eur(f.satz)}${Math.round(f.km * f.satz * 100) !== Math.round(f.betrag * 100) ? " (je Fahrt gerundet)" : ""}` : `${aevZahl(f.km)} km`, eur(f.betrag), ein)) : [z("keine", eur(0), ein)]),
    kopf("3. Auslagen (über die App beantragt)"), ...(b.auslagen.length ? b.auslagen.map((x) => z(`${esc(aevTag(x.datum))} · ${esc(x.text)}`, eur(x.betrag), ein)) : [z("keine", eur(0), ein)]),
    ...(b.auslagen.length > 1 ? [z("Summe Auslagen", eur(b.auslagenSumme), ein)] : []),
    z("<b>Gesamt</b>", `<b>${b.gesamt == null ? offen : eur(b.gesamt)}</b>`, `border-top:.5mm solid ${KC_CD.weinrot}`),
    ...b.vorschuesse.map((v) => z(`abzüglich Vorschuss vom ${esc(aevTag(v.datum))}`, minus(v.betrag))), ...b.erstattet.map((e) => z(`abzüglich bereits erstattet${e.datum ? ` am ${esc(aevTag(e.datum))}` : ""}`, minus(e.betrag))),
    z(`<b>${zurueck ? "Rückzahlung an den Club" : "Auszahlungsbetrag"}</b>`, `<b>${zahl}</b>`, `background:${KC_CD.weinrot};color:#fff;font-size:12.5pt`)];
  return `<div style="font-family:${KC_CD.schrift};font-size:11pt"><p style="margin:4mm 0 7mm">${[b.name, ...b.anschrift].map(esc).join("<br>")}</p>
    <h2 style="font-size:14pt;color:${KC_CD.weinrot};margin:0 0 4mm">Aufwandsentschädigung – Weihnachtsmarkt ${jahr}</h2>
    <p style="margin:0 0 3mm">${esc(b.anrede || "Hallo")} ${esc(b.vorname)},</p><p style="margin:0 0 3mm">vielen Dank für deinen Einsatz. Hier ist deine Abrechnung:</p>
    <table>${zeilen.join("")}</table>
    <div style="margin-top:6mm;border:.4mm solid ${KC_CD.weinrot};border-radius:2mm;padding:3mm 5mm;break-inside:avoid"><b>${zurueck ? "Betrag zurückgezahlt" : "Betrag erhalten"}</b><br>${zurueck ? "Ich habe" : "Ich habe den Betrag von"} <b>${b.auszahlung == null ? "________ €" : zahl}</b> ${zurueck ? "an den Club zurückgezahlt" : "erhalten"}. &nbsp; ${b.abr?.art === "bar" ? "☒" : "☐"} bar &nbsp; ${b.abr?.art === "ueberweisung" ? "☒" : "☐"} Überweisung
      <div style="display:flex;gap:10mm;margin-top:14mm;font-size:8.5pt"><div style="flex:1;border-top:.3mm solid #000;padding-top:1mm">Datum</div><div style="flex:1.6;border-top:.3mm solid #000;padding-top:1mm">Unterschrift ${esc(b.name)}</div></div></div></div>`;
}
async function aevBlattOeffnen(id) {
  if (AEV.sendet) return; AEV.sendet = true;
  try {
    const r = await api("aufwand_laden", { jahr: AEV.jahr, person: id }, { warten: true }), b = r.blatt; // immer frisch vom Server
    if (b.sperrt) return melde(b.hinweise.find((h) => h.sperrt).text, true);
    if (!b.anrede) melde("Lieber/Liebe ist für diese Person nicht hinterlegt – auf dem Blatt steht „Hallo“.");
    DRUCKARTEN.aufwand = { bauen: () => ({ titel: "Abrechnung", unter: b.abr ? `Nr. ${b.abr.nummer}` : "ENTWURF – noch nicht zur Auszahlung", ...(b.abr ? { rechts: esc(aevTag(b.abr.am)) } : {}), html: aevBlattHtml(b, r.jahr, r.satz) }) };
    druckStarten("aufwand");
  } catch (e) { meldeFehler(e); }
  finally { AEV.sendet = false; aevZeichnen(); }
}
async function aevSatzSpeichern() {
  if (AEV.sendet || !AEV.abr) return; aevFormMerken();
  const text = String(AEV.satzText ?? "").trim(), satz = text ? aevBetrag(text, 100) : null, alt = AEV.abr.satz;
  if (text && satz == null) return melde("Bitte einen Betrag zwischen 0,01 € und 100 € je Stunde eingeben, z. B. 8,00.", true);
  if (satz === alt) return melde(satz == null ? "Bitte zuerst einen Betrag eingeben." : "Dieser Betrag gilt schon.");
  const fest = AEV.abr.personen.filter((x) => x.abr && x.abr.satz !== satz).length;
  AEV.sendet = true;
  try {
    if (!(await frage(`Betrag je Stunde ${satz == null ? "wieder auf offen setzen" : alt == null ? "festlegen" : "ändern"}?\n\n${alt == null ? "" : `bisher ${eur(alt)} → `}${satz == null ? "noch offen" : eur(satz)} · gilt für alle, Weihnachtsmarkt ${AEV.jahr}${fest ? `\n\n⚠️ ${fest === 1 ? "1 Abrechnung ist" : `${fest} Abrechnungen sind`} schon mit einem anderen Betrag festgeschrieben und ${fest === 1 ? "bleibt" : "bleiben"} so. Damit alle dasselbe bekommen, dort stornieren und neu festschreiben.` : ""}`, { ja: "💾 Speichern", nein: "Abbrechen" }))) return;
    await api("aufwand_satz_speichern", { jahr: AEV.jahr, satz }, { warten: true });
    melde(satz == null ? "Betrag je Stunde ist wieder offen" : `✅ ${eur(satz)} je Stunde gespeichert`); if ($("aevBlatt")) $("aevBlatt").innerHTML = ""; AEV.satzText = null; await aevLaden();
  } catch (e) { meldeFehler(e); }
  finally { AEV.sendet = false; aevZeichnen(); }
}
function aevListeHtml(d) {
  if (!d.zeilen.length) return `<p class="hinweis">Noch kein Vorschuss für ${AEV.jahr} eingetragen.</p>`;
  const je = new Map(); for (const z of d.zeilen) { if (!je.has(z.person)) je.set(z.person, []); je.get(z.person).push(z); }
  return [...je.values()].sort((a, b) => a[0].name.localeCompare(b[0].name, "de")).map((zs) => `<div class="karte" style="margin:8px 0">
    <div style="display:flex;justify-content:space-between;gap:10px"><b>${esc(zs[0].name)}</b><b style="white-space:nowrap">${eur(aevSumme(zs))}</b></div>
    ${zs.map((z) => `<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:6px 0;border-top:1px solid var(--linie, #ddd)"><span${z.storno ? ' style="opacity:.65"' : ""}>${esc(aevTag(z.datum))} · ${aevArt(z.art)}${z.notiz ? `<br><small>${esc(z.notiz)}</small>` : ""}${z.storno ? `<br><small>🚫 storniert am ${esc(aevTag(z.storno.am))}: ${esc(z.storno.grund)}</small>` : ""}</span>
      <span style="white-space:nowrap;text-align:right">${z.storno ? `<s>${eur(z.betrag)}</s>` : `${eur(z.betrag)}<br><button type="button" class="knopf klein" data-aev="storno" data-id="${esc(z.id)}">Stornieren</button>`}</span></div>`).join("")}</div>`).join("");
}
function aevZeichnen() {
  const el = $("aevBlatt"); if (!el) return;
  aevFormMerken();
  const d = AEV.daten;
  el.innerHTML = `<div class="karte"><h3 style="margin:0">💶 Aufwandsentschädigungen ${AEV.jahr}</h3>
    <p class="hinweis" style="margin:4px 0">🔒 Nur für den Admin (Test) – Mitglieder sehen hier nichts und bekommen keine Nachricht.</p>
    ${AEV.fehler ? `<p class="hinweis" role="alert">⚠️ ${esc(AEV.fehler)}${d ? " – unten der letzte Stand." : " Beträge unbekannt."}</p><div class="knoepfe"><button type="button" class="knopf klein" data-aev="neu">↻ Neu laden</button></div>` : ""}
    ${d ? `${aevSatzHtml(AEV.abr)}${aevPersonenHtml(AEV.abr)}<h4 style="margin:14px 0 4px">💶 Vorschüsse</h4>${aevFormHtml(d)}<div style="display:flex;justify-content:space-between;gap:10px;margin:12px 0 4px"><b>Vorschüsse gesamt</b><b>${eur(aevSumme(d.zeilen))}</b></div>${aevListeHtml(d)}` : AEV.fehler ? "" : '<p class="hinweis">Wird geladen …</p>'}</div>`;
  el.oninput = el.onchange = aevFormMerken; // Eingaben überstehen ein Neuzeichnen des Ordners
  el.querySelectorAll("[data-aev]").forEach((b) => b.addEventListener("click", () => (b.dataset.aev === "speichern" ? aevSpeichern() : b.dataset.aev === "storno" ? aevStorno(b.dataset.id) : b.dataset.aev === "satz" ? aevSatzSpeichern() : b.dataset.aev === "blatt" ? aevBlattOeffnen(b.dataset.id)
    : b.dataset.aev === "fest" ? aevFestschreiben(b.dataset.id) : b.dataset.aev === "zahlen" ? aevAuszahlen(b.dataset.id) : b.dataset.aev === "abrstorno" ? aevAbrStorno(b.dataset.id)
    : b.dataset.aev === "zahlt" ? (AEV.zahlt = { id: aevPerson(b.dataset.id)?.abr.id, datum: heuteIso(), art: "bar" }, aevZeichnen()) : b.dataset.aev === "zahltweg" ? (AEV.zahlt = null, aevZeichnen()) : aevLaden())));
}
async function aevLaden() {
  if (AEV.laedt) return; AEV.laedt = true; const jahr = AEV.jahr;
  try { const [r, a] = await Promise.all([api("vorschuss_laden", { jahr }, { warten: !AEV.daten }), api("aufwand_laden", { jahr })]); if (jahr === AEV.jahr) { AEV.daten = r; AEV.abr = a; AEV.fehler = ""; } }
  catch (e) { if (jahr === AEV.jahr) AEV.fehler = fehlerText(e, "Nicht geladen."); }
  finally { AEV.laedt = false; }
  aevZeichnen(); if (jahr !== AEV.jahr) aevLaden();
}
async function aevSpeichern() {
  if (AEV.sendet || !AEV.daten) return; aevFormMerken();
  const f = AEV.form, betrag = aevBetrag(f.betrag), wer = AEV.daten.mitglieder.find((m) => m.id === f.person);
  if (!wer) return melde("Bitte ein Mitglied wählen.", true);
  if (betrag == null) return melde("Bitte einen Betrag zwischen 0,01 € und 5.000 € eingeben, z. B. 50,00.", true);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.datum) || f.datum > heuteIso() || f.datum < `${AEV.jahr}-01-01`) return melde("Bitte ein gültiges Datum wählen (nicht in der Zukunft).", true);
  AEV.sendet = true;
  try {
    if (!(await frage(`Vorschuss eintragen?\n\n${wer.name}\n${eur(betrag)} · ${aevArt(f.art)} · ${aevTag(f.datum)}`, { ja: "💾 Speichern", nein: "Abbrechen" }))) return;
    await api("vorschuss_speichern", { id: f.id, jahr: AEV.jahr, person: f.person, betrag, datum: f.datum, art: f.art, notiz: f.notiz }, { warten: true });
    melde(`✅ Vorschuss ${eur(betrag)} für ${wer.name} gespeichert`); AEV.form = null; if ($("aevBlatt")) $("aevBlatt").innerHTML = ""; AEV.form = aevNeu(); await aevLaden();
  } catch (e) { meldeFehler(e); } // gleiche Kennung bleibt stehen: noch einmal speichern legt nichts doppelt an
  finally { AEV.sendet = false; aevZeichnen(); }
}
async function aevStorno(id) {
  const z = AEV.daten?.zeilen.find((x) => x.id === id); if (!z || z.storno || AEV.sendet) return;
  AEV.sendet = true;
  try {
    const grund = await eingabe(`Vorschuss stornieren: ${z.name}, ${eur(z.betrag)} vom ${aevTag(z.datum)}.\n\nWarum?`, "", { vorschlaege: ["Falscher Betrag", "Falsche Person", "Doppelt eingetragen", "Zurückgezahlt"] });
    if (grund === null) return;
    if (!grund.trim()) return melde("Bitte kurz den Grund angeben.", true);
    await api("vorschuss_stornieren", { id, grund: grund.trim() }, { warten: true });
    melde("🚫 Vorschuss storniert"); await aevLaden();
  } catch (e) { meldeFehler(e); }
  finally { AEV.sendet = false; aevZeichnen(); }
}
// Einstieg (app.js arOrdnerListe): zeichnet in #aevBlatt
function aevStart(jahr) {
  const j = Number(jahr) || Number(heuteIso().slice(0, 4));
  if (AEV.jahr !== j) { AEV.daten = null; AEV.abr = null; AEV.satzText = null; AEV.fehler = ""; AEV.form = null; AEV.zahlt = null; }
  AEV.jahr = j; if (!AEV.form) AEV.form = aevNeu();
  aevZeichnen(); aevLaden();
}
window.aevStart = aevStart;
