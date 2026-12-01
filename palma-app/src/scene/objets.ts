import type { Objet } from "../types";

/**
 * Objets dessinés fournis avec l'appli (décor provisoire, à remplacer par la DA).
 * Chaque objet est un SVG ; `ratio` = hauteur / largeur, pour garder ses proportions.
 */
export interface Dessin { svg: string; ratio: number }

/** Palmier élancé du logo (trait fin, palmes tombantes) ; « ondes » = version radio. */
const palmierFin = (c: string, ondes: boolean) => {
  const W = ondes ? 160 : 120;
  const ox = ondes ? 20 : 0;
  const palmes = [
    "M60 46 C 44 30 20 30 4 44 C 22 38 40 40 58 50",
    "M60 46 C 46 44 26 56 16 80 C 30 64 44 56 58 52",
    "M60 46 C 54 52 44 70 42 96 C 50 76 56 62 61 52",
    "M60 46 C 76 30 100 30 116 44 C 98 38 80 40 62 50",
    "M60 46 C 74 44 94 56 104 80 C 90 64 76 56 62 52",
    "M60 46 C 66 52 76 70 78 96 C 70 76 64 62 59 52",
    "M60 46 C 52 28 40 14 26 8 C 40 20 50 32 57 48",
    "M60 46 C 68 28 80 14 94 8 C 80 20 70 32 63 48",
  ];
  const ondesSvg = ondes ? `<g fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round">
<path d="M14 30 Q 6 40 14 50"/><path d="M4 22 Q -8 40 4 58"/><path d="M146 30 Q 154 40 146 50"/><path d="M156 22 Q 168 40 156 58"/></g>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-2} 0 ${W + 4} ${W * (ondes ? 1.35 : 1.75)}">
<g transform="translate(${ox} ${ondes ? 6 : 10})">
<path d="M60 48 C 62 90 56 140 50 ${ondes ? 196 : 196}" fill="none" stroke="${c}" stroke-width="5.5" stroke-linecap="round"/>
<g fill="${c}">${palmes.map((d) => `<path d="${d} Z"/>`).join("")}</g>
<circle cx="60" cy="47" r="4" fill="${c}"/></g>${ondesSvg}</svg>`;
};

const palmier = (rempl: string, def = "") => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 400">${def}
<path d="M104 140 C 98 210 92 290 84 400 L 100 400 C 106 300 112 220 114 142 Z" fill="${rempl}"/>
<g fill="${rempl}">
<path d="M110 140 C 70 110 30 120 4 150 C 40 132 74 132 108 150 Z"/>
<path d="M110 140 C 84 90 40 70 10 78 C 50 86 82 110 106 148 Z"/>
<path d="M112 138 C 110 90 96 52 70 30 C 92 66 102 100 106 146 Z"/>
<path d="M112 140 C 130 92 160 66 194 62 C 160 78 136 106 118 148 Z"/>
<path d="M112 142 C 150 118 186 124 198 150 C 168 136 140 136 114 152 Z"/>
<path d="M112 142 C 142 150 166 176 172 206 C 154 180 134 164 110 152 Z"/>
<path d="M108 144 C 80 152 58 176 50 210 C 70 184 90 168 112 154 Z"/>
</g></svg>`;

const ARGENT = `<defs><linearGradient id="ag" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f6fa"/><stop offset=".35" stop-color="#a9b0bd"/><stop offset=".55" stop-color="#e9ecf2"/><stop offset="1" stop-color="#7d8594"/></linearGradient></defs>`;

export function dessinObjet(o: Objet, couleur = "#0a0c16"): Dessin {
  switch (o) {
    case "palmier-logo": return { svg: palmierFin(couleur, false), ratio: 1.75 };
    case "palmier-ondes": return { svg: palmierFin(couleur, true), ratio: 1.35 };
    case "palmier": return { svg: palmier(couleur), ratio: 2 };
    case "palmier-argent": return { svg: palmier("url(#ag)", ARGENT), ratio: 2 };
    case "batiment": {
      const portes = [0, 1, 2, 3, 4].map((i) => {
        const x = 30 + i * 74;
        return `<rect x="${x}" y="78" width="30" height="62" fill="#1a1c2e" stroke="#2c2f48"/>
<rect x="${x + 4}" y="84" width="22" height="12" fill="#0f1120"/><text x="${x + 15}" y="93.5" font-family="Georgia,serif" font-size="9" fill="#d9b46a" text-anchor="middle">0${i + 3}</text>
<rect x="${x + 38}" y="88" width="26" height="22" fill="${i % 2 ? "#ffc78a" : "#ffb36b"}" opacity="${i === 2 ? 0.35 : 0.95}"/><rect x="${x + 38}" y="88" width="26" height="22" fill="none" stroke="#2c2f48" stroke-width="2"/>
<circle cx="${x + 15}" cy="72" r="2.2" fill="#ffe3b0"/><circle cx="${x + 15}" cy="72" r="9" fill="#ffd79a" opacity=".18"/>`;
      }).join("");
      return { ratio: 0.4, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 160">
<rect x="0" y="54" width="400" height="98" fill="${couleur === "#0a0c16" ? "#151828" : couleur}"/>
<rect x="-6" y="44" width="412" height="14" fill="#0e101d"/><rect x="0" y="58" width="400" height="4" fill="#e85b8a" opacity=".55"/>
${portes}
<rect x="0" y="140" width="400" height="12" fill="#0e101d"/>
</svg>` };
    }
    case "radio": return { ratio: 0.82, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 132">
<line x1="120" y1="30" x2="150" y2="2" stroke="#c9ced8" stroke-width="3" stroke-linecap="round"/>
<rect x="8" y="28" width="144" height="98" rx="16" fill="${couleur === "#0a0c16" ? "#e85b8a" : couleur}"/>
<rect x="8" y="28" width="144" height="98" rx="16" fill="url(#rg)"/>
<defs><linearGradient id="rg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient>
<pattern id="gr" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.4" fill="#2a1420" opacity=".65"/></pattern></defs>
<rect x="20" y="42" width="72" height="72" rx="10" fill="#f6e7d6"/><rect x="20" y="42" width="72" height="72" rx="10" fill="url(#gr)"/>
<rect x="100" y="44" width="40" height="20" rx="4" fill="#1b1220"/><line x1="104" y1="54" x2="136" y2="54" stroke="#ffb36b" stroke-width="1"/><line x1="116" y1="46" x2="116" y2="62" stroke="#ff4d6d" stroke-width="2"/>
<circle cx="110" cy="92" r="11" fill="#f6e7d6"/><circle cx="110" cy="92" r="3" fill="#2a1420"/>
<circle cx="134" cy="92" r="7" fill="#f6e7d6"/>
<text x="56" y="124" font-family="Georgia,serif" font-size="8" fill="#fff" text-anchor="middle" letter-spacing="2">PALMA FM</text>
</svg>` };
    case "cle": return { ratio: 1.45, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 174">
<circle cx="60" cy="16" r="11" fill="none" stroke="#c9ced8" stroke-width="4"/>
<rect x="56" y="24" width="8" height="34" fill="#c9ced8"/><rect x="62" y="40" width="10" height="5" fill="#c9ced8"/><rect x="62" y="50" width="7" height="5" fill="#c9ced8"/>
<path d="M60 58 L 112 112 L 60 170 L 8 112 Z" fill="${couleur === "#0a0c16" ? "#e85b8a" : couleur}" stroke="#2a1420" stroke-width="2"/>
<circle cx="60" cy="72" r="4" fill="#0b0d1c"/>
<text x="60" y="120" font-family="Georgia,serif" font-size="28" font-weight="bold" fill="#fff" text-anchor="middle">07</text>
<text x="60" y="140" font-family="Georgia,serif" font-size="8" fill="#fff" text-anchor="middle" letter-spacing="1.5">PALMA MOTEL</text>
</svg>` };
    case "carte": return { ratio: 0.66, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 132">
<rect x="4" y="4" width="192" height="124" rx="3" fill="#f6efe2" stroke="#d8cbb4"/>
<rect x="146" y="12" width="38" height="44" fill="${couleur === "#0a0c16" ? "#e85b8a" : couleur}"/><rect x="149" y="15" width="32" height="38" fill="none" stroke="#fff" stroke-dasharray="2 2"/>
<path d="M165 46 C 163 36 162 30 160 26 M163 26 C 156 22 150 26 150 30 M163 26 C 170 20 178 24 178 28" stroke="#fff" stroke-width="2" fill="none"/>
<text x="16" y="34" font-family="Georgia,serif" font-style="italic" font-size="15" fill="#2a1420">Bons baisers</text>
<text x="16" y="52" font-family="Georgia,serif" font-style="italic" font-size="15" fill="#2a1420">du Palma Motel</text>
<line x1="16" y1="80" x2="130" y2="80" stroke="#c4b49a"/><line x1="16" y1="96" x2="130" y2="96" stroke="#c4b49a"/><line x1="16" y1="112" x2="110" y2="112" stroke="#c4b49a"/>
</svg>` };
    case "porte": return { ratio: 1.8, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 216">
<rect x="6" y="6" width="108" height="206" fill="#2c1e33"/><rect x="14" y="14" width="92" height="198" fill="${couleur === "#0a0c16" ? "#3b6e74" : couleur}"/>
<rect x="24" y="26" width="72" height="70" fill="none" stroke="#2a4f54" stroke-width="3"/><rect x="24" y="110" width="72" height="88" fill="none" stroke="#2a4f54" stroke-width="3"/>
<rect x="44" y="40" width="32" height="20" rx="3" fill="#d9b46a"/><text x="60" y="55" font-family="Georgia,serif" font-size="14" font-weight="bold" fill="#2a1420" text-anchor="middle">07</text>
<circle cx="92" cy="118" r="5" fill="#d9b46a"/>
<path d="M84 124 L 84 136 L 64 136 L 64 186 L 104 186 L 104 136 L 92 136" fill="#f6efe2" stroke="#2a1420"/>
<text x="84" y="156" font-family="Georgia,serif" font-size="7" fill="#2a1420" text-anchor="middle">NE PAS</text><text x="84" y="166" font-family="Georgia,serif" font-size="7" fill="#2a1420" text-anchor="middle">DÉRANGER</text>
</svg>` };
    case "reception": return { ratio: 0.5, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100">
<rect x="6" y="10" width="188" height="56" rx="6" fill="#151828" stroke="${couleur === "#0a0c16" ? "#7ef0e4" : couleur}" stroke-width="3"/>
<text x="100" y="48" font-family="Georgia,serif" font-size="24" letter-spacing="5" fill="${couleur === "#0a0c16" ? "#7ef0e4" : couleur}" text-anchor="middle">RÉCEPTION</text>
<path d="M86 92 a 14 12 0 0 1 28 0 Z" fill="#d9b46a"/><rect x="82" y="92" width="36" height="4" fill="#d9b46a"/><circle cx="100" cy="78" r="2.5" fill="#d9b46a"/>
</svg>` };
    case "transat": return { ratio: 0.45, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 90">
<path d="M10 60 L 130 60 L 176 18 L 190 26 L 146 72 L 10 72 Z" fill="#f6efe2"/>
<path d="M14 62 L 130 62 L 176 20" stroke="${couleur === "#0a0c16" ? "#e85b8a" : couleur}" stroke-width="10" fill="none" stroke-dasharray="14 10"/>
<line x1="20" y1="72" x2="14" y2="88" stroke="#c9ced8" stroke-width="4"/><line x1="130" y1="72" x2="138" y2="88" stroke="#c9ced8" stroke-width="4"/>
</svg>` };
    case "cocktail": return { ratio: 1.5, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 120">
<path d="M12 30 L 68 30 L 40 66 Z" fill="${couleur === "#0a0c16" ? "#ff7a59" : couleur}" opacity=".9"/><path d="M12 30 L 68 30 L 40 66 Z" fill="none" stroke="#f6efe2" stroke-width="2"/>
<line x1="40" y1="66" x2="40" y2="104" stroke="#f6efe2" stroke-width="3"/><ellipse cx="40" cy="106" rx="16" ry="4" fill="#f6efe2"/>
<path d="M50 30 L 64 4" stroke="#d9b46a" stroke-width="2"/><path d="M50 8 a 16 10 0 0 1 28 0 Z" fill="#7ef0e4"/>
<circle cx="24" cy="30" r="7" fill="#ffd166"/>
</svg>` };
    case "lune": return { ratio: 1, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
<defs><radialGradient id="lg"><stop offset="0" stop-color="#fff6dd" stop-opacity=".55"/><stop offset="1" stop-color="#fff6dd" stop-opacity="0"/></radialGradient></defs>
<circle cx="50" cy="50" r="48" fill="url(#lg)"/><circle cx="50" cy="50" r="20" fill="#fff4d6"/><circle cx="60" cy="44" r="18" fill="#0b0d1c" opacity=".0"/>
</svg>` };
  }
}

/** Data-URL d'un objet, prête pour une balise <img>. */
export const urlObjet = (o: Objet, couleur?: string) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(dessinObjet(o, couleur).svg);
