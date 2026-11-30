import { useEffect, useState } from "react";
import { useEtat } from "./etat";
import { chargerConfig, programmeDe, supabase } from "./donnees";
import { chargerPolices, pile } from "./polices";
import { configurerRadio, allumer, eteindre, useRadio } from "./radio/lecteur";
import { Scene } from "./scene/Scene";
import { Panneaux } from "./panneaux/Panneaux";
import { Editeur, AccesEquipe } from "./edition/Editeur";
import { urlObjet } from "./scene/objets";

/** Téléphone (portrait) ou grand écran (paysage) : chaque format a ses propres positions. */
function formatEcran(): "mobile" | "large" {
  return window.innerWidth > window.innerHeight * 1.1 && window.innerWidth >= 760 ? "large" : "mobile";
}

export function App() {
  const { config, charger, set, edition } = useEtat();
  const [pret, setPret] = useState(false);
  const [arrive, setArrive] = useState(false);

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
  }, [config]);

  function entrer(avecRadio: boolean) {
    setArrive(true);
    if (avecRadio) allumer(programmeDe(useEtat.getState().config));
  }

  return (
    <main className={`app${arrive ? " arrive" : ""}`}>
      <Scene />
      {!arrive && (
        <div className={`accueil${pret ? " pret" : ""}`}>
          <img src={urlObjet("palmier-argent", "#cfd3e0")} alt="" className="accueil-palmier" />
          <h1>Palma Motel</h1>
          <p>Check-in au bord de la piscine.</p>
          <button className="gros" onClick={() => entrer(true)}>Entrer avec la radio</button>
          <button className="lien" onClick={() => entrer(false)}>Entrer en silence</button>
        </div>
      )}
      {arrive && !edition && <MiniRadio />}
      {arrive && <Panneaux />}
      {arrive && <AccesEquipe />}
      <Editeur />
    </main>
  );
}

function MiniRadio() {
  const r = useRadio();
  const config = useEtat((s) => s.config);
  const set = useEtat((s) => s.set);
  return (
    <div className="mini-radio">
      <span className={`voyant${r.allumee ? " on" : ""}`} />
      <button className="mini-infos" onClick={() => set({ panneau: "radio" })}>
        <b>{r.allumee ? r.titre : "Palma Motel Radio"}</b>
        <small>{r.allumee ? r.artiste : config.radio[programmeDe(config)].nom}</small>
      </button>
      <button className="mini-bouton" onClick={() => (r.allumee ? eteindre() : allumer(programmeDe(config)))} aria-label={r.allumee ? "Couper la radio" : "Allumer la radio"}>
        {r.allumee ? "❚❚" : "▶"}
      </button>
    </div>
  );
}
