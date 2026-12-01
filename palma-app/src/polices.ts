import type { Config } from "./types";

/** Polices Google proposées dans le mode décor (on peut aussi importer les siennes). */
export const POLICES_GOOGLE = [
  "Yellowtail", "Damion", "Kaushan Script", "Mr Dafoe", "Anton", "Bebas Neue", "League Gothic", "Michroma", "Orbitron", "Monoton", "Pacifico", "Limelight", "Bungee Shade", "Righteous", "Lobster",
  "DM Serif Display", "Playfair Display", "Cormorant Garamond", "Abril Fatface", "Bodoni Moda", "Italiana",
  "Jost", "DM Sans", "Space Grotesk", "Syne", "Archivo", "Manrope", "Inter Tight", "Courier Prime", "VT323",
];

const chargees = new Set<string>();

/** Charge les polices utilisées par le décor (Google Fonts ou fichiers importés). */
export function chargerPolices(c: Config) {
  const noms = new Set<string>(["Anton", c.policeTitres, c.policeTexte, ...c.elements.map((e) => e.police).filter(Boolean) as string[]]);
  for (const p of c.polices) {
    if (chargees.has("f:" + p.url)) continue;
    chargees.add("f:" + p.url);
    const f = new FontFace(p.nom, `url(${p.url})`);
    f.load().then((ok) => (document as any).fonts.add(ok)).catch(() => {});
    noms.delete(p.nom);
  }
  const google = [...noms].filter((n) => n && !chargees.has(n) && POLICES_GOOGLE.includes(n));
  if (!google.length) return;
  google.forEach((n) => chargees.add(n));
  const l = document.createElement("link");
  l.rel = "stylesheet";
  l.href = `https://fonts.googleapis.com/css2?${google.map((n) => "family=" + n.replace(/ /g, "+")).join("&")}&display=swap`;
  document.head.append(l);
}

export const pile = (nom: string | undefined, secours = "Georgia, serif") => (nom ? `"${nom}", ${secours}` : secours);
