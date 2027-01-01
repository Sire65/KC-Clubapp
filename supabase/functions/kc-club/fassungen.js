// KC-CLUB-FASSUNGEN (KC-CLUB-ORDNER-EINFACH Etappe 4, 01.01.2027, Wunsch Hansi „Dubletten und unnötige Versionen“): mehrere Fassungen desselben Dokuments.
// Rein (ohne Datenbank/Netz) – tests/ordner-fassungen.test.mjs. Spalte ersetzt_durch: jede ältere Fassung zeigt auf die, die sie ersetzt hat.
// Liegt die neuere im Papierkorb, gilt von selbst wieder die vorige; wird sie zurückgeholt, ist alles wie vorher. Darum wird die Kette immer durchlaufen.
// Gekürzt (nur als Vorschlag, nie von selbst) wird ausschließlich in diesen Registern; überall sonst – Verträge, Protokolle, Rechnungen … – bleiben alle Fassungen.
// Schlüssel = Kennung aus FESTE_ORDNER, „persoenlich“ = Mein Ordner.
export const FASSUNG_REGEL = { max: 3, register: { weihnachtsmarkt: ["Planung & Dienste", "Checklisten", "Preise & Werbung"], anleitungen: ["Geräte", "App & Anmelden", "Schilder", "Sonstiges"], persoenlich: ["Dienste"] },
  einzeln: { personal: ["Meldungen", "Ausleihe", "Freud & Leid"] } }; // gleicher Name heißt dort nicht gleiche Sache (je Vorgang ein Beleg) – kein Vorschlag „Gehört das zusammen?“
const gilt = (d) => !!d && !d.geloescht_am && d.status === "ok";
// Aktuelle Fassung zu einem Dokument: die letzte geltende in der Kette, im selben Ordner. null = das Dokument ist selbst die aktuelle.
export function fassungAktuell(d, nachId) {
  let x = d, ziel = null; const schon = new Set([d?.id]);
  while (x?.ersetzt_durch && !schon.has(x.ersetzt_durch)) {
    x = nachId.get(x.ersetzt_durch); if (!x) break;
    schon.add(x.id); if (gilt(x) && x.ordner_id === d.ordner_id) ziel = x.id;
  }
  return ziel;
}
// Alle älteren Fassungen von d (auch über mehrere Schritte), ohne d selbst
export function fassungFruehere(d, alle) {
  const aus = [], offen = [d.id], schon = new Set(offen);
  while (offen.length) { const id = offen.pop(); for (const x of alle) if (x.ersetzt_durch === id && !schon.has(x.id)) { schon.add(x.id); aus.push(x); offen.push(x.id); } }
  return aus;
}
// Darf „alt“ eine frühere Fassung von „neu“ werden? → { ziel } = Id der aktuellen Fassung, auf die verwiesen wird, sonst { fehler }
export function fassungVerbinden(alt, neu, alle) {
  const nachId = new Map(alle.map((x) => [x.id, x]));
  if (!gilt(alt) || !gilt(neu) || alt.ordner_id !== neu.ordner_id) return { fehler: "Beide Dokumente müssen im selben Ordner liegen." };
  const ziel = fassungAktuell(neu, nachId) || neu.id;
  if (ziel === alt.id) return { fehler: "Dieses Dokument ist schon die neuere Fassung." };
  return { ziel };
}
