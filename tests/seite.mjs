// KC-CLUB-GESTALTUNG-DATEI (Stufe 7): die ganze Seite für die Prüfungen – index.html mit eingesetzter gestaltung.css (als <style> an derselben Stelle).
// So finden die Tests eine Stelle, egal ob sie in der Seite oder in der Gestaltung steht (wie programm.mjs für app.js und teile/).
import fs from "node:fs";

export function seiteText() {
  const lies = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
  const seite = lies("index.html"), link = /<link rel="stylesheet" id="gestaltung"[^>]*>/;
  if (!link.test(seite)) throw new Error("index.html: Eintrag für gestaltung.css fehlt");
  return seite.replace(link, () => `<style>\n${lies("gestaltung.css")}</style>`);
}
