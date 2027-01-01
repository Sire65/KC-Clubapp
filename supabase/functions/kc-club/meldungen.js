// 4.17.0 KC-CLUB-MELDUNGEN (06.12.2026, Wunsch Hansi): „Ich stehe massiv in der Kritik, weil in der Club-App zu viele Meldungen angezeigt werden, zu viele Push,
// zu viele E-Mails. Schalte alles aus, was geht, keine Hilfe anbieten, keine Hinweise. Nur die Gruß-Nachricht und Adventskalender melden, sonst nix.“ –
// „Bau alles mit einer Liste oder Tabelle, wo ich ankreuzen kann, welche Meldungen eingeschaltet werden sollen.“
//
// Reine Regeln (ohne Datenbank) – Registry der Meldungsarten. Die Wahl (Haken je Zeile) steht in kc_club_konfig „meldungen“:
//   { an: boolean, wahl: { <zeile>: { push?: boolean, mail?: boolean, an?: boolean } } }
// an = false → wie bisher, die Tabelle wirkt nicht (Grundstand nach dem Einspielen – Hansi schaltet selbst ein).
// an = true  → Positivliste: nur angehakte Zeilen melden sich. Alles, was keiner Zeile zugeordnet ist, fällt unter „sonstiges“ (Haken aus) –
//              neue Meldungsarten sind damit automatisch still, bis sie hier eingetragen werden (Test meldungen.test.mjs prüft alle Kennungen).
// Nichts wird gelöscht: die eigenen Einstellungen der Mitglieder (Bereiche, Ruhezeit, Stumm …) gelten zusätzlich weiter.
//
// art „versand“: Push/E-Mail vom Club-Server (Kennung = correlationId, z. B. „club-frist:…“), Spalten 📱 Push und ✉️ E-Mail.
// art „app“:     Fenster/Hinweise, die die App beim Öffnen von selbst zeigt, eine Spalte 🪟.
// standard: Vorschlag beim ersten Einschalten (Wunsch Hansi + Sicherheit/Technik, die sonst nicht funktioniert). emp: Empfehlung als Hinweis in der Tabelle.

export const MELDUNG_SCHLUESSEL = "meldungen"; // kc_club_konfig.schluessel

export const MELDUNG_ZEILEN = [
  // ---------- 📱 ✉️ Push und E-Mail ----------
  { id: "gruss", art: "versand", sym: "📣", t: "Gruß-Nachricht von Hansi (Startnachricht)", u: "Das Fenster beim nächsten Öffnen plus Hinweis aufs Handy.",
    standard: { push: true, mail: true }, kennung: ["club-startnachricht"] },
  { id: "advent", art: "versand", sym: "🕯️", t: "Adventskalender", u: "Einladung zum Adventskalender.",
    standard: { push: true, mail: true }, kennung: ["club-advent-"] },
  // 4.18.0 KC-CLUB-MELDUNGEN-DIENSTGRUSS (Hansi 06.12.2026: „Dienstgruß als eigene Zeile“ – in „Dienstplan und Dienste“ kam er nur mit Tausch, Änderung … zusammen)
  { id: "dienstgruss", art: "versand", sym: "🧑‍🍳", t: "Dienstgruß", u: "Am Abend vorher und am Morgen des Diensttags: deine Dienstzeit, Kochjacke, Wetter.",
    standard: { push: true, mail: false }, kennung: ["club-dp-gruss", "club-dienst-gruss", "club-dienst"] },
  { id: "notfall", art: "versand", sym: "🚨", t: "Notfall-Meldung", u: "Nur bei echtem Notfall (🚨 im Chat).", emp: "Empfehlung: an (Sicherheit)",
    standard: { push: true, mail: true }, kennung: [] /* Chat-Nachricht mit wichtigkeit „notfall“ – siehe meldungZeile */ },
  { id: "anruf", art: "versand", sym: "📞", t: "Anruf und Anklopfen", u: "Es klingelt, weil dich jemand anruft – sonst geht Telefonieren nicht.", emp: "Empfehlung: an",
    standard: { push: true, mail: false }, kennung: ["club-anruf", "club-anruf-antwort", "club-anklopfen"] },
  { id: "zugang", art: "versand", sym: "🔑", t: "Zugang und Sicherheit", u: "Neuer Anmelde-Link, Bestätigungs-Code, „neues Gerät angemeldet“.", emp: "Empfehlung: an – sonst kommt niemand mehr in die App",
    standard: { push: true, mail: true }, kennung: ["club-zugang", "club-zugang-geraet", "club-geraet-link", "club-geraet-fremd", "club-neues-geraet", "club-weiterleitung-code"] },
  { id: "chat_persoenlich", art: "versand", sym: "💬", t: "Persönliche Nachricht an mich", u: "Jemand schreibt dir direkt, @erwähnt dich, spricht dir aufs Band, fragt dich etwas oder teilt den Standort. Mit ✉️ auch die Sammel-E-Mail.",
    emp: "Empfehlung: Push an, E-Mail aus – sonst merkt niemand, dass ihm jemand geschrieben hat",
    standard: { push: true, mail: false }, kennung: ["club-ab", "club-mitfrage", "club-mitfrage-antwort", "club-standort", "club-vorfuehren", "club-schnappschuss", "club-twinkey-antwort", "club-nachsenden", "club-sammel"] },
  { id: "express", art: "versand", sym: "🏎️", t: "Express-Nachricht", u: "Der Absender will sicher sein, dass sie sofort ankommt (meist Hansi).",
    standard: { push: true, mail: true }, kennung: [] /* Chat-Nachricht mit eilig/express – siehe meldungZeile */ },
  { id: "chat_gruppe", art: "versand", sym: "👥", t: "Gruppen-Nachrichten und Nachrichten an alle", u: "Neue Nachricht in einer Gruppe oder an mehrere.",
    standard: { push: false, mail: false }, kennung: [] /* Chat-Nachricht in einer Gruppe – siehe meldungZeile */ },
  { id: "reaktion", art: "versand", sym: "👍", t: "Reaktionen und Lesebestätigungen", u: "„hat reagiert“, „hat abgerufen“, „Express angekommen“, Autoantwort.",
    standard: { push: false, mail: false }, kennung: ["club-reaktion", "club-geplant-abgerufen", "club-geplant-vorab", "club-express-quittung", "club-weiterleitung"] },
  { id: "eigene_erinnerung", art: "versand", sym: "⏰", t: "Selbst gestellte Erinnerungen und Wecker", u: "Was das Mitglied sich selbst gestellt hat.",
    emp: "Empfehlung: an – das Mitglied hat es selbst so gewollt",
    standard: { push: true, mail: false }, kennung: ["club-privat", "club-erinnerung-eigen", "club-wecker"] },
  { id: "termine", art: "versand", sym: "📅", t: "Treffen und Termine", u: "Einladung, Änderung, Absage, Terminanfragen und -umfragen, Runder Tisch, Schulungs-/Besuchstermine.",
    standard: { push: false, mail: false }, kennung: ["club-treffen", "club-treffen-absage", "club-treffen-reihe", "club-buero-", "club-buero-mail", "club-buero-vertretung", "club-mail-zusage",
      "club-terminumfrage", "club-terminumfrage-geaendert", "club-terminanfrage", "club-terminanfrage-absage", "club-terminanfrage-antwort", "club-terminanfrage-antwort-mit",
      "club-terminanfrage-geaendert", "club-terminanfrage-kurz", "club-terminanfrage-neuzeit", "club-terminanfrage-passt", "club-terminanfrage-vorschlag", "club-terminanfrage-vorschlag-ja",
      "club-terminanfrage-vorschlag-mit", "club-terminanfrage-vorschlag-nein", "club-tisch", "club-tisch-nachgerueckt", "club-anw-", "club-privat-teilen"] },
  { id: "erinnerungen", art: "versand", sym: "🔔", t: "Automatische Erinnerungen", u: "„Morgen Treffen“, Fristen, „noch nicht geantwortet“, „Wichtiges ungelesen“, Zeitumstellung, Heimarbeit, „Wie lief dein Dienst?“ …",
    standard: { push: false, mail: false }, kennung: ["club-erinnerung", "club-antwort-2t", "club-frist", "club-wichtig-ungelesen", "club-mail-zusage-erinnern", "club-terminanfrage-erinnerung",
      "club-terminanfrage-nachfass", "club-nachfass", "club-probe-frist", "club-probe-stimme", "club-gelesen", "club-reise-checkliste", "club-verlassen", "club-protokoll-erinnern", "club-tipp-erinnern", "club-aufgabe-erinnerung",
      "club-sonderstunden-erinnerung", "club-dw-erinnerung", "club-gericht-erinnerung", "club-zeitumstellung", "club-zeitumstellung-mail", "club-heimarbeit", "club-ist-", "club-ist-bescheid", "club-ruhezeit",
      "club-boerse-ablauf", "club-leihe"] },
  { id: "dienste", art: "versand", sym: "🗓️", t: "Dienstplan und Dienste", u: "Planänderung, Dienst-Tausch, Dienstwünsche, Vertretung, Stempel (der Dienstgruß hat eine eigene Zeile).",
    standard: { push: false, mail: false }, kennung: ["club-dienst-tausch", "club-dp-aenderung", "club-dp2-neu", "club-dw-eingang", "club-dwbest",
      "club-wunschbogen", "club-vertretung", "club-sonderstunden", "club-sonderstunden-entscheid"] },
  { id: "kasse", art: "versand", sym: "💶", t: "Kasse und Abrechnung", u: "Fahrtkosten, Erstattung, Kaution.",
    standard: { push: false, mail: false }, kennung: ["club-erstattung", "club-erstattung-eingang", "club-erstattung-erledigt", "club-bestaetigung-ers", "club-kaution", "club-fahrt-sammel"] },
  { id: "aufgaben", art: "versand", sym: "✅", t: "Aufgaben, To-dos und Änderungsmeldungen", u: "Neue Aufgabe, erledigt, nachfragen, Stand.",
    standard: { push: false, mail: false }, kennung: ["club-aufgabe", "club-aufgabe-erledigt", "club-aufgabe-nachfragen", "club-aufgabe-stand", "club-todo", "club-todo-frist", "club-aenderung",
      "club-aenderung-abgelehnt", "club-aenderung-alle", "club-aenderung-erledigt", "club-aenderung-freigegeben", "club-aenderung-rueckfrage", "club-aenderung-uebernommen"] },
  { id: "protokolle", art: "versand", sym: "📝", t: "Protokolle, Vorschläge und Abstimmungen", u: "Neues Protokoll, Einwand, Abstimmung, Ergebnis.",
    standard: { push: false, mail: false }, kennung: ["club-protokoll", "club-protokoll-info", "club-protokoll-pruefen", "club-protokoll-pruefung", "club-ta-protokoll", "club-ta-protokoll-kopie",
      "club-einwand", "club-vorschlag", "club-vorschlag-dringend", "club-ergebnis"] },
  { id: "pinnwand", art: "versand", sym: "📌", t: "Pinnwand, Hilfe-Aufrufe, Mitfahrt, Börse, Leihe", u: "Neuer Zettel, Hilfe-Angebot/-Zusage, Mitfahrgelegenheit, Treffer in der Börse.",
    standard: { push: false, mail: false }, kennung: ["club-pinnwand", "club-hilfe-angebot", "club-hilfe-zusage", "club-hilfe-aenderung", "club-mitfahrt", "club-mitfahrt-angebot",
      "club-mitfahrt-entfaellt", "club-mitfahrt-gast", "club-mitfahrt-gast-weg", "club-mitfahrt-suche", "club-boerse-treffer", "club-leihe-bescheid", "club-leihe-rueckgabe", "club-leihe-storno"] },
  { id: "dokumente", art: "versand", sym: "📥", t: "Dokumente, Archiv, Anleitungen, Magazin", u: "Neu im Eingangs-/Ablagekorb, Archiv, neue Anleitung, Magazin-Beitrag.",
    standard: { push: false, mail: false }, kennung: ["club-ablagekorb", "club-eingang-verteilt", "club-eingaben-archiv", "club-archiv-eingang", "club-archiv-entscheid", "club-archiv-freigabe",
      "club-archiv-fremd", "club-archiv-pruefung", "club-anleitung", "club-magazin-beitrag", "club-magazin-stand"] },
  { id: "rundschreiben", art: "versand", sym: "✉️", t: "Rundschreiben der Clubleitung", u: "Rund-E-Mail an alle.",
    standard: { push: false, mail: false }, kennung: ["club-mail-rund"] },
  { id: "geburtstag", art: "versand", sym: "🎂", t: "Geburtstage, Freud und Leid", u: "Geburtstag heute, automatischer Geburtstagsgruß, Freud-und-Leid-Meldung.",
    standard: { push: false, mail: false }, kennung: ["club-geburtstag", "club-geb-gruss", "club-fl"] },
  // 4.24.0 KC-CLUB-GK-MELDUNG (Wunsch Hansi 07.12.2026: „die Geburtstagskarte, die gerade z. B. für Klaus aktiv ist, müssen die Mitglieder noch sehen, die noch nicht
  // unterschrieben haben“): gemeinsame Karte als eigene Zeile, Vorschlag Push an. Neue Zeile → gilt ihr Vorschlag, auch wenn die Tabelle schon gespeichert ist.
  { id: "karte_gemeinsam", art: "versand", sym: "💌", t: "Gemeinsame Karte zum Unterschreiben", u: "Beim Start der Karte: „Für Klaus gibt es eine gemeinsame Karte“ – und wenn der Starter an die erinnert, die noch fehlen. Geht nicht an die beschenkte Person.",
    emp: "Empfehlung: Push an", standard: { push: true, mail: false }, kennung: ["club-gk", "club-gk-erinnern"] }, // 4.61.0 KC-CLUB-GK-ERINNERN
  // KC-CLUB-WEIHNACHTSGRUSS (22.12.2026): Weihnachtspost von Mitglied an Mitglied (15.12.–01.01.) und das Danke darauf – nur Push
  { id: "weihnachtsgruss", art: "versand", sym: "🎄", t: "Weihnachts-, Neujahrs- und Osterpost", u: "„🎄 Weihnachtspost von Anna“ oder „🐣 Ostergruß von Anna“ – Karte oder Gruß eines Mitglieds, und „🙏 … sagt Danke“ für deinen Gruß.",
    emp: "Empfehlung: Push an", standard: { push: true, mail: false }, kennung: ["club-wg", "club-wg-danke"] },
  { id: "aktionen", art: "versand", sym: "🍲", t: "Club-Aktionen", u: "Gemeinschaftsgericht, Clubjahr, Gastgeber, Danke für den Besuch.",
    standard: { push: false, mail: false }, kennung: ["club-gericht", "club-gericht-abgelehnt", "club-clubjahr", "club-gastgeber-", "club-gastgeber-stand", "club-gastgeber-stand-leitung", "club-besuch"] },
  { id: "spiele", art: "versand", sym: "🎲", t: "Spiele und Tippspiel", u: "Einladung, du bist dran, Ergebnis.",
    standard: { push: false, mail: false }, kennung: ["club-spiel", "club-tipp", "club-tipp-antwort"] },
  { id: "gruppen", art: "versand", sym: "🫂", t: "Gruppen", u: "Neue Gruppe, aufgenommen, entfernt, Übergabe.",
    standard: { push: false, mail: false }, kennung: ["club-gruppe-admin", "club-gruppe-dazu", "club-gruppe-neu", "club-gruppe-uebergabe", "club-gruppe-weg"] },
  { id: "online", art: "versand", sym: "🟢", t: "„ist online“ / „ist offline“", u: "Wer sich das ausdrücklich bestellt hat.",
    standard: { push: false, mail: false }, kennung: ["club-online", "club-offline"] },
  { id: "admin", art: "versand", sym: "🛠️", t: "Technik, Sicherheit und Anfragen – nur an dich (Admin)", u: "Wächter, Datensicherung, Morgen-Check, fremde Anmeldeversuche, „braucht Hilfe mit der App“, Wochenbericht …",
    emp: "Empfehlung: an – Mitglieder bekommen davon nichts",
    standard: { push: true, mail: true }, kennung: ["club-waechter", "club-db-warnung", "club-morgencheck", "club-fehler", "club-fehler-alarm", "club-fehlversuche", "club-fehlversuche-ua", "club-fremd",
      "club-fremd-alarm", "club-sicherheit", "club-server", "club-verbindung", "club-sperre-versuch", "club-fra-sicherung", "club-rt-kontingent", "club-pushtest", "club-rwtest", "club-gericht-test",
      "club-admin-abwesend", "club-admin-recht", "club-archiv-fremd-admin", "club-link-an-admin", "club-zugang-hilfe", "club-hilfe", "club-twinkey", "club-unterstuetzung", "club-unterstuetzung-stand",
      "club-nachfrage", "club-wochenbericht", "club-postausgang", "club-erkennung"] },
  { id: "sonstiges", art: "versand", sym: "❔", t: "Alles andere", u: "Meldungen, die keiner Zeile zugeordnet sind (z. B. ganz neue Funktionen).",
    standard: { push: false, mail: false }, kennung: [] },

  // ---------- 🪟 Fenster und Hinweise in der App ----------
  { id: "a_gruss", art: "app", sym: "📣", t: "Gruß-Nachricht beim Öffnen (Startnachricht)", standard: { an: true } },
  { id: "a_advent", art: "app", sym: "🕯️", t: "Adventsgruß, Adventskalender-Fenster und Gewinn", standard: { an: true } },
  { id: "a_begruessung", art: "app", sym: "👋", t: "Begrüßung beim allerersten Öffnen", u: "Einmal je Mitglied, danach nie wieder.", standard: { an: true } },
  { id: "a_notfall", art: "app", sym: "🚨", t: "Notfall- und Express-Fenster", emp: "Empfehlung: an", standard: { an: true } },
  { id: "a_sicherheit", art: "app", sym: "🔐", t: "„Warst du das?“ – neues Gerät angemeldet", emp: "Empfehlung: an (Schutz vor Fremden)", standard: { an: true } },
  { id: "a_ungelesen", art: "app", sym: "💬", t: "„Du hast ungelesene Nachrichten“ / „Was ist neu“ beim Öffnen", standard: { an: false } },
  { id: "a_tipps", art: "app", sym: "💡", t: "Tipp des Tages", standard: { an: false } },
  { id: "a_hilfe", art: "app", sym: "🎬", t: "Hilfe anbieten", u: "Rundgang, Erklärfilme, Einweisungen, „Wie viel Hilfe möchtest du?“, Einrichtungs-Assistent, Ansicht wählen, Feedback-Frage.", standard: { an: false } },
  { id: "a_neu", art: "app", sym: "🆕", t: "„Neu in Version …“ nach Updates", standard: { an: false } },
  { id: "a_pinnwand", art: "app", sym: "📌", t: "Pinnwand-Erinnerung beim Öffnen", u: "Die Pinnwand selbst geht seit 2.847.0 ohnehin nie von selbst auf.", standard: { an: false } },
  { id: "a_rueckfragen", art: "app", sym: "❓", t: "Rückfragen beim Öffnen", u: "„Wie lief dein Dienst?“, Aufgaben-Stand, Änderung erbeten, Eingangskorb, Lob/Danke-Frage.", standard: { an: false } },
  { id: "a_push", art: "app", sym: "🔔", t: "„Push wieder einschalten“-Fenster", standard: { an: false } },
  { id: "a_einladungen", art: "app", sym: "🎲", t: "Spiel-Einladung, Garten, Geburtstag (Ständchen, Karten-Vorschlag)", standard: { an: false } },
  { id: "a_karte", art: "app", sym: "💌", t: "Gemeinsame Karte: „Magst du auch unterschreiben?“", u: "Nur wer noch nicht unterschrieben hat – bei jedem Öffnen, bis unterschrieben oder „Nein, danke“. Dazu die Zeile in der Info-Leiste.",
    emp: "Empfehlung: an", standard: { an: true } }, // 4.24.0 KC-CLUB-GK-MELDUNG
  // 4.24.0 KC-CLUB-MELDUNGEN-NACHTRAG (Hansi 07.12.2026 „Ja Nachtrag“): zwei Start-Fenster, die bisher keine Zeile hatten und trotz Tabelle kamen
  { id: "a_bewegung", art: "app", sym: "🏃", t: "Einladung zur Bewegung", u: "„Lust auf ein paar Übungen?“ auf der Startseite, höchstens einmal am Tag.", standard: { an: false } },
  { id: "a_vorschlag", art: "app", sym: "🧩", t: "Kachel-Vorschlag / Ansicht erweitern", u: "„Diese Kachel nutzt du oft – auf die Startseite?“ und „Erweiterte Ansicht freischalten?“", standard: { an: false } },
  { id: "a_infoleiste", art: "app", sym: "📰", t: "Info-Leiste (Laufband) auf der Startseite", u: "Aus = es läuft nur noch der Adventskalender durch.", standard: { an: false } },
];

const ZEILE = new Map(MELDUNG_ZEILEN.map((z) => [z.id, z]));
// Kennungs-Anfang → Zeile. Exakter Treffer zuerst; Einträge mit „-“ am Ende gelten als Anfang (z. B. „club-buero-“ für „club-buero-<art>“).
const GENAU = new Map(), ANFANG = [];
for (const z of MELDUNG_ZEILEN) for (const k of z.kennung || []) (k.endsWith("-") ? ANFANG.push([k, z.id]) : GENAU.set(k, z.id));
ANFANG.sort((a, b) => b[0].length - a[0].length); // längster Anfang gewinnt

// Welche Zeile gehört zu einem Versand? korrelation = correlationId („club-frist:123:KC-P-1“), vars = Versand-Variablen.
export function meldungZeile(korrelation, vars = {}) {
  const k = String(korrelation || ""), kopf = k.split(":")[0];
  if (kopf === "club-nachricht") { // Chat: Notfall, Express, @Erwähnung, Gruppe oder persönlich
    if (vars.wichtigkeit === "notfall") return "notfall";
    if (vars.eilig === true || vars.express === true) return "express";
    if (/:erwaehnt(:|$)/.test(k)) return "chat_persoenlich";
    return vars.kcGruppe === true ? "chat_gruppe" : "chat_persoenlich";
  }
  if (GENAU.has(kopf)) return GENAU.get(kopf);
  for (const [a, id] of ANFANG) if (kopf.startsWith(a)) return id;
  return "sonstiges";
}

// Gespeicherte Wahl + Vorschläge → vollständiger Stand je Zeile (unbekannte/kaputte Werte → Vorschlag)
export function meldungStand(wert) {
  const w = wert && typeof wert === "object" ? wert : {}, wahl = w.wahl && typeof w.wahl === "object" ? w.wahl : {};
  const zeilen = {};
  for (const z of MELDUNG_ZEILEN) {
    const g = wahl[z.id] && typeof wahl[z.id] === "object" ? wahl[z.id] : {};
    zeilen[z.id] = z.art === "app" ? { an: typeof g.an === "boolean" ? g.an : z.standard.an }
      : { push: typeof g.push === "boolean" ? g.push : z.standard.push, mail: typeof g.mail === "boolean" ? g.mail : z.standard.mail };
  }
  return { an: w.an === true, zeilen };
}

// Eingabe aus der Tabelle prüfen und säubern (nur bekannte Zeilen, nur true/false)
export function meldungWahlSaeubern(wahl) {
  const out = {};
  if (!wahl || typeof wahl !== "object") return out;
  for (const z of MELDUNG_ZEILEN) {
    const g = wahl[z.id]; if (!g || typeof g !== "object") continue;
    out[z.id] = z.art === "app" ? { an: g.an === true } : { push: g.push === true, mail: g.mail === true };
  }
  return out;
}

// Für die App: nur die Fenster-Zeilen (an/aus) – null, wenn die Tabelle nicht wirkt
export function meldungAppStand(stand) {
  if (!stand?.an) return null;
  const app = {};
  for (const z of MELDUNG_ZEILEN) if (z.art === "app") app[z.id] = stand.zeilen[z.id]?.an === true;
  return app;
}

// Welche Wege hat eine Regel im Versanddienst (kc_communication_event_rules, Quelle kc-club)?
const NUR_PUSH = new Set(["club_fehler", "club_online", "club_geburtstag", "club_pinnwand", "club_pinnwand_push"]);
const FAMILIEN = ["aufgabe", "dienst", "erinnerung", "geburtstag", "nachricht", "pinnwand", "protokoll", "treffen", "vorschlag"];
export const MELDUNG_NUR_PUSH_REGEL = "club_pinnwand_push"; // vorhandene Regel mit nur ['push'] und Vorlage kc_club_v1 (keine Migration nötig)
const familie = (ek) => { const m = /^club_([a-z]+?)(_beide|_push|_mail)?$/.exec(ek); return m && FAMILIEN.includes(m[1]) ? m[1] : null; };
const wegeVon = (ek) => (/_mail$/.test(ek) ? ["mail"] : NUR_PUSH.has(ek) ? ["push"] : ["push", "mail"]);

// Entscheidung je Versand. stand = meldungStand(…). Ergebnis: { senden: false, zeile } oder { senden: true, zeile, eventKey, mail }
// mail = false → Kopien (CC/BCC, immer E-Mail) fallen weg.
export function meldungEntscheid(stand, eventKey, korrelation, vars = {}) {
  const zeile = meldungZeile(korrelation, vars);
  if (!stand?.an) return { senden: true, zeile, eventKey, mail: true };
  // Sammel-E-Mail: gesammelt wird nur, was schon durch diese Prüfung ging – sie kommt, solange für Chats E-Mail angehakt ist
  if (String(korrelation || "").startsWith("club-sammel:")) return ["chat_persoenlich", "chat_gruppe"].some((id) => stand.zeilen?.[id]?.mail === true) ? { senden: true, zeile, eventKey, mail: true } : { senden: false, zeile };
  const w = stand.zeilen?.[zeile] ?? { push: false, mail: false };
  const push = w.push === true, mail = w.mail === true, wege = wegeVon(eventKey);
  if (!push && !mail) return { senden: false, zeile };
  if (push && mail) return { senden: true, zeile, eventKey, mail: true };
  if (push) { // nur Push
    if (!wege.includes("push")) return { senden: false, zeile }; // war eine reine E-Mail (z. B. Mitglied ohne App)
    return { senden: true, zeile, eventKey: wege.length === 1 ? eventKey : MELDUNG_NUR_PUSH_REGEL, mail: false };
  }
  // nur E-Mail
  if (!wege.includes("mail")) return { senden: false, zeile };
  if (wege.length === 1) return { senden: true, zeile, eventKey, mail: true };
  const f = familie(eventKey);
  return f ? { senden: true, zeile, eventKey: `club_${f}_mail`, mail: true } : { senden: false, zeile };
}

// Zeilen für die Tabelle in der App (ohne Kennungen)
export const meldungKatalog = () => MELDUNG_ZEILEN.map(({ id, art, sym, t, u, emp, standard }) => ({ id, art, sym, t, u: u || "", emp: emp || "", standard }));
export const meldungZeileGibt = (id) => ZEILE.has(id);
