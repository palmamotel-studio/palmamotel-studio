import { useEffect, useState } from "react";
import { useEtat } from "./etat";
import { chargerConfig, supabase } from "./donnees";
import { chargerPolices, pile } from "./polices";
import { configurerRadio } from "./radio/lecteur";
import { Scene } from "./scene/Scene";
import { Panneaux } from "./panneaux/Panneaux";
import { Editeur, AccesEquipe } from "./edition/Editeur";

/** Téléphone (portrait) ou grand écran (paysage) : chaque format a ses propres positions. */
function formatEcran(): "mobile" | "large" {
  return window.innerWidth > window.innerHeight * 1.1 && window.innerWidth >= 760 ? "large" : "mobile";
}

export function App() {
  const { config, charger, set } = useEtat();
  const [pret, setPret] = useState(false);

  useEffect(() => {
    set({ format: formatEcran() });
    const r = () => { if (!useEtat.getState().edition) set({ format: formatEcran() }); };
    window.addEventListener("resize", r);
    chargerConfig().then(({ config }) => { charger(config); setPret(true); });
    // Retour d'un lien de connexion : rien à faire, la session est gardée.
    supabase.auth.getSession();
    return () => window.removeEventListener("resize", r);
  }, []);

  useEffect(() => {
    chargerPolices(config);
    configurerRadio(config);
    document.documentElement.style.setProperty("--accent", config.accent);
    document.documentElement.style.setProperty("--titres", pile(config.policeTitres));
    document.documentElement.style.setProperty("--texte", pile(config.policeTexte, "system-ui, sans-serif"));
    document.documentElement.style.setProperty("--fond", config.fond || "#0b0d1c");
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", config.fond || "#0b0d1c");
  }, [config]);

  return (
    <main className={`app${pret ? " pret" : ""}`}>
      <Scene />
      {pret && <Panneaux />}
      {pret && <AccesEquipe />}
      <Editeur />
    </main>
  );
}

