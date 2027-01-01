// KC-CLUB-SAMEN „🌱 Mein Garten“ (Wunschliste #84, Konzept docs/KONZEPT_SAMEN_GARTEN.md, Antworten Hansi 05.11.2026: Samen auch für besondere Taten,
// eigene Kachel, 12 Pflanzen ok, kein Push, Club-Garten mit Frage nach dem Säen, Pflanze geht nie ein; „sparsam mit Datenbank-Abfragen und Traffic“).
// Für Tage dabei und besondere Taten gibt es Samentütchen; daraus wächst über echte Tage eine Pflanze in 5 Stufen. Gießen ~alle 3 Tage, Düngen ~alle 3 Wochen
// oder 🤖 Automatik. Ohne Wasser wächst sie nur halb so schnell und lässt die Blätter hängen – sie geht nie ein.
// Sparsam: höchstens ein Aufruf „garten_tag“ je Tag und Gerät (beim Start), sonst nur beim Säen/Pflegen/Club-Garten. Wachstum rechnet die App selbst
// (gtWachs = gleiche Rechnung wie gartenWachs auf dem Server). Alle Bilder sind hier gezeichnet (SVG), keine Bilder aus dem Netz.
// Nach jeder Änderung: node tools/teile-pruefsumme.mjs
const GT_ARTEN = [ // Registry (gleich halten mit GARTEN_ARTEN im Server): neue Pflanze = neuer Eintrag + Zeichnung in gtSvg; dein = „Dein“/„Deine“ für die Hinweise
  { id: "rose", t: "Rose", sym: "🌹", gruppe: "blumen", tage: 21, fertig: "blüht", farbe: "#c62845", dein: "Deine" },
  { id: "sonnenblume", t: "Sonnenblume", sym: "🌻", gruppe: "blumen", tage: 21, fertig: "blüht", farbe: "#f2b705", dein: "Deine" },
  { id: "tulpe", t: "Tulpe", sym: "🌷", gruppe: "blumen", tage: 21, fertig: "blüht", farbe: "#e2557f", dein: "Deine" },
  // KC-CLUB-GARTEN-BUNT (Wunsch Hansi 15.11.2026 „Auch Blumen, damit der Garten bunt wird“)
  { id: "mohn", t: "Mohn", sym: "🌺", gruppe: "blumen", tage: 21, fertig: "blüht", farbe: "#d7262b", dein: "Dein" },
  { id: "kornblume", t: "Kornblume", sym: "💙", gruppe: "blumen", tage: 21, fertig: "blüht", farbe: "#3f6fd6", dein: "Deine" },
  { id: "ringelblume", t: "Ringelblume", sym: "🧡", gruppe: "blumen", tage: 21, fertig: "blüht", farbe: "#f08a1c", dein: "Deine" },
  { id: "margerite", t: "Margerite", sym: "🌼", gruppe: "blumen", tage: 21, fertig: "blüht", farbe: "#ffffff", dein: "Deine" },
  { id: "dahlie", t: "Dahlie", sym: "🌸", gruppe: "blumen", tage: 28, fertig: "blüht", farbe: "#d6458f", dein: "Deine" },
  { id: "basilikum", t: "Basilikum", sym: "🌿", gruppe: "kraeuter", tage: 21, fertig: "ist erntereif", farbe: "#3f9b3a", dein: "Dein" },
  { id: "rosmarin", t: "Rosmarin", sym: "🌿", gruppe: "kraeuter", tage: 21, fertig: "ist erntereif", farbe: "#5f7f5a", dein: "Dein" },
  { id: "schnittlauch", t: "Schnittlauch", sym: "🌱", gruppe: "kraeuter", tage: 21, fertig: "ist erntereif und blüht", farbe: "#9b59b6", dein: "Dein" },
  // KC-CLUB-GARTEN-ERNTE (Konzept docs/KONZEPT_CLUBGARTEN_KRAEUTERERNTE.md, Freigabe Hansi 15.11.2026): drei neue Kräuter
  { id: "petersilie", t: "Petersilie", sym: "🌿", gruppe: "kraeuter", tage: 28, fertig: "ist erntereif", farbe: "#2f8a3a", dein: "Deine" },
  { id: "dill", t: "Dill", sym: "🌿", gruppe: "kraeuter", tage: 35, fertig: "ist erntereif", farbe: "#6aa84f", dein: "Dein" },
  { id: "kresse", t: "Gartenkresse", sym: "🌱", gruppe: "kraeuter", tage: 7, fertig: "ist erntereif", farbe: "#7cb342", dein: "Deine" },
  { id: "lavendel", t: "Lavendel", sym: "💜", gruppe: "straeucher", tage: 35, fertig: "blüht", farbe: "#8e6cc9", dein: "Dein" },
  { id: "johannisbeere", t: "Johannisbeere", sym: "🍒", gruppe: "straeucher", tage: 35, fertig: "trägt Beeren", farbe: "#c0392b", dein: "Deine" },
  { id: "hortensie", t: "Hortensie", sym: "💠", gruppe: "straeucher", tage: 35, fertig: "blüht", farbe: "#5b8fd6", dein: "Deine" },
  { id: "apfel", t: "Apfelbaum", sym: "🍎", gruppe: "baeume", tage: 56, fertig: "trägt Äpfel", farbe: "#d6312f", dein: "Dein" },
  { id: "zitrone", t: "Zitronenbaum", sym: "🍋", gruppe: "baeume", tage: 56, fertig: "trägt Zitronen", farbe: "#f4d03f", dein: "Dein" },
  { id: "olive", t: "Olivenbaum", sym: "🫒", gruppe: "baeume", tage: 56, fertig: "trägt Oliven", farbe: "#4b5320", dein: "Dein" },
  // 4.64.0 KC-CLUB-GEBURTSTAGSBLUME (Wunsch Hansi 16.12.2026): seltene Blumen nur als Geburtstagsgeschenk (gleich halten mit GARTEN_GEB_ARTEN im Server) –
  // nie im normalen Samentütchen (Gruppe "geburtstag" steht nicht in GT_GRUPPEN); immer mit goldener 🎂-Schleife am Topf gezeichnet
  { id: "edelweiss", t: "Edelweiß", sym: "🏔️", gruppe: "geburtstag", tage: 42, fertig: "blüht", farbe: "#f4f1e6", dein: "Dein", info: "wächst nur hoch in den Alpen und steht unter strengem Schutz" },
  { id: "himalayamohn", t: "Blauer Himalaya-Mohn", sym: "💙", gruppe: "geburtstag", tage: 42, fertig: "blüht", farbe: "#5aa9e6", dein: "Dein", info: "himmelblau – kaum ein Gärtner bringt ihn zum Blühen" },
  { id: "frauenschuh", t: "Frauenschuh", sym: "👠", gruppe: "geburtstag", tage: 42, fertig: "blüht", farbe: "#f2c230", dein: "Dein", info: "die seltenste Orchidee Deutschlands" },
  { id: "schachbrettblume", t: "Schachbrettblume", sym: "♟️", gruppe: "geburtstag", tage: 42, fertig: "blüht", farbe: "#7b3f8c", dein: "Deine", info: "Glöckchen mit echtem Schachbrett-Muster" },
  { id: "enzian", t: "Enzian", sym: "🔷", gruppe: "geburtstag", tage: 42, fertig: "blüht", farbe: "#1f4fb8", dein: "Dein", info: "tiefblaue Glocken aus den Bergwiesen" },
  { id: "nachtkoenigin", t: "Königin der Nacht", sym: "🌙", gruppe: "geburtstag", tage: 42, fertig: "blüht", farbe: "#fffbea", dein: "Deine", info: "öffnet ihre Blüte nur für eine einzige Nacht" },
  { id: "schwarzetulpe", t: "Schwarze Tulpe", sym: "🖤", gruppe: "geburtstag", tage: 42, fertig: "blüht", farbe: "#2b0f22", dein: "Deine", info: "fast schwarz – einst der Traum aller Tulpenzüchter" },
  { id: "lotus", t: "Lotusblume", sym: "💮", gruppe: "geburtstag", tage: 42, fertig: "blüht", farbe: "#f497b6", dein: "Deine", info: "steigt sauber und strahlend aus dem Wasser" },
  { id: "strelitzie", t: "Paradiesvogelblume", sym: "🐦", gruppe: "geburtstag", tage: 42, fertig: "blüht", farbe: "#f28a1a", dein: "Deine", info: "sieht aus wie ein bunter Vogelkopf" },
  { id: "schokokosmee", t: "Schokoladen-Kosmee", sym: "🍫", gruppe: "geburtstag", tage: 42, fertig: "blüht", farbe: "#5a1f14", dein: "Deine", info: "duftet nach Schokolade – in der Natur ausgestorben" },
  { id: "passionsblume", t: "Passionsblume", sym: "💜", gruppe: "geburtstag", tage: 42, fertig: "blüht", farbe: "#e9e4f5", dein: "Deine", info: "Blüte wie ein kleines Kunstwerk mit Strahlenkranz" },
  { id: "jadewein", t: "Jadewein", sym: "💎", gruppe: "geburtstag", tage: 42, fertig: "blüht", farbe: "#3fd0c0", dein: "Dein", info: "türkisfarbene Blüten – eine der seltensten Farben der Welt" },
];
// 4.175.0 KC-CLUB-NEUJAHRSTUETCHEN (Hansi 26.12.2026: „ein Kraut speziell als Glückskraut oder Neujahrskraut, was selten und was Besonderes ist“): Glücksklee
// (Oxalis tetraphylla) nur mit dem Neujahrstütchen (gleich halten mit GARTEN_NEUJAHR_ARTEN im Server). Rezept dazu: Linsensuppe, weil der Klee selbst nicht in den Topf gehört
GT_ARTEN.push({ id: "gluecksklee", t: "Glücksklee", sym: "🍀", gruppe: "neujahr", tage: 21, fertig: "bringt Glück", farbe: "#4caf50", dein: "Dein", info: "an jedem Stiel vier Blätter – stammt aus Mexiko, bei uns der Glücksbringer zu Neujahr" });
const GT_GRUPPEN = [["blumen", "🌸 Blumen"], ["kraeuter", "🌿 Kräuter"], ["straeucher", "🫐 Sträucher"], ["baeume", "🌳 Bäume"]];
const GT_STUFEN = ["Keimling", "kleine Pflanze", "halb gewachsen", "fast fertig"];
const GT_WASSER_TAGE = 3, GT_DUENGER_TAGE = 21, GT_CACHE = "kc_club_garten", GT_STUFE_MERK = "kc_club_garten_stufen", GT_REIF_MERK = "kc_club_garten_reif";
// KC-CLUB-GARTEN-TUETE-ERINNERN (Wunsch Hansi 28.11.2026 „wenn das Tütchen nicht geöffnet wird, nach ein paar Tagen ein freundlicher Hinweis … aber nicht zu viel, sonst nervt es“):
// neues Tütchen → Hinweis (zählt erst, wenn er wirklich zu sehen war); noch zu → nach 3 Tagen einmal erinnern, danach höchstens alle 7 Tage.
const GT_TUETE_MERK = "kc_club_garten_tuete", GT_TUETE_ERST = 3, GT_TUETE_DANN = 7;
// KC-CLUB-GARTEN-ERNTE: ein festes Rezept je Kraut (Vorlagen docs/KRAEUTERGARTEN_REZEPTE.md) – liegt in der App, keine Datenbank, keine Abfrage
const GT_REZEPTE = {
  basilikum: { t: "Basilikum-Pinienkern-Pesto", lust: "ein frisches Basilikum-Pesto", fuer: "Für 2 Portionen Pasta",
    zutaten: ["30 g Basilikumblätter", "15 g Pinienkerne", "25 g Parmesan, fein gerieben", "½ kleine Knoblauchzehe", "40–50 ml mildes Olivenöl", "Salz nach Geschmack"],
    schritte: ["Basilikum waschen und gut trocken tupfen. Pinienkerne ohne Fett leicht anrösten und abkühlen lassen.", "Basilikum, Pinienkerne und Knoblauch mit 40 ml Öl kurz mixen oder mörsern. Parmesan unterrühren, bei Bedarf etwas Öl ergänzen und abschmecken.", "Für Pasta das Pesto mit 1–2 EL Nudelwasser glattrühren und abseits der Herdplatte unter die heißen Nudeln mischen."],
    dazu: "Schmeckt auch auf Tomatenbrot." },
  rosmarin: { t: "Zitronen-Rosmarin-Quark", lust: "einen Zitronen-Rosmarin-Quark zu Ofenkartoffeln", fuer: "Für 2 Portionen als Beilage",
    zutaten: ["250 g Quark", "2 EL Naturjoghurt", "etwa ½ TL sehr fein gehackte frische Rosmarinnadeln", "etwas Abrieb einer Bio-Zitrone", "Salz und Pfeffer"],
    schritte: ["Quark und Joghurt glatt rühren.", "Rosmarin und Zitronenabrieb unterrühren. Mit Salz und Pfeffer abschmecken."], dazu: "Dazu passen knusprige Ofenkartoffeln." },
  schnittlauch: { t: "Schnittlauch-Radieschen-Quark", lust: "einen Schnittlauch-Radieschen-Quark", fuer: "Für 2 Portionen als Beilage",
    zutaten: ["250 g Quark", "2 EL Naturjoghurt", "2 EL fein geschnittener Schnittlauch", "2 Radieschen, fein gewürfelt", "Salz und Pfeffer"],
    schritte: ["Quark und Joghurt cremig rühren.", "Schnittlauch und Radieschen unterheben und abschmecken. Ein paar Schnittlauchröllchen für obenauf zurückhalten."], dazu: "Dazu passen Pellkartoffeln oder Schwarzbrot." },
  petersilie: { t: "Petersilien-Walnuss-Pesto", lust: "ein Petersilien-Walnuss-Pesto", fuer: "Für 2 Portionen Pasta oder als Würze für Ofengemüse",
    zutaten: ["30 g glatte Petersilie, Blätter und dünne Stiele", "20 g Walnüsse", "25 g Parmesan, fein gerieben", "40–50 ml mildes Olivenöl oder Rapsöl", "1–2 TL Zitronensaft", "Salz und Pfeffer nach Geschmack"],
    schritte: ["Petersilie waschen und gut trocknen. Die Walnüsse ohne Fett anrösten und abkühlen lassen.", "Petersilie und Walnüsse zunächst mit 40 ml Öl grob mixen. Parmesan und Zitronensaft unterrühren, bei Bedarf etwas Öl ergänzen und abschmecken."], dazu: "Dazu passen Ofengemüse, Grillkartoffeln oder Pasta." },
  dill: { t: "Dill-Zitronen-Quark", lust: "einen Dill-Zitronen-Quark", fuer: "Für 2 Portionen als Beilage",
    zutaten: ["250 g Quark", "2 EL Naturjoghurt", "2 EL fein geschnittener Dill", "1 TL Zitronensaft und etwas Abrieb einer Bio-Zitrone", "Salz und Pfeffer"],
    schritte: ["Quark mit Joghurt, Zitronensaft und Zitronenabrieb verrühren.", "Dill unterheben und mit Salz und Pfeffer abschmecken."], dazu: "Dazu passen Gurke, Ofenkartoffeln oder gebratener Fisch." },
  kresse: { t: "Kresse-Senf-Quark", lust: "einen Kresse-Senf-Quark aufs Schwarzbrot", fuer: "Für 1–2 Scheiben Schwarzbrot",
    zutaten: ["100 g Quark", "1 EL Naturjoghurt", "1 EL frisch abgeschnittene Gartenkresse", "½ TL mittelscharfer Senf", "Salz nach Geschmack"],
    schritte: ["Quark, Joghurt und Senf glatt rühren.", "Kresse unterheben und abschmecken. Auf Schwarzbrot streichen und etwas Kresse darüberstreuen."], dazu: "" },
  // KC-CLUB-GARTEN-STRAEUCHER (Wunsch Hansi 28.11.2026 „Ja“ – Rezepte auch für Sträucher und eines mit allen Kräutern). Hortensie ist giftig → nie ein Rezept.
  lavendel: { t: "Lavendel-Zitronen-Limonade", lust: "eine Lavendel-Zitronen-Limonade", fuer: "Für 1 Liter (4 Gläser)",
    zutaten: ["1 TL getrocknete oder 2 TL frische Lavendelblüten (unbehandelt, für die Küche)", "60 g Zucker oder Honig", "250 ml Wasser zum Aufkochen", "Saft von 2 Zitronen", "750 ml kaltes Mineralwasser", "Eiswürfel und Zitronenscheiben"],
    schritte: ["Wasser mit Zucker aufkochen, vom Herd nehmen, Lavendelblüten hineingeben und 10 Minuten ziehen lassen – nicht länger, sonst schmeckt es nach Seife.", "Durch ein feines Sieb gießen und abkühlen lassen.", "Mit Zitronensaft und kaltem Mineralwasser auffüllen, mit Eis und Zitronenscheiben servieren."],
    dazu: "Wenig Lavendel ist mehr – lieber nachwürzen als zu viel." },
  johannisbeere: { t: "Johannisbeer-Quarkspeise", lust: "eine Johannisbeer-Quarkspeise", fuer: "Für 4 Schälchen",
    zutaten: ["250 g rote Johannisbeeren", "500 g Quark", "200 g Sahne", "60 g Zucker", "1 Päckchen Vanillezucker", "Saft von ½ Zitrone", "4 Löffelbiskuits (nach Wunsch)"],
    schritte: ["Johannisbeeren waschen und mit einer Gabel von den Rispen streifen. Ein paar schöne Rispen zum Verzieren beiseitelegen.", "Quark mit Zucker, Vanillezucker und Zitronensaft glatt rühren. Sahne steif schlagen und unterheben.", "Abwechselnd Quarkcreme, Beeren und zerbröselte Löffelbiskuits in Schälchen schichten, mit den Rispen verzieren und 30 Minuten kühlen."],
    dazu: "Die Säure der Beeren und die milde Creme passen perfekt zusammen." },
  // 4.135.0 KC-CLUB-GARTEN-APFELKOMPOTT (Wunsch Hansi 22.12.2026 „wenn beim Apfelbaum die Äpfel reif sind, ein Rezept für ein sehr leckeres Apfelkompott mit Vanillemark“)
  gluecksklee: { t: "Neujahrs-Linsensuppe", lust: "eine Linsensuppe, die Glück und ein volles Portemonnaie bringen soll", fuer: "Für 4 Portionen",
    zutaten: ["250 g Tellerlinsen", "1 Zwiebel", "2 Möhren", "100 g Knollensellerie", "½ Stange Lauch", "2 Kartoffeln", "1 EL Öl", "1 EL Tomatenmark", "1,2 l Gemüsebrühe", "1 Lorbeerblatt", "1–2 EL Weinessig", "Salz und Pfeffer", "2 EL gehackte Petersilie", "4 Mettwürstchen, wer mag"],
    schritte: ["Linsen in einem Sieb abspülen. Zwiebel, Möhren, Sellerie und Kartoffeln fein würfeln, Lauch in Ringe schneiden.", "Zwiebel im Öl glasig dünsten, Möhren, Sellerie und Lauch kurz mitdünsten. Tomatenmark einrühren und leicht anrösten.", "Linsen, Brühe und Lorbeerblatt zugeben und zugedeckt etwa 25 Minuten leise köcheln lassen.", "Kartoffeln zugeben und weitere 15–20 Minuten köcheln, bis alles weich ist. Mettwürstchen in den letzten 10 Minuten mit erhitzen.", "Lorbeerblatt herausnehmen. Mit Essig, Salz und Pfeffer abschmecken und mit Petersilie bestreuen."],
    dazu: "Alter Brauch: Linsen sehen aus wie kleine Münzen – wer sie zu Neujahr isst, dem soll das Geld nicht ausgehen. Den Glücksklee nur anschauen, nicht mitkochen." },
  apfel: { t: "Apfelkompott mit Vanillemark", lust: "ein Apfelkompott mit echtem Vanillemark", fuer: "Für 4 Portionen",
    zutaten: ["1 kg säuerliche Äpfel (z. B. Boskop oder Elstar)", "1 Vanilleschote", "200 ml naturtrüber Apfelsaft", "50 g Zucker (bei süßen Äpfeln weniger)", "Saft von ½ Zitrone", "nach Wunsch 1 kleine Zimtstange"],
    schritte: ["Äpfel schälen, vierteln, das Kerngehäuse entfernen und die Viertel in etwa 2 cm große Stücke schneiden. Sofort mit dem Zitronensaft mischen, damit sie hell bleiben.", "Die Vanilleschote längs aufschlitzen und das Mark mit dem Messerrücken herauskratzen.", "Apfelsaft, Zucker, Vanillemark und die ausgekratzte Schote (nach Wunsch mit der Zimtstange) in einem Topf aufkochen.", "Die Apfelstücke dazugeben und zugedeckt bei kleiner Hitze 8–10 Minuten dünsten, bis sie weich sind, aber noch Stücke haben.", "Schote und Zimtstange herausnehmen, abschmecken und lauwarm oder kalt servieren."],
    dazu: "Schmeckt lauwarm zu Pfannkuchen, Milchreis, Grießbrei oder Vanilleeis – im Kühlschrank hält es sich 3–4 Tage." },
};
// Mit allen Kräutern (ab 3 verschiedenen erntereifen Kräutern) – Grüne Kräutersoße nach Frankfurter Art, angepasst an die Gartenkräuter
const GT_KRAEUTER_ALLE = "gruene", GT_KRAEUTER_MIN = 3;
const GT_REZEPT_ALLE = { t: "Grüne Kräutersoße aus deinem Garten", lust: "eine Grüne Kräutersoße mit allen deinen Kräutern", fuer: "Für 4 Portionen",
  zutaten: ["100 g gemischte Kräuter aus deinem Garten: Petersilie, Schnittlauch, Dill, Kresse, etwas Basilikum (Rosmarin höchstens eine Prise)", "200 g Schmand oder saure Sahne", "150 g Naturjoghurt", "1 TL mittelscharfer Senf", "2 hart gekochte Eier", "1 Spritzer Zitronensaft", "Salz, Pfeffer, 1 Prise Zucker"],
  schritte: ["Kräuter waschen, gut trocken schütteln und grobe Stiele entfernen.", "Kräuter mit dem Joghurt fein pürieren oder sehr fein hacken.", "Schmand, Senf und Zitronensaft unterrühren. Eier fein hacken und unterheben.", "Mit Salz, Pfeffer und einer Prise Zucker abschmecken und 30 Minuten kühl ziehen lassen."],
  dazu: "Klassisch mit Pellkartoffeln und halbierten Eiern – je mehr verschiedene Kräuter, desto besser." };
const GT = { g: null, versatz: 0, club: null, clubZeit: 0 };
const gtArt = (id) => GT_ARTEN.find((a) => a.id === id);
const gtJetzt = () => Date.now() + GT.versatz;
// Wachstum in „Tagen“ (gleiche Rechnung wie gartenWachs im Server): mit Wasser voll, danach halb so schnell; Automatik = immer voll
function gtWachs(p, jetztMs, auto) {
  const st = Date.parse(p.stand), bis = auto ? Infinity : Date.parse(p.gegossen) + GT_WASSER_TAGE * 864e5;
  const voll = Math.max(0, Math.min(jetztMs, bis) - st), halb = Math.max(0, jetztMs - Math.max(st, bis));
  return (Number(p.wachs) || 0) + (voll + halb / 2) / 864e5;
}
// Lage einer Pflanze: Stufe 0–4 (4 = fertig), Durst (≥ 3 Tage ohne Wasser), hängende Blätter (≥ 5 Tage), Dünger fällig (≥ 21 Tage) – nie „tot“
function gtLage(p, auto, jetztMs = gtJetzt()) {
  const a = gtArt(p.art) || GT_ARTEN[0], w = gtWachs(p, jetztMs, auto), anteil = Math.min(1, w / a.tage);
  const ohne = (jetztMs - Date.parse(p.gegossen)) / 864e5, seitDuenger = (jetztMs - Date.parse(p.geduengt)) / 864e5;
  const stufe = anteil >= 1 ? 4 : Math.min(3, Math.floor(anteil * 4));
  return { a, w, anteil, stufe, durst: !auto && ohne >= GT_WASSER_TAGE, haengt: !auto && ohne >= 5, duengen: !auto && seitDuenger >= GT_DUENGER_TAGE,
    // Automatik: alle 21 Tage seit dem Säen wird gedüngt – „heute gedüngt“ nur am Tag selbst (für den Hinweis beim Öffnen)
    autoGeduengt: auto && (jetztMs - Date.parse(p.gesaet)) / 864e5 >= GT_DUENGER_TAGE && ((jetztMs - Date.parse(p.gesaet)) / 864e5) % GT_DUENGER_TAGE < 1,
    text: stufe === 4 ? a.fertig : GT_STUFEN[stufe] };
}
// ---------- Zeichnungen (SVG, 100 × 110): Schale unten, Pflanze wächst je Stufe ----------
// Blüten der neuen Blumen (KC-CLUB-GARTEN-BUNT): [Blätter, rx, ry, Abstand, [Mitte r, Farbe], innerer Kranz [n, rx, ry, Farbe, Abstand]]
const GT_BLUETE = { mohn: [4, 7, 8, 7, [3.2, "#222"]], kornblume: [9, 2.4, 7.5, 7, [2.6, "#27408b"]], ringelblume: [14, 2.6, 6.5, 6.5, [3.6, "#b5651d"]],
  margerite: [12, 2.4, 7, 7.5, [3.6, "#f4c20d"]], dahlie: [10, 3.4, 8, 7.5, [2.6, "#a8326b"], [8, 2.4, 5, "#f08bbd", 4]],
  // 4.64.0 Geburtstagsblumen (Kranz-Blüten; Glocken, Schuh, Vogel, Krallen und Tulpe extra in gtSvg)
  edelweiss: [9, 2.8, 7, 6.5, [3.6, "#e2dcae"], [6, 1.6, 3, "#fffde8", 2.5]], himalayamohn: [5, 7, 8, 6.5, [3.2, "#e0b400"]],
  nachtkoenigin: [16, 2, 9, 8, [3, "#f6e27a"], [10, 1.6, 5, "#f7e7b8", 4]], lotus: [8, 3.8, 9, 6.5, [3.4, "#f2c94c"], [6, 3, 6, "#fbd3e0", 3.5]],
  schokokosmee: [8, 3.4, 7.5, 7.5, [2.8, "#2b130b"]], passionsblume: [10, 2.6, 8, 7.5, [3, "#4b7a2a"], [24, 0.6, 6, "#6a3d9a", 5]] };
const gtKranz = (n, rx, ry, f, cy, abst, extra = "") => [...Array(n)].map((_, i) => `<ellipse cx="50" cy="${cy - abst}" rx="${rx}" ry="${ry}" fill="${f}"${extra} transform="rotate(${(i * 360) / n} 50 ${cy})"/>`).join("");
function gtSvg(art, stufe, haengt = false, klein = false, ableger = false) { // 4.77.0: ableger = grünes 🌱-Band statt goldener 🎂-Schleife
  const a = gtArt(art) || GT_ARTEN[0], gr = "#4f8a4b", dk = "#3a6e37", h = [12, 26, 40, 54, 64][stufe] || 12, y0 = 84;
  const blatt = (x, y, dx, r = 7, f = gr) => `<ellipse cx="${x + dx}" cy="${y}" rx="${r}" ry="${r / 2.2}" fill="${f}" transform="rotate(${dx < 0 ? 25 : -25} ${x + dx} ${y})"/>`;
  const stiel = (x = 50, hh = h) => `<path d="M${x} ${y0} C${x - 2} ${y0 - hh / 2} ${x + 2} ${y0 - hh / 2} ${x} ${y0 - hh}" stroke="${dk}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  let p = "";
  if (stufe === 0) p = `${stiel(50, 10)}${blatt(50, y0 - 9, -5, 5)}${blatt(50, y0 - 9, 5, 5)}`;
  else if (a.gruppe === "blumen" || a.gruppe === "geburtstag") {
    p = stiel(); for (let i = 1; i <= Math.min(stufe, 3); i++) p += blatt(50, y0 - (h * i) / 4, i % 2 ? -7 : 7, 8);
    const ky = y0 - h;
    if (stufe === 3) p += `<ellipse cx="50" cy="${ky - 3}" rx="4" ry="6" fill="${a.farbe}" opacity=".85"/><path d="M46 ${ky} Q50 ${ky - 4} 54 ${ky}" fill="${gr}"/>`;
    if (stufe === 4) {
      if (art === "sonnenblume") p += [...Array(12)].map((_, i) => `<ellipse cx="50" cy="${ky - 11}" rx="3.2" ry="8" fill="${a.farbe}" transform="rotate(${i * 30} 50 ${ky - 3})"/>`).join("") + `<circle cx="50" cy="${ky - 3}" r="6" fill="#6b3e1d"/>`;
      else if (art === "tulpe" || art === "schwarzetulpe") p += `<path d="M42 ${ky - 14} L45 ${ky - 4} Q50 ${ky + 2} 55 ${ky - 4} L58 ${ky - 14} L54 ${ky - 9} L50 ${ky - 16} L46 ${ky - 9} Z" fill="${a.farbe}"/>`;
      else if (art === "schachbrettblume" || art === "enzian") p += [-7, 7].map((dx) => `<path d="M50 ${ky - 2} Q${50 + dx} ${ky - 4} ${50 + dx} ${ky + 2}" stroke="${dk}" stroke-width="1.4" fill="none"/>` + (art === "enzian"
          ? `<path d="M${50 + dx - 5} ${ky - 14} L${50 + dx + 5} ${ky - 14} L${50 + dx + 3} ${ky + 2} L${50 + dx - 3} ${ky + 2} Z" fill="${a.farbe}"/><path d="M${50 + dx - 5} ${ky - 14} l2.5 -3 l2.5 3 l2.5 -3 l2.5 3" fill="${a.farbe}"/>`
          : `<path d="M${50 + dx - 5} ${ky + 2} Q${50 + dx - 6} ${ky + 14} ${50 + dx} ${ky + 15} Q${50 + dx + 6} ${ky + 14} ${50 + dx + 5} ${ky + 2} Z" fill="${a.farbe}"/>` + [0, 1, 2].map((r) => [0, 1].map((c) => `<rect x="${50 + dx - 4 + c * 4 + (r % 2) * 2}" y="${ky + 4 + r * 3.5}" width="2" height="2" fill="#e8d2f0"/>`).join("")).join(""))).join("");
      else if (art === "frauenschuh") p += [0, 90, 180, 270].map((w) => `<ellipse cx="50" cy="${ky - 16}" rx="2" ry="9" fill="#6b2a1e" transform="rotate(${w + 45} 50 ${ky - 8})"/>`).join("") + `<ellipse cx="50" cy="${ky - 5}" rx="7" ry="8" fill="${a.farbe}"/><ellipse cx="50" cy="${ky - 9}" rx="3" ry="2" fill="#c99a10"/>`;
      else if (art === "strelitzie") p += `<path d="M38 ${ky - 2} L64 ${ky - 6} L62 ${ky - 2} Z" fill="#3c7a4a"/><path d="M44 ${ky - 4} L50 ${ky - 22} L54 ${ky - 5} Z" fill="${a.farbe}"/><path d="M50 ${ky - 4} L58 ${ky - 20} L59 ${ky - 6} Z" fill="#f6b21a"/><path d="M54 ${ky - 5} L60 ${ky - 15} L61 ${ky - 6} Z" fill="#3a56c8"/>`;
      else if (art === "jadewein") p += [-12, -4, 4, 12].map((dx, i) => `<path d="M${50 + dx} ${ky - 6 + (i % 2) * 4} q4 6 0 12" stroke="${a.farbe}" stroke-width="4" fill="none" stroke-linecap="round"/>`).join("") + `<path d="M36 ${ky - 6} Q50 ${ky - 12} 64 ${ky - 6}" stroke="${dk}" stroke-width="2" fill="none"/>`;
      else if (GT_BLUETE[art]) { const [n, rx, ry, abst, mitte, innen] = GT_BLUETE[art], cy = ky - 6;
        p += gtKranz(n, rx, ry, a.farbe, cy, abst, art === "margerite" || art === "edelweiss" || art === "nachtkoenigin" || art === "passionsblume" ? ' stroke="#c9c9c9" stroke-width=".7"' : "");
        if (innen) p += gtKranz(innen[0], innen[1], innen[2], innen[3], cy, innen[4]);
        p += `<circle cx="50" cy="${cy}" r="${mitte[0]}" fill="${mitte[1]}"/>`; }
      else p += `<circle cx="50" cy="${ky - 6}" r="9" fill="${a.farbe}"/><path d="M45 ${ky - 6} Q50 ${ky - 13} 55 ${ky - 6} Q50 ${ky - 1} 45 ${ky - 6}" fill="#8e1b30" opacity=".55"/><circle cx="50" cy="${ky - 6}" r="2.6" fill="#8e1b30" opacity=".7"/>`;
    }
  } else if (a.gruppe === "kraeuter") {
    const n = stufe + 1;
    for (let i = 0; i < n; i++) {
      const x = 50 + (i - (n - 1) / 2) * 8, hh = h * (0.75 + (i % 2) * 0.25);
      if (art === "schnittlauch") p += `<path d="M${x} ${y0} Q${x + (i % 2 ? 3 : -3)} ${y0 - hh / 2} ${x + (i % 2 ? 2 : -2)} ${y0 - hh}" stroke="#4e9a45" stroke-width="2.2" fill="none" stroke-linecap="round"/>` + (stufe === 4 && i % 2 === 0 ? `<circle cx="${x + (i % 2 ? 2 : -2)}" cy="${y0 - hh - 3}" r="4.2" fill="${a.farbe}"/>` : "");
      else if (art === "rosmarin") p += stiel(x, hh) + [...Array(Math.max(2, Math.round(hh / 7)))].map((_, j) => `<path d="M${x} ${y0 - 5 - j * 6} l${j % 2 ? 5 : -5} -3" stroke="${a.farbe}" stroke-width="1.8" stroke-linecap="round"/>`).join("") + (stufe === 4 && i === 1 ? `<circle cx="${x}" cy="${y0 - hh - 2}" r="2.2" fill="#8fa8e0"/>` : "");
      else if (art === "petersilie") p += stiel(x, hh) + blatt(x, y0 - hh * 0.6, i % 2 ? 5 : -5, 6, a.farbe) + [-6, 0, 6].map((d) => blatt(x, y0 - hh - 2, d, 5, a.farbe)).join("");
      else if (art === "dill") p += `<path d="M${x} ${y0} L${x} ${y0 - hh}" stroke="#5b8f3c" stroke-width="1.6"/>` + [...Array(Math.max(2, Math.round(hh / 6)))].map((_, j) => `<path d="M${x} ${y0 - 6 - j * 5.5} l-6 -4 M${x} ${y0 - 6 - j * 5.5} l6 -4 M${x} ${y0 - 8 - j * 5.5} l-3 -5 M${x} ${y0 - 8 - j * 5.5} l3 -5" stroke="${a.farbe}" stroke-width="1" stroke-linecap="round"/>`).join("");
      else if (art === "kresse") p += [-3, 3].map((d) => `<path d="M${x + d / 2} ${y0} L${x + d} ${y0 - hh * 0.55}" stroke="#9ccc65" stroke-width="1.4"/><ellipse cx="${x + d - 2}" cy="${y0 - hh * 0.55 - 1}" rx="2.6" ry="1.7" fill="${a.farbe}"/><ellipse cx="${x + d + 2}" cy="${y0 - hh * 0.55 - 1}" rx="2.6" ry="1.7" fill="${a.farbe}"/>`).join("");
      else p += stiel(x, hh) + blatt(x, y0 - hh * 0.55, -5, 7, a.farbe) + blatt(x, y0 - hh * 0.85, 5, 7.5, a.farbe) + `<ellipse cx="${x}" cy="${y0 - hh - 2}" rx="4" ry="5" fill="${a.farbe}"/>`;
    }
  } else if (a.gruppe === "neujahr") { // 4.175.0 Glücksklee: vier Herzblätter mit dunklem Kreuz in der Mitte, in voller Pracht rosa Blüten
    const kb = (x, y, r) => [45, 135, 225, 315].map((w) => `<path d="M${x} ${y} C${x - r * 1.1} ${y - r * 0.45} ${x - r * 0.9} ${y - r * 1.45} ${x} ${y - r} C${x + r * 0.9} ${y - r * 1.45} ${x + r * 1.1} ${y - r * 0.45} ${x} ${y} Z" fill="${a.farbe}" stroke="${dk}" stroke-width=".7" transform="rotate(${w} ${x} ${y})"/><ellipse cx="${x}" cy="${y - r * 0.32}" rx="${r * 0.22}" ry="${r * 0.3}" fill="#6d2b3d" opacity=".8" transform="rotate(${w} ${x} ${y})"/>`).join("");
    const st = [[50, 1], [33, 0.72], [67, 0.72], [42, 0.42], [60, 0.45]].slice(0, stufe + 1);
    if (stufe === 4) p += [[41, 0.98], [60, 0.95]].map(([x, k]) => { const y = y0 - h * k; return `<path d="M50 ${y0} Q${x} ${y0 - 20} ${x} ${y}" stroke="${dk}" stroke-width="1.3" fill="none"/>` + [0, 72, 144, 216, 288].map((w) => `<ellipse cx="${x}" cy="${y - 3}" rx="1.9" ry="3.4" fill="#ee6fa0" transform="rotate(${w} ${x} ${y})"/>`).join("") + `<circle cx="${x}" cy="${y}" r="1.5" fill="#f6e27a"/>`; }).join("");
    p += st.map(([x, k]) => `<path d="M50 ${y0} Q${x} ${y0 - (h * k) / 2} ${x} ${y0 - h * k * 0.85}" stroke="${dk}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`).join("") + st.map(([x, k]) => kb(x, y0 - h * k * 0.85, 5 + stufe * 1.6)).reverse().join("");
  } else if (a.gruppe === "straeucher") {
    const r = 6 + stufe * 4, cy = y0 - r - 2;
    p = [-1, 0, 1].map((k) => `<circle cx="${50 + k * r * 0.8}" cy="${cy + Math.abs(k) * 3}" r="${r * 0.75}" fill="${k ? gr : dk}"/>`).join("");
    if (stufe === 4) {
      const pkt = [[-14, -4], [-6, -12], [4, -9], [13, -2], [-2, 2], [9, 6], [-11, 7]];
      if (art === "lavendel") p += pkt.map(([dx, dy]) => `<rect x="${50 + dx - 1.6}" y="${cy + dy - 9}" width="3.2" height="10" rx="1.6" fill="${a.farbe}"/>`).join("");
      else if (art === "hortensie") p += [[-9, -4], [6, -8], [8, 6], [-6, 7]].map(([dx, dy]) => `<circle cx="${50 + dx}" cy="${cy + dy}" r="6.5" fill="${a.farbe}" opacity=".92"/>`).join("");
      else p += pkt.map(([dx, dy]) => `<circle cx="${50 + dx}" cy="${cy + dy}" r="2.6" fill="${a.farbe}"/>`).join("");
    }
  } else { // Bäume: Stamm + Krone
    const sh = 8 + stufe * 7, r = 6 + stufe * 5, cy = y0 - sh - r * 0.6;
    p = `<rect x="47.5" y="${y0 - sh}" width="5" height="${sh}" rx="2" fill="#7a4a26"/><circle cx="50" cy="${cy}" r="${r}" fill="${art === "olive" ? "#7d9a6b" : gr}"/><circle cx="${50 - r * 0.45}" cy="${cy + r * 0.25}" r="${r * 0.6}" fill="${art === "olive" ? "#6c8a5c" : dk}"/>`;
    if (stufe === 4) p += [[-10, -6], [7, -10], [11, 4], [-4, 8], [0, -2]].map(([dx, dy]) => `<circle cx="${50 + dx}" cy="${cy + dy}" r="${art === "olive" ? 2.6 : 3.6}" fill="${a.farbe}"/>`).join("");
  }
  const schale = `<path d="M24 86 H76 L70 104 H30 Z" fill="#b5603a"/><rect x="21" y="81" width="58" height="7" rx="3" fill="#9c4f2e"/><ellipse cx="50" cy="83" rx="25" ry="3" fill="#5a3a22"/>`
    // 4.64.0 KC-CLUB-GEBURTSTAGSBLUME: immer erkennbar – goldenes Band mit Schleife und 🎂 am Topf
    + (a.gruppe === "geburtstag" && ableger ? `<g class="gt-abl-band"><rect x="27" y="92" width="46" height="5" fill="#4caf50"/><path d="M50 94.5 L40 89 L40 100 Z M50 94.5 L60 89 L60 100 Z" fill="#81c784" stroke="#2e7d32" stroke-width=".6"/><circle cx="50" cy="94.5" r="2.4" fill="#2e7d32"/><circle cx="86" cy="13" r="11" fill="#e8f5e9" stroke="#4caf50" stroke-width="2"/><text x="86" y="17.5" font-size="13" text-anchor="middle">🌱</text></g>` : "")
    + (a.gruppe === "geburtstag" && !ableger ? `<g class="gt-geb-band"><rect x="27" y="92" width="46" height="5" fill="#d4a017"/><path d="M50 94.5 L40 89 L40 100 Z M50 94.5 L60 89 L60 100 Z" fill="#f2c94c" stroke="#a87b00" stroke-width=".6"/><circle cx="50" cy="94.5" r="2.4" fill="#a87b00"/><circle cx="86" cy="13" r="11" fill="#fff3c4" stroke="#d4a017" stroke-width="2"/><text x="86" y="17.5" font-size="13" text-anchor="middle">🎂</text></g>` : "")
    + (a.gruppe === "neujahr" ? `<g class="gt-nj-band"><rect x="27" y="92" width="46" height="5" fill="#c62845"/><path d="M50 94.5 L40 89 L40 100 Z M50 94.5 L60 89 L60 100 Z" fill="#e2557f" stroke="#8e1b30" stroke-width=".6"/><circle cx="50" cy="94.5" r="2.4" fill="#8e1b30"/></g>` : "");
  return `<svg class="gt-bild${haengt ? " gt-haengt" : ""}" viewBox="0 0 100 110" ${klein ? 'width="44" height="48"' : ""} aria-hidden="true"><g class="gt-pflanze">${p}</g>${schale}</svg>`;
}
// ---------- Daten (sparsam: Zwischenspeicher auf dem Gerät, ein Abruf je Tag) ----------
function gtMerken(r) {
  GT.g = r.garten; GT.versatz = r.jetzt ? Date.parse(r.jetzt) - Date.now() : 0;
  if ("hoernchen" in r && typeof hoernchenMerken === "function") hoernchenMerken(r.hoernchen); // KC-CLUB-HOERNCHEN: Nüsse kommen mit garten_tag
  try { localStorage.setItem(GT_CACHE, JSON.stringify({ tag: heuteIso(), g: GT.g, v: GT.versatz })); } catch (e) { stillFehler(e); }
  if (typeof kachelnZeigen === "function" && aktuelleAnsicht === "start") kachelnZeigen();
}
function gtAusSpeicher() { try { const c = JSON.parse(localStorage.getItem(GT_CACHE) || "null"); if (c?.g) { GT.g = c.g; GT.versatz = c.v || 0; return c; } } catch (e) { stillFehler(e); } return null; }
async function gtLaden(nurWennAlt = true) {
  const c = gtAusSpeicher();
  if (nurWennAlt && c?.tag === heuteIso()) return GT.g;
  gtMerken(await api("garten_tag")); return GT.g;
}
// Beim Start (höchstens einmal am Tag, aus app.js): Tag zählen, dann EIN kleiner Hinweis – kein Fenster, keine Push-Nachricht
async function gartenTag() {
  const g = await gtLaden(true).catch(stillNull); if (!g) return;
  let alt = {}; try { alt = JSON.parse(localStorage.getItem(GT_STUFE_MERK) || "{}"); } catch (e) { stillFehler(e); }
  const lagen = g.pflanzen.map((p) => [p, gtLage(p, g.automatik)]), neu = {};
  lagen.forEach(([p, l]) => (neu[p.id] = l.stufe));
  try { localStorage.setItem(GT_STUFE_MERK, JSON.stringify(neu)); } catch (e) { stillFehler(e); }
  const gewachsen = lagen.find(([p, l]) => alt[p.id] !== undefined && l.stufe > alt[p.id]), durst = lagen.find(([, l]) => l.durst), gedueng = lagen.find(([, l]) => l.autoGeduengt);
  if (gtGeschenkOffen(g)) return gtHinweis(`🎂 Dein Geburtstagsgeschenk vom Club wartet: eine ganz seltene Blume für deinen Garten in der App (virtuell) – ${gtGebFrist(g.geschenk)}.`, "🎁 Aussuchen", () => gartenGeschenk()); // 4.64.0
  if (gtReifeHinweis(g, lagen)) return; // KC-CLUB-GARTEN-ERNTE: Reife hat Vorrang
  const tuete = gtTuetenHinweis(g); // KC-CLUB-GARTEN-TUETE-ERINNERN
  if (tuete && !(typeof jwTueteKommt === "function" && jwTueteKommt())) /* 4.175.0: der Neujahrsgruß bringt das Tütchen gleich selbst mit */ return gtHinweis(tuete.text, "🎁 Öffnen", () => gartenStart(true), 0, () => { try { localStorage.setItem(GT_TUETE_MERK, JSON.stringify(tuete.merk)); } catch (e) { stillFehler(e); } });
  if (gewachsen) { const [p, l] = gewachsen; return gtHinweis(`${l.a.sym} ${l.a.dein} ${l.a.t} ${l.stufe === 4 ? l.a.fertig : "ist gewachsen – jetzt " + l.text}. Möchtest du nachsehen?`, "🌱 Ansehen", () => gartenStart()); }
  if (durst) { const [, l] = durst; return gtHinweis(`💧 ${l.a.dein} ${l.a.t} hat Durst.`, "💧 Gießen", () => gartenStart()); }
  if (gedueng) { const [, l] = gedueng; return gtHinweis(`${l.a.sym} ${l.a.dein} ${l.a.t} wurde heute gedüngt. Möchtest du nachsehen?`, "🌱 Ansehen", () => gartenStart()); }
}
// Tütchen-Hinweis fällig? null = heute nicht (schon gesehen, Erinnerung noch nicht dran, nichts offen). Merker je Gerät: { offen, am, mal }.
function gtTuetenHinweis(g, heute = heuteIso()) {
  let m = null; try { m = JSON.parse(localStorage.getItem(GT_TUETE_MERK) || "null"); } catch (e) { stillFehler(e); }
  if (!(g.offen > 0)) { if (m) try { localStorage.removeItem(GT_TUETE_MERK); } catch (e) { stillFehler(e); } return null; }
  const neu = !m || !m.am || g.offen > (Number(m.offen) || 0);
  if (neu && g.neujahr) return { text: "🥂 Dein Neujahrsgeschenk vom Club: ein virtuelles Samentütchen für deinen Garten in der App – auch mit seltenem Glücksklee 🍀. Öffnen?", merk: { offen: g.offen, am: heute, mal: 0 } }; // 4.175.0
  if (neu) return { text: `🎁 ${g.tage >= 7 ? `Du bist jetzt ${g.tage} Tage dabei` : "Danke fürs Mitmachen"} – dafür gibt es ${g.offen === 1 ? "ein virtuelles Samentütchen" : g.offen + " virtuelle Samentütchen"} für deinen Garten in der App. Öffnen?`, merk: { offen: g.offen, am: heute, mal: 0 } };
  const tage = Math.round((Date.parse(heute) - Date.parse(m.am)) / 864e5), mal = Number(m.mal) || 0;
  if (tage < (mal === 0 ? GT_TUETE_ERST : GT_TUETE_DANN)) return null;
  return { text: `🌱 In deinem Kräutergarten ${g.offen === 1 ? "fehlt noch dein Samen – säe ihn" : `warten noch ${g.offen} virtuelle Samentütchen – säe sie`} aus, dann gibt es später leckere Rezepte für deine Kräuter.`,
    merk: { offen: g.offen, am: heute, mal: mal + 1 } };
}
function gtHinweis(text, knopf, fn, versuch = 0, gezeigt = null) {
  // nie über ein offenes Fenster: dann bis zu 10 × alle 6 s nochmal schauen (z. B. nach dem Film-Hinweis beim Start), sonst entfällt er heute
  if (document.querySelector(FENSTER_OFFEN + ", .dlg, #rgSchicht") || aktuelleAnsicht !== "start") { if (versuch < 10) setTimeout(() => gtHinweis(text, knopf, fn, versuch + 1, gezeigt), 6000); return; }
  document.getElementById("gtHinweis")?.remove(); gtStil();
  const d = document.createElement("div"); d.id = "gtHinweis"; d.className = "gt-hinweis"; d.setAttribute("role", "status");
  d.innerHTML = `<span>${esc(text)}</span><button type="button" class="knopf klein haupt">${esc(knopf)}</button><button type="button" class="gt-zu" aria-label="Schließen">✕</button>`;
  const [ja, zu] = d.querySelectorAll("button"); ja.onclick = () => { d.remove(); fn(); }; zu.onclick = () => d.remove();
  if (gezeigt) { const sp = document.createElement("button"); sp.type = "button"; sp.className = "knopf klein"; sp.textContent = "Später"; sp.onclick = () => d.remove(); zu.before(sp); }
  document.body.appendChild(d); setTimeout(() => d.remove(), 15000);
  if (gezeigt) gezeigt(); // erst jetzt gilt er als gezeigt (wartet er auf ein offenes Fenster, noch nicht)
}
// KC-CLUB-GARTEN-ERNTE: reife Kräuter je Pflanze nur einmal je Gerät melden – auch nach Urlaub nur ein Sammelhinweis; „Später“ wiederholt nichts
function gtReifeHinweis(g, lagen = g.pflanzen.map((p) => [p, gtLage(p, g.automatik)])) {
  let gemeldet = []; try { gemeldet = JSON.parse(localStorage.getItem(GT_REIF_MERK) || "[]"); } catch (e) { stillFehler(e); }
  const reif = lagen.filter(([p, l]) => (l.a.gruppe === "kraeuter" || l.a.gruppe === "straeucher" || l.a.gruppe === "baeume" || l.a.gruppe === "neujahr") && l.stufe === 4 && GT_REZEPTE[p.art] && !gemeldet.includes(p.id));
  if (!reif.length) return false;
  const merken = () => { try { localStorage.setItem(GT_REIF_MERK, JSON.stringify([...gemeldet, ...reif.map(([p]) => p.id)].slice(-60))); } catch (e) { stillFehler(e); } };
  if (reif.length === 1) { const [p, l] = reif[0];
    const kraut = l.a.gruppe === "kraeuter";
    gtHinweis(`${kraut ? "🌿" : l.a.sym} ${l.a.dein} ${l.a.t} ${kraut ? "ist erntereif" : l.a.fertig}! Lust auf ${GT_REZEPTE[p.art].lust}?`, "📖 Rezept ansehen", () => gtRezept(p.art), 0, merken);
  } else { const namen = reif.map(([, l]) => `${l.a.dein.toLowerCase()} ${l.a.t}`), liste = namen.slice(0, -1).join(", ") + " und " + namen[namen.length - 1];
    const nurKraut = reif.every(([, l]) => l.a.gruppe === "kraeuter");
    // ab 3 verschiedenen reifen Kräutern im Garten gibt es dazu die Grüne Kräutersoße
    const arten = [...new Set(lagen.filter(([p, l]) => l.a.gruppe === "kraeuter" && l.stufe === 4).map(([p]) => p.art))];
    gtHinweis(`${nurKraut ? "🌿" : "🧺"} ${liste.charAt(0).toUpperCase() + liste.slice(1)} sind ${nurKraut ? "erntereif" : "bereit für die Küche"}. Die passenden Rezepte warten auf dich.`, "📖 Rezepte ansehen",
      () => gtRezeptAuswahl([...new Set(reif.map(([p]) => p.art))], arten.length >= GT_KRAEUTER_MIN), 0, merken); }
  return true;
}
// Start, wenn der Tag heute schon gezählt ist: ohne Abfrage nur aus dem Zwischenspeicher prüfen, ob ein Kraut reif geworden ist
async function gartenReif() { const c = gtAusSpeicher(); if (c?.g?.pflanzen?.length) gtReifeHinweis(c.g); }
// Rezeptkarte – nimmt der Pflanze nichts weg (die Ernte in der App ist ein Spielstand)
function gtRezept(art) {
  const alle = art === GT_KRAEUTER_ALLE, r = alle ? GT_REZEPT_ALLE : GT_REZEPTE[art], a = alle ? { sym: "🥣", t: "alle deine Kräuter", gruppe: "kraeuter" } : gtArt(art); if (!r || !a) return; gtStil();
  blattAuf("gtRezept", `<h3 style="margin:0">📖 ${esc(r.t)}</h3><p class="hinweis" style="margin:4px 0 8px">${a.sym} Aus deinem Garten: ${esc(a.t)} · ${esc(r.fuer)}</p>
    <div class="gt-rezept"><h4>Zutaten</h4><ul>${r.zutaten.map((z) => `<li>${esc(z)}</li>`).join("")}</ul>
    <h4>Zubereitung</h4><ol>${r.schritte.map((z) => `<li>${esc(z)}</li>`).join("")}</ol>${r.dazu ? `<p><b>${esc(r.dazu)}</b></p>` : ""}</div>
    <p class="hinweis">${a.gruppe === "kraeuter" && !alle ? `Wenig geerntet? Ein kleiner Quark gelingt schon mit 100 g Quark, 1 EL Naturjoghurt und etwa 1 EL frisch geschnittenen Kräutern${art === "rosmarin" ? " – bei Rosmarin nur eine Prise" : ""}. ` : ""}Deine Pflanze bleibt im Garten – zum Kochen nimmst du ${a.gruppe === "kraeuter" ? "echte Kräuter" : "echte Zutaten"}.</p>
    <div class="knoepfe"><button class="knopf haupt" onclick="fensterZu($('gtRezept'))">Schließen</button></div>`);
}
function gtRezeptAuswahl(arten, mitAllen = false) {
  gtStil();
  blattAuf("gtRezept", `<h3 style="margin:0">🌿 Erntereif in deinem Garten</h3><p class="hinweis" style="margin:4px 0 8px">Welches Rezept möchtest du ansehen?</p>
    <div class="gt-wahl">${mitAllen ? `<button type="button" class="gt-wahl-k" onclick="gtRezept('${GT_KRAEUTER_ALLE}')"><span style="font-size:2.4em">🥣</span><b>Alle Kräuter</b><small>${esc(GT_REZEPT_ALLE.t)}</small></button>` : ""}${arten.map((art) => { const a = gtArt(art), r = GT_REZEPTE[art]; return `<button type="button" class="gt-wahl-k" onclick="gtRezept('${art}')">${gtSvg(art, 4)}<b>${a.sym} ${esc(a.t)}</b><small>${esc(r.t)}</small></button>`; }).join("")}</div>
    <div class="knoepfe"><button class="knopf haupt" onclick="fensterZu($('gtRezept'))">Schließen</button></div>`);
}
// ---------- Garten-Blatt ----------
async function gartenStart(tuetchen = false) {
  gtStil(); gtAusSpeicher();
  if (GT.g) gtZeigen(); else blattAuf("gtBlatt", `<h3 style="margin:0">🌱 Mein Garten</h3><p class="hinweis">⏳ Der Garten wird geholt …</p>`);
  try { await gtLaden(true); gtZeigen(); } catch (e) { if (!GT.g) blattAuf("gtBlatt", `<h3 style="margin:0">🌱 Mein Garten</h3><p class="hinweis">⚠️ Gerade nicht erreichbar: ${esc(e?.message || String(e))}</p><div class="knoepfe"><button class="knopf haupt" onclick="fensterZu($('gtBlatt'))">Schließen</button></div>`); return; }
  if (tuetchen && GT.g.offen > 0) return gtTuetchen();
  await gtClubNachfragen();
}
// KC-CLUB-GARTEN-CLUBFRAGE-NACHHOLEN (Fund Hansi 1.1.2027: „Im Club-Garten gibt es keinen Garten von Karla“ – sie hatte ihr Neujahrstütchen gesät, die App
// aber geschlossen, bevor die Frage „für den Club-Garten freigeben?“ kam; die Frage kam danach nie wieder): Wer Pflanzen hat und noch nie gefragt wurde,
// wird beim nächsten Öffnen des Gartens gefragt. Die Antwort bleibt die Entscheidung des Mitglieds (nichts wird ungefragt freigegeben).
async function gtClubNachfragen() {
  const g = GT.g; if (!g || g.clubGefragt || !(g.pflanzen || []).length || !$("gtBlatt")) return;
  const ja = await frage("🏡 Gibst du deine Pflanzen für den Club-Garten frei?\n\nDann sehen alle Mitglieder im Club-Garten deine Pflanzen mit deinem Vornamen. Du kannst das jederzeit wieder ausschalten.", { ja: "🏡 Ja, freigeben", nein: "Nein, nur für mich" });
  try { gtMerken(await api("garten_club", { an: !!ja })); GT.club = null; gtZeigen(); if (ja) melde("🏡 Deine Pflanzen stehen jetzt im Club-Garten."); } catch (e) { meldeFehler(e); }
}
function gtZeigen() {
  const g = GT.g; if (!g) return;
  const karte = (p) => { const l = gtLage(p, g.automatik), pz = Math.round(l.anteil * 100);
    return `<div class="gt-karte${l.durst ? " gt-durst" : ""}${l.a.gruppe === "geburtstag" ? (p.ableger ? " gt-ableger" : " gt-geb") : ""}">${gtSvg(p.art, l.stufe, l.haengt, false, !!p.ableger)}<b>${l.a.sym} ${esc(l.a.t)}</b>${gtGebZeile(p, l.a)}<small>${esc(l.text)}${l.stufe < 4 ? ` · ${pz} %` : ""}</small>${l.a.gruppe === "geburtstag" && gtFotoDa(p.art) ? `<button type="button" class="knopf klein" onclick="gtEchtesFoto('${esc(p.art)}')">📷 Echtes Foto</button>` : ""}
      <div class="gt-balken"><i style="width:${pz}%"></i></div>
      ${l.stufe === 4 && GT_REZEPTE[p.art] ? `<button type="button" class="knopf klein haupt gt-rezept-knopf" onclick="gtRezept('${esc(p.art)}')">📖 Rezept ansehen</button>` : ""}
      ${g.automatik ? '<small class="gt-auto">🤖 Gärtner kümmert sich</small>' : `<div class="gt-pflege">
        <button type="button" class="knopf klein${l.durst ? " haupt" : ""}" onclick="einmal(this, () => gtPflege('${esc(p.id)}', 'giessen'))">💧 Gießen</button>
        ${l.duengen ? `<button type="button" class="knopf klein" onclick="einmal(this, () => gtPflege('${esc(p.id)}', 'duengen'))">🧪 Düngen</button>` : ""}</div>
        ${l.durst ? `<small class="gt-durst-text">${l.haengt ? "😟 lässt die Blätter hängen – " : ""}hat Durst</small>` : ""}`}</div>`; };
  const bis = g.naechste - g.tage;
  blattAuf("gtBlatt", `<h3 style="margin:0">🌱 Mein Garten${nurTest("garten") ? ' <small class="hinweis">🔒 nur für dich (Test)</small>' : ""}</h3>
    <p class="hinweis" style="margin:4px 0 8px">Du bist seit <b>${g.tage} Tag${g.tage === 1 ? "" : "en"}</b> dabei · nächstes Samentütchen in ${bis} Tag${bis === 1 ? "" : "en"} (bei ${g.naechste}) – oder für besondere Taten. <span class="gt-virtuell">🌱 Alles in deinem Garten ist <b>virtuell</b> – Samentütchen und Pflanzen gibt es nur in der App.</span></p>
    ${gtGeschenkOffen(g) ? `<button type="button" class="gt-tuete-knopf gt-geb-knopf" onclick="gtGebWahl()"><span class="gt-tuete">🎂</span><span><b>Dein Geburtstagsgeschenk vom Club (virtuell)!</b><small>Such dir eine ganz seltene Blume aus – ${gtGebFrist(g.geschenk)}</small></span></button>` : ""}
    ${g.offen > 0 ? `<button type="button" class="gt-tuete-knopf" onclick="gtTuetchen()"><span class="gt-tuete">🎁</span><span><b>${g.offen === 1 ? "Ein virtuelles Samentütchen" : g.offen + " virtuelle Samentütchen"} für dich!</b><small>Antippen, öffnen und eine Pflanze aussuchen</small></span></button>` : ""}
    ${new Set(g.pflanzen.filter((p) => { const l = gtLage(p, g.automatik); return l.a.gruppe === "kraeuter" && l.stufe === 4; }).map((p) => p.art)).size >= GT_KRAEUTER_MIN
      ? `<button type="button" class="knopf klein haupt gt-rezept-knopf" style="margin:0 0 8px" onclick="gtRezept('${GT_KRAEUTER_ALLE}')">🥣 Rezept mit allen Kräutern: ${esc(GT_REZEPT_ALLE.t)}</button>` : ""}
    ${g.pflanzen.some((p) => p.ableger) ? `<h4 class="gt-beet-titel">🌱 Ablegerbeet <small class="hinweis">– Geschenke aus dem Club</small></h4><div class="gt-beet gt-abl-beet">${g.pflanzen.filter((p) => p.ableger).map(karte).join("")}</div>` : ""}
    ${g.pflanzen.some((p) => !p.ableger) ? `<div class="gt-beet">${g.pflanzen.filter((p) => !p.ableger).map(karte).join("")}</div>` : g.pflanzen.length ? "" : `<p class="hinweis">Noch wächst hier nichts. ${g.offen ? "Öffne dein Samentütchen!" : `Dein erstes Samentütchen gibt es nach 7 Tagen in der App.`}</p>`}
    <label class="gt-schalter"><input type="checkbox" ${g.automatik ? "checked" : ""} onchange="gtAuto(this)"> 🤖 Gärtner kümmert sich (gießt und düngt von selbst)</label>
    <label class="gt-schalter"><input type="checkbox" ${g.club ? "checked" : ""} onchange="gtClub(this)"> 🏡 Meine Pflanzen im Club-Garten zeigen</label>
    <p class="hinweis" style="margin:2px 0 6px">Keine Sorge: Deine Pflanzen gehen nie ein. Ohne Wasser wachsen sie nur langsamer.</p>
    <div class="knoepfe"><button class="knopf" onclick="gtClubgarten()">🏡 Club-Garten ansehen</button><button class="knopf haupt" onclick="fensterZu($('gtBlatt'))">Schließen</button></div>`);
}
// 4.175.0 KC-CLUB-NEUJAHRSTUETCHEN: für den Neujahrsgruß (app.js): null = kein Tütchen da. Nicht in der Vorschau: gilt als gezeigt, die Erinnerung kommt frühestens in 3 Tagen
async function gartenNeujahr(vorschau = false) {
  if (vorschau) gtMerken(await api("garten_tag", { vorschau: true })); else await gtLaden(true);
  const g = GT.g; if (!g?.neujahr || (!vorschau && !(g.offen > 0))) return null;
  if (!vorschau) try { localStorage.setItem(GT_TUETE_MERK, JSON.stringify({ offen: g.offen, am: heuteIso(), mal: 0 })); } catch (e) { stillFehler(e); }
  return { gaerten: g.neujahr.gaerten, pflanzen: g.neujahr.pflanzen, eigene: g.pflanzen.length };
}
async function gartenNeujahrWahl(vorschau = false) { await gartenStart(!vorschau); if (vorschau) gtTuetchen(true); }
const gtVorschauWahl = () => melde("Vorschau – hier wird nichts gesät. Das Tütchen gibt es vom 1. bis 6. Januar.");
function gtTuetchen(vorschau = false) {
  const g = GT.g; if (!g?.offen && !vorschau) return;
  const da = new Set(vorschau ? [] : g.pflanzen.map((p) => p.art)), nj = vorschau || !!g.neujahr;
  const klee = vorschau || (g.taten || []).some((x) => String(x).startsWith("neujahr-")) ? GT_ARTEN.filter((a) => a.gruppe === "neujahr" && !da.has(a.id)) : []; // nur mit Neujahrstütchen, einmal
  const wahl = vorschau ? "gtVorschauWahl" : "gtWahl", gruppen = nj ? [...GT_GRUPPEN].sort(([x], [y]) => (y === "kraeuter") - (x === "kraeuter")) : GT_GRUPPEN; // zu Neujahr Kräuter zuerst
  blattAuf("gtTuete", `<h3 style="margin:0">🎁 Dein virtuelles Samentütchen</h3><p class="hinweis" style="margin:4px 0 8px">Such dir aus, was in deinem Garten in der App wachsen soll (virtuell – nicht in echt):</p>
    ${klee.map((a) => `<h4 style="margin:8px 0 4px">🥂 Nur zu Neujahr – selten</h4><button type="button" class="gt-wahl-k gt-nj" onclick="${wahl}('${a.id}')">${gtSvg(a.id, 4)}<b>${a.sym} ${esc(a.t)}</b><small>${esc(a.info)}</small><small>in ${a.tage} Tagen voll da · 📖 mit Rezept: ${esc(GT_REZEPTE[a.id].t)}</small></button>`).join("")}
    ${gruppen.map(([gr, titel]) => `<h4 style="margin:8px 0 4px">${titel}</h4><div class="gt-wahl">${GT_ARTEN.filter((a) => a.gruppe === gr).map((a) => `<button type="button" class="gt-wahl-k" ${da.has(a.id) ? 'disabled title="wächst schon bei dir"' : ""} onclick="${wahl}('${a.id}')">${gtSvg(a.id, 4)}<b>${a.sym} ${esc(a.t)}</b><small>${da.has(a.id) ? "wächst schon bei dir" : nj && gr === "kraeuter" ? `reif in ${a.tage} Tagen · 📖 Rezept` : `gut ${Math.round(a.tage / 7)} Wochen`}</small></button>`).join("")}</div>`).join("")}
    <div class="knoepfe"><button class="knopf haupt" onclick="fensterZu($('gtTuete'))">Später</button></div>`);
  $("gtTuete").querySelector(".blatt-innen")?.classList.add("gt-tuete-auf");
}
async function gtWahl(art) {
  const a = gtArt(art); if (!a) return;
  if (!(await frage(`${a.sym} ${a.t} – möchtest du deinen Samen aussäen?`, { ja: "🌱 Ja, aussäen", nein: "Andere wählen" }))) return;
  let r; try { r = await api("garten_saeen", { art }); } catch (e) { return meldeFehler(e); }
  fensterZu($("gtTuete")); gtMerken(r);
  await gtSaeFilm(a);
  gtZeigen(); melde(`🌱 Gesät! In den nächsten Tagen siehst du, wie ${a.dein.toLowerCase()} ${a.t} wächst.`);
  if (!GT.g.clubGefragt) { // Wunsch Hansi: nach dem Säen fragen, ob die Pflanze in den Club-Garten darf
    const ja = await frage(`🏡 Gibst du deine Pflanzen für den Club-Garten frei?\n\nDann sehen alle Mitglieder im Club-Garten deine Pflanze (${a.t}) mit deinem Vornamen. Du kannst das jederzeit wieder ausschalten.`, { ja: "🏡 Ja, freigeben", nein: "Nein, nur für mich" });
    try { gtMerken(await api("garten_club", { an: !!ja })); gtZeigen(); } catch (e) { meldeFehler(e); }
  }
}
// ---------- 4.64.0 KC-CLUB-GEBURTSTAGSBLUME: Geschenk zum Geburtstag – eine seltene Blume, Frist 5 Tage (Server: garten_geschenk_saeen) ----------
const GT_GEB_ARTEN = () => GT_ARTEN.filter((a) => a.gruppe === "geburtstag");
const gtGeschenkOffen = (g) => !!(g?.geschenk && !g.geschenk.genommen && g.geschenk.rest >= 0 && GT_GEB_ARTEN().some((a) => !g.pflanzen.some((p) => !p.ableger && p.art === a.id)) && g.pflanzen.filter((p) => !p.ableger).length < 24); // 4.77.0: Ableger im eigenen Beet
const gtGebFrist = (gs) => gs.rest === 0 ? "nur noch heute" : `noch ${gs.rest + 1} Tage Zeit (bis ${new Date(Date.parse(gs.tag) + 5 * 864e5).toLocaleDateString("de-DE", { day: "numeric", month: "numeric" })})`;
// „🎂 Geburtstagsblume 2026“ – immer dabei, auch im Club-Garten
const gtGebZeile = (p, a) => p.ableger ? gtAblegerZeile(p) : a.gruppe === "geburtstag" ? `<small class="gt-geb-zeile">🎂 Geburtstagsblume${p.geb ? " " + esc(String(p.geb).slice(0, 4)) : ""}</small>` : "";
// Einstieg aus der Geburtstagskarte / dem Vogel (app.js): Garten öffnen und gleich die Auswahl zeigen
async function gartenGeschenk() { await gartenStart(); if (gtGeschenkOffen(GT.g)) gtGebWahl(); else if (GT.g?.geschenk?.genommen) melde("🎂 Deine Geburtstagsblume wächst schon in deinem Garten."); }
function gtGebWahl() {
  const g = GT.g; if (!gtGeschenkOffen(g)) return;
  const da = new Set(g.pflanzen.map((p) => p.art));
  blattAuf("gtTuete", `<h3 style="margin:0">🎂 Dein Geburtstagsgeschenk (virtuell)</h3><p class="hinweis" style="margin:4px 0 8px">Alles Gute zum Geburtstag! Der Köcheclub schenkt dir ein <b>virtuelles</b> Samentütchen für eine <b>ganz seltene Blume</b> in deinem Garten in der App – keine echte Blume. Such dir eine aus – ${esc(gtGebFrist(g.geschenk))}. Sie trägt für immer die goldene 🎂-Schleife.</p>
    <div class="gt-wahl">${GT_GEB_ARTEN().map((a) => `<button type="button" class="gt-wahl-k gt-geb" ${da.has(a.id) ? 'disabled title="wächst schon bei dir"' : ""} onclick="gtGebSaeen('${a.id}')">${gtSvg(a.id, 4)}<b>${a.sym} ${esc(a.t)}</b><small>${da.has(a.id) ? "wächst schon bei dir" : esc(a.info)}</small></button>`).join("")}</div>
    <div class="knoepfe"><button class="knopf haupt" onclick="fensterZu($('gtTuete'))">Später</button></div>`);
  $("gtTuete").querySelector(".blatt-innen")?.classList.add("gt-tuete-auf");
}
async function gtGebSaeen(art) {
  const a = gtArt(art); if (!a || a.gruppe !== "geburtstag") return;
  if (!(await frage(`${a.sym} ${a.t} – ${a.info}.\n\nMöchtest du sie als deine Geburtstagsblume aussäen?`, { ja: "🎂 Ja, aussäen", nein: "Andere wählen" }))) return;
  let r; try { r = await api("garten_geschenk_saeen", { art }); } catch (e) { return meldeFehler(e); }
  fensterZu($("gtTuete")); gtMerken(r);
  await gtSaeFilm(a);
  gtZeigen(); melde(`🎂 Gesät! Deine ${a.t} ist deine Geburtstagsblume – ein Jahr lang auch groß auf der Rückseite des Kopfes (Eselsohr → 🎂).`);
}
// 4.67.0 KC-CLUB-ESELSOHR-GEBURTSTAGSBLUME (Wunsch Hansi 16.12.2026 „dass man seine Geburtstagsblume im Eselsohr immer ansehen kann, ein Jahr lang,
// etwas größer und schöner als im Garten. Mit Schild und Schleife“): Reiter 🎂 auf der Rückseite des Kopfes – große Blume, goldene Schleife oben,
// Holzschild mit Name, Geburtstag und Stand. Nur Anzeige aus dem Zwischenspeicher des Gartens, keine Abfrage.
const GT_GEB_SCHLEIFE = `<svg class="gt-gg-schleife" viewBox="0 0 160 70" aria-hidden="true"><path d="M80 34 L18 6 Q8 30 18 58 Z" fill="#f2c94c" stroke="#a87b00" stroke-width="2"/><path d="M80 34 L142 6 Q152 30 142 58 Z" fill="#f2c94c" stroke="#a87b00" stroke-width="2"/>
  <path d="M30 14 Q40 34 30 52 M130 14 Q120 34 130 52" stroke="#d4a017" stroke-width="2" fill="none"/><path d="M72 40 L56 70 L66 66 L70 72 L78 42 Z M88 40 L104 70 L94 66 L90 72 L82 42 Z" fill="#d4a017" stroke="#a87b00" stroke-width="1.5"/>
  <rect x="68" y="22" width="24" height="24" rx="7" fill="#d4a017" stroke="#a87b00" stroke-width="2"/></svg>`;
function gtGebBuehne(f, p, name = "") {
  gtStil();
  const a = gtArt(p?.art); if (!a) { f.innerHTML = '<div class="gt-gg"><p>🌱 Hier erscheint deine Geburtstagsblume.</p></div>'; return; }
  const l = gtLage(p, !!GT.g?.automatik), datum = (iso) => new Date(Date.parse(iso)).toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" });
  const bis = Math.max(0, 365 - Math.floor((Date.now() - Date.parse(p.geb)) / 864e5));
  f.innerHTML = `<div class="gt-gg">${GT_GEB_SCHLEIFE}
    <div class="gt-gg-blume">${gtSvg(p.art, l.stufe, l.haengt)}${document.documentElement.classList.contains("ohne-anim") ? "" : '<i class="gt-gg-funkel" style="left:18%;top:22%">✨</i><i class="gt-gg-funkel" style="right:16%;top:38%;animation-delay:.9s">✨</i><i class="gt-gg-funkel" style="left:30%;top:62%;animation-delay:1.7s">✨</i>'}</div>
    <div class="gt-gg-schild"><b>🎂 Geburtstagsblume</b><span class="gt-gg-art">${esc(a.sym)} ${esc(a.t)}</span>
      <span>${name ? `für ${esc(name)} · ` : ""}Geburtstag ${esc(datum(p.geb))}</span><small>${esc(a.info || "")}</small>
      <small>${l.stufe === 4 ? `🌸 ${esc(a.dein)} ${esc(a.t)} ${esc(a.fertig)}` : `🌱 ${esc(l.text)} · ${Math.round(l.anteil * 100)} %`}</small></div>
    <div class="gt-gg-pfosten"></div>
    <p class="gt-gg-fuss">🎁 Geschenk vom Köcheclub · hier noch ${bis} Tag${bis === 1 ? "" : "e"} zu sehen ${gtFotoDa(p.art) ? `<button type="button" class="knopf klein haupt" onclick="gtEchtesFoto('${esc(p.art)}')">📷 Echtes Foto</button>` : ""}${(typeof INIT !== "undefined" ? INIT : null)?.ableger?.kann?.geb === p.geb ? `<button type="button" class="knopf klein haupt" onclick="gtAblegerVerschenken()">🌱 Ableger verschenken</button>` : ""}<button type="button" class="knopf klein" onclick="gartenStart()">🌱 Im Garten ansehen</button></p></div>`;
}
// 4.69.0 KC-CLUB-BLUMEN-FOTOS (Wunsch Hansi 16.12.2026 „Gibt es echte Fotos von den seltenen Blumen? … fest in der App unter Fotos, nur für mich“ –
// „damit das morgen bei Klaus schon klappt“): je Geburtstagsblume ein echtes Foto (Wikimedia Commons, freie Lizenz) fest in der App (lib/blumen/<art>.jpg),
// nur beim Antippen geladen, keine Abfrage. Admin: Album „🌸 Seltene Blumen“ unter Fotos; „📷 Echtes Foto“ an der eigenen Geburtstagsblume und (4.113.0) an allen im Club-Garten.
// Nennung von Fotograf und Lizenz immer unter dem Foto (Lizenzpflicht).
const GT_FOTOS = {
  edelweiss: { datei: "Alpen_Edelweiß,_Leontopodium_alpinum_2.JPG", von: "Friedrich Böhringer", lizenz: "CC BY-SA 2.5" }, himalayamohn: { datei: "Himalayan_blue_poppy_in_a_Scottish_garden.jpg", von: "DeFacto", lizenz: "CC BY-SA 4.0" },
  frauenschuh: { datei: "Cypripedium_calceolus_wiki_mg-k01.jpg", von: "Mg-K", lizenz: "CC BY-SA 3.0" }, schachbrettblume: { datei: "Fritillaria_meleagris_MichaD.jpg", von: "Michael Apel", lizenz: "CC BY 3.0" },
  enzian: { datei: "Gentiana_acaulis_Goryczka_2016-05-02_03.jpg", von: "Agnieszka Kwiecień (Nova)", lizenz: "CC BY-SA 4.0" },
  lotus: { datei: "Sacred_lotus_Nelumbo_nucifera.jpg", von: "T. Voekler", lizenz: "CC BY-SA 3.0" },
  strelitzie: { datei: "Ave-do-paraíso,_Strelitzia_reginae,_em_Bagé,_Rio_Grande_do_Sul,_Brasil_-_55211233712.jpg", von: "Gabriel Collares", lizenz: "CC BY 4.0" }, schokokosmee: { datei: "Cosmos-atrosanguineus.jpg", von: "Björn Appel", lizenz: "CC BY-SA 3.0" },
  passionsblume: { datei: "Passiflora_caerulea_(2019-06-24)_frontal-view.jpg", von: "Franz van Duns", lizenz: "CC BY-SA 4.0" }, nachtkoenigin: { datei: "SelenicereusGrandiflorus-Vollerblueht-Nachtkrabb-DSCN7898.jpg", von: "Nachtkrabb", lizenz: "CC BY-SA 4.0" },
  schwarzetulpe: { datei: "Tulipa_'Queen_of_Night'_2015_01.jpg", von: "Retired electrician", lizenz: "CC0" },
  jadewein: { datei: "Strongylodon_macrobotrys,_Bagong_Silang,_Los_Baños,_Laguna,_Philippines_1.jpg", von: "andrewholle (iNaturalist)", lizenz: "CC0" },
}; // Fotograf und Lizenz laut Wikimedia-Commons-Dateiseite (geprüft 16.12.2026)
const gtFotoDa = (art) => !!GT_FOTOS[art];
// 4.113.0 KC-CLUB-GARTEN-FOTO-ALLE (Wunsch Hansi 22.12.2026): echtes Foto auch im Club-Garten, an den Geburtstagsblumen (und Ablegern) aller Mitglieder
const gtFotoKnopf = (art) => gtFotoDa(art) ? `<button type="button" class="knopf klein" onclick="gtEchtesFoto('${esc(art)}')">📷 Echtes Foto</button>` : "";
function gtFotoNennung(art) { const f = GT_FOTOS[art]; return f ? `📷 Foto: ${esc(f.von)} · ${esc(f.lizenz)} · <a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(f.datei)}" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>` : ""; }
function gtEchtesFoto(art) {
  const a = gtArt(art), f = GT_FOTOS[art]; if (!a || !f) return; gtStil();
  blattAuf("gtFoto", `<h3 style="margin:0">📷 ${esc(a.sym)} ${esc(a.t)} – in echt</h3><p class="hinweis" style="margin:4px 0 8px">${esc(a.info || "")}</p>
    <img class="gt-foto" src="lib/blumen/${esc(art)}.jpg" alt="Foto: ${esc(a.t)}"><p class="hinweis gt-foto-nennung">${gtFotoNennung(art)}</p>
    <div class="knoepfe"><button class="knopf haupt" onclick="fensterZu($('gtFoto'))">Schließen</button></div>`);
}
function gtFotoAlbum() {
  gtStil();
  blattAuf("gtFotoAlbum", `<h3 style="margin:0">🌸 Seltene Blumen <small class="hinweis">🔒 nur für dich (Admin)</small></h3>
    <p class="hinweis" style="margin:4px 0 8px">Die echten Blumen zu den Geburtstagsblumen im Garten. Antippen = groß.</p>
    <div class="gt-fotoalbum">${GT_GEB_ARTEN().filter((a) => gtFotoDa(a.id)).map((a) => `<button type="button" class="gt-foto-k" onclick="gtEchtesFoto('${a.id}')"><img src="lib/blumen/${a.id}.jpg" alt="" loading="lazy"><b>${esc(a.sym)} ${esc(a.t)}</b></button>`).join("")}</div>
    <div class="knoepfe"><button class="knopf haupt" onclick="fensterZu($('gtFotoAlbum'))">Schließen</button></div>`);
}
// Kleiner Film beim Säen (ca. 5 s): Schale, Gießkanne gießt, Samen fallen, ein Spross kommt – bei „ohne Animationen“ sofort fertig
function gtSaeFilm(a) {
  return new Promise((fertig) => {
    if (document.documentElement.classList.contains("ohne-anim")) return fertig();
    const f = document.createElement("div"); f.className = "gt-film"; f.setAttribute("aria-hidden", "true");
    f.innerHTML = `<div class="gt-film-buehne"><svg viewBox="0 0 100 110">
      <g class="gt-kanne"><path d="M60 20 h18 v14 h-18 z" fill="#5b8fd6"/><path d="M60 24 L44 30 L46 33 L60 30 Z" fill="#4a78b8"/><path d="M78 22 q8 4 0 10" stroke="#4a78b8" stroke-width="2.5" fill="none"/></g>
      ${[0, 1, 2, 3].map((i) => `<circle class="gt-tropfen" style="animation-delay:${0.9 + i * 0.18}s" cx="${44 + i * 2}" cy="34" r="1.6" fill="#7fb3ff"/>`).join("")}
      ${[0, 1, 2].map((i) => `<ellipse class="gt-samen" style="animation-delay:${2 + i * 0.25}s" cx="${46 + i * 4}" cy="40" rx="1.8" ry="1.2" fill="#6b3e1d"/>`).join("")}
      <g class="gt-spross"><path d="M50 84 C49 79 51 77 50 73" stroke="#3a6e37" stroke-width="2.4" fill="none"/><ellipse cx="46" cy="73" rx="4" ry="2" fill="#4f8a4b"/><ellipse cx="54" cy="73" rx="4" ry="2" fill="#4f8a4b"/></g>
      <path d="M24 86 H76 L70 104 H30 Z" fill="#b5603a"/><rect x="21" y="81" width="58" height="7" rx="3" fill="#9c4f2e"/><ellipse class="gt-erde" cx="50" cy="83" rx="25" ry="3" fill="#7a5233"/></svg>
      <p>${esc(a.sym)} ${esc(a.t)} wird gesät …</p></div>`;
    f.onclick = () => { f.remove(); fertig(); };
    document.body.appendChild(f); setTimeout(() => { f.remove(); fertig(); }, 5200);
  });
}
async function gtPflege(id, was) {
  try { gtMerken(await api("garten_pflege", { id, was })); gtZeigen(); melde(was === "giessen" ? "💧 Gegossen – danke!" : "🧪 Gedüngt – das gibt einen kleinen Schub."); } catch (e) { meldeFehler(e); }
}
async function gtAuto(el) {
  const an = el.checked; el.disabled = true;
  try { gtMerken(await api("garten_auto", { an })); gtZeigen(); melde(an ? "🤖 Der Gärtner kümmert sich ab jetzt ums Gießen und Düngen." : "🧑‍🌾 Du kümmerst dich wieder selbst."); } catch (e) { el.checked = !an; meldeFehler(e); } finally { el.disabled = false; }
}
async function gtClub(el) {
  const an = el.checked; el.disabled = true;
  try { gtMerken(await api("garten_club", { an })); GT.club = null; melde(an ? "🏡 Deine Pflanzen stehen jetzt im Club-Garten." : "🏡 Deine Pflanzen sind nicht mehr im Club-Garten."); } catch (e) { el.checked = !an; meldeFehler(e); } finally { el.disabled = false; }
}
// Club-Garten: nur beim Öffnen holen, 10 Minuten gemerkt
async function gtClubgarten() {
  blattAuf("gtClub", `<h3 style="margin:0">🏡 Club-Garten</h3><p class="hinweis">⏳ …</p>`);
  try { if (!GT.club || Date.now() - GT.clubZeit > 600000) { GT.club = await api("garten_clubgarten"); GT.clubZeit = Date.now(); } }
  catch (e) { blattAuf("gtClub", `<h3 style="margin:0">🏡 Club-Garten</h3><p class="hinweis">⚠️ ${esc(e?.message || String(e))}</p><div class="knoepfe"><button class="knopf haupt" onclick="fensterZu($('gtClub'))">Schließen</button></div>`); return; }
  gtClubZeigen();
}
// KC-CLUB-GARTEN-CLUBANSICHT (Wunsch Hansi 28.11.2026 „A – nach Beeten, aber mit Auswahl: Annes Garten sehen, wer hat welche Pflanzen,
// welche sind reif zum Ernten und können bald in ein Rezept“): Beete je Gruppe, jede Art nur einmal (Anzahl, ✂️ erntereif, aufklappbar mit Namen);
// Auswahl: 🌿 Alle Beete · ✂️ Erntereif & bald reif · 👤 Garten von … · 🔎 Wer hat …  – passt immer auf eine Handyseite.
const GT_BEETE = [["geburtstag", "🎂 Geburtstagsblumen"], ["neujahr", "🍀 Glücksklee zu Neujahr"], ["kraeuter", "🌿 Kräuterbeet"], ["straeucher", "🍒 Sträucher"], ["baeume", "🍎 Obstbäume"], ["blumen", "🌸 Blumenwiese"]];
function gtClubDaten() {
  const j = Date.parse(GT.club?.jetzt) || Date.now();
  return (GT.club?.beete || []).flatMap((b) => b.pflanzen.map((p) => ({ p, b, l: gtLage({ ...p, geduengt: p.stand }, b.automatik, j) })));
}
function gtClubWahl(modus, wert = "") { GT.cf = { modus, wert }; gtClubZeigen(); }
function gtClubZeigen() {
  const alle = gtClubDaten(), cf = GT.cf || { modus: "beete", wert: "" };
  const namen = [...new Set((GT.club?.beete || []).map((b) => b.name))].sort((x, y) => x.localeCompare(y));
  const arten = GT_ARTEN.filter((a) => alle.some((x) => x.p.art === a.id));
  const reif = alle.filter((x) => x.l.stufe === 4), bald = alle.filter((x) => x.l.stufe === 3);
  const reifRez = reif.filter((x) => GT_REZEPTE[x.p.art]);
  const zaehl = (liste) => { const m = new Map(); for (const x of liste) m.set(x.p.art, (m.get(x.p.art) || 0) + 1); return [...m].map(([art, n]) => `${n} ${gtArt(art)?.t || art}`).join(", "); };
  const wer = (liste) => liste.map((x) => `${esc(x.b.name)}${x.b.ich ? " (du)" : ""}${x.l.stufe === 4 ? " ✂️" : ""}`).join(" · ");
  // eine Zeile je Art: Bild in der größten Stufe, Anzahl, erntereif, aufklappbar mit Namen
  const artZeile = (art, liste, offen = false) => { const a = gtArt(art), st = Math.max(...liste.map((x) => x.l.stufe)), nr = liste.filter((x) => x.l.stufe === 4).length;
    return `<details class="gt-art"${offen ? " open" : ""}><summary>${gtSvg(art, st)}<span><b>${a.sym} ${esc(a.t)} ×${liste.length}</b>${a.gruppe === "geburtstag" ? '<small class="gt-geb-zeile">🎂 Geburtstagsblume</small>' : ""}${nr ? `<small>${a.gruppe === "blumen" || a.gruppe === "geburtstag" ? `🌸 ${nr} blüh${nr === 1 ? "t" : "en"}` : `✂️ ${nr} reif`}</small>` : ""}${liste.some((x) => x.b.ich) ? "<small>⭐ auch bei dir</small>" : ""}</span></summary>
      <p class="hinweis">${wer(liste)}</p>${nr && GT_REZEPTE[art] ? `<button type="button" class="knopf klein" onclick="gtRezept('${art}')">📖 ${esc(GT_REZEPTE[art].t)}</button>` : ""}${gtFotoKnopf(art)}</details>`; };
  const nachArt = (liste) => { const m = new Map(); for (const x of liste) { if (!m.has(x.p.art)) m.set(x.p.art, []); m.get(x.p.art).push(x); } return m; };
  let inhalt = "";
  if (!alle.length) inhalt = '<p class="hinweis">Noch hat niemand seine Pflanzen in den Club-Garten gestellt.</p>';
  else if (cf.modus === "person") {
    const meine = alle.filter((x) => x.b.name === cf.wert);
    inhalt = meine.length ? `<div class="gt-wiese">${meine.map((x) => `<div class="gt-karte klein${x.l.a.gruppe === "geburtstag" ? (x.p.ableger ? " gt-ableger" : " gt-geb") : ""}">${gtSvg(x.p.art, x.l.stufe, x.l.haengt, false, !!x.p.ableger)}<b>${x.l.a.sym} ${esc(x.l.a.t)}</b>${gtGebZeile(x.p, x.l.a)}<small>${esc(x.l.text)}</small>${x.l.stufe === 4 && GT_REZEPTE[x.p.art] ? `<button type="button" class="knopf klein" onclick="gtRezept('${x.p.art}')">📖 Rezept</button>` : ""}${gtFotoKnopf(x.p.art)}</div>`).join("")}</div>` : '<p class="hinweis">Keine freigegebenen Pflanzen.</p>';
  } else if (cf.modus === "art") {
    const liste = alle.filter((x) => x.p.art === cf.wert);
    inhalt = liste.length ? artZeile(cf.wert, liste, true) : '<p class="hinweis">Diese Pflanze wächst gerade bei niemandem.</p>';
  } else if (cf.modus === "reif") {
    const blume = (x) => x.l.a.gruppe === "blumen" || x.l.a.gruppe === "geburtstag", r = nachArt(reif.filter((x) => !blume(x))), bd = nachArt(bald.filter((x) => !blume(x)));
    inhalt = `<h4 class="gt-beet-titel">✂️ Erntereif</h4>${r.size ? [...r].map(([art, l]) => artZeile(art, l, true)).join("") : '<p class="hinweis">Gerade ist nichts erntereif.</p>'}
      <h4 class="gt-beet-titel">⏳ Bald reif</h4>${bd.size ? [...bd].map(([art, l]) => artZeile(art, l)).join("") : '<p class="hinweis">Nichts kurz vor der Ernte.</p>'}`;
  } else inhalt = GT_BEETE.map(([gr, titel]) => { const m = nachArt(alle.filter((x) => x.l.a.gruppe === gr)); if (!m.size) return "";
    return `<h4 class="gt-beet-titel">${titel} <small>(${[...m.values()].reduce((n, l) => n + l.length, 0)})</small></h4>${[...m].map(([art, l]) => artZeile(art, l)).join("")}`; }).join("");
  const knopf = (modus, t) => `<button type="button" class="knopf klein${cf.modus === modus ? " haupt" : ""}" onclick="gtClubWahl('${modus}')">${t}</button>`;
  blattAuf("gtClub", `<h3 style="margin:0">🏡 Club-Garten</h3><p class="hinweis" style="margin:4px 0 6px">${alle.length} Pflanzen von ${namen.length} ${namen.length === 1 ? "Gärtner" : "Gärtnern"}${reifRez.length ? ` · ✂️ gerade erntereif: ${esc(zaehl(reifRez))}` : ""}</p>
    ${alle.length ? `<div class="gt-club-wahl">${knopf("beete", "🌿 Alle Beete")}${knopf("reif", "✂️ Reif & bald reif")}
      <select aria-label="Garten von" onchange="this.value && gtClubWahl('person', this.value)"><option value="">👤 Garten von …</option>${namen.map((n) => `<option${cf.modus === "person" && cf.wert === n ? " selected" : ""}>${esc(n)}</option>`).join("")}</select>
      <select aria-label="Wer hat" onchange="this.value && gtClubWahl('art', this.value)"><option value="">🔎 Wer hat …</option>${arten.map((a) => `<option value="${a.id}"${cf.modus === "art" && cf.wert === a.id ? " selected" : ""}>${a.sym} ${esc(a.t)}</option>`).join("")}</select></div>` : ""}
    ${cf.modus === "person" ? `<h4 class="gt-beet-titel">👤 Garten von ${esc(cf.wert)}</h4>` : ""}${inhalt}
    <div class="knoepfe"><button class="knopf haupt" onclick="fensterZu($('gtClub'))">Schließen</button></div>`);
}
function gtStil() {
  if (document.getElementById("gtStil")) return;
  const s = document.createElement("style"); s.id = "gtStil";
  s.textContent = `.gt-beet,.gt-wiese{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px;margin:6px 0 10px;padding:8px;border-radius:12px;background:linear-gradient(#e9f4e4,#d4e8c8)}
.gt-wiese{background:linear-gradient(#dff0ff 0,#e9f4e4 30%,#cfe5bf)}
:root.dunkel .gt-beet,:root.dunkel .gt-wiese{background:linear-gradient(#26331f,#1d2919)}
.gt-virtuell{display:block;margin-top:4px;font-size:.85em} /* KC-CLUB-GARTEN-VIRTUELL */
.gt-karte{display:flex;flex-direction:column;align-items:center;text-align:center;gap:2px;padding:6px;border-radius:10px;background:var(--karte);box-shadow:0 1px 3px #0002}
.gt-club-wahl{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px}.gt-club-wahl select{flex:1 1 140px;min-width:0;padding:6px;border-radius:8px}\n.gt-beet-titel{margin:10px 0 4px}.gt-art{border-radius:10px;background:var(--karte);box-shadow:0 1px 3px #0002;margin:0 0 6px;padding:4px 8px}.gt-art summary{display:flex;align-items:center;gap:8px;cursor:pointer;list-style:none}.gt-art summary::-webkit-details-marker{display:none}.gt-art summary .gt-bild{width:44px}.gt-art summary span{display:flex;flex-direction:column}.gt-art p{margin:4px 0}\n.gt-karte.klein .gt-bild{width:70px}.gt-bild{width:96px;height:auto;display:block}
.gt-karte small{color:var(--grau,#666);font-size:.78rem}.gt-durst{outline:2px solid #5b8fd6}.gt-durst-text{color:#2d5fa8!important;font-weight:700}:root.dunkel .gt-durst-text{color:#8fc0ff!important}
.gt-haengt .gt-pflanze{filter:saturate(.55);transform:rotate(5deg) scaleY(.94);transform-origin:50px 84px}
.gt-balken{width:80%;height:5px;border-radius:3px;background:#0001;overflow:hidden}.gt-balken i{display:block;height:100%;background:#4f8a4b}
.gt-pflege{display:flex;gap:4px;flex-wrap:wrap;justify-content:center;margin-top:3px}.gt-auto{margin-top:3px}
.gt-schalter{display:flex;gap:8px;align-items:center;margin:6px 0;font-weight:600}.gt-schalter input{width:20px;height:20px}
.gt-tuete-knopf{display:flex;gap:10px;align-items:center;width:100%;text-align:left;padding:10px;border:2px dashed #c58a00;border-radius:12px;background:#fff8e1;color:#3a2a00;cursor:pointer;margin:4px 0 8px}
.gt-tuete-knopf small{display:block;font-weight:400}
.gt-geb{border:2px solid #d4a017!important;background:linear-gradient(#fffaf0,var(--karte))}:root.dunkel .gt-geb{background:linear-gradient(#3a2f12,var(--karte))}.gt-geb-zeile{color:#a87b00!important;font-weight:700}:root.dunkel .gt-geb-zeile{color:#f2c94c!important}
.gt-gg{height:100%;overflow:auto;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding:10px 10px 12px;box-sizing:border-box;background:radial-gradient(circle at 50% 30%,#fffbe8 0,#fdf0c4 45%,#cfe8c0 100%);color:#3a2a00;text-align:center}
.gt-gg-schleife{width:min(46vw,170px);height:auto;margin-bottom:-14px;z-index:1;filter:drop-shadow(0 2px 3px #0003)}
.gt-gg-blume{position:relative;display:flex;justify-content:center}.gt-gg-blume .gt-bild{width:min(56vw,230px);filter:drop-shadow(0 6px 8px #0002)}
.gt-gg-funkel{position:absolute;font-style:normal;font-size:1.3rem;opacity:0;animation:gtFunkel 2.6s ease-in-out infinite}@keyframes gtFunkel{0%,100%{opacity:0;transform:scale(.6)}50%{opacity:1;transform:scale(1.1)}}
.gt-gg-schild{display:flex;flex-direction:column;gap:2px;min-width:min(78vw,300px);max-width:94%;margin-top:4px;padding:10px 14px;border-radius:10px;border:3px solid #6b4423;background:repeating-linear-gradient(90deg,#c8955a 0 14px,#bf8a4f 14px 15px,#c99862 15px 30px);color:#2e1a05;box-shadow:0 4px 10px #0004;font-weight:600}
.gt-gg-schild b{font-size:1.15rem}.gt-gg-art{font-size:1.25rem;font-weight:800;color:#4a1c00}.gt-gg-schild small{font-weight:500;font-size:.8rem}
.gt-gg-pfosten{width:14px;height:22px;background:#6b4423;border-radius:0 0 4px 4px}
.gt-gg-fuss{margin:6px 0 0;font-size:.82rem;display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:center}
.gt-foto{display:block;width:100%;max-height:62vh;object-fit:contain;border-radius:12px;background:#0001}.gt-foto-nennung{font-size:.72rem;margin:4px 0 0}
.gt-fotoalbum{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}.gt-foto-k{display:flex;flex-direction:column;gap:4px;padding:4px;border:2px solid #d4a017;border-radius:10px;background:var(--karte);color:inherit;font:inherit;cursor:pointer}.gt-foto-k img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:7px}
.gt-geb-knopf{border:2px solid #d4a017;background:linear-gradient(90deg,#fff3c4,#ffe0ec)}.gt-tuete{font-size:2rem;animation:gtWackel 1.4s ease-in-out infinite}
@keyframes gtWackel{0%,100%{transform:rotate(0)}25%{transform:rotate(-8deg)}75%{transform:rotate(8deg)}}
.gt-wahl{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.gt-wahl-k{display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 4px;border-radius:10px;border:1px solid #0002;background:var(--karte);color:inherit;cursor:pointer;font:inherit}
.gt-nj{width:100%;border:2px solid #4caf50;background:linear-gradient(#f0faef,var(--karte))}:root.dunkel .gt-nj{background:linear-gradient(#17301a,var(--karte))}.gt-wahl-k .gt-bild{width:64px}.gt-nj .gt-bild{width:96px}.gt-wahl-k small{font-size:.72rem;opacity:.75}.gt-wahl-k:disabled{opacity:.45;cursor:default}
.gt-tuete-auf{animation:gtAuf .45s ease-out}@keyframes gtAuf{from{transform:scaleY(.6) translateY(-30px);opacity:0}to{transform:none;opacity:1}}
.gt-hinweis{position:fixed;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9000;display:flex;gap:8px;align-items:center;max-width:min(94vw,520px);padding:10px 12px;border-radius:14px;background:var(--karte,#fff);color:inherit;box-shadow:0 6px 22px #0004;border-left:5px solid #4f8a4b;animation:gtAuf .35s ease-out}
.gt-hinweis span{flex:1;font-weight:600}.gt-zu{border:0;background:none;font-size:1.1rem;cursor:pointer;color:inherit;padding:4px}
.gt-film{position:fixed;inset:0;z-index:9600;display:grid;place-items:center;background:#0008}.gt-film-buehne{background:var(--karte,#fff);border-radius:18px;padding:14px 18px;text-align:center;width:min(78vw,300px)}
.gt-film svg{width:100%;height:auto}.gt-film p{margin:4px 0 0;font-weight:700}
.gt-kanne{animation:gtKanne 1.8s ease-in-out .2s both;transform-origin:70px 28px}@keyframes gtKanne{0%{transform:translate(20px,-10px);opacity:0}30%{transform:none;opacity:1}55%{transform:rotate(-22deg)}85%{transform:rotate(-22deg);opacity:1}100%{transform:rotate(0) translate(10px,-6px);opacity:0}}
.gt-tropfen{opacity:0;animation:gtFall .6s ease-in 3 both}@keyframes gtFall{0%{opacity:1;transform:translateY(0)}100%{opacity:0;transform:translateY(46px)}}
.gt-samen{opacity:0;animation:gtSamen .9s ease-in both}@keyframes gtSamen{0%{opacity:1;transform:translateY(-14px)}100%{opacity:1;transform:translateY(42px)}}
.gt-erde{animation:gtNass 1s ease 1.4s both}@keyframes gtNass{to{fill:#4a2f1c}}
.gt-rezept h4{margin:8px 0 4px}.gt-rezept ul,.gt-rezept ol{margin:0 0 6px;padding-left:1.3em}.gt-rezept li{margin:2px 0}.gt-rezept-knopf{margin-top:4px}
.gt-ableger{border:2px solid #4caf50!important;background:linear-gradient(#f1f8ec,#dcefd2)!important}.gt-ableger-zeile{display:block;color:#2e7d32;font-weight:700}
:root.dunkel .gt-ableger{background:linear-gradient(#1f3320,#172617)!important}:root.dunkel .gt-ableger-zeile{color:#9ccc65}
.gt-abl{text-align:center}.gt-abl-bild svg{display:block;width:140px;height:140px;margin:0 auto} /* 4.78.0 mittig */.gt-abl-knoepfe{display:flex;gap:6px;margin:0 0 6px}
.gt-abl-liste{max-height:42vh;overflow-y:auto;border:1px solid var(--rand,#ccc);border-radius:10px;padding:4px;margin:0 0 8px}
.gt-abl-wer{display:flex;align-items:center;gap:10px;min-height:44px;padding:2px 6px;border-radius:8px}.gt-abl-wer input{width:22px;height:22px}.gt-abl-wer.schon{opacity:.6}
.gt-spross{opacity:0;transform-origin:50px 84px;animation:gtSpross 1.2s ease-out 3.4s both}@keyframes gtSpross{0%{opacity:0;transform:scaleY(.1)}100%{opacity:1;transform:none}}`;
  document.head.appendChild(s);
}

// ---------- 4.77.0 KC-CLUB-GEBBLUME-ABLEGER (Konzept 17.12.2026, Freigabe Hansi „Passt so, bauen und sofort einspielen“): Ableger der Geburtstagsblume ----------
// 4 Monate nach dem Säen: Frage ans Geburtstagskind (Ja / Später / Nein) → Auswahl „An alle“ oder einzeln anhaken (Mitglieder und Aushilfen).
// Beschenkte: Fenster beim Start (Ja / Später / Nein), 7 Tage Zeit – dann als Setzling ins eigene 🌱 Ablegerbeet (grünes Band, Schild „Ableger von …“).
// Ableger bilden keine weiteren Ableger. Server: garten_ableger_* (Tabelle kc_club_garten_ableger).
const gtGenitiv = (n) => (/[sßxz]$/i.test(n) ? n + "’" : n + "s");
const gtAblegerZeile = (p) => `<small class="gt-ableger-zeile">🌱 ${p.ableger?.name ? `Ableger von ${esc(gtGenitiv(p.ableger.name))} Geburtstagsblume` : "Ableger einer Geburtstagsblume"}${p.ableger?.jahr ? " " + esc(p.ableger.jahr) : ""}</small>`;
const gtAblegerWahlKnoepfe = (paare) => `<div class="knoepfe" style="flex-direction:column;align-items:stretch;margin-top:10px">${paare.map(([w, t, h]) => `<button type="button" class="knopf${h ? " haupt" : ""}" data-w="${w}">${t}</button>`).join("")}</div>`;
function gtAblegerFrage() {
  const k = INIT?.ableger?.frage || INIT?.ableger?.kann, a = gtArt(k?.art); if (!a) return;
  gtStil();
  const f = blattAuf("gtAbleger", `<div class="gt-abl"><div class="gt-abl-bild">${gtSvg(a.id, 4)}</div>
    <h3 style="margin:4px 0">🌸 Deine ${esc(a.t)} hat Ableger gebildet!</h3>
    <p style="margin:0">Deine Geburtstagsblume ist jetzt kräftig genug. Möchtest du Ableger an Clubmitglieder verschenken? Sie pflanzen sie dann in ihren eigenen Garten.</p>
    ${gtAblegerWahlKnoepfe([["ja", "🎁 Ja, verschenken", 1], ["spaeter", "⏰ Später"], ["nein", "🙂 Nein, danke"]])}</div>`);
  f.querySelectorAll("[data-w]").forEach((b) => (b.onclick = () => einmal(b, async () => {
    const w = b.dataset.w;
    if (w === "ja") { fensterZu(f); return gtAblegerVerschenken(); }
    try { await api("garten_ableger_antwort", { wahl: w }); } catch (e) { return meldeFehler(e); }
    if (INIT?.ableger) INIT.ableger.frage = null; fensterZu(f);
    melde(w === "nein" ? "🙂 In Ordnung. Im Eselsohr (🎂) kannst du trotzdem noch Ableger verschenken." : "⏰ Gut – ich frage dich in einer Woche noch einmal.");
  })));
}
async function gtAblegerVerschenken() {
  gtStil();
  blattAuf("gtAblegerWahl", `<h3 style="margin:0">🌱 Ableger verschenken</h3><p class="hinweis">⏳ Die Liste wird geholt …</p>`);
  let d; try { d = await api("garten_ableger_liste", {}); } catch (e) { fensterZu($("gtAblegerWahl")); return meldeFehler(e); }
  const a = gtArt(d.blume?.art), nAlle = d.leute.filter((m) => !m.schon && !m.passiv).length;
  const zeile = (m) => `<label class="gt-abl-wer${m.schon ? " schon" : ""}"><input type="checkbox" value="${esc(m.person_id)}"${m.schon ? " disabled checked" : ""}><span>${esc(m.vorname || m.name)}${m.aushilfe ? " <small>(Aushilfe)</small>" : ""}${m.schon ? " <small>· 🌱 hat schon einen</small>" : ""}</span></label>`;
  const f = blattAuf("gtAblegerWahl", `<h3 style="margin:0">🌱 Ableger verschenken</h3>
    <p class="hinweis" style="margin:4px 0 8px">${a ? `${esc(a.sym)} ${esc(a.t)} – ` : ""}wer soll einen Ableger deiner Geburtstagsblume bekommen? Jeder bekommt höchstens einen.</p>
    ${nAlle ? `<button type="button" class="knopf haupt" data-w="alle" style="width:100%;margin-bottom:8px">👥 An alle (${nAlle})</button><p class="hinweis" style="margin:0 0 4px">… oder einzeln anhaken:</p>` : '<p class="hinweis">Alle haben schon einen Ableger. 🌱</p>'}
    ${nAlle ? `<div class="gt-abl-knoepfe"><button type="button" class="knopf klein" data-w="an">☑️ alle anhaken</button><button type="button" class="knopf klein" data-w="aus">⬜ keiner</button></div>` : ""}
    <div class="gt-abl-liste">${d.leute.map(zeile).join("")}</div>
    <div class="knoepfe"><button type="button" class="knopf" data-w="zu">Abbrechen</button>${nAlle ? '<button type="button" class="knopf haupt" data-w="los">🎁 Verschenken</button>' : ""}</div>`);
  const boxen = () => [...f.querySelectorAll(".gt-abl-liste input:not(:disabled)")];
  const schenkenLos = async (body) => {
    let r; try { r = await api("garten_ableger_schenken", body); } catch (e) { return meldeFehler(e); }
    fensterZu(f); if (INIT?.ableger) INIT.ableger.frage = null;
    melde(`🎁 Ableger an ${r.anzahl === 1 ? "1 Person" : r.anzahl + " Personen"} verschenkt – sie bekommen beim nächsten Öffnen der App Bescheid. 🌱`);
  };
  f.querySelectorAll("[data-w]").forEach((b) => (b.onclick = () => {
    const w = b.dataset.w;
    if (w === "zu") return fensterZu(f);
    if (w === "an" || w === "aus") return boxen().forEach((x) => (x.checked = w === "an"));
    if (w === "alle") return einmal(b, () => schenkenLos({ alle: true }));
    const an = boxen().filter((x) => x.checked).map((x) => x.value);
    if (!an.length) return melde("Bitte mindestens eine Person anhaken.", true);
    einmal(b, () => schenkenLos({ an }));
  }));
}
function gtAblegerWeg(id, weiter) {
  if (INIT?.ableger) INIT.ableger.geschenke = (INIT.ableger.geschenke || []).filter((y) => y.id !== id);
  try { ilZeigen(); } catch (e) { stillFehler(e); }
  const n = weiter && INIT?.ableger?.geschenke?.[0]; if (n) setTimeout(() => gtAblegerGeschenk(n.id), 900); // weitere Ableger gleich danach
}
function gtAblegerGeschenk(id) {
  const x = (INIT?.ableger?.geschenke || []).find((y) => y.id === id); if (!x) return melde("Diesen Ableger gibt es nicht mehr.", true);
  const a = gtArt(x.art); if (!a) return;
  gtStil();
  const bis = new Date(Date.parse(x.bis)).toLocaleDateString("de-DE", { day: "numeric", month: "numeric" });
  const f = blattAuf("gtAbleger", `<div class="gt-abl"><div class="gt-abl-bild">${gtSvg(a.id, 2, false, false, true)}</div>
    <h3 style="margin:4px 0">🌱 Ein Geschenk für dich!</h3>
    <p style="margin:0 0 6px"><b>${esc(x.von)}</b> hat dir einen Ableger der seltenen Geburtstagsblume <b>${esc(a.sym)} ${esc(a.t)}</b> geschenkt. Pflanze ihn schnell in deinen Garten ein, damit der Ableger nicht verwelkt.</p>
    <small class="hinweis">⏳ Einpflanzen bis ${esc(bis)} – danach verwelkt er.</small>
    ${gtAblegerWahlKnoepfe([["ja", "🌱 Ja, einpflanzen", 1], ["spaeter", "⏰ Später"], ["nein", "🙂 Nein, danke"]])}</div>`);
  f.querySelectorAll("[data-w]").forEach((b) => (b.onclick = () => einmal(b, async () => {
    const w = b.dataset.w;
    if (w === "spaeter") { fensterZu(f); return melde(`⏰ Gut – ich erinnere dich beim nächsten Öffnen der App. Bis ${bis} hast du Zeit.`); }
    let r; try { r = await api("garten_ableger_annehmen", { id, wahl: w }); } catch (e) { fensterZu(f); gtAblegerWeg(id, false); return meldeFehler(e); }
    fensterZu(f);
    if (w === "nein") { melde("🙂 In Ordnung."); return gtAblegerWeg(id, true); }
    gtMerken(r); gtZeigen(); gtAblegerWeg(id, false);
    melde(`🌱 Eingepflanzt! Der Ableger von ${x.von} wächst jetzt in deinem Ablegerbeet – in gut 3 Wochen blüht er.`);
  })));
}
