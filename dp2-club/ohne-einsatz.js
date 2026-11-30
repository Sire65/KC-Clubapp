// KC-CLUB-SONDERSTUNDEN-OHNE-EINSATZ (3.81.0, Wunsch Hansi 30.11.2026 „Es wäre gut, wenn man Stunden eintragen kann und nicht immer
// erst als Sondereinsatz in dp2 freigeben“): In Twinkey bei „Sonderstunden melden“ stehen unter den Sondereinsätzen zusätzlich
// „➕ Ohne Einsatz: <Ort>“ – für spontane Arbeiten (Hütte streichen, Elektro/EDV an der Bude, Vorbereitung …).
// Danach läuft alles wie bei einem Sondereinsatz (Tag, von–bis, Tätigkeit, wer war dabei, Bemerkung, Meldefrist 3 Tage).
// Gespeichert wird eine normale Sonderstunden-Meldung (kc_dp_hour_reports, Status „gemeldet“) mit fester Kennung KC-OHNE-… statt
// einer Einsatz-Kennung – DP2 zeigt sie in der bestehenden Bestätigungsliste mit Titel „➕ Ohne Einsatz: …“, gutgeschrieben erst nach Bestätigung.
// dp2/ bleibt unverändert (dp2/QUELLE.json): Dieser Club-Baustein ergänzt nur die Einsatzliste der Meldung (reportableEvents),
// das Nachschlagen (get) und das Melden (submit) für die KC-OHNE-Kennungen. Die Einsatzliste für Zusagen (list) bleibt unberührt.
// Geladen von dp2-club/lader.js direkt vor start.js (nach allen DP2-Dateien außer original-brand.js).
(function () {
  "use strict";
  const K = window.KCDP, HR = K?.hourReportsCore, SE = K?.specialEventsCore;
  if (!HR || !SE) return;
  // Auswahl statt Freitext, austauschbare Liste – dieselben Kennungen kennt der Club-Server (SH_OHNE_EINSATZ in kc-club/index.ts)
  const ORTE = [
    { id: "KC-OHNE-HUETTE", ort: "Hütte / Stand" },
    { id: "KC-OHNE-ZUHAUSE", ort: "Zu Hause" },
    { id: "KC-OHNE-EINKAUF", ort: "Einkauf / Transport" },
    { id: "KC-OHNE-SONSTIGES", ort: "Sonstiges" },
  ];
  const EV_FEHLT = "Bitte einen Sondereinsatz aus der Liste wählen."; // Meldung aus DP2s validate – für KC-OHNE entfällt sie
  const ortVon = (id) => ORTE.find((o) => o.id === id) || null;
  const istOhne = (id) => !!ortVon(id);
  const titel = (o) => `➕ Ohne Einsatz: ${o.ort}`;
  const ansicht = (o) => ({ id: o.id, eventId: K.eventConfig?.eventId || "KC-WM-2026", titel: titel(o), ort: "Arbeit ohne angelegten Einsatz · der Planer bestätigt",
    art: "sonstiges", artLabel: "Sonstiges", terminStatus: "FEST", datumVon: null, datumBis: null, folgtAuf: null, abstandTage: null, wiederkehrend: null,
    aktiv: true, version: 1, vorgesehen: [], ohneEinsatz: true, effective: { terminStatus: "FEST", datumVon: null, datumBis: null, dates: [], derivedFrom: null } });

  // 1. Nachschlagen: Twinkey holt Titel/Termin über K.specialEventsCore.get (Zeit-, Kollegen-, Prüf-, Fertig-Seite, „Meine erfassten Zeiten“)
  const dp2Get = SE.get;
  SE.get = (id) => (istOhne(id) ? ansicht(ortVon(id)) : dp2Get(id));
  // 2. Auswahlliste „Sonderstunden melden“: echte Einsätze wie bisher zuerst, darunter die Wahl ohne angelegten Einsatz
  const dp2Liste = HR.reportableEvents;
  HR.reportableEvents = (...a) => [...dp2Liste(...a), ...ORTE.map((o) => ({ ...ansicht(o), reportable: true }))];
  // 3. Melden: DP2s Prüfung (Tag nicht in der Zukunft, Zeiten, Pause, Personen, Tätigkeit) – nur ohne die Einsatz-Prüfung
  const dp2Submit = HR.submit;
  HR.submit = async (sub, { today = HR.todayIso() } = {}) => {
    if (!istOhne(sub?.specialEventId)) return dp2Submit(sub, { today });
    if (!K.currentUser?.personId) throw new Error("Bitte zuerst anmelden.");
    const iso = /^\d{4}-\d{2}-\d{2}$/.test(String(sub?.date || "")) ? String(sub.date) : null;
    const clean = { specialEventId: sub.specialEventId, date: iso, taetigkeit: sub?.taetigkeit, bemerkung: String(sub?.bemerkung || "").trim(),
      eintraege: (sub?.eintraege || []).map((e) => ({ personId: e.personId, start: Number(e.start), end: Number(e.end), breakMinutes: Number(e.breakMinutes || 0), ...(e.fahrtRolle ? { fahrtRolle: e.fahrtRolle } : {}) })) };
    const fehler = HR.validate(clean, { today }).filter((t) => t !== EV_FEHLT);
    if (fehler.length) throw new Error(fehler.join(" "));
    const transport = K.hourReportsTransport;
    if (!transport?.submit) throw new Error("Melden ohne Einsatz geht nur in der Club-App.");
    const res = await transport.submit(clean);
    HR.merge(res?.rows || []);
    return { sammelId: res?.sammelId || null, created: res?.rows || [], skipped: res?.skipped || [] };
  };
  // 4. „🚗 Fahrtkosten / Auslagen erfassen“ danach: ohne Einsatz-Kennung (die Erstattung kennt nur echte Einsätze), Grund = Titel
  const tr = K.hourReportsTransport, dp2Erst = tr?.openErstattung;
  if (dp2Erst) tr.openErstattung = (info) => dp2Erst.call(tr, istOhne(info?.specialEventId)
    ? { ...info, specialEventId: null, titel: `Arbeit ohne Einsatz (${ortVon(info.specialEventId).ort})`, ort: "" } : info);
  K.clubOhneEinsatz = { ORTE, istOhne };
})();
