import { createClient } from "@supabase/supabase-js";
import type { Config, Programme } from "./types";
import { CONFIG_DEFAUT } from "./defaut";

/**
 * Données de l'appli (même espace Supabase que le studio de mock-ups).
 * - table `app_config` : le décor (lisible par tous, modifiable par l'équipe) ;
 * - table `liste_attente` : clés de chambre et newsletter (tout le monde peut s'inscrire) ;
 * - stockage `app` (public) : images, polices et musiques importées.
 * La clé « publishable » est publique : l'accès est protégé par les règles de la base.
 */
export const supabase = createClient("https://viddwpcewwdqpmjjnltz.supabase.co", "sb_publishable_HKTMcRTzQvUiua0f59TB-A_3dxAWZy8", {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: "palma-app-auth" },
});
export const MEMBRES = ["michel.palmamotel@gmail.com", "martin.palmamotel@gmail.com", "palma.motel.corp@gmail.com"];

const CLE_LOCALE = "palma-app-config";

/** Fusionne une config enregistrée avec le décor de départ (champs ajoutés dans une version plus récente). */
export function completer(c: Partial<Config> | null): Config {
  // Décor d'une ancienne version (avant la DA rose) : on repart du décor actuel.
  if (!c || typeof c !== "object" || c.version !== CONFIG_DEFAUT.version) return structuredClone(CONFIG_DEFAUT);
  const d = structuredClone(CONFIG_DEFAUT);
  return {
    ...d, ...c,
    ambiances: { ...d.ambiances, ...(c.ambiances || {}) },
    textes: { ...d.textes, ...(c.textes || {}) },
    radio: { ...d.radio, ...(c.radio || {}) },
    elements: Array.isArray(c.elements) ? c.elements : d.elements,
    polices: Array.isArray(c.polices) ? c.polices : [],
    soirees: Array.isArray(c.soirees) ? c.soirees : d.soirees,
  } as Config;
}

/** Décor publié (en ligne), sinon dernière copie connue sur l'appareil, sinon décor de départ. */
export async function chargerConfig(): Promise<{ config: Config; source: "en-ligne" | "appareil" | "defaut" }> {
  try {
    const { data, error } = await supabase.from("app_config").select("data").eq("id", "principal").maybeSingle();
    if (!error && data?.data) {
      try { localStorage.setItem(CLE_LOCALE, JSON.stringify(data.data)); } catch { /* ignoré */ }
      return { config: completer(data.data), source: "en-ligne" };
    }
  } catch { /* hors ligne */ }
  try {
    const l = localStorage.getItem(CLE_LOCALE);
    if (l) return { config: completer(JSON.parse(l)), source: "appareil" };
  } catch { /* ignoré */ }
  return { config: structuredClone(CONFIG_DEFAUT), source: "defaut" };
}

export async function publierConfig(c: Config): Promise<string | null> {
  const { error } = await supabase.from("app_config").upsert({ id: "principal", data: c, maj_le: new Date().toISOString() });
  if (error) return /relation|does not exist|schema cache/i.test(error.message) ? "La base de l'appli n'est pas encore installée (script supabase/app.sql)." : `Publication impossible : ${error.message}`;
  try { localStorage.setItem(CLE_LOCALE, JSON.stringify(c)); } catch { /* ignoré */ }
  return null;
}

/** Envoie un fichier (image, police, musique) dans le stockage public de l'appli et renvoie son URL. */
export async function envoyerFichier(f: File, dossier: "images" | "polices" | "musique"): Promise<string> {
  const ext = (f.name.split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "");
  const chemin = `${dossier}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("app").upload(chemin, f, { contentType: f.type || undefined, cacheControl: "31536000" });
  if (error) throw new Error(/bucket|not found/i.test(error.message) ? "Le stockage de l'appli n'est pas encore installé (script supabase/app.sql)." : error.message);
  return supabase.storage.from("app").getPublicUrl(chemin).data.publicUrl;
}

/** source : "cle" (club), "carte" (newsletter), "magazine", ou "soiree:<id>". */
export async function inscrire(email: string, prenom: string, source: string): Promise<string | null> {
  const e = email.trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return "Cette adresse e-mail n'a pas l'air complète.";
  const { error } = await supabase.from("liste_attente").insert({ email: e, prenom: prenom.trim() || null, source });
  // Déjà inscrit à cette liste : c'est bon aussi.
  if (!error || /duplicate|unique/i.test(error.message)) return null;
  return "La réception ne répond pas. Réessayez dans un instant.";
}

export async function connexion(email: string, mdp: string): Promise<string | null> {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password: mdp });
  return error ? "Identifiants incorrects (même mot de passe que le studio de mock-ups)." : null;
}

/** Programme de la nuit selon l'heure locale. */
export function programmeDe(c: Config, d = new Date()): Programme {
  const h = d.getHours();
  const tri = (Object.keys(c.ambiances) as Programme[]).sort((a, b) => c.ambiances[a].debut - c.ambiances[b].debut);
  let p = tri[tri.length - 1];
  for (const k of tri) if (h >= c.ambiances[k].debut) p = k;
  return p;
}
