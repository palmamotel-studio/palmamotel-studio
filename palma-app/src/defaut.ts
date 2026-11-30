import type { Config, ElementScene } from "./types";

/**
 * DÉCOR DE DÉPART (provisoire) — tiré de la « Bible de l'univers » :
 * la nuit Palma Motel, de la golden hour à 5 h, l'apéro au bord de la piscine,
 * le néon, le palmier argent. Tout se change dans le mode décor.
 */
let n = 0;
const el = (e: Omit<ElementScene, "id" | "z"> & { z?: number }): ElementScene => ({ id: `e${++n}`, z: e.z ?? n, visible: true, ...e });

export const CONFIG_DEFAUT: Config = {
  version: 1,
  ambiances: {
    beach: { nom: "Beach club", debut: 3, cielHaut: "#1c2350", cielBas: "#f2a7a1", eauClaire: "#a6f4ea", eauProfonde: "#2d7f99", lumiere: "#c4fbff", etoiles: 0.35 },
    apero: { nom: "Apéro piscine", debut: 12, cielHaut: "#2b1f4f", cielBas: "#ff8a5b", eauClaire: "#7ef0e4", eauProfonde: "#16627a", lumiere: "#8ff6ff", etoiles: 0.15 },
    minuit: { nom: "Minuit", debut: 23, cielHaut: "#04050d", cielBas: "#1d1446", eauClaire: "#5ee6ff", eauProfonde: "#08325a", lumiere: "#4fd8ff", etoiles: 1 },
  },
  elements: [
    el({ nom: "Lune", type: "objet", objet: "lune", mobile: { x: 80, y: 8, l: 26, r: 0 }, large: { x: 86, y: 12, l: 8, r: 0 }, z: 1 }),
    el({ nom: "Façade du motel", type: "objet", objet: "batiment", mobile: { x: 50, y: 33, l: 125, r: 0 }, large: { x: 50, y: 35, l: 66, r: 0 }, z: 2 }),
    el({ nom: "Enseigne PALMA MOTEL", type: "neon", texte: "PALMA MOTEL", police: "Monoton", couleur: "#ff5c8a", taille: 10.5, action: "neon", mobile: { x: 50, y: 16, l: 92, r: 0 }, large: { x: 50, y: 13, l: 50, r: 0 }, z: 3 }),
    el({ nom: "Néon VACANCY", type: "neon", texte: "VACANCY", police: "Monoton", couleur: "#7ef0e4", taille: 4.2, clignote: true, action: "neon", mobile: { x: 50, y: 22.5, l: 50, r: 0 }, large: { x: 50, y: 21, l: 20, r: 0 }, z: 3 }),
    el({ nom: "Réception", type: "objet", objet: "reception", action: "reception", mobile: { x: 50, y: 44, l: 42, r: 0 }, large: { x: 50, y: 45.5, l: 13, r: 0 }, z: 4 }),
    el({ nom: "Palmier gauche", type: "objet", objet: "palmier", mobile: { x: 6, y: 40, l: 46, r: -4 }, large: { x: 9, y: 42, l: 17, r: -3 }, z: 5, flotte: true }),
    el({ nom: "Palmier droit", type: "objet", objet: "palmier", mobile: { x: 96, y: 36, l: 50, r: 5 }, large: { x: 92, y: 38, l: 19, r: 4 }, z: 5, flotte: true }),
    el({ nom: "Piscine", type: "piscine", mobile: { x: 50, y: 73, l: 104, h: 42, r: 0 }, large: { x: 50, y: 78, l: 72, h: 38, r: 0 }, z: 6 }),
    el({ nom: "Porte de la chambre 07", type: "objet", objet: "porte", action: "chambre", mobile: { x: 12, y: 51, l: 17, r: 0 }, large: { x: 26, y: 52, l: 4.2, r: 0 }, z: 7 }),
    el({ nom: "Transat", type: "objet", objet: "transat", mobile: { x: 36, y: 54, l: 38, r: 0 }, large: { x: 18, y: 62, l: 13, r: 0 }, z: 7 }),
    el({ nom: "Radio", type: "objet", objet: "radio", action: "radio", mobile: { x: 80, y: 52, l: 30, r: -4 }, large: { x: 80, y: 58, l: 9, r: -4 }, z: 8 }),
    el({ nom: "Cocktail", type: "objet", objet: "cocktail", mobile: { x: 62, y: 54, l: 9, r: 0 }, large: { x: 72, y: 61, l: 2.6, r: 0 }, z: 8 }),
    el({ nom: "Clé de chambre", type: "objet", objet: "cle", action: "cle", mobile: { x: 84, y: 89, l: 15, r: 14 }, large: { x: 87, y: 88, l: 4, r: 14 }, z: 9, flotte: true }),
    el({ nom: "Carte postale", type: "objet", objet: "carte", action: "carte", mobile: { x: 22, y: 90, l: 34, r: -9 }, large: { x: 13, y: 88, l: 10, r: -9 }, z: 9 }),
  ],
  polices: [],
  policeTitres: "DM Serif Display",
  policeTexte: "Jost",
  accent: "#ff5c8a",
  textes: {
    chambreTitre: "Chambre 07",
    chambreTexte: "Le Palma Motel n'ouvre qu'à la nuit tombée. On arrive à l'heure de l'apéro, au bord de la piscine déjà allumée. On repart à 5 h, sur la plage, avec les mêmes amis qu'au début.\n\nIci, vous n'êtes pas des clients : vous êtes nos hôtes.",
    cleTitre: "Votre clé de chambre",
    cleTexte: "Les clés ouvrent les drops en avant-première, les soirées et le merch réservé aux clients. Laissez votre adresse : on vous garde une chambre.",
    carteTitre: "Late Check-out",
    carteTexte: "La lettre du motel, glissée sous votre porte chaque vendredi à 19 h, quand la nuit commence.",
    receptionTitre: "La réception",
    receptionTexte: "La Collection 01 arrive à la réception mi-avril 2027. Les clés de chambre passent en premier.",
    neonTitre: "Ouverture des chambres",
  },
  radio: {
    apero: { nom: "Apéro piscine", pistes: [] },
    minuit: { nom: "Minuit", pistes: [] },
    beach: { nom: "Beach club", pistes: [] },
  },
  lancement: "2027-04-15T19:00:00+02:00",
};
