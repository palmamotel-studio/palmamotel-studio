import type { Config, ElementScene, Pose } from "./types";

/**
 * DÉCOR DE DÉPART — la DA de l'appli dessinée par Palma Motel :
 * fond rose poudré, logo palmier en script, « Palma Motel Television »,
 * boutons SHOP / POST et lecteur radio. Tout se change dans le mode décor.
 */
let n = 0;
/** Sur grand écran, même composition dans une colonne centrée (format téléphone). */
const large = (p: Pose, k = 0.3): Pose => ({ x: Math.round((50 + (p.x - 50) * k) * 10) / 10, y: p.y, l: Math.round(p.l * k * 10) / 10, h: p.h, r: p.r });
const el = (e: Omit<ElementScene, "id" | "z" | "large"> & { z?: number; large?: Pose }): ElementScene => ({ id: `e${++n}`, z: e.z ?? n, visible: true, large: e.large ?? large(e.mobile), ...e });
const ROSE = "#d15375";

export const CONFIG_DEFAUT: Config = {
  version: 2,
  fond: "#e4cdcd",
  ambiances: {
    beach: { nom: "Petit matin", debut: 6, cielHaut: "#9cc3ee", cielBas: "#f4dcd2", eauClaire: "#a6f4ea", eauProfonde: "#2d7f99", lumiere: "#c4fbff", etoiles: 0 },
    apero: { nom: "Plein soleil", debut: 12, cielHaut: "#7fb2ea", cielBas: "#cfe3f6", eauClaire: "#7ef0e4", eauProfonde: "#16627a", lumiere: "#8ff6ff", etoiles: 0 },
    minuit: { nom: "Golden hour", debut: 18, cielHaut: "#e9a37f", cielBas: "#f6d6b5", eauClaire: "#5ee6ff", eauProfonde: "#08325a", lumiere: "#ffd8a8", etoiles: 0 },
  },
  elements: [
    el({ nom: "Logo palmier", type: "objet", objet: "palmier-logo", couleur: ROSE, mobile: { x: 14, y: 11.5, l: 15, r: -4 } }),
    el({ nom: "Logo Palma Motel", type: "texte", texte: "PalmaMotel", police: "Yellowtail", couleur: ROSE, taille: 15, mobile: { x: 57, y: 12, l: 74, r: -4 } }),
    el({ nom: "Palma Motel Television", type: "tele", texte: "PALMA MOTEL TELEVISION", police: "Michroma", couleur: ROSE, medias: [{ type: "video", url: "./clips/palma-motel-01.mp4" }], mobile: { x: 50, y: 33.5, l: 82, h: 29, r: 0 } }),
    el({ nom: "Bouton Check-in", type: "bouton", texte: "CHECK-IN", police: "Anton", couleur: ROSE, taille: 9, cadre: true, action: "inscription", mobile: { x: 50, y: 54, l: 73, h: 6, r: 0 } }),
    el({ nom: "Bouton Shop", type: "bouton", texte: "SHOP", police: "Anton", couleur: ROSE, taille: 27, gonfle: true, cadre: true, action: "shop", mobile: { x: 31.5, y: 67, l: 31, h: 14.2, r: 0 } }),
    el({ nom: "Bouton Post", type: "bouton", texte: "POST", police: "Anton", couleur: ROSE, taille: 27, gonfle: true, cadre: true, action: "post", mobile: { x: 68.5, y: 67, l: 31, h: 14.2, r: 0 } }),
    el({ nom: "Lecteur radio", type: "lecteur", couleur: ROSE, cadre: true, action: "radio", mobile: { x: 50, y: 87.5, l: 73, h: 16.5, r: 0 } }),
  ],
  polices: [],
  policeTitres: "Yellowtail",
  policeTexte: "Jost",
  accent: ROSE,
  textes: {
    chambreTitre: "Le motel",
    chambreTexte: "Palma Motel, c'est un arrêt au bord de la route : une piscine, deux palmiers, la radio allumée et personne pour vous demander l'heure du check-out.\n\nOn roule fenêtres ouvertes. On s'arrête quand l'eau est bleue.",
    cleTitre: "Votre clé de chambre",
    cleTexte: "La clé ouvre les drops en avant-première et le merch réservé aux membres du Palma Motel Club. Laissez votre adresse : on vous garde une chambre.",
    carteTitre: "Late Check-out",
    carteTexte: "La lettre du motel, glissée sous votre porte chaque vendredi.",
    receptionTitre: "La réception",
    receptionTexte: "La Collection 01 arrive mi-avril 2027.",
    neonTitre: "Ouverture",
    shopTitre: "Shop",
    shopTexte: "La Collection 01 arrive mi-avril 2027 : t-shirts, sweats, hoodies et la veste du motel. Les membres du Palma Motel Club passent en premier.",
    inscriptionTitre: "Check-in",
    newsletterTitre: "La newsletter",
    magazineTitre: "La version magazine",
    magazineTexte: "Le prochain numéro de la newsletter, imprimé sur du vrai papier et envoyé chez vous. Tirage limité : réservez votre exemplaire, on vous prévient avant l'impression.",
    soireesTitre: "Invitations",
    soireesTexte: "Les soirées Palma Motel se font sur invitation. Demandez la vôtre : on confirme par e-mail.",
    postTitre: "Post",
    postTexte: "Une carte postale du motel chaque vendredi : nouvelles du shop, playlists de la radio, invitations. Une fois par semaine, pas plus.",
  },
  radio: {
    beach: { nom: "Petit matin", pistes: [] },
    apero: { nom: "Plein soleil", pistes: [] },
    minuit: { nom: "Golden hour", pistes: [] },
  },
  soirees: [
    { id: "s1", titre: "Soirée d'ouverture", date: "2027-04-15T19:00", lieu: "Lieu dévoilé aux invités", texte: "Le lancement de la Collection 01, au bord d'une piscine." },
  ],
  lancement: "2027-04-15T18:00:00+02:00",
};
