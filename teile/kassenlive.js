// ---------- 4.8.0 KC-CLUB-KASSEN-LIVE (Wunsch Hansi 04.12.2026 „Buchungen der Kassen live in der Club-App – nur Clubleitung, Admin, Kassenwart, aber einzeln
// freigebbar, im Register Admin. Am wichtigsten: Überwachung, ob alles läuft – an den Buchungen Fehler sehen und eingreifen“). Register Admin → 🧾 Kassen live.
// Quelle: Server „kassen_live“ (Stand-Brücke des Mini-PCs, dieselben Ereignisse wie der Live-Monitor im PC-Manager – nur lesen). Erster Abruf: Tagessummen
// je Kasse + die letzten Ereignisse; danach nur, was neu dazukam (alle 20 s, solange das Fenster offen und die App sichtbar ist). Veraltete Daten sind
// sichtbar markiert, unbekannt ist nie grün (Regel 11). Der Admin schaltet unten einzelne Personen aus Clubleitung/Kassenwart frei.
const KL = { daten: null, liste: [], summe: {}, letzte: 0, tag: "", fehler: "", geholt: 0, uhr: 0, filter: "alle", rechte: null, laedt: false,
  zeitraum: "heute", zr: null, kasse: "", tagWahl: false }; // 4.13.0 KC-CLUB-KASSEN-FILTER: gewählter Zeitraum (an den Server), Kasse (nur in der App)
const KL_TAKT_MS = 20000, KL_MAX = 600;
const KL_ART = { sale: "Verkauf", staff: "Kommen/Gehen", sold_out_changed: "Ausverkauft", connection_lost: "Verbindung verloren", connection_regained: "Verbindung wieder da",
  kasse_start: "Kasse gestartet", abschluss_status: "Abschluss", screen_off: "Bildschirm aus", screen_on: "Bildschirm wieder an" };
// Zahlwege so, wie die Kasse sie meldet (4.9.0: vorher stand dort roh „cash-button-direct“)
const KL_ZAHLART = { bar: "bar", card: "Karte", account: "Konto", personal: "Personal", "cash-button-direct": "bar", "cash-button-change": "bar mit Rückgeld",
  "cash-button-payout": "bar ausgezahlt", "card-head": "Karte", "account-charge": "auf Konto", "internal-personal": "Personal", "internal-helfer": "Helfer",
  "complaint-refund": "Reklamation", "pfand-trinkgeld": "Pfand als Trinkgeld", "pfand-spende": "Pfand gespendet", "pfand-behalten": "Pfand behalten", "pfand-rab": "Pfand verrechnet" };
const klMin = (iso) => (iso ? (Date.now() - Date.parse(iso)) / 60000 : Infinity);
const klUhr = (iso) => (iso ? new Date(iso).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", second: "2-digit" }) : "–");
const klEuro = (x) => (typeof x === "number" ? x.toLocaleString("de-DE", { style: "currency", currency: "EUR" }) : "");
const KL_TAG_FMT = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" });
const klTag = (iso) => (iso && !Number.isNaN(Date.parse(iso)) ? KL_TAG_FMT.format(new Date(iso)) : ""); // Tag nach deutscher Zeit (wie der Server)
// 4.9.0 (Fund Hansi: zweimal „Kasse 1“): nur die echten Kassen „KASSE-01“ … heißen „Kasse 1“ …; jedes andere Gerät behält seinen Namen in Anführungszeichen
const klKasseName = (k) => { const m = /^KASSE-0*(\d+)$/i.exec(String(k || "")); return m ? `Kasse ${Number(m[1])}` : k ? `Gerät „${k}“` : "Gerät ?"; };
// gleiche Regel wie der Server (klZaehlen in kc-club): Umsatz ohne Pfand, Verkäufe, Storno/Reklamation, Pfandrückgaben, letzte Buchung, Verbindungsabbrüche
function klZaehlen(summe, e) {
  const k = e.kasse || "?";
  if (!summe[k]) summe[k] = { umsatz: 0, verkaeufe: 0, storno: 0, pfand: 0, pfandSumme: 0, weg: 0, wegZuletzt: null, letzte: null };
  const s = summe[k];
  if (e.art === "sale") {
    if (e.sorte === "pfand") { s.pfand++; s.pfandSumme = Math.round((s.pfandSumme + (e.betrag ?? 0)) * 100) / 100; }
    else { s.umsatz = Math.round((s.umsatz + (e.betrag ?? 0)) * 100) / 100; if (e.sorte === "storno" || e.sorte === "reklamation") s.storno++; else s.verkaeufe++; }
    if (e.zeit && (!s.letzte || String(e.zeit) > String(s.letzte))) s.letzte = e.zeit;
  } else if (e.art === "connection_lost") { s.weg++; if (e.zeit && (!s.wegZuletzt || String(e.zeit) > String(s.wegZuletzt))) s.wegZuletzt = e.zeit; }
  return summe;
}
// Auffällig = sollte man sich ansehen (Storno/Auszahlung, Verbindung weg, Abschluss fehlt, Fehlermeldung, unbekannte Art)
const klStorno = (e) => e.sorte === "storno" || e.sorte === "reklamation" || (!e.sorte && !!e.storno);
const klAuffaellig = (e) => !!e.meldung || klStorno(e) || e.art === "connection_lost" || (e.art === "abschluss_status" && e.status === "noch_nicht_gemacht") || !KL_ART[e.art];
// 4.13.0 KC-CLUB-KASSEN-FILTER (Wunsch Hansi 05.12.2026 „nach Datum filtern, nach Kasse filtern. Aber nicht zu viel Platz verschwenden. Die Beträge müssen nach
// Filter anzeigen“): Zeitraum kommt vom Server (gleiche Regel wie dort: klZeitraum), die Kasse filtert Kacheln, Gesamt, Auffällig und Liste in der App.
const klTagPlus = (tag, n) => new Date(Date.UTC(+tag.slice(0, 4), +tag.slice(5, 7) - 1, +tag.slice(8, 10) + n)).toISOString().slice(0, 10);
const klDatum = (tag) => (tag ? tag.split("-").reverse().join(".") : "");
const KL_WT = new Intl.DateTimeFormat("de-DE", { timeZone: "UTC", weekday: "short" });
const klWochentag = (tag) => KL_WT.format(new Date(Date.UTC(+tag.slice(0, 4), +tag.slice(5, 7) - 1, +tag.slice(8, 10)))).replace(".", "");
const klImZeitraum = (zr, e) => { const t = klTag(e?.zeit); return !!t && (!zr?.von || t >= zr.von) && (!zr?.bis || t <= zr.bis); };
const klNurHeute = (zr, heute) => !!zr && zr.von === heute && zr.bis === heute;
function klZeitraumText(zr, heute) {
  if (!zr || klNurHeute(zr, heute)) return `Heute (${klDatum(heute)})`;
  if (zr.von === zr.bis) return `${zr.von === klTagPlus(heute, -1) ? "Gestern" : klWochentag(zr.von)} (${klDatum(zr.von)})`;
  if (!zr.von) return `Alle Tage (bis ${klDatum(zr.bis)})`;
  return `${klDatum(zr.von).slice(0, 6)}–${klDatum(zr.bis)}`;
}
// Summen nach Kassen-Filter: Kacheln je Kasse mit Buchungen, Gesamt über die gezeigten Kassen
function klSummenSicht(summe, kasse) {
  const kassen = Object.keys(summe).filter((k) => { const x = summe[k]; return x.verkaeufe + x.storno + (x.pfand || 0) > 0; }).filter((k) => !kasse || k === kasse).sort();
  const r2 = (x) => Math.round(x * 100) / 100;
  const ges = kassen.reduce((a, k) => ({ u: r2(a.u + summe[k].umsatz), v: a.v + summe[k].verkaeufe, s: a.s + summe[k].storno, p: a.p + (summe[k].pfand || 0), ps: r2(a.ps + (summe[k].pfandSumme || 0)) }), { u: 0, v: 0, s: 0, p: 0, ps: 0 });
  return { kassen, ges };
}
function klFilterHtml(heute) {
  const opt = (v, t) => `<option value="${esc(v)}"${KL.zeitraum === v ? " selected" : ""}>${esc(t)}</option>`;
  const tage = [2, 3, 4, 5, 6].map((n) => klTagPlus(heute, -n));
  const eigen = /^\d{4}-\d{2}-\d{2}$/.test(KL.zeitraum) && !tage.includes(KL.zeitraum) ? opt(KL.zeitraum, `${klWochentag(KL.zeitraum)} ${klDatum(KL.zeitraum)}`) : "";
  const zeit = `<select data-klzeit aria-label="Zeitraum">${opt("heute", "📅 Heute")}${opt("gestern", "Gestern")}${tage.map((t) => opt(t, `${klWochentag(t)} ${klDatum(t).slice(0, 6)}`)).join("")}${eigen}
    ${opt("7", "Letzte 7 Tage")}${opt("30", "Letzte 30 Tage")}${opt("alle", "Alle Tage")}<option value="wahl">Anderer Tag …</option></select>`;
  const namen = [...new Set([...Object.keys(KL.summe), ...(KL.daten?.kassen || []).map((k) => k.kasse), ...KL.liste.map((e) => e.kasse), KL.kasse].filter(Boolean))]
    .sort((a, b) => klKasseName(a).localeCompare(klKasseName(b), "de", { numeric: true }));
  const kasse = `<select data-klkasse aria-label="Kasse"><option value="">🧾 Alle Kassen</option>${namen.map((k) => `<option value="${esc(k)}"${KL.kasse === k ? " selected" : ""}>${esc(klKasseName(k))}</option>`).join("")}</select>`;
  return `<div class="kl-filter">${zeit}${kasse}${KL.tagWahl ? `<input type="date" data-kltag max="${esc(heute)}" aria-label="Tag wählen">` : ""}</div>`;
}
// 4.10.0 KC-CLUB-KASSEN-AKKU (Anlass 04.12.: Kasse 1 ging um 17:43 aus, vermutlich Akku leer): Akkustand je Kasse aus dem Lebenszeichen.
// Lädt das Tablet nicht: unter 30 % gelb, unter 15 % rot. Unbekannt ist nie grün und steht ausdrücklich da; ein Wert älter als 3 Min. ist als veraltet markiert.
const KL_AKKU_ALT_MIN = 3;
const KL_AKKU_GRUND = { nicht_unterstuetzt: "der Browser des Tablets gibt ihn nicht heraus (z. B. iPad)", keine_sichere_seite: "der Tablet-Browser gibt ihn über http nicht heraus",
  nicht_verfuegbar: "Abfrage verweigert", noch_nicht_gemessen: "noch nicht gemessen", wert_ungueltig: "ungültiger Wert", kasse_meldet_nicht: "Kasse meldet ihn noch nicht (ältere Kasse)",
  keine_meldung: "noch kein Lebenszeichen", mini_pc_meldet_nicht: "Mini-PC meldet ihn noch nicht (älterer Stand)" };
function klAkku(a) {
  if (!a || a.unbekannt || typeof a.stand !== "number") return { st: null, t: `🔋 Akku unbekannt${a && KL_AKKU_GRUND[a.grund] ? ` (${KL_AKKU_GRUND[a.grund]})` : ""}` };
  const st = a.laedt ? null : a.stand < 15 ? "fehlt" : a.stand < 30 ? "warn" : null, alt = klMin(a.zeit) > KL_AKKU_ALT_MIN;
  return { st, t: `${a.laedt ? "⚡" : "🔋"} Akku ${a.stand} %${a.laedt ? " · lädt" : st === "fehlt" ? " · sofort laden!" : st ? " · bald laden" : " · lädt nicht"}${alt ? ` · ⚠️ Stand ${klUhr(a.zeit)}, veraltet` : ""}` };
}
// 4.13.0 KC-CLUB-KASSEN-STANDBY (Fund Hansi 05.12.2026 Weihnachtsmarkt: „Warum sind die Kassen gelb, die Buchungen laufen doch?“ – Kasse 1 und 2 standen
// den ganzen Tag gelb, weil heute irgendwann einmal „Verbindung verloren“ war; die Abbrüche kamen vom Bildschirm-Timeout der Tablets):
// - „Verbindung weg“ macht eine sonst grüne Kasse nur noch gelb, wenn der letzte Abbruch höchstens KL_WEG_FRISCH_MIN her ist; die Zahl für heute bleibt stehen.
// - Bildschirm aus (screen_off, neue Kasse/Mini-PC): Kasse grau „Standby“ statt gelb/rot, bis sie sich wieder meldet.
// - „heute nicht im Einsatz“ (KC-CLUB-KASSEN-RUHEND, Server kassen_live_ruhend): Kasse grau statt rot, solange sie sich nicht meldet.
// Grau (info) ist nie „OK“ (Regel 11): Symbol ℹ️, Text sagt, was los ist.
const KL_WEG_FRISCH_MIN = 15;
const KL_VERBINDUNG = new Set(["screen_off", "screen_on", "connection_lost", "connection_regained", "sale", "staff", "kasse_start"]);
// Steht eine Kasse gerade im Standby? Letztes Verbindungs-Ereignis ist „Bildschirm aus“ und danach kein Lebenszeichen (1 Min. Spielraum: das Abmelden selbst zählt mit)
function klStandby(liste, k, aktiv) {
  for (let i = (liste || []).length - 1; i >= 0; i--) {
    const e = liste[i];
    if (e.kasse !== k || !KL_VERBINDUNG.has(e.art)) continue;
    if (e.art !== "screen_off" || !e.zeit) return null;
    return !aktiv || Date.parse(aktiv) <= Date.parse(e.zeit) + 60000 ? e.zeit : null;
  }
  return null;
}
const KL_RANG = { ok: 0, info: 0, warn: 1, fehlt: 2 };
const klSchlechter = (a, b) => (b && KL_RANG[b] > KL_RANG[a] ? b : a);
// Ampel oben: ok (grün), warn (gelb), fehlt (rot), info (grau). Daten älter als 2 Takte → alles höchstens gelb („veraltet“)
function klAmpel(d, summe, alterMs = 0, liste = []) {
  const z = [], s = d?.stand, veraltet = alterMs > 2 * KL_TAKT_MS + 5000;
  if (!s) return [["Mini-PC am Stand", "fehlt", "hat sich noch nie gemeldet – Stand-Brücke eingerichtet?"]];
  const m = klMin(s.zuletzt);
  z.push(["Mini-PC meldet sich", m <= 1.5 ? "ok" : m <= 5 ? "warn" : "fehlt", s.zuletzt ? `zuletzt ${klUhr(s.zuletzt)}${m > 1.5 ? ` (vor ${Math.round(m)} Min.)` : ""}` : "noch keine Meldung"]);
  if (s.rueckstand) z.push(["Meldungen warten auf dem Mini-PC", s.rueckstand > 50 ? "warn" : "ok", `${s.rueckstand} noch nicht hochgeladen`]);
  const namen = [...new Set([...(d.kassen || []).map((k) => k.kasse), ...Object.keys(s.aktiv || {})])].filter(Boolean).sort();
  for (const k of namen) {
    const kv = (d.kassen || []).find((x) => x.kasse === k), a = klMin(s.aktiv?.[k]), su = summe[k];
    const getrennt = !!kv && !kv.gekoppelt, standby = getrennt ? null : klStandby(liste, k, s.aktiv?.[k]), ruht = !getrennt && a > 2 && (d.ruhend || []).includes(k);
    const wegFrisch = !!su?.weg && klMin(su.wegZuletzt) <= KL_WEG_FRISCH_MIN;
    let st = getrennt ? "fehlt" : a <= 2 ? "ok" : a <= 10 ? "warn" : "fehlt";
    if (st === "ok" && wegFrisch) st = "warn";
    if (st !== "ok" && (standby || ruht)) st = "info";
    const akku = kv ? klAkku(kv.akku) : null;
    const teile = [ruht ? "💤 heute nicht im Einsatz" : "", standby ? `🌙 Bildschirm aus seit ${klUhr(standby).slice(0, 5)} (Standby)` : "",
      kv ? (kv.gekoppelt ? "gekoppelt" : "nicht gekoppelt") : "", s.aktiv?.[k] ? `Lebenszeichen ${klUhr(s.aktiv[k])}` : "kein Lebenszeichen", akku?.t || "",
      su?.weg ? `${su.weg}× Verbindung weg heute${su.wegZuletzt ? `, zuletzt ${klUhr(su.wegZuletzt).slice(0, 5)}` : ""}` : ""].filter(Boolean);
    z.push([klKasseName(k), klSchlechter(st, akku?.st), teile.join(" · "), k, ruht || (d.ruhend || []).includes(k)]);
  }
  if (!namen.length) z.push(["Kassen", "fehlt", "keine Kasse gemeldet"]);
  return veraltet ? z.map(([t, st, u, ...r]) => [t, st === "ok" ? "warn" : st, u + " · ⚠️ Anzeige veraltet", ...r]) : z;
}
function klZeileHtml(e, mitTag) { // 4.13.0: mitTag = Zeitraum über mehrere Tage → Datum über der Uhrzeit
  const k = esc(klKasseName(e.kasse)), wer = e.bediener ? ` · ${esc(e.bediener)}` : "";
  let t;
  if (e.art === "sale") t = `${e.sorte === "pfand" ? "♻️ Pfandrückgabe" : e.sorte === "reklamation" ? "↩️ <b>Reklamation</b>" : klStorno(e) ? "↩️ <b>Storno (Gegenbon)</b>" : e.typ === "personal" ? "🧑‍🍳 Personal" : e.typ === "helfer" ? "🤝 Helfer" : "🧾 Verkauf"} <b>${esc(klEuro(e.betrag))}</b>${e.methode ? ` · ${esc(KL_ZAHLART[e.methode] || e.methode)}` : ""}${e.anzahl ? ` · ${e.anzahl} Pos.` : ""}${e.bon ? ` · Bon ${esc(e.bon)}` : ""}`;
  else if (e.art === "staff") t = `${e.kommen ? "🟢 Kommen" : "⚪ Gehen"}${e.grund ? ` · ${esc(e.grund)}` : ""}`;
  else if (e.art === "sold_out_changed") t = `${e.aus ? "🚫 Ausverkauft" : "✅ Wieder da"}: ${esc(e.artikel || "")}`;
  else if (e.art === "connection_lost") t = "🔴 <b>Verbindung verloren</b>";
  else if (e.art === "connection_regained") t = "🟢 Verbindung wieder da";
  else if (e.art === "screen_off") t = "🌙 Bildschirm aus (Standby)";
  else if (e.art === "screen_on") t = "☀️ Bildschirm wieder an";
  else if (e.art === "kasse_start") t = `▶️ Kasse gestartet${e.freigabe ? ` (${esc(e.freigabe)})` : ""}`;
  else if (e.art === "abschluss_status") t = e.status === "noch_nicht_gemacht" ? "⚠️ <b>Abschluss noch nicht gemacht</b>" : `📒 Abschluss: ${esc(e.status || "")}`;
  else t = `ℹ️ ${esc(e.art)}`;
  return `<div class="kl-z${klAuffaellig(e) ? " kl-auff" : ""}"><time>${mitTag ? `${esc(klDatum(klTag(e.zeit)).slice(0, 6))}<br>` : ""}${esc(klUhr(e.zeit))}</time><span><small>${k}${wer}</small><div>${t}</div>${e.meldung ? `<small class="kl-meld">⚠️ ${esc(e.meldung)}</small>` : ""}</span></div>`;
}
function klHtml() {
  const d = KL.daten;
  if (!d) return KL.fehler ? `<p class="hinweis">⚠️ ${esc(KL.fehler)}</p>` : '<p class="hinweis">⏳ Wird geladen …</p>';
  // 4.13.0: Ampel zeigt immer den Zustand jetzt; „Verbindung weg heute“ nur aus Summen, die genau heute sind
  const zr = KL.zr || { schluessel: "heute", von: KL.tag, bis: KL.tag }, nurHeute = klNurHeute(zr, KL.tag), bisHeute = zr.bis === KL.tag;
  const alter = Date.now() - KL.geholt, ampel = klAmpel(d, nurHeute ? KL.summe : {}, alter, nurHeute ? KL.liste : []), schlecht = ampel.filter((x) => x[1] === "fehlt").length, gelb = ampel.filter((x) => x[1] === "warn").length, grau = ampel.filter((x) => x[1] === "info").length;
  const { kassen, ges } = klSummenSicht(KL.summe, KL.kasse);
  const liste = KL.liste.filter((e) => klImZeitraum(zr, e) && (!KL.kasse || e.kasse === KL.kasse));
  const auff = liste.filter(klAuffaellig);
  const sicht = (KL.filter === "verkauf" ? liste.filter((e) => e.art === "sale") : KL.filter === "auff" ? auff : liste).slice(-150).reverse();
  const filter = [["alle", "Alle"], ["verkauf", "🧾 Verkäufe"], ["auff", `⚠️ Auffällig (${auff.length})`]]
    .map(([f, t]) => `<button type="button" class="knopf klein${KL.filter === f ? " haupt" : ""}" aria-pressed="${KL.filter === f}" data-klfilter="${f}">${t}</button>`).join("");
  return `<p class="hinweis" style="margin:0 0 8px">${schlecht ? `❌ <b>${schlecht} Problem${schlecht === 1 ? "" : "e"}</b> – bitte ansehen.` : gelb ? `⚠️ <b>Läuft – ${gelb}× aufpassen.</b>` : "✅ <b>Alles läuft.</b>"}${grau ? ` <small>ℹ️ ${grau}× grau (Standby oder heute nicht im Einsatz)</small>` : ""}
      <br><small>${KL.fehler ? `⚠️ Letzter Abruf fehlgeschlagen (${esc(KL.fehler)}) – ` : ""}Stand ${esc(klUhr(new Date(KL.geholt).toISOString()))} · ${d.stand?.name ? esc(d.stand.name) + " · " : ""}neu alle 20 Sekunden</small></p>
    <div class="kl-ampel">${ampel.map(([t, st, u, k, ruht]) => `<div class="kl-a kl-${st}"><span aria-hidden="true">${{ ok: "✅", warn: "⚠️", fehlt: "❌", info: "ℹ️" }[st]}</span><span><b>${esc(t)}</b><small>${esc(u)}</small>${!k ? ""
      : ruht ? `<button type="button" class="knopf klein" data-klruhend="${esc(k)}" data-an="0">↩️ Doch im Einsatz</button>`
      : st === "warn" || st === "fehlt" ? `<button type="button" class="knopf klein" data-klruhend="${esc(k)}" data-an="1">💤 Heute nicht im Einsatz</button>` : ""}</span></div>`).join("")}</div>
    ${klFilterHtml(KL.tag)}
    <h4 class="kl-h">💶 ${esc(klZeitraumText(zr, KL.tag))}${KL.kasse ? ` · ${esc(klKasseName(KL.kasse))}` : ""}</h4>
    ${d.summe_voll === false ? '<p class="hinweis" style="margin:0 0 4px"><small>⚠️ <b>Summen unvollständig</b> – zu viele Buchungen in diesem Zeitraum. Bitte einen kürzeren Zeitraum wählen.</small></p>' : ""}
    <div class="kl-summen">${kassen.map((k) => { const s = KL.summe[k], ruhe = bisHeute ? klMin(s.letzte) : 0;
      const letzte = s.letzte ? (nurHeute ? klUhr(s.letzte).slice(0, 5) : `${klDatum(klTag(s.letzte)).slice(0, 6)} ${klUhr(s.letzte).slice(0, 5)}`) : "";
      return `<div class="${ruhe > 30 ? "kl-ruhig" : ""}"><b>${esc(klKasseName(k))}</b><span>${esc(klEuro(s.umsatz))}</span><small>${s.verkaeufe} Verkäufe${s.storno ? ` · ${s.storno} Storno` : ""}</small>${s.pfand ? `<small>♻️ ${s.pfand}× Pfand ${esc(klEuro(s.pfandSumme))}</small>` : ""}<small>${letzte ? `letzte Buchung ${esc(letzte)}${ruhe > 30 ? ` · seit ${Math.round(ruhe)} Min. nichts` : ""}` : ""}</small></div>`; }).join("")}
      ${KL.kasse && kassen.length ? "" : `<div class="kl-ges"><b>Gesamt</b><span>${esc(klEuro(ges.u))}</span><small>${ges.v} Verkäufe${ges.s ? ` · ${ges.s} Storno` : ""}</small>${ges.p ? `<small>♻️ ${ges.p}× Pfand ${esc(klEuro(ges.ps))}</small>` : ""}</div>`}</div>
    ${kassen.length ? "" : `<p class="hinweis">${nurHeute ? "Heute noch keine Buchung" : "Keine Buchung in diesem Zeitraum"}${KL.kasse ? ` an ${esc(klKasseName(KL.kasse))}` : ""}.</p>`}
    <h4 class="kl-h">📜 Buchungen und Meldungen</h4>
    <div class="knoepfe" style="margin:0 0 6px">${filter}</div>
    <div class="kl-liste">${sicht.length ? sicht.map((e) => klZeileHtml(e, zr.von !== zr.bis)).join("") : '<p class="hinweis">Nichts für diesen Filter.</p>'}</div>
    ${d.liste_voll === false || liste.length > 150 ? '<p class="hinweis"><small>Die Liste zeigt die neuesten Meldungen des Zeitraums – die Beträge oben zählen alle Buchungen.</small></p>' : ""}
    ${auff.length && KL.filter !== "auff" ? `<p class="hinweis"><small>⚠️ ${auff.length} auffällige Meldung${auff.length === 1 ? "" : "en"} ${nurHeute ? "heute" : "im Zeitraum"} – Filter „Auffällig“.</small></p>` : ""}
    <p class="hinweis"><small>🌙 Standby = Bildschirm des Tablets ist aus, die Verbindung ist nicht weg. Gelb wegen „Verbindung weg“ nur, wenn der letzte Abbruch höchstens ${KL_WEG_FRISCH_MIN} Min. her ist.
      Steht eine Kasse heute gar nicht am Stand: „💤 Heute nicht im Einsatz“ – gilt nur für heute und hört auf, sobald sie sich meldet.</small></p>
    <p class="hinweis"><small>Eingreifen: Kasse rot → am Stand anrufen (Tablet an? WLAN? Kassen-Symbol grün?). Mini-PC rot → Router und Mini-PC prüfen lassen
      („ALLES BEREIT“ im schwarzen Fenster). Am Stand wird auch ohne Internet normal weiter kassiert – die Buchungen kommen nach.</small></p>
    ${ICH?.admin || ICH?.vorstand ? '<div class="knoepfe"><button class="knopf" onclick="acStart()">🧰 Stand-Check ›</button></div>' : ""}
    ${ICH?.admin ? klRechteHtml() : ""}
    <div class="knoepfe" style="margin-top:10px"><button class="knopf" onclick="klLaden(true)">↻ Neu laden</button><button class="knopf" onclick="$('klBlatt').remove()">Schließen</button></div>
    <style>#klBlatt .kl-h{margin:12px 0 4px;color:var(--textRot,#741521)}#klBlatt .kl-ampel,#klBlatt .kl-liste{display:grid;gap:4px}
      #klBlatt .kl-a,#klBlatt .kl-z{display:flex;gap:10px;align-items:flex-start;padding:7px 8px;border-radius:10px;background:var(--karte2,#efe5d6);color:var(--text,#2b1a1c)}
      #klBlatt .kl-a span,#klBlatt .kl-z span{display:flex;flex-direction:column;min-width:0}#klBlatt small{opacity:.85}
      #klBlatt .kl-fehlt{outline:2px solid var(--textNotruf,#c0392b)}#klBlatt .kl-warn{outline:2px dashed var(--textOrange,#8a5200)}
      #klBlatt .kl-z time{font-variant-numeric:tabular-nums;flex:none;opacity:.8}#klBlatt .kl-auff{outline:2px dashed var(--textOrange,#8a5200)}
      #klBlatt .kl-meld{color:var(--textNotruf,#c0392b);opacity:1}
      #klBlatt .kl-filter{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 0}#klBlatt .kl-filter select,#klBlatt .kl-filter input{flex:1 1 0;min-width:0;padding:6px 8px;border-radius:10px;font:inherit;font-size:.95rem}
      #klBlatt .kl-summen{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:6px}
      #klBlatt .kl-summen>div{display:flex;flex-direction:column;padding:8px;border-radius:10px;background:var(--karte2,#efe5d6)}#klBlatt .kl-summen span{font-size:1.15rem;font-weight:700}
      #klBlatt .kl-ges{outline:2px solid var(--textRot,#741521)}#klBlatt .kl-ruhig{outline:2px dashed var(--textOrange,#8a5200)}#klBlatt .kl-recht{display:flex;gap:10px;align-items:center;padding:6px 8px}
      #klBlatt .kl-a .knopf{align-self:flex-start;margin-top:4px}#klBlatt .kl-info{outline:1px solid var(--rand,#bfb3a3)}#klBlatt .kl-recht input{width:22px;height:22px;flex:none}#klBlatt .kl-recht span{display:flex;flex-direction:column}</style>`;
}
function klRechteHtml() {
  const r = KL.rechte;
  const inhalt = !r ? '<p class="hinweis"><button class="knopf klein" onclick="klRechteLaden()">👥 Freigaben anzeigen</button></p>'
    : r.fehler ? `<p class="hinweis">⚠️ ${esc(r.fehler)}</p>`
    : !r.liste.length ? '<p class="hinweis">Niemand aus Clubleitung/Kassenwart gefunden.</p>'
    : r.liste.map((x) => `<label class="kl-recht"><input type="checkbox" data-klrecht="${esc(x.person_id)}" ${x.frei ? "checked" : ""}><span><b>${esc(x.name)}</b><small>${esc([x.clubleitung ? "Clubleitung" : "", ...x.aemter].filter(Boolean).join(" · "))}</small></span></label>`).join("");
  return `<h4 class="kl-h">👥 Wer darf „Kassen live“ sehen?</h4><p class="hinweis" style="margin:0 0 4px"><small>Du als Admin immer. Jede Person aus Clubleitung und Kassenwart einzeln freischalten – sie sieht dann im Register Admin nur diese Kachel.</small></p>${inhalt}`;
}
function klZeichnen() {
  const f = $("klInhalt"); if (!f) { clearInterval(KL.uhr); KL.uhr = 0; return; }
  const oben = f.closest(".blatt-innen")?.scrollTop || 0;
  f.innerHTML = klHtml();
  f.querySelectorAll("[data-klfilter]").forEach((b) => b.addEventListener("click", () => { KL.filter = b.dataset.klfilter; klZeichnen(); }));
  f.querySelector("[data-klkasse]")?.addEventListener("change", (ev) => { KL.kasse = ev.target.value; klZeichnen(); });
  f.querySelector("[data-klzeit]")?.addEventListener("change", (ev) => { const v = ev.target.value; if (v === "wahl") { KL.tagWahl = true; klZeichnen(); f.querySelector("[data-kltag]")?.focus(); return; } klZeitraumSetzen(v); });
  f.querySelector("[data-kltag]")?.addEventListener("change", (ev) => { if (/^\d{4}-\d{2}-\d{2}$/.test(ev.target.value)) klZeitraumSetzen(ev.target.value); });
  f.querySelectorAll("[data-klruhend]").forEach((b) => b.addEventListener("click", () => klRuhendSetzen(b.dataset.klruhend, b.dataset.an === "1", b)));
  f.querySelectorAll("[data-klrecht]").forEach((c) => c.addEventListener("change", () => klRechtSetzen(c.dataset.klrecht, c.checked, c)));
  const innen = f.closest(".blatt-innen"); if (innen) innen.scrollTop = oben;
}
// Abruf: ohne Stand (oder neuer Tag / „Neu laden“) alles, sonst nur Neues seit KL.letzte
async function klLaden(neu) {
  if (KL.laedt) return; KL.laedt = true;
  try {
    const voll = neu || !KL.daten || !KL.letzte;
    const r = await api("kassen_live", voll ? (KL.zeitraum === "heute" ? {} : { zeitraum: KL.zeitraum }) : { nach: KL.letzte }, { warten: voll, still: !voll });
    if (!voll && r.tag !== KL.tag) { KL.laedt = false; return klLaden(true); } // Mitternacht: Tagessummen neu
    if (voll) { KL.liste = r.ereignisse || []; KL.summe = r.summe || {}; }
    else {
      for (const e of r.ereignisse || []) if (klImZeitraum(KL.zr, e)) { KL.liste.push(e); klZaehlen(KL.summe, e); } // 4.13.0: nur, was in den gewählten Zeitraum fällt
      if (KL.liste.length > KL_MAX) KL.liste = KL.liste.slice(-KL_MAX);
    }
    KL.daten = { ...(KL.daten || {}), ...r, kassen: r.kassen || KL.daten?.kassen || [] };
    KL.tag = r.tag; KL.letzte = r.letzte || KL.letzte; KL.geholt = Date.now(); KL.fehler = "";
    // was der Server wirklich geliefert hat (älterer Server ohne Zeitraum → heute; nie eine Wahl anzeigen, die nicht gilt – Regel 11)
    if (voll) { KL.zr = r.zeitraum || { schluessel: "heute", von: r.tag, bis: r.tag }; KL.zeitraum = KL.zr.schluessel; }
    if (r.mehr) { KL.laedt = false; return klLaden(false); } // viel auf einmal (z. B. nach Netzausfall): gleich weiterholen
  } catch (e) { KL.fehler = e?.message || "Kassen gerade nicht abrufbar."; }
  finally { KL.laedt = false; }
  if (KL.nochmal) { KL.nochmal = false; return klLaden(true); }
  klZeichnen();
}
// Zeitraum gewechselt: neu vom Server holen; läuft gerade ein Abruf, danach (sonst stünde die Wahl da, aber die alten Zahlen)
function klZeitraumSetzen(v) { KL.zeitraum = v; KL.tagWahl = false; if (KL.laedt) KL.nochmal = true; else klLaden(true); }
// 4.13.0 KC-CLUB-KASSEN-RUHEND: Kasse für heute „nicht im Einsatz“ (grau statt rot) oder wieder normal überwachen
async function klRuhendSetzen(kasse, an, knopf) {
  if (knopf) knopf.disabled = true;
  try { const r = await api("kassen_live_ruhend", { kasse, an }); if (KL.daten) KL.daten.ruhend = r.ruhend || []; melde(an ? `💤 ${klKasseName(kasse)}: heute nicht im Einsatz` : `${klKasseName(kasse)} wird wieder überwacht`); }
  catch (e) { meldeFehler(e); }
  klZeichnen();
}
async function klRechteLaden() {
  try { KL.rechte = { liste: (await api("kassen_live_rechte", {}, { warten: true })).liste || [] }; } catch (e) { KL.rechte = { fehler: e?.message || "Freigaben gerade nicht abrufbar." }; }
  klZeichnen();
}
async function klRechtSetzen(person_id, an, feld) {
  try { await api("kassen_live_freigabe", { person_id, an }); const x = KL.rechte?.liste?.find((y) => y.person_id === person_id); if (x) x.frei = an; melde(an ? "🧾 Freigeschaltet" : "🧾 Freigabe entzogen"); }
  catch (e) { if (feld) feld.checked = !an; meldeFehler(e); }
}
async function klStart() {
  blattAuf("klBlatt", `<div class="kopf2" style="margin:0 0 6px"><h3 style="margin:0;flex:1">🧾 Kassen live</h3><button class="knopf klein" onclick="$('klBlatt').remove()" aria-label="Schließen" title="Schließen">✕</button></div><div id="klInhalt"></div>`);
  KL.daten = null; KL.letzte = 0; KL.filter = "alle"; KL.rechte = null; KL.zeitraum = "heute"; KL.zr = null; KL.kasse = ""; KL.tagWahl = false; klZeichnen();
  clearInterval(KL.uhr); KL.uhr = setInterval(() => { if (!$("klInhalt")) { clearInterval(KL.uhr); KL.uhr = 0; return; } if (!document.hidden && !ruht()) klLaden(false); else klZeichnen(); }, KL_TAKT_MS);
  await klLaden(true);
}
