/**
 * Le décor de l'appli est entièrement décrit par cette configuration.
 * Elle est stockée dans Supabase : la modifier dans le mode décor met à jour
 * l'appli de tout le monde, sans nouvelle version sur les stores.
 */

/** Les trois moments de la nuit Palma Motel. */
export type Programme = "apero" | "minuit" | "beach";
export const PROGRAMMES: Programme[] = ["apero", "minuit", "beach"];

export interface Ambiance {
  nom: string;
  /** Heure de début (0-23) ; le programme dure jusqu'au début du suivant. */
  debut: number;
  cielHaut: string;
  cielBas: string;
  eauClaire: string;
  eauProfonde: string;
  /** Couleur de la lumière de la piscine. */
  lumiere: string;
  /** 0 = pas d'étoiles, 1 = ciel étoilé. */
  etoiles: number;
}

/** Position d'un élément : centre (x, y) et largeur l en % de la scène, h facultative, rotation r en degrés. */
export interface Pose { x: number; y: number; l: number; h?: number; r: number }
export type Format = "mobile" | "large";

export type TypeElement = "image" | "texte" | "neon" | "objet" | "piscine" | "tele" | "bouton" | "lecteur";
/** Clip ou photo diffusé dans la fenêtre « Palma Motel Television ». */
export interface Media { type: "video" | "image"; url: string }
/** Objets dessinés fournis avec l'appli (remplaçables par une image). */
export type Objet = "palmier" | "batiment" | "radio" | "cle" | "carte" | "porte" | "reception" | "transat" | "cocktail" | "lune" | "palmier-argent" | "palmier-logo" | "palmier-ondes";
/** Ce qui s'ouvre quand on touche l'élément. */
export type Action = "radio" | "cle" | "carte" | "reception" | "chambre" | "neon" | "shop" | "post" | "inscription";

export interface ElementScene {
  id: string;
  nom: string;
  type: TypeElement;
  objet?: Objet;
  /** URL d'image (PNG, JPG, SVG) : remplace l'objet dessiné. */
  image?: string;
  texte?: string;
  police?: string;
  couleur?: string;
  /** Taille du texte en % de la largeur de la scène. */
  taille?: number;
  action?: Action | null;
  mobile: Pose;
  large: Pose;
  z: number;
  opacite?: number;
  visible?: boolean;
  /** Néon qui grésille. */
  clignote?: boolean;
  /** Légère animation de flottement (objets sur l'eau, feuilles). */
  flotte?: boolean;
  /** Bouton : lettres « gonflées » (effet bombé) et cadre. */
  gonfle?: boolean;
  cadre?: boolean;
  /** Télé : clips et photos qui tournent en boucle (vide = ciel et palmes animés). */
  medias?: Media[];
  /** Télé : n'afficher que le logo. */
  logoSeul?: boolean;
}

/** Une soirée Palma Motel (invitations sur demande). */
export interface Soiree { id: string; titre: string; date: string; lieu: string; texte: string }

export interface Piste { titre: string; artiste: string; url: string }

export interface Textes {
  chambreTitre: string; chambreTexte: string;
  cleTitre: string; cleTexte: string;
  carteTitre: string; carteTexte: string;
  receptionTitre: string; receptionTexte: string;
  neonTitre: string;
  shopTitre: string; shopTexte: string;
  inscriptionTitre: string;
  newsletterTitre: string;
  magazineTitre: string; magazineTexte: string;
  soireesTitre: string; soireesTexte: string;
  postTitre: string; postTexte: string;
}

export interface Config {
  version: 2;
  /** Couleur de fond unie (sinon ciel selon l'heure). */
  fond?: string;
  ambiances: Record<Programme, Ambiance>;
  elements: ElementScene[];
  /** Polices importées (nom + URL du fichier .woff2/.otf/.ttf), en plus des polices Google. */
  polices: { nom: string; url: string }[];
  policeTitres: string;
  policeTexte: string;
  accent: string;
  textes: Textes;
  radio: Record<Programme, { nom: string; pistes: Piste[] }>;
  soirees: Soiree[];
  /** Date et heure du premier drop (ISO). */
  lancement: string;
}
