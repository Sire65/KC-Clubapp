// KC-CLUB-DIENST-TAUSCH (2.606.0, 22.10.2026, Wunsch Hansi „Dienst-Tausch-Börse hört sich gut an“): Regeln für die Tauschbörse.
// Ablauf: Mitglied bietet einen geplanten Dienst an („Ich kann nicht“) → ein anderes Mitglied tippt „Ich übernehme“ → der Planer (Admin)
// bestätigt oder lehnt ab. Der Dienstplan (kc_dp_plan_published) bleibt unverändert, bis DP3 die Übergabe übernimmt (Codex-Auftrag);
// bis dahin rechnet die Club-App bestätigte Übernahmen selbst ein (Mein Dienst, Dienst-Anmeldung).
// Rein (ohne Datenbank/Netz) – tests/dienst-tausch.test.mjs.

export const DT = { vorlaufStd: 2, nachrichtMax: 300, grundMax: 200, offenMax: 10, teilMinStd: 2, rasterMin: 15 }; // 4.7.0: teilMinStd/rasterMin KC-CLUB-DIENST-TAUSCH-TEIL
export const DT_STATUS = ["offen", "uebernommen", "bestaetigt", "abgelehnt", "zurueckgezogen"];
const STD = 3600000;

// Darf dieser Dienst noch angeboten werden? (mindestens 2 Std. vor Beginn – später direkt den Planer anrufen)
export function dtAnbietenPruefen(dienst, t, offeneEigene) {
  if (!dienst || !Number.isFinite(dienst.startMs)) return "Dienst nicht gefunden.";
  if (dienst.startMs - t < DT.vorlaufStd * STD) return "Der Dienst beginnt zu bald – bitte direkt den Planer anrufen.";
  if ((offeneEigene || []).some((a) => a.dienst_ref === dienst.ref && (a.status === "offen" || a.status === "uebernommen"))) return "Diesen Dienst hast du schon angeboten.";
  if ((offeneEigene || []).filter((a) => a.status === "offen" || a.status === "uebernommen").length >= DT.offenMax) return "Du hast schon viele Dienste angeboten – bitte mit dem Planer sprechen.";
  return null;
}

// überschneiden sich zwei Dienste? (Millisekunden, Ende exklusiv)
export const dtUeberlapp = (a, b) => a.startMs < b.endeMs && b.startMs < a.endeMs;

// Darf ich übernehmen? meine = eigene geplante Dienste (inkl. schon übernommener), t = jetzt
export function dtUebernehmenPruefen(angebot, ich, meine, t) {
  if (!angebot) return "Angebot nicht gefunden.";
  if (angebot.status !== "offen") return angebot.status === "uebernommen" ? "Jemand anderes war schneller." : "Das Angebot ist nicht mehr offen.";
  if (angebot.von_person === ich) return "Das ist dein eigener Dienst.";
  if (angebot.startMs <= t) return "Der Dienst hat schon begonnen.";
  const k = (meine || []).find((d) => dtUeberlapp(d, angebot));
  if (k) return "Du hast zu dieser Zeit schon Dienst.";
  return null;
}

// Zustandswechsel: wer darf was? rolle: "anbieter" | "uebernehmer" | "planer" | "andere"
const WEGE = {
  uebernehmen: { von: ["offen"], nach: "uebernommen", rollen: ["andere", "planer"] },
  zurueckziehen: { von: ["offen"], nach: "zurueckgezogen", rollen: ["anbieter", "planer"] },
  zuruecktreten: { von: ["uebernommen"], nach: "offen", rollen: ["uebernehmer", "planer"] }, // vor der Bestätigung doch nicht
  bestaetigen: { von: ["uebernommen"], nach: "bestaetigt", rollen: ["planer"] },
  ablehnen: { von: ["offen", "uebernommen"], nach: "abgelehnt", rollen: ["planer"] },
};
export function dtWechsel(status, aktion, rollen) {
  const w = Object.hasOwn(WEGE, aktion) ? WEGE[aktion] : null;
  if (!w) return { fehler: "Unbekannte Aktion." };
  if (!w.von.includes(status)) return { fehler: status === "bestaetigt" ? "Die Übergabe ist schon bestätigt." : "Das geht in diesem Stand nicht mehr." };
  if (!w.rollen.some((r) => (rollen || []).includes(r))) return { fehler: "Das darfst du hier nicht." };
  return { nach: w.nach };
}
export function dtRollen(angebot, ich, planer) {
  const r = [];
  if (angebot.von_person === ich) r.push("anbieter");
  if (angebot.an_person && angebot.an_person === ich) r.push("uebernehmer");
  if (planer) r.push("planer");
  if (angebot.von_person !== ich) r.push("andere");
  return r;
}

// Wem gehört der Dienst jetzt? (für Mein Dienst und Dienst-Anmeldung): bestätigte Übergaben verschieben den Dienst
// plan: [{ref, person, …}], tausch: [{dienst_ref, von_person, an_person, status}] → plan mit person = Übernehmer, getauscht: true
export function dtPlanMitTausch(plan, tausch) {
  const m = new Map((tausch || []).filter((x) => x && x.status === "bestaetigt" && x.an_person).map((x) => [`${x.dienst_ref}|${x.von_person}`, x]));
  return (plan || []).map((d) => {
    const x = m.get(`${d.ref}|${d.person}`);
    return x ? { ...d, person: x.an_person, getauscht: true, vorher: d.person } : d;
  });
}

// ---------- 4.7.0 KC-CLUB-DIENST-TAUSCH-TEIL (04.12.2026, Hansi „Christina kann nur einen Teil übernehmen“, Konzept docs/KONZEPT_DIENST_TAUSCH_TEIL.md) ----------
// Ein Mitglied übernimmt nur einen Teil eines offenen Angebots: Viertelstunden, innerhalb des Angebots, mindestens DT.teilMinStd Std., nicht das Ganze
// (dann normal „Ich übernehme“). Der Rest wird ein neues offenes Angebot (vorher und/oder nachher, höchstens zwei). Ein Rest darf kürzer als
// DT.teilMinStd sein – er kann dann als Ganzes übernommen werden. Die Pause geht an das längste Stück (bei Gleichstand an das frühere).
export function dtTeilPruefen(angebot, vonMs, bisMs) {
  if (!angebot || !Number.isFinite(angebot.startMs) || !Number.isFinite(angebot.endeMs)) return "Angebot nicht gefunden.";
  if (!Number.isFinite(vonMs) || !Number.isFinite(bisMs) || bisMs <= vonMs) return "Bitte Beginn und Ende wählen.";
  const raster = DT.rasterMin * 60000;
  if (vonMs % raster || bisMs % raster) return `Bitte in ${DT.rasterMin}-Minuten-Schritten wählen.`;
  if (vonMs < angebot.startMs || bisMs > angebot.endeMs) return "Der Teil muss innerhalb des Dienstes liegen.";
  if (vonMs === angebot.startMs && bisMs === angebot.endeMs) return "Das ist der ganze Dienst – bitte „Ich übernehme“ wählen.";
  if (bisMs - vonMs < DT.teilMinStd * STD) return `Ein Teil muss mindestens ${DT.teilMinStd} Stunden lang sein.`;
  return null;
}
export function dtTeilen(angebot, vonMs, bisMs, pause = 0) {
  const stuecke = [
    { art: "rest", startMs: angebot.startMs, endeMs: vonMs },
    { art: "teil", startMs: vonMs, endeMs: bisMs },
    { art: "rest", startMs: bisMs, endeMs: angebot.endeMs },
  ].filter((x) => x.endeMs > x.startMs);
  const lang = stuecke.reduce((m, x, i) => (x.endeMs - x.startMs > stuecke[m].endeMs - stuecke[m].startMs ? i : m), 0);
  stuecke.forEach((x, i) => { x.pause = i === lang ? Math.max(0, Math.round(Number(pause) || 0)) : 0; });
  return { teil: stuecke.find((x) => x.art === "teil"), reste: stuecke.filter((x) => x.art === "rest") };
}
// Mögliche Beginn-/Endzeiten für die Auswahl in der App (Viertelstunden, Teil ≥ teilMinStd, nicht das Ganze) – Auswahl statt Freitext
export function dtTeilZeiten(angebot) {
  const r = DT.rasterMin * 60000, min = DT.teilMinStd * STD, von = [], bis = [];
  if (!angebot || !(angebot.endeMs - angebot.startMs > min)) return { von, bis };
  for (let t = Math.ceil(angebot.startMs / r) * r; t + min <= angebot.endeMs; t += r) von.push(t);
  for (let t = Math.ceil((angebot.startMs + min) / r) * r; t <= angebot.endeMs; t += r) bis.push(t);
  return { von, bis };
}

// kurzer Text für Push/Liste: „Sa 06.12. 16:00–20:00 Uhr · Küche“
export function dtText(a, tz = "Europe/Berlin") {
  const f = (ms, o) => new Intl.DateTimeFormat("de-DE", { timeZone: tz, ...o }).format(new Date(ms));
  return `${f(a.startMs, { weekday: "short" })} ${f(a.startMs, { day: "2-digit", month: "2-digit" })} ${f(a.startMs, { hour: "2-digit", minute: "2-digit" })}–${f(a.endeMs, { hour: "2-digit", minute: "2-digit" })} Uhr${a.bereich ? ` · ${a.bereich}` : ""}`;
}
