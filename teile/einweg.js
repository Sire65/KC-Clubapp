// KC-CLUB-EIN-WEG (Hansi 14.12.2026): „Nur noch ein Weg, viel automatisieren bzw. schon vorbelegen, damit man nur noch bestätigen muss oder berichtigen.
// Komplette Auszahlung erst am Ende. Auslagen (Einkauf, Besorgungen …) mit Quittung/Kassenbon hochladen bleiben möglich. Planer bestätigt, für andere
// eintragen bleibt. Gut aufbauen, alles sorgfältig untereinander und nebeneinander anordnen, Teile ausgrauen, wenn andere noch nicht eingetragen sind.
// Aufbau wie Step by Step.“
// Meins → 🧾 Stunden, km & Auslagen: fünf Schritte untereinander –
//   1 Meine Fahrt (Fahrtprofil) · 2 Budendienst (vorbelegt aus Dienstplan/Stechuhr, bestätigen oder berichtigen) · 3 Sondereinsätze (Schnelleingabe,
//   „Speichern & nächster“, auch für Kollegen) · 4 Auslagen mit Bon (werden gesammelt) · 5 Abrechnung am Ende (eine Auszahlung: km + Auslagen).
// Ein Schritt ist ausgegraut, solange der Schritt davor fehlt – mit dem Grund daneben. Kein zweites System: geschrieben wird nur über die vorhandenen
// Aktionen fahrtprofil, ist_antworten, stunden_melden, anlage_hochladen, einstellung_setzen (erstattung_entwurf) und fahrt_sammel_einreichen.
// Stufe 4: „Meine Strecken“ (km je Ziel, Einstellung fahrt_strecken), Nachtrag nach der Abrechnung (erstattung_senden), nur für andere eintragen,
// Einstieg mit Vorbelegung (awStart(veranstaltung, { schritt, einsatz, datum })) – dorthin führen die alten Nebenwege, sobald „für alle“ gilt.
// Freigabe „abrechnung“ (erst nur Admin = Test). Nach jeder Änderung: node tools/teile-pruefsumme.mjs
const AWS = { d: null, ev: null, auf: null, pos: [], rest: [], aend: {}, auszahlung: "ueberweisung", vorschuss: 0, belege: [], art: "einkauf", beleg: "foto", mit: new Set(), ohneMich: false, strecken: [], laedt: false,
  form: { datum: null, einsatz: "", taet: "", von: 9, bis: 12, pause: 0, fahrt: "keine" } };
const AW_TAET = { kochen: "Kochen", vorbereitung: "Vorbereitung", transport: "Transport / Fahrt", einkauf: "Einkauf / Besorgung", getraenke: "Getränke mischen", aufraeumen: "Aufräumen / Spülen", sonstiges: "Sonstiges" };
const AW_STATUS = { gemeldet: ["⏳", "beim Planer"], bestaetigt: ["✅", "bestätigt"], abgelehnt: ["❌", "abgelehnt"] };
const awEuro = (n) => (Math.round(Number(n) * 100) / 100).toFixed(2).replace(".", ",") + " €";
const awZahl = (n) => (Math.round(Number(n) * 100) / 100).toLocaleString("de-DE", { maximumFractionDigits: 2 });
const awTag = (iso) => { try { return new Date(String(iso).slice(0, 10) + "T12:00:00").toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit" }); } catch { return iso; } };
const awUhr = (h) => `${String(Math.floor(h % 24)).padStart(2, "0")}:${String(Math.round((h % 1) * 60)).padStart(2, "0")}${h >= 24 ? " (+1)" : ""}`;
const awUhrIso = (iso) => new Date(iso).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
const awLesen = (v) => { const n = Number(String(v ?? "").trim().replace(/\s*(€|km)$/i, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".")); return Number.isFinite(n) ? n : NaN; };
const awTagPlus = (iso, n) => { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

// ---------- Rechnen (ohne Bildschirm – von tests/ein-weg.test.mjs ausgeführt) ----------
// Offene Rückfragen zum Budendienst: „offen“ = keine Buchung (Plan mit einem Tipp übernehmen), „halb“ = Gehen fehlt (berichtigen).
const awIstOffen = (d) => (d?.ist?.dienste || []).filter((x) => (x.zustand === "offen" || x.zustand === "halb") && !x.kasseGehen);
// Vom Planer vorgesehene, schon vergangene Sondereinsätze mit festem Tag, für die ich noch nichts gemeldet habe → fertig vorbelegte Zeile.
function awVorgesehen(d, ich) {
  const heute = d?.vorschlag?.heute || "", meine = new Set((d?.sonder?.stunden || []).filter((r) => r.person_id === ich).map((r) => `${r.special_event_id}|${r.work_date}`));
  return (d?.sonder?.sondereinsaetze || []).filter((e) => (e.vorgesehen || []).map(String).includes(String(ich)) && e.termin_status === "FEST" && e.datum_von && e.datum_von <= heute
    && (!e.datum_bis || e.datum_bis === e.datum_von) && !meine.has(`${e.source_id}|${e.datum_von}`));
}
// Die fünf Schritte: fertig / gesperrt (mit Grund) / Kurztext. Reihenfolge ist fest – ein gesperrter Schritt ist ausgegraut.
function awSchritte(d, pos, ich) {
  const v = d?.vorschlag || {}, profilDa = !!v.profil?.geaendert, offen = awIstOffen(d), fahrtNoetig = "Erst Schritt 1 ausfüllen: Wie kommst du zum Stand?";
  const stand = (v.zeilen || []).filter((z) => z.art === "stand"), meld = (d?.sonder?.stunden || []).filter((r) => r.person_id === ich), vor = awVorgesehen(d, ich);
  const dd = (iso) => String(iso || "").split("-").reverse().join(".");
  const s5 = v.sammel ? null : !profilDa ? fahrtNoetig : !v.vorbei ? (v.abWann ? `Geht ab ${dd(v.abWann)} – nach dem letzten Tag. Bis dahin wird alles gesammelt.` : "Für diese Veranstaltung gibt es noch keine veröffentlichten Tage.")
    : offen.length ? `Erst Schritt 2: noch ${offen.length} Dienst${offen.length === 1 ? "" : "e"} bestätigen oder berichtigen.` : null;
  return [
    { nr: 1, t: "Meine Fahrt zum Stand", fertig: profilDa, gesperrt: null, kurz: !profilDa ? "bitte einmal wählen" : v.profil.art === "auto" ? `🚗 ${awZahl(v.profil.km)} km hin und zurück` : "🚲 keine Fahrtkosten" },
    { nr: 2, t: "Budendienst", fertig: profilDa && !offen.length && stand.length > 0, gesperrt: profilDa ? null : fahrtNoetig,
      kurz: offen.length ? `${offen.length} zu bestätigen` : stand.length ? `${stand.length} Dienst${stand.length === 1 ? "" : "e"}` : "noch kein Dienst" },
    { nr: 3, t: "Sondereinsätze", fertig: profilDa && !vor.length && meld.length > 0, gesperrt: profilDa ? null : fahrtNoetig,
      kurz: vor.length ? `${vor.length} vorbelegt – bitte bestätigen` : meld.length ? `${meld.length} gemeldet` : "nichts gemeldet" },
    { nr: 4, t: "Auslagen mit Bon", fertig: profilDa && pos.length > 0, gesperrt: profilDa ? null : fahrtNoetig, kurz: pos.length ? `${pos.length} gesammelt · ${awEuro(awSummeAuslagen(pos))}` : "keine Auslagen" },
    { nr: 5, t: "Abrechnung am Ende", fertig: !!v.sammel, gesperrt: s5, kurz: v.sammel ? `eingereicht · ${awEuro(v.sammel.summe)}` : s5 ? "noch nicht möglich" : "bereit zum Einreichen" },
  ];
}
const awSummeAuslagen = (pos) => Math.round(pos.filter((x) => x.art !== "kaution").reduce((n, x) => n + (Number(x.betrag) || 0), 0) * 100) / 100;
// Fahrten der Abrechnung: Vorschlag des Servers, je Zeile km änderbar oder abwählbar (wie bisher in „Fahrten & Abrechnung“).
// „Meine Strecken“: für einen Sondereinsatz mit gemerktem Ziel (gleicher Name) gelten dessen km statt der km zum Stand – solange nichts von Hand geändert ist.
function awFahrten(d, aend, strecken = []) {
  const sk = new Map((strecken || []).map((x) => [x.ziel, Number(x.km)]));
  const zeilen = (d?.vorschlag?.zeilen || []).filter((z) => z.zaehlt).map((z) => { const e = aend[z.key] || {}, eigen = z.art !== "stand" && sk.has(z.anlass), vor = eigen ? sk.get(z.anlass) : z.km, km = e.km == null || e.km === "" ? vor : e.km;
    return { ...z, an: e.aus !== true, kmJetzt: km, strecke: eigen && (e.km == null || e.km === ""), euro: e.aus === true ? 0 : Math.round(km * z.satz * 100) / 100 }; });
  return { zeilen, km: Math.round(zeilen.filter((z) => z.an).reduce((n, z) => n + Number(z.kmJetzt || 0), 0) * 10) / 10, euro: Math.round(zeilen.reduce((n, z) => n + z.euro, 0) * 100) / 100 };
}
// Was der Server bekommt: die Änderungen von Hand plus die km aus „Meine Strecken“ (der Server kennt nur die km zum Stand).
function awAendFuerServer(d, aend, strecken) {
  const aus = { ...aend };
  for (const z of awFahrten(d, aend, strecken).zeilen) if (z.strecke) aus[z.key] = { ...(aus[z.key] || {}), km: z.kmJetzt };
  return aus;
}
// Stunden oben in der Übersicht: geprüft (zählt) und noch offen (Stechuhr ungeprüft + Meldungen beim Planer).
function awStunden(d, ich) {
  const z = d?.vorschlag?.zeilen || [], min = (l) => l.reduce((n, x) => n + (Number(x.min) || 0), 0);
  const beimPlaner = (d?.sonder?.stunden || []).filter((r) => r.person_id === ich && r.status === "gemeldet").reduce((n, r) => n + Math.max(0, Number(r.end_h) - Number(r.start_h)) * 60, 0);
  return { fest: Math.round(min(z.filter((x) => x.geprueft)) / 6) / 10, offen: Math.round((min(z.filter((x) => !x.geprueft)) + beimPlaner) / 6) / 10 };
}
// Schnelleingabe prüfen (gleiche Regeln wie der Server, damit der Hinweis sofort kommt).
function awFormFehler(f, heute) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(f.datum || ""))) return "Bitte den Tag wählen.";
  if (f.datum > heute) return "Stunden können erst nach dem Einsatz gemeldet werden.";
  if (!f.einsatz) return "Bitte wählen, wofür die Zeit war.";
  if (!f.taet) return "Bitte die Tätigkeit wählen.";
  if (!(f.bis > f.von)) return "„Bis“ muss nach „Von“ liegen.";
  if (f.bis - f.von > 16) return "Mehr als 16 Stunden am Stück bitte beim Planer melden.";
  if (f.pause / 60 >= f.bis - f.von) return "Die Pause ist länger als die Zeit.";
  return "";
}

// ---------- Laden ----------
async function awStart(veranstaltung, vor) {
  if (!frei("abrechnung")) return melde("Diese Funktion ist noch nicht freigegeben.");
  if (!$("awBlatt")) blattAuf("awBlatt", `<h3 style="margin:0">🧾 Stunden, km &amp; Auslagen${nurTest("abrechnung") ? ' <span class="ds-test" title="Nur für dich sichtbar – noch nicht freigegeben">🔒 Test</span>' : ""}</h3><div id="awInhalt"><p class="hinweis">Wird geladen …</p></div>`);
  try {
    const d = await api("abrechnung_laden", veranstaltung || AWS.ev ? { veranstaltung: veranstaltung || AWS.ev } : {}, { warten: true });
    const ew = d.entwurf && Array.isArray(d.entwurf.pos) ? d.entwurf : { pos: [] };
    Object.assign(AWS, { d, ev: d.vorschlag?.veranstaltung?.id || null, pos: ew.pos.filter((x) => x && x.art && x.art !== "fahrt"), rest: ew.pos.filter((x) => x && x.art === "fahrt"),
      auszahlung: ew.auszahlung === "bar" ? "bar" : "ueberweisung", vorschuss: Number(ew.vorschuss) || 0, strecken: Array.isArray(d.strecken) ? d.strecken : [] });
    if (!AWS.form.datum) Object.assign(AWS.form, { datum: d.vorschlag?.heute || heuteIso(), taet: (d.taetigkeiten || [])[0] || "" });
    if (vor && typeof vor === "object") { // Einstieg von außen (Danke-Hinweis, Twinkey, alte Links): Schritt öffnen, Einsatz und Tag vorbelegen
      const s = awSchritte(d, AWS.pos, ICH?.person_id).find((x) => x.nr === Number(vor.schritt));
      if (s) AWS.auf = s.gesperrt ? 1 : s.nr;
      if (s?.gesperrt) melde(s.gesperrt);
      if (vor.einsatz && awEinsaetze().some((e) => e.id === vor.einsatz)) AWS.form.einsatz = vor.einsatz;
      if (/^\d{4}-\d{2}-\d{2}$/.test(String(vor.datum || "")) && vor.datum <= (d.vorschlag?.heute || heuteIso())) AWS.form.datum = vor.datum;
    }
    if (AWS.auf == null) AWS.auf = (awSchritte(d, AWS.pos, ICH?.person_id).find((s) => !s.fertig && !s.gesperrt) || { nr: 1 }).nr; // beim ersten Öffnen: der erste Schritt, in dem etwas zu tun ist
  } catch (e) { if ($("awInhalt")) $("awInhalt").innerHTML = `<div class="karte">⚠️ ${esc(fehlerText(e, "Nicht geladen"))}<div style="margin-top:8px"><button type="button" class="knopf klein" onclick="awStart()">🔄 Nochmal laden</button></div></div>`; return; }
  awZeichnen();
}

// ---------- Zeichnen ----------
function awZeichnen() {
  const box = $("awInhalt"), d = AWS.d; if (!box || !d) return;
  const ich = ICH?.person_id, v = d.vorschlag, schritte = awSchritte(d, AWS.pos, ich), std = awStunden(d, ich), f = awFahrten(d, AWS.aend, AWS.strecken), evs = v.veranstaltungen || [];
  const inhalt = { 1: awS1, 2: awS2, 3: awS3, 4: awS4, 5: awS5 };
  box.innerHTML = `<div class="aw-kopf"><div class="aw-ev">${evs.length > 1 ? `<select aria-label="Veranstaltung" onchange="AWS.aend={};awStart(this.value)">${evs.map((e) => `<option value="${esc(e.id)}" ${e.id === AWS.ev ? "selected" : ""}>${esc(e.name)}</option>`).join("")}</select>` : `<b>${esc(v.veranstaltung?.name || "")}</b>`}</div>
      <div class="aw-summen"><div><b>${awZahl(std.fest)}</b><small>Std. geprüft</small></div><div><b>${awZahl(std.offen)}</b><small>Std. noch offen</small></div><div><b>${awZahl(f.km)}</b><small>km</small></div><div><b>${awEuro(awSummeAuslagen(AWS.pos))}</b><small>Auslagen</small></div></div></div>
    ${fahrtAutoHtml(v)}
    <ol class="aw-schritte">${schritte.map((s) => { const auf = AWS.auf === s.nr && !s.gesperrt;
      return `<li class="aw-schritt${s.gesperrt ? " aw-zu" : ""}${s.fertig ? " aw-fertig" : ""}${auf ? " aw-auf" : ""}" id="awS${s.nr}">
        <button type="button" class="aw-titel" aria-expanded="${auf}" ${s.gesperrt ? 'aria-disabled="true"' : ""} onclick="awAuf(${s.nr})"><span class="aw-nr" aria-hidden="true">${s.fertig ? "✓" : s.nr}</span><span class="aw-t"><b>${esc(s.t)}</b><small>${esc(s.gesperrt ? "🔒 " + s.gesperrt : s.kurz)}</small></span><span class="aw-pfeil" aria-hidden="true">${s.gesperrt ? "" : auf ? "▾" : "▸"}</span></button>
        ${auf ? `<div class="aw-inhalt">${inhalt[s.nr]()}</div>` : ""}</li>`; }).join("")}</ol>
    <div class="knoepfe aw-fuss"><button type="button" class="knopf klein" onclick="skStart()">📊 Stundenkonto &amp; Kontoauszug</button><button type="button" class="knopf klein" onclick="fsStart()">🅿️ Parkausweis</button>
      <button type="button" class="knopf klein" onclick="einWegAntraege()">📋 Meine Anträge</button>
      ${fsDarfLeitung() ? `<button type="button" class="knopf klein" onclick="fsLeitung('gesammelt')">🧾 Kassenwart: gesammelte Auslagen</button>` : ""}
      <button type="button" class="knopf klein" onclick="fensterZu($('awBlatt'))">Schließen</button></div>`;
  if (AWS.auf === 3) awFormVorschau();
}
function awAuf(nr) {
  const s = awSchritte(AWS.d, AWS.pos, ICH?.person_id).find((x) => x.nr === nr); if (!s) return;
  if (s.gesperrt) return melde(s.gesperrt); // ausgegraut – antippen sagt, warum
  AWS.auf = AWS.auf === nr ? 0 : nr; awZeichnen();
  if (AWS.auf) $("awS" + nr)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
}
const awWeiter = (nr) => `<div class="aw-weiter"><button type="button" class="knopf klein" onclick="awAuf(${nr})">Weiter zu Schritt ${nr} ▸</button></div>`;

// Schritt 1 – Meine Fahrt (Fahrtprofil; gilt für alle Dienste, bei der Abrechnung je Tag änderbar)
function awS1() {
  const p = AWS.d.vorschlag.profil || { art: "keine" }, auto = p.art === "auto", gewaehlt = !!p.geaendert;
  return `<p class="hinweis aw-erkl">Einmal wählen – daraus werden deine km für jeden Diensttag von selbst vorbelegt. Gespeichert werden nur die km, keine Adresse.</p>
    <div class="umschalter aw-wahl" role="radiogroup" aria-label="Fahrt zum Stand">
      <button type="button" role="radio" aria-checked="${gewaehlt && !auto}" class="${gewaehlt && !auto ? "an" : ""}" onclick="awProfil('keine')">🚲 Fahrrad / zu Fuß<small>keine Fahrtkosten</small></button>
      <button type="button" role="radio" aria-checked="${auto}" class="${auto ? "an" : ""}" onclick="$('awKmZeile').classList.remove('versteckt');$('awKm').focus()">🚗 Eigenes Auto<small>km hin und zurück</small></button></div>
    <div id="awKmZeile" class="aw-raster aw-r2${auto ? "" : " versteckt"}"><label class="feld">km hin und zurück (je Diensttag)<input id="awKm" inputmode="decimal" placeholder="z. B. 12" value="${p.kmStamm != null ? esc(String(p.kmStamm).replace(".", ",")) : auto && p.km ? esc(String(p.km).replace(".", ",")) : ""}" ${p.kmStamm != null ? "readonly" : ""}></label>
      <button type="button" class="knopf haupt" onclick="awProfil('auto')">💾 Speichern</button></div>
    <p class="hinweis aw-erkl">Fahrgemeinschaft: nur der Fahrer bekommt km.</p>${fahrtStammHtml(p)}
    ${auto ? awStreckenHtml() : ""}${gewaehlt ? awWeiter(2) : ""}`;
}
// „Meine Strecken“: andere Ziele als der Stand (z. B. Kochen in Dortmund) – einmal km merken, dann sind sie bei jedem Einsatz mit diesem Namen vorbelegt
function awStreckenHtml() {
  const ziele = [...new Set(awEinsaetze().filter((e) => !e.ohne).map((e) => e.titel))].filter((t) => !AWS.strecken.some((x) => x.ziel === t));
  return `<details class="aw-mit" ${AWS.strecken.length ? "open" : ""}><summary>📍 Meine Strecken zu anderen Zielen ${AWS.strecken.length ? `<b>(${AWS.strecken.length})</b>` : "<small>(freiwillig)</small>"}</summary>
    <p class="hinweis aw-erkl">Fährst du für einen Sondereinsatz woanders hin? Hier die km hin und zurück merken – dann stehen sie in Schritt 5 schon richtig da.</p>
    ${AWS.strecken.map((x, i) => `<div class="aw-zeile"><span class="aw-c1">📍</span><span class="aw-c2">${esc(x.ziel)}</span><span class="aw-c3"><b>${awZahl(x.km)} km</b></span><span class="aw-c4"><button type="button" class="knopf klein" aria-label="Strecke löschen" onclick="awStreckeWeg(${i})">🗑️</button></span></div>`).join("")}
    ${ziele.length && AWS.strecken.length < 30 ? `<div class="aw-raster aw-r2"><label class="feld">Ziel (Sondereinsatz)<select id="awSZiel">${ziele.map((t) => `<option value="${esc(t)}">${esc(t)}</option>`).join("")}</select></label>
      <label class="feld">km hin und zurück<input id="awSKm" inputmode="decimal" placeholder="z. B. 60"></label></div>
      <div class="knoepfe"><button type="button" class="knopf klein" onclick="awStreckeDazu()">➕ Strecke merken</button></div>` : ""}</details>`;
}
async function awStreckenSpeichern(liste) {
  const alt = AWS.strecken; AWS.strecken = liste;
  try { await einstSpeichern("fahrt_strecken", { liste }); return true; } catch (e) { AWS.strecken = alt; meldeFehler(e); return false; }
}
async function awStreckeDazu() {
  const ziel = $("awSZiel")?.value || "", km = Math.round(awLesen($("awSKm")?.value) * 10) / 10, max = AWS.d.kmMax || 500;
  if (!ziel) return melde("Bitte das Ziel wählen.", true);
  if (!(km >= 0.5 && km <= max)) return melde(`Bitte die km hin und zurück angeben (0,5 bis ${max}).`, true);
  if (await awStreckenSpeichern([...AWS.strecken.filter((x) => x.ziel !== ziel), { ziel, km }])) melde(`📍 Gemerkt: ${ziel} – ${awZahl(km)} km`);
  awZeichnen();
}
async function awStreckeWeg(i) { await awStreckenSpeichern(AWS.strecken.filter((_, n) => n !== i)); awZeichnen(); }
async function awProfil(art) {
  const km = art === "auto" ? Math.round(awLesen($("awKm")?.value) * 10) / 10 : null, max = AWS.d.kmMax || 500;
  if (art === "auto" && !(km >= 0.5 && km <= max)) return melde(`Bitte die km hin und zurück angeben (0,5 bis ${max}).`, true);
  if (art === "auto" && km > 150 && !(await frage(`🚗 ${awZahl(km)} km hin und zurück – für jeden Diensttag. Stimmt das?`, { ja: "Ja, stimmt", nein: "Ändern" }))) return;
  try { await api("fahrtprofil", { art, km }); melde(art === "auto" ? `✓ Gespeichert: ${awZahl(km)} km je Diensttag` : "✓ Gespeichert: keine Fahrtkosten"); AWS.auf = 2; await awStart(); }
  catch (e) { meldeFehler(e); }
}

// Schritt 2 – Budendienst: oben, was noch zu bestätigen ist; darunter alle Dienste mit Zeit, Stunden, km und Stand
function awS2() {
  const d = AWS.d, offen = awIstOffen(d), stand = (d.vorschlag.zeilen || []).filter((z) => z.art === "stand");
  const fragen = offen.map((x) => `<div class="aw-zeile aw-frage"><span class="aw-c1"><b>${esc(awTag(x.datum))}</b></span><span class="aw-c2">${esc(awUhrIso(x.start))}–${esc(awUhrIso(x.ende))}<small>${x.zustand === "halb" ? "⚠️ Gehen fehlt" : "geplant – stimmt das?"}</small></span>
      <span class="aw-c4">${x.zustand === "offen" ? `<button type="button" class="knopf haupt klein" onclick="awIstPasst(${jsArg(x.ref)})">✓ Stimmt</button>` : ""}<button type="button" class="knopf klein" onclick="awIstAendern(${jsArg(x.ref)})">✏️ Berichtigen</button></span></div>`).join("");
  const liste = stand.map((z) => `<div class="aw-zeile${z.geprueft ? "" : " aw-blass"}"><span class="aw-c1"><b>${esc(awTag(z.datum))}</b></span><span class="aw-c2">${z.von && z.bis ? `${esc(z.von)}–${esc(z.bis)}` : "–"}<small>${z.min ? awZahl(z.min / 60) + " Std." : "Zeit unvollständig"}</small></span>
      <span class="aw-c3">${z.zaehlt ? `🚗 ${awZahl(z.km)} km` : `<small>${esc(z.geprueft ? z.grund || "" : "")}</small>`}</span><span class="aw-c4"><span class="stmarke ${z.geprueft ? "st-verfuegbar" : "st-beschaeftigt"}">${z.geprueft ? "✅ geprüft" : "⏳ vorläufig"}</span></span></div>`).join("");
  return `<p class="hinweis aw-erkl">Deine Zeiten kommen von selbst: aus der Stechuhr an der Kasse und dem geprüften Dienstplan. Du tippst nur, wenn etwas nicht stimmt.</p>
    ${!d.ist ? "" : offen.length ? `<div class="aw-block"><div class="aw-ueber">Bitte bestätigen oder berichtigen</div>${fragen}</div>` : `<p class="aw-gut">✓ Nichts zu bestätigen.</p>`}
    <div class="aw-block"><div class="aw-zeile aw-spalten"><span class="aw-c1">Tag</span><span class="aw-c2">Zeit</span><span class="aw-c3">Fahrt</span><span class="aw-c4">Stand</span></div>
    ${liste || `<p class="hinweis" style="margin:6px 0">Noch kein Dienst erfasst. Sobald du gestempelt hast oder der Planer den Tag geprüft hat, steht er hier.</p>`}</div>
    <p class="hinweis aw-erkl">⏳ vorläufig = Stechuhr, vom Planer noch nicht geprüft – zählt erst danach. km je Tag kannst du in Schritt 5 noch ändern.</p>${awWeiter(3)}`;
}
async function awIstPasst(ref) {
  try { await api("ist_antworten", { ref, ergebnis: "passt" }, { warten: true }); melde("✅ Übernommen – danke!"); await awStart(); }
  catch (e) { meldeFehler(e); }
}
async function awIstAendern(ref) { // vorhandenes Fenster „Meine Ist-Zeiten“ (andere Zeiten, nicht da, Korrektur) – beim Schließen neu laden
  await irOeffnen(ref);
  const b = $("irBlatt"); if (!b) return;
  const mo = new MutationObserver(() => { if (!document.body.contains(b)) { mo.disconnect(); if ($("awBlatt")) awStart(); } });
  mo.observe(document.body, { childList: true });
}

// Schritt 3 – Sondereinsätze: vorbelegte Zeilen, Schnelleingabe („Speichern & nächster“), darunter alles Gemeldete
function awEinsaetze() {
  const d = AWS.d, heute = d.vorschlag.heute;
  return [...(d.sonder?.sondereinsaetze || []).filter((e) => e.termin_status !== "OFFEN" && (!e.datum_von || e.datum_von <= heute)).map((e) => ({ id: e.source_id, titel: e.titel, von: e.datum_von || null, bis: e.datum_bis || e.datum_von || null,
    fest: e.termin_status === "FEST" && !e.wiederkehrend })), ...(d.ohneEinsatz || []).map((o) => ({ id: o.id, titel: "➕ Ohne Einsatz: " + o.titel, ohne: true }))];
}
function awS3() {
  const d = AWS.d, ich = ICH?.person_id, f = AWS.form, vor = awVorgesehen(d, ich), heute = d.vorschlag.heute, einsaetze = awEinsaetze();
  const opt = (von, bis, wahl) => { let h = ""; for (let x = von; x <= bis; x += 0.25) h += `<option value="${x}" ${x === wahl ? "selected" : ""}>${awUhr(x)}</option>`; return h; };
  const meine = (d.sonder?.stunden || []).filter((r) => r.person_id === ich || r.gemeldet_von === ich).sort((a, b) => String(b.work_date).localeCompare(String(a.work_date)));
  const name = (pid) => (d.sonder?.mitglieder || []).find((m) => m.personId === pid)?.name || pid;
  const kollegen = (d.sonder?.mitglieder || []).filter((m) => m.personId !== ich);
  return `<p class="hinweis aw-erkl">Alles, was du außerhalb des Budendienstes für den Club gemacht hast – Aufbau, Einkauf, Kochen, Fahrten. Fahrzeit von zuhause bis zuhause zählt mit. Der Planer bestätigt.</p>
    ${vor.length ? `<div class="aw-block"><div class="aw-ueber">Für dich vorgesehen – bitte Zeit eintragen</div>${vor.map((e) => `<div class="aw-zeile aw-frage"><span class="aw-c1"><b>${esc(awTag(e.datum_von))}</b></span><span class="aw-c2">${esc(e.titel)}<small>noch nicht gemeldet</small></span>
      <span class="aw-c4"><button type="button" class="knopf haupt klein" onclick="awFormVor(${jsArg(e.source_id)},${jsArg(e.datum_von)})">✏️ Zeit eintragen</button></span></div>`).join("")}</div>` : ""}
    <div class="aw-block aw-form"><div class="aw-ueber">Schnelleingabe</div>
      <div class="aw-raster aw-r2"><label class="feld">Tag<input type="date" id="awDatum" value="${esc(f.datum || heute)}" max="${esc(heute)}" onchange="awFormLesen()"></label>
        <label class="feld">Wofür?<select id="awEinsatz" onchange="awFormLesen()"><option value="">– bitte wählen –</option>${einsaetze.map((e) => `<option value="${esc(e.id)}" ${e.id === f.einsatz ? "selected" : ""}>${esc(e.titel)}${e.fest && e.von ? " · " + esc(e.von.split("-").reverse().join(".")) : ""}</option>`).join("")}</select></label></div>
      <div class="aw-raster aw-r4"><label class="feld">Von (los zuhause)<select id="awVon" onchange="awFormLesen()">${opt(0, 23.75, f.von)}</select></label><label class="feld">Bis (wieder zuhause)<select id="awBis" onchange="awFormLesen()">${opt(0.25, 30, f.bis)}</select></label>
        <label class="feld">Pause<select id="awPause" onchange="awFormLesen()">${[0, 15, 30, 45, 60, 90].map((m) => `<option value="${m}" ${m === f.pause ? "selected" : ""}>${m ? m + " Min." : "keine"}</option>`).join("")}</select></label>
        <label class="feld">Tätigkeit<select id="awTaet" onchange="awFormLesen()">${(d.taetigkeiten || []).map((t) => `<option value="${esc(t)}" ${t === f.taet ? "selected" : ""}>${esc(AW_TAET[t] || t)}</option>`).join("")}</select></label></div>
      <div class="feld">Bist du gefahren?<div class="umschalter modus3" id="awFahrt" style="margin:4px 0 0">${[["fahrer", "🚗 Ja, Fahrer"], ["mitfahrer", "🧑‍🤝‍🧑 Mitfahrer"], ["keine", "🚲 Nein"]].map(([k, t]) => `<button type="button" data-f="${k}" class="${f.fahrt === k ? "an" : ""}" onclick="awFormFahrt('${k}')">${t}</button>`).join("")}</div></div>
      <details class="aw-mit" ${AWS.mit.size || AWS.ohneMich ? "open" : ""}><summary>👥 Wer war noch dabei? ${AWS.mit.size ? `<b>(${AWS.mit.size})</b>` : "<small>(gleiche Zeit – freiwillig)</small>"}</summary><div class="aw-mitliste"><label class="aw-ohne"><input type="checkbox" ${AWS.ohneMich ? "checked" : ""} onchange="AWS.ohneMich=this.checked;awFormVorschau()"> <b>Ich selbst war nicht dabei</b> – nur für die anderen eintragen</label>${kollegen.map((m) => `<label><input type="checkbox" ${AWS.mit.has(m.personId) ? "checked" : ""} onchange="awMit(${jsArg(m.personId)},this.checked)"> ${esc(m.name)}</label>`).join("")}</div></details>
      <p class="hinweis aw-vorschau" id="awVorschau" aria-live="polite"></p>
      <div class="knoepfe"><button type="button" class="knopf haupt" id="awMelden" onclick="awMelden()">💾 Speichern &amp; nächster</button></div></div>
    <div class="aw-block"><div class="aw-zeile aw-spalten"><span class="aw-c1">Tag</span><span class="aw-c2">Einsatz · Zeit</span><span class="aw-c3">Für</span><span class="aw-c4">Stand</span></div>
    ${meine.map((r) => { const st = AW_STATUS[r.status] || ["", r.status]; return `<div class="aw-zeile${r.status === "abgelehnt" ? " aw-blass" : ""}"><span class="aw-c1"><b>${esc(awTag(r.work_date))}</b></span><span class="aw-c2">${esc(r.special_event_title || "Sondereinsatz")}<small>${esc(awUhr(Number(r.start_h)))}–${esc(awUhr(Number(r.end_h)))} · ${awZahl(Number(r.end_h) - Number(r.start_h))} Std.${r.ablehngrund ? " · " + esc(r.ablehngrund) : ""}</small></span>
      <span class="aw-c3"><small>${r.person_id === ich ? "mich" : esc(name(r.person_id))}</small></span><span class="aw-c4"><span class="stmarke ${r.status === "bestaetigt" ? "st-verfuegbar" : r.status === "abgelehnt" ? "st-abwesend" : "st-beschaeftigt"}">${st[0]} ${esc(st[1])}</span></span></div>`; }).join("") || `<p class="hinweis" style="margin:6px 0">Noch nichts gemeldet.</p>`}</div>
    <p class="hinweis aw-erkl">km zu bestätigten Sondereinsätzen stehen in Schritt 5 – vorbelegt mit deinen km, dort je Tag änderbar (z. B. Fahrt nach Dortmund).</p>${awWeiter(4)}`;
}
function awFormLesen() {
  if (!$("awDatum")) return;
  Object.assign(AWS.form, { datum: $("awDatum").value, einsatz: $("awEinsatz").value, von: Number($("awVon").value), bis: Number($("awBis").value), pause: Number($("awPause").value), taet: $("awTaet").value });
  awFormVorschau();
}
function awFormVorschau() {
  const v = $("awVorschau"); if (!v) return;
  const f = AWS.form, fehler = awFormFehler(f, AWS.d.vorschlag.heute) || (AWS.ohneMich && !AWS.mit.size ? "Bitte ankreuzen, für wen du einträgst." : ""), e = awEinsaetze().find((x) => x.id === f.einsatz);
  const datumFalsch = !fehler && e?.fest && e.von && (f.datum < e.von || f.datum > (e.bis || e.von)) ? `„${e.titel}“ war am ${e.von.split("-").reverse().join(".")} – bitte Tag oder Einsatz anpassen.` : "";
  v.textContent = fehler || datumFalsch ? "⚠️ " + (fehler || datumFalsch) : `= ${awZahl(f.bis - f.von)} Std.${f.pause ? ` (dabei ${f.pause} Min. Pause)` : ""}${AWS.ohneMich ? ` · für ${AWS.mit.size === 1 ? "einen Kollegen" : AWS.mit.size + " Kollegen"} (nicht für dich)` : AWS.mit.size ? ` · für dich und ${AWS.mit.size} weitere` : ""} – geht an den Planer.`;
  v.classList.toggle("aw-fehler", !!(fehler || datumFalsch)); $("awMelden")?.classList.toggle("aw-grau", !!(fehler || datumFalsch)); if ($("awMelden")) $("awMelden").dataset.warum = fehler || datumFalsch;
}
function awFormFahrt(k) { AWS.form.fahrt = k; document.querySelectorAll("#awFahrt button").forEach((b) => b.classList.toggle("an", b.dataset.f === k)); }
function awMit(pid, an) { if (an) AWS.mit.add(pid); else AWS.mit.delete(pid); awFormVorschau(); }
function awFormVor(einsatz, datum) { Object.assign(AWS.form, { einsatz, datum }); awZeichnen(); $("awVon")?.focus(); $("awS3")?.querySelector(".aw-form")?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
async function awMelden() {
  awFormLesen(); const k = $("awMelden"); if (k?.dataset.warum) return melde(k.dataset.warum, true);
  if (AWS.laedt) return; AWS.laedt = true;
  const f = AWS.form, eintrag = (personId, rolle) => ({ personId, start: f.von, end: f.bis, breakMinutes: f.pause, fahrtRolle: rolle });
  try {
    const r = await api("stunden_melden", { specialEventId: f.einsatz, date: f.datum, taetigkeit: f.taet, bemerkung: "", eintraege: [...(AWS.ohneMich ? [] : [eintrag(ICH.person_id, f.fahrt)]), ...[...AWS.mit].map((pid) => eintrag(pid, null))] }, { warten: true });
    const neu = (r.rows || []).length, doppelt = (r.skipped || []).length;
    melde(neu ? `✓ ${awZahl(f.bis - f.von)} Std. am ${awTag(f.datum)} gemeldet${neu > 1 ? ` (für ${neu} Personen)` : ""}${doppelt ? ` – ${doppelt} schon gemeldet` : ""}` : "Diese Zeit ist schon gemeldet.", !neu);
    if (neu) { const naechster = awTagPlus(f.datum, 1); f.datum = naechster <= AWS.d.vorschlag.heute ? naechster : f.datum; AWS.mit = new Set(); AWS.ohneMich = false; } // „& nächster“: Einsatz, Zeiten, Tätigkeit, Fahrt bleiben stehen – nur der Tag springt weiter
    await awStart();
  } catch (e) { meldeFehler(e); } finally { AWS.laedt = false; }
}

// Schritt 4 – Auslagen mit Bon: werden gesammelt (Entwurf auf dem Server) und gehen in Schritt 5 mit der Abrechnung raus
function awS4() {
  const d = AWS.d, heute = d.vorschlag.heute, art = AWS.art, zu = !!d.vorschlag.sammel;
  const was = art === "einkauf" ? "Was wurde eingekauft?" : art === "parken" ? "Wo wurde geparkt?" : art === "kaution" ? "Wofür ist die Kaution?" : art === "kraftstoff" ? "Wofür? (freiwillig)" : "Wofür war die Auslage?";
  const liste = AWS.pos.map((x, i) => `<div class="aw-zeile"><span class="aw-c1"><b>${esc(awTag(x.datum))}</b></span><span class="aw-c2">${esc((d.arten || []).find((a) => a.id === x.art)?.sym || "📦")} ${esc(x.was || (d.arten || []).find((a) => a.id === x.art)?.name || x.art)}<small>${esc(x.geschaeft || "")}${x.geschaeft ? " · " : ""}${x.beleg_status === "foto" ? `📷 ${(x.belege || []).length} Bon${(x.belege || []).length === 1 ? "" : "s"}` : x.beleg_status === "papier" ? "🧾 Bon auf Papier – bitte abgeben" : "ohne Beleg: " + esc(x.beleg_grund || "")}</small></span>
      <span class="aw-c3"><b>${awEuro(x.betrag)}</b>${x.art === "kaution" ? "<small>zählt nicht zur Summe</small>" : ""}</span><span class="aw-c4"><button type="button" class="knopf klein" aria-label="Auslage löschen" onclick="awAuslageWeg(${i})">🗑️</button></span></div>`).join("");
  return `<p class="hinweis aw-erkl">Einkauf, Besorgung, Parken … – Bon fotografieren, fertig. Die Auslagen werden gesammelt und am Ende zusammen mit den km ausgezahlt. Der Kassenwart sieht, was gesammelt ist (Tag, Wofür, Betrag – ohne Bon-Bild).</p>
    ${zu ? `<p class="aw-gut">Die Abrechnung ist schon eingereicht. Ist noch ein Bon aufgetaucht? Hier sammeln und unten als <b>Nachtrag</b> einreichen.</p>` : ""}${`<div class="aw-block aw-form">
      <div class="chips aw-arten" role="radiogroup" aria-label="Art der Auslage">${(d.arten || []).map((a) => `<button type="button" role="radio" aria-checked="${a.id === art}" class="chip${a.id === art ? " an" : ""}" onclick="awArt(${jsArg(a.id)})">${esc(a.sym)} ${esc(a.name)}</button>`).join("")}</div>
      <div class="aw-raster aw-r2"><label class="feld">Datum<input type="date" id="awADatum" value="${esc(heute)}" max="${esc(heute)}"></label><label class="feld">Betrag in €<input id="awABetrag" inputmode="decimal" placeholder="z. B. 23,90"></label></div>
      <div class="aw-raster aw-r2"><label class="feld">${was}<input id="awAWas" maxlength="200"></label>
        ${art === "kraftstoff" ? `<label class="feld">Fahrzeug<select id="awAFahrzeug"><option value="">– bitte wählen –</option>${(d.fahrzeuge || []).filter((x) => x.id !== "eigen").map((x) => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join("")}</select></label>` : `<label class="feld">${art === "kaution" ? "An wen? (freiwillig)" : "Geschäft (freiwillig)"}<input id="awAGeschaeft" maxlength="120"></label>`}</div>
      ${art === "kraftstoff" ? `<p class="hinweis aw-erkl">Mit dem eigenen Auto gibt es nur die km-Pauschale (Schritt 1).</p>` : ""}
      <div class="feld">Bon / Quittung<div class="umschalter modus3" id="awBeleg" style="margin:4px 0 0">${[["foto", "📷 Foto"], ["papier", "🧾 Auf Papier"], ["kein", "❌ Kein Beleg"]].map(([k, t]) => `<button type="button" data-b="${k}" class="${AWS.beleg === k ? "an" : ""}" onclick="awBeleg('${k}')">${t}</button>`).join("")}</div></div>
      <div id="awBelegFoto" class="${AWS.beleg === "foto" ? "" : "versteckt"}"><div class="knopfreihe"><button type="button" class="knopf klein" onclick="$('awFoto').click()">📷 Bon fotografieren</button><button type="button" class="knopf klein" onclick="$('awDatei').click()">📁 Datei wählen</button></div>
        <input type="file" id="awFoto" accept="image/*" capture="environment" class="versteckt" onchange="awBelegDazu(this)"><input type="file" id="awDatei" accept="image/*,application/pdf" multiple class="versteckt" onchange="awBelegDazu(this)"><div class="chips" id="awBelege"></div></div>
      <label class="feld${AWS.beleg === "kein" ? "" : " versteckt"}" id="awBelegGrundFeld">Warum kein Beleg?<input id="awBelegGrund" maxlength="200" placeholder="z. B. Parkautomat ohne Quittung"></label>
      <p class="hinweis aw-erkl${AWS.beleg === "papier" ? "" : " versteckt"}" id="awPapier">Bitte den Bon beim Kassenwart abgeben.</p>
      <div class="knoepfe"><button type="button" class="knopf haupt" onclick="awAuslageDazu()">➕ Auslage sammeln</button></div></div>`}
    <div class="aw-block"><div class="aw-zeile aw-spalten"><span class="aw-c1">Tag</span><span class="aw-c2">Auslage · Bon</span><span class="aw-c3">Betrag</span><span class="aw-c4"></span></div>
    ${liste || `<p class="hinweis" style="margin:6px 0">Noch keine Auslagen gesammelt.</p>`}
    ${AWS.pos.length ? `<div class="aw-zeile aw-summe"><span class="aw-c1"></span><span class="aw-c2"><b>Summe Auslagen</b></span><span class="aw-c3"><b>${awEuro(awSummeAuslagen(AWS.pos))}</b></span><span class="aw-c4"></span></div>` : ""}</div>
    ${zu && AWS.pos.length ? `<div class="knoepfe"><button type="button" class="knopf haupt" onclick="awNachtrag()">📨 Nachtrag einreichen · ${awEuro(awSummeAuslagen(AWS.pos))}</button></div>` : ""}
    ${AWS.rest.length ? `<p class="hinweis aw-erkl">ℹ️ In deinem alten Erstattungs-Entwurf stehen noch ${AWS.rest.length} einzelne Fahrt${AWS.rest.length === 1 ? "" : "en"} – sie bleiben dort unverändert.</p>` : ""}${zu ? "" : awWeiter(5)}`;
}
function awArt(a) { AWS.art = a; AWS.belege = []; awZeichnen(); }
function awBeleg(k) {
  AWS.beleg = k; document.querySelectorAll("#awBeleg button").forEach((b) => b.classList.toggle("an", b.dataset.b === k));
  $("awBelegFoto")?.classList.toggle("versteckt", k !== "foto"); $("awBelegGrundFeld")?.classList.toggle("versteckt", k !== "kein"); $("awPapier")?.classList.toggle("versteckt", k !== "papier");
}
function awBelegeZeigen() {
  if ($("awBelege")) $("awBelege").innerHTML = AWS.belege.map((b, i) => `<span class="chip">${b.laedt ? "⏳" : /\.pdf$/i.test(b.name) ? "📄" : "📷"} ${esc(b.name)}${b.laedt ? "" : ` <button type="button" class="chipweg" aria-label="Beleg entfernen" onclick="AWS.belege.splice(${i},1);awBelegeZeigen()">✕</button>`}</span>`).join("");
}
async function awBelegDazu(input) {
  for (const f of [...(input.files || [])]) {
    if (AWS.belege.length >= 5) { melde("Höchstens 5 Belege je Auslage.", true); break; }
    if (!/^image\//.test(f.type) && !/\.pdf$/i.test(f.name) && f.type !== "application/pdf") { melde(`${f.name}: bitte ein Foto oder eine PDF-Datei wählen.`, true); continue; }
    const b = { name: f.name || "Bon.jpg", laedt: true }; AWS.belege.push(b); awBelegeZeigen();
    try { const r = await anlageHochladen(f); Object.assign(b, { id: r.id, name: r.name, laedt: false }); melde("📎 Bon angehängt"); }
    catch (e) { AWS.belege.splice(AWS.belege.indexOf(b), 1); meldeFehler(e); }
    awBelegeZeigen();
  }
  input.value = "";
}
const awEntwurfSpeichern = () => einstSpeichern("erstattung_entwurf", { pos: [...AWS.rest, ...AWS.pos], auszahlung: AWS.auszahlung, bemerkung: "", vorschuss: AWS.vorschuss || 0 });
async function awAuslageDazu() {
  const art = AWS.art, datum = $("awADatum").value, betrag = Math.round(awLesen($("awABetrag").value) * 100) / 100, was = $("awAWas").value.trim(), st = AWS.beleg;
  if (!datum) return melde("Bitte das Datum angeben.", true);
  if (!(betrag > 0 && betrag <= 5000)) return melde("Bitte einen Betrag angeben (bis 5.000 €).", true);
  if (!was && art !== "kraftstoff") return melde("Bitte kurz angeben, wofür.", true);
  if (AWS.belege.some((b) => b.laedt)) return melde("Bitte kurz warten – der Bon wird noch hochgeladen.", true);
  if (st === "foto" && !AWS.belege.length) return melde("Bitte den Bon fotografieren – oder „Auf Papier“ bzw. „Kein Beleg“ wählen.", true);
  const grund = $("awBelegGrund")?.value.trim() || ""; if (st === "kein" && !grund) return melde("Ohne Beleg bitte kurz begründen.", true);
  const p = { art, datum, betrag, was, geschaeft: $("awAGeschaeft")?.value.trim() || "", belege: st === "foto" ? AWS.belege.map((b) => b.id) : [], belegNamen: st === "foto" ? AWS.belege.map((b) => b.name) : [], beleg_status: st, ...(st === "kein" ? { beleg_grund: grund } : {}), gesammelt: true };
  if (art === "kraftstoff") { const fz = $("awAFahrzeug").value; if (!fz) return melde("Bitte das Fahrzeug wählen.", true); p.fahrzeug = fz; }
  if (art === "kaution") p.bezahlt_aus = "eigen";
  if (AWS.rest.length + AWS.pos.length >= 20) return melde("Höchstens 20 Positionen – bitte beim Kassenwart melden.", true);
  AWS.pos.push(p);
  try { await awEntwurfSpeichern(); AWS.belege = []; melde(`➕ ${awEuro(betrag)} gesammelt – wird am Ende mit ausgezahlt`); }
  catch (e) { AWS.pos.pop(); meldeFehler(e); }
  awZeichnen();
}
async function awAuslageWeg(i) {
  const x = AWS.pos[i]; if (!x || !(await frage(`Auslage „${x.was || x.art}“ über ${awEuro(x.betrag)} löschen?`, { ja: "🗑️ Löschen", nein: "Behalten" }))) return;
  AWS.pos.splice(i, 1);
  try { await awEntwurfSpeichern(); } catch (e) { AWS.pos.splice(i, 0, x); meldeFehler(e); }
  awZeichnen();
}

// Nachtrag: Auslagen, die nach der eingereichten Abrechnung noch dazukommen – eigener kleiner Antrag über die vorhandene Aktion erstattung_senden
async function awNachtrag() {
  if (!AWS.d.vorschlag.sammel || !AWS.pos.length) return;
  const summe = awSummeAuslagen(AWS.pos), name = AWS.d.vorschlag.veranstaltung?.name || "";
  if (!(await frage(`Nachtrag über ${awEuro(summe)} einreichen (${AWS.pos.length} Auslage${AWS.pos.length === 1 ? "" : "n"})? Er geht an den Kassenwart.`, { ja: "📨 Einreichen", nein: "Noch nicht" }))) return;
  try {
    await api("erstattung_senden", { positionen: AWS.pos.map(({ belegNamen, gesammelt, ...x }) => x), auszahlung: AWS.auszahlung, vorschuss: 0, bemerkung: `Nachtrag zur Abrechnung ${name}`.trim() }, { warten: true });
    AWS.pos = []; await awEntwurfSpeichern().catch(stillNull);
    melde(`📨 Nachtrag eingereicht: ${awEuro(summe)} – danke!`); await awStart();
  } catch (e) { meldeFehler(e); }
}

// Schritt 5 – Abrechnung am Ende: Fahrten (km je Tag änderbar/abwählbar) + Auslagen − Vorschuss = eine Auszahlung
function awS5() {
  const d = AWS.d, v = d.vorschlag, dd = (iso) => String(iso || "").slice(0, 10).split("-").reverse().join(".");
  if (v.sammel) return `<p class="aw-gut">✓ Eingereicht am ${esc(dd(v.sammel.am))} · <b>${awEuro(v.sammel.summe)}</b> · ${v.sammel.status === "erstattet" ? "✅ ausgezahlt" : v.sammel.status === "abgelehnt" ? "❌ abgelehnt" : "📨 liegt beim Kassenwart"}</p>`;
  const f = awFahrten(d, AWS.aend, AWS.strecken), aus = awSummeAuslagen(AWS.pos), vs = Math.max(0, Number(AWS.vorschuss) || 0), summe = Math.round((f.euro + aus - vs) * 100) / 100;
  const blass = (v.zeilen || []).filter((z) => !z.zaehlt && z.grund && z.geprueft);
  return `<p class="hinweis aw-erkl">Bitte einmal durchsehen. Die km sind vorbelegt – je Tag änderbar (z. B. andere Strecke) oder abwählbar (nicht selbst gefahren).</p>
    <div class="aw-block"><div class="aw-zeile aw-spalten"><span class="aw-c1">Tag</span><span class="aw-c2">Anlass</span><span class="aw-c3">km</span><span class="aw-c4">Betrag</span></div>
    ${f.zeilen.map((z) => `<div class="aw-zeile${z.an ? "" : " aw-blass"}"><span class="aw-c1"><label class="aw-haken"><input type="checkbox" ${z.an ? "checked" : ""} aria-label="Fahrt am ${esc(awTag(z.datum))} abrechnen" onchange="awFahrtAn(${jsArg(z.key)},this.checked)"> <b>${esc(awTag(z.datum))}</b></label></span>
      <span class="aw-c2">${esc(z.anlass)}${z.strecke ? "<small>📍 deine Strecke</small>" : ""}</span><span class="aw-c3"><input class="aw-km" inputmode="decimal" aria-label="km am ${esc(awTag(z.datum))}" value="${esc(String(z.kmJetzt).replace(".", ","))}" ${z.an ? "" : "disabled"} onchange="awFahrtKm(${jsArg(z.key)},this.value)"></span><span class="aw-c4">${awEuro(z.euro)}</span></div>`).join("") || `<p class="hinweis" style="margin:6px 0">${esc(v.profil?.art === "auto" ? "Keine Fahrten zum Abrechnen." : "Keine Fahrtkosten (dein Fahrtprofil).")}</p>`}
    ${blass.length ? `<details class="aw-mit"><summary><small>${blass.length} Zeile${blass.length === 1 ? "" : "n"} ohne km – warum?</small></summary>${blass.map((z) => `<div class="aw-zeile aw-blass"><span class="aw-c1">${esc(awTag(z.datum))}</span><span class="aw-c2">${esc(z.anlass)}<small>${esc(z.grund)}</small></span><span class="aw-c3"></span><span class="aw-c4"></span></div>`).join("")}</details>` : ""}
    <div class="aw-zeile aw-summe"><span class="aw-c1"></span><span class="aw-c2">Fahrten</span><span class="aw-c3">${awZahl(f.km)} km</span><span class="aw-c4">${awEuro(f.euro)}</span></div>
    <div class="aw-zeile aw-summe"><span class="aw-c1"></span><span class="aw-c2">Auslagen (${AWS.pos.length})</span><span class="aw-c3"></span><span class="aw-c4">${awEuro(aus)}</span></div>
    ${AWS.pos.length ? `<div class="aw-zeile aw-summe"><span class="aw-c1"></span><span class="aw-c2">Vorschuss erhalten</span><span class="aw-c3"></span><span class="aw-c4"><input class="aw-km" inputmode="decimal" aria-label="Vorschuss in Euro" value="${vs ? esc(String(vs).replace(".", ",")) : ""}" placeholder="0" onchange="awVorschuss(this.value)"></span></div>` : ""}
    <div class="aw-zeile aw-summe aw-gesamt"><span class="aw-c1"></span><span class="aw-c2"><b>Auszahlung</b></span><span class="aw-c3"></span><span class="aw-c4"><b>${awEuro(summe)}</b></span></div></div>
    <div class="feld">Auszahlung<div class="umschalter" id="awAusz" style="margin:4px 0 0"><button type="button" class="${AWS.auszahlung === "ueberweisung" ? "an" : ""}" onclick="AWS.auszahlung='ueberweisung';awZeichnen()">🏦 Überweisung</button><button type="button" class="${AWS.auszahlung === "bar" ? "an" : ""}" onclick="AWS.auszahlung='bar';awZeichnen()">💶 Bar</button></div></div>
    <p class="hinweis aw-erkl">Deine Stunden stehen im Stundenkonto – hier geht es nur um das Geld. Bankverbindung bitte persönlich beim Kassenwart abgeben, nicht über die App.</p>
    <div class="knoepfe"><button type="button" class="knopf haupt${f.zeilen.some((z) => z.an) || AWS.pos.length ? "" : " aw-grau"}" onclick="awEinreichen()">📨 Abrechnung einreichen</button></div>`;
}
function awFahrtAn(key, an) { AWS.aend[key] = { ...(AWS.aend[key] || {}), aus: !an }; awZeichnen(); }
function awFahrtKm(key, wert) {
  const km = Math.round(awLesen(wert) * 10) / 10, max = AWS.d.kmMax || 500;
  if (!(km >= 0 && km <= max)) { melde(`Bitte km zwischen 0 und ${max} angeben.`, true); return awZeichnen(); }
  AWS.aend[key] = { ...(AWS.aend[key] || {}), km };
  // andere km für einen Sondereinsatz → als „Meine Strecke“ merken (beim nächsten Mal von selbst richtig)
  const z = (AWS.d.vorschlag.zeilen || []).find((x) => x.key === key);
  if (z && z.art !== "stand" && km >= 0.5 && km !== z.km && AWS.strecken.length < 30 && AWS.strecken.find((x) => x.ziel === z.anlass)?.km !== km)
    awStreckenSpeichern([...AWS.strecken.filter((x) => x.ziel !== z.anlass), { ziel: z.anlass, km }]).then((ok) => { if (ok) { melde(`📍 Gemerkt für „${z.anlass}“: ${awZahl(km)} km`); awZeichnen(); } });
  awZeichnen();
}
function awVorschuss(wert) { const n = awLesen(wert); AWS.vorschuss = n > 0 ? Math.round(n * 100) / 100 : 0; awZeichnen(); }
async function awEinreichen() {
  const d = AWS.d, f = awFahrten(d, AWS.aend, AWS.strecken), aus = awSummeAuslagen(AWS.pos);
  if (!f.zeilen.some((z) => z.an && z.kmJetzt > 0) && !AWS.pos.length) return melde("Es gibt nichts abzurechnen – keine Fahrt und keine Auslage.", true);
  const summe = Math.round((f.euro + aus - (AWS.vorschuss || 0)) * 100) / 100;
  if (!(await frage(`Abrechnung über ${awEuro(summe)} einreichen? Danach kann sie nicht mehr geändert werden – der Kassenwart zahlt einmal aus (${AWS.auszahlung === "bar" ? "bar" : "Überweisung"}).`, { ja: "📨 Einreichen", nein: "Noch nicht" }))) return;
  try {
    const r = await api("fahrt_sammel_einreichen", { veranstaltung: AWS.ev, zeilen: awAendFuerServer(d, AWS.aend, AWS.strecken), auszahlung: AWS.auszahlung, auslagen: AWS.pos, vorschuss: AWS.vorschuss || 0 }, { warten: true });
    AWS.pos = []; AWS.vorschuss = 0; AWS.aend = {};
    await awEntwurfSpeichern().catch(stillNull); // gesammelte Auslagen sind jetzt im Antrag – Entwurf leeren (alte Einzelfahrten bleiben)
    melde(r.mailOffen ? "📨 Eingereicht – die Mail an den Kassenwart kommt nach, der Antrag liegt im Büro." : `📨 Eingereicht: ${awEuro(r.summe)} – danke!`);
    await awStart();
  } catch (e) { meldeFehler(e); }
}
