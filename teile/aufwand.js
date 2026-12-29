// ---------- KC-CLUB-VORSCHUSS (Wunsch Hansi 29.12.2026: „Der Vorschuss muss zwischendurch eingegeben werden können. Pro Person unterschiedlich“ – „erstmal
// nur für Admin, aber keine weiteren Eingaben von Beträgen“). Büro → 🎄 Weihnachtsmarkt → „<Jahr> › Aufwandsentschädigungen“. Der Satz je Stunde wird von Hansi
// noch bekannt gegeben; die Abrechnung selbst folgt danach (Konzept: KICC docs/club-app-aufwandsentschaedigung). Mitglieder sehen und bekommen noch nichts.
// Nichts wird gelöscht: Storno mit Grund. Nicht geladen heißt „nicht geladen“, nie 0 € (Regel 11). Nach jeder Änderung: node tools/teile-pruefsumme.mjs
const AEV = { jahr: 0, daten: null, fehler: "", laedt: false, sendet: false, form: null };
const aevTag = (d) => { const [j, m, t] = String(d || "").slice(0, 10).split("-"); return t ? `${t}.${m}.${j}` : "–"; };
const aevArt = (a) => (a === "bar" ? "💶 bar" : "🏦 Überweisung");
// Deutsche Schreibweise: „50“, „50,5“, „1.250,00“, auch „50.00“. „1.250“ sind 1250 €. Alles andere → null (nie raten)
function aevBetrag(text) {
  const t = String(text ?? "").replace(/[\s€]/g, "");
  let n = NaN;
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(t)) n = Number(t.replace(/\./g, "").replace(",", "."));
  else if (/^\d+([.,]\d{1,2})?$/.test(t)) n = Number(t.replace(",", "."));
  return Number.isFinite(n) && n > 0 && n <= 5000 ? Math.round(n * 100) / 100 : null;
}
const aevSumme = (liste) => liste.filter((x) => !x.storno).reduce((c, x) => c + Math.round(x.betrag * 100), 0) / 100; // in Cent addiert
const aevNeu = () => ({ id: sqNeueId(), person: "", betrag: "", datum: heuteIso(), art: "bar", notiz: "" });
function aevFormMerken() { if (!AEV.form || !$("aevPerson")) return; Object.assign(AEV.form, { person: $("aevPerson").value, betrag: $("aevBetrag").value, datum: $("aevDatum").value, art: $("aevArt").value, notiz: $("aevNotiz").value }); }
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
    <p class="hinweis" style="margin:4px 0">Satz je Stunde: <b>noch nicht festgelegt</b>. Die Abrechnung je Person kommt danach – Vorschüsse kannst du jetzt schon eintragen.</p>
    ${AEV.fehler ? `<p class="hinweis" role="alert">⚠️ ${esc(AEV.fehler)}${d ? " – unten der letzte Stand." : " Vorschüsse unbekannt."}</p><div class="knoepfe"><button type="button" class="knopf klein" data-aev="neu">↻ Neu laden</button></div>` : ""}
    ${d ? `${aevFormHtml(d)}<div style="display:flex;justify-content:space-between;gap:10px;margin:12px 0 4px"><b>Vorschüsse gesamt</b><b>${eur(aevSumme(d.zeilen))}</b></div>${aevListeHtml(d)}` : AEV.fehler ? "" : '<p class="hinweis">Wird geladen …</p>'}</div>`;
  el.oninput = el.onchange = aevFormMerken; // Eingaben überstehen ein Neuzeichnen des Ordners
  el.querySelectorAll("[data-aev]").forEach((b) => b.addEventListener("click", () => (b.dataset.aev === "speichern" ? aevSpeichern() : b.dataset.aev === "storno" ? aevStorno(b.dataset.id) : aevLaden())));
}
async function aevLaden() {
  if (AEV.laedt) return; AEV.laedt = true; const jahr = AEV.jahr;
  try { const r = await api("vorschuss_laden", { jahr }, { warten: !AEV.daten }); if (jahr === AEV.jahr) { AEV.daten = r; AEV.fehler = ""; } }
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
  if (AEV.jahr !== j) { AEV.daten = null; AEV.fehler = ""; AEV.form = null; }
  AEV.jahr = j; if (!AEV.form) AEV.form = aevNeu();
  aevZeichnen(); aevLaden();
}
window.aevStart = aevStart;
