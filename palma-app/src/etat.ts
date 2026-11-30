import { create } from "zustand";
import type { Action, Config, Format, Programme } from "./types";
import { CONFIG_DEFAUT } from "./defaut";

interface Etat {
  config: Config;
  /** Programme forcé (aperçu dans le mode décor) ; null = selon l'heure. */
  programmeForce: Programme | null;
  format: Format;
  panneau: Action | null;
  edition: boolean;
  selection: string | null;
  modifie: boolean;
  passe: Config[];
  futur: Config[];
  set: (e: Partial<Pick<Etat, "programmeForce" | "format" | "panneau" | "edition" | "selection">>) => void;
  charger: (c: Config) => void;
  /** Modifie le décor (avec historique : annuler / rétablir). */
  modifier: (f: (c: Config) => void, regrouper?: string) => void;
  annuler: () => void;
  retablir: () => void;
  marquerPublie: () => void;
}

let groupe: { cle: string; t: number } | null = null;

export const useEtat = create<Etat>((set, get) => ({
  config: structuredClone(CONFIG_DEFAUT),
  programmeForce: null,
  format: "mobile",
  panneau: null,
  edition: false,
  selection: null,
  modifie: false,
  passe: [],
  futur: [],
  set: (e) => set(e),
  charger: (c) => set({ config: c, passe: [], futur: [], modifie: false }),
  modifier: (f, regrouper) => {
    const avant = get().config;
    const apres = structuredClone(avant);
    f(apres);
    const t = Date.now();
    const fusion = regrouper && groupe?.cle === regrouper && t - groupe.t < 900;
    groupe = regrouper ? { cle: regrouper, t } : null;
    set({ config: apres, passe: fusion ? get().passe : [...get().passe.slice(-80), avant], futur: [], modifie: true });
  },
  annuler: () => {
    const { passe, config, futur } = get();
    if (!passe.length) return;
    set({ config: passe[passe.length - 1], passe: passe.slice(0, -1), futur: [config, ...futur], modifie: true });
  },
  retablir: () => {
    const { passe, config, futur } = get();
    if (!futur.length) return;
    set({ config: futur[0], passe: [...passe, config], futur: futur.slice(1), modifie: true });
  },
  marquerPublie: () => set({ modifie: false }),
}));
