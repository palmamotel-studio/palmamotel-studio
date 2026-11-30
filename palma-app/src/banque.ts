/**
 * Banque d'images intégrée à l'appli (issue de la « Banque d'images » Palma Motel).
 * Archives John Margolies, Library of Congress : domaine public, utilisables partout, merch compris
 * (attention aux noms de marques visibles sur les enseignes pour un usage publicitaire).
 * Les photos Unsplash et Pexels de la banque s'ajoutent depuis le mode décor (Importer une image).
 */
export interface ImageBanque { fichier: string; nom: string; source: string; url: string }

export const BANQUE: ImageBanque[] = [
  { fichier: "loc-08516.jpg", nom: "Enseigne Flamingo Motel", source: "https://www.loc.gov/resource/mrg.08516/", url: "./banque/loc-08516.jpg" },
  { fichier: "loc-00181.jpg", nom: "Bureau du It'll Do Motel (1987)", source: "https://www.loc.gov/resource/mrg.00181/", url: "./banque/loc-00181.jpg" },
  { fichier: "loc-06118.jpg", nom: "Drive-in Miracle Mile", source: "https://www.loc.gov/resource/mrg.06118/", url: "./banque/loc-06118.jpg" },
  { fichier: "loc-01877.jpg", nom: "Drive-in de Kenosha", source: "https://www.loc.gov/resource/mrg.01877/", url: "./banque/loc-01877.jpg" },
  { fichier: "loc-00462.jpg", nom: "Néon du Strand Theater", source: "https://www.loc.gov/resource/mrg.00462/", url: "./banque/loc-00462.jpg" },
  { fichier: "loc-05915.jpg", nom: "Twin-Lite Cinema", source: "https://www.loc.gov/resource/mrg.05915/", url: "./banque/loc-05915.jpg" },
  { fichier: "loc-00102.jpg", nom: "Diner Miss Bellows Falls", source: "https://www.loc.gov/resource/mrg.00102/", url: "./banque/loc-00102.jpg" },
  { fichier: "loc-00125.jpg", nom: "Town Talk Diner", source: "https://www.loc.gov/resource/mrg.00125/", url: "./banque/loc-00125.jpg" },
  { fichier: "loc-00089.jpg", nom: "Orange Julep", source: "https://www.loc.gov/resource/mrg.00089/", url: "./banque/loc-00089.jpg" },
  { fichier: "loc-00094.jpg", nom: "Coney Island Dairyland", source: "https://www.loc.gov/resource/mrg.00094/", url: "./banque/loc-00094.jpg" },
  { fichier: "loc-01608.jpg", nom: "Enseigne Charburg", source: "https://www.loc.gov/resource/mrg.01608/", url: "./banque/loc-01608.jpg" },
  { fichier: "loc-07577.jpg", nom: "Enseigne The Spur Bar", source: "https://www.loc.gov/resource/mrg.07577/", url: "./banque/loc-07577.jpg" },
  { fichier: "loc-09691.jpg", nom: "Montagnes russes Jet Star", source: "https://www.loc.gov/resource/mrg.09691/", url: "./banque/loc-09691.jpg" },
  { fichier: "loc-09516.jpg", nom: "Grande roue", source: "https://www.loc.gov/resource/mrg.09516/", url: "./banque/loc-09516.jpg" },
  { fichier: "loc-00083.jpg", nom: "Bobs Java Jive", source: "https://www.loc.gov/resource/mrg.00083/", url: "./banque/loc-00083.jpg" },
  { fichier: "loc-02113.jpg", nom: "Quatre pompes à essence", source: "https://www.loc.gov/resource/mrg.02113/", url: "./banque/loc-02113.jpg" },
  { fichier: "loc-01492.jpg", nom: "Enseigne Julie's Victory Diner", source: "https://www.loc.gov/resource/mrg.01492/", url: "./banque/loc-01492.jpg" },
];
