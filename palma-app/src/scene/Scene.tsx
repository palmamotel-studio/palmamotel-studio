import { useEffect, useMemo, useState } from "react";
import { useEtat } from "../etat";
import { programmeDe } from "../donnees";
import { pile } from "../polices";
import { urlObjet, dessinObjet } from "./objets";
import { Eau } from "./Eau";
import { Tele, Bouton, Lecteur } from "./Modules";
import type { ElementScene } from "../types";

/** Ciel étoilé : quelques centaines de points fixes (générés une fois). */
function useEtoiles() {
  return useMemo(() => {
    let graine = 11;
    const a = () => ((graine = (graine * 16807) % 2147483647) / 2147483647);
    return Array.from({ length: 140 }, () => `${(a() * 100).toFixed(2)}vw ${(a() * 55).toFixed(2)}vh 0 ${a() < 0.12 ? 1.2 : 0.4}px rgba(255,255,255,${(0.35 + a() * 0.65).toFixed(2)})`).join(",");
  }, []);
}

export function Scene() {
  const { config, programmeForce, format, edition, set } = useEtat();
  const [maintenant, setMaintenant] = useState(new Date());
  useEffect(() => { const i = setInterval(() => setMaintenant(new Date()), 60_000); return () => clearInterval(i); }, []);
  const prog = programmeForce ?? programmeDe(config, maintenant);
  const amb = config.ambiances[prog];
  const etoiles = useEtoiles();
  const elements = [...config.elements].filter((e) => e.visible !== false).sort((a, b) => a.z - b.z);

  return (
    <div className={`scene${edition ? " en-edition" : ""}`} style={{ background: config.fond || `linear-gradient(180deg, ${amb.cielHaut} 0%, ${amb.cielBas} 58%, #0b0d1c 58.2%)` }}>
      {!config.fond && <div className="etoiles" style={{ boxShadow: etoiles, opacity: amb.etoiles }} />}
      {!config.fond && <div className="sol" style={{ background: `linear-gradient(180deg, #23233a 0%, #121324 100%)` }} />}
      {elements.map((e) => <ElementVue key={e.id} e={e} format={format} amb={amb} onOuvrir={() => !edition && e.action && set({ panneau: e.action })} />)}
    </div>
  );
}

function ElementVue({ e, format, amb, onOuvrir }: { e: ElementScene; format: "mobile" | "large"; amb: { eauClaire: string; eauProfonde: string; lumiere: string }; onOuvrir: () => void }) {
  const p = e[format];
  const style: React.CSSProperties = {
    left: `${p.x}%`,
    top: `${p.y}%`,
    width: `${p.l}cqw`,
    height: p.h !== undefined ? `${p.h}cqh` : undefined,
    transform: `translate(-50%, -50%) rotate(${p.r}deg)`,
    zIndex: e.z,
    opacity: e.opacite ?? 1,
  };
  const actif = !!e.action;
  const props = {
    className: `el el-${e.type}${actif ? " actif" : ""}${e.flotte ? " flotte" : ""}`,
    style,
    "data-id": e.id,
    onClick: onOuvrir,
    role: actif ? "button" : undefined,
    tabIndex: actif ? 0 : undefined,
    "aria-label": actif ? e.nom : undefined,
    onKeyDown: (k: React.KeyboardEvent) => { if (actif && (k.key === "Enter" || k.key === " ")) { k.preventDefault(); onOuvrir(); } },
  };

  if (e.type === "piscine") {
    return (
      <div {...props}>
        <div className="piscine" style={{ boxShadow: `0 0 6cqw ${amb.lumiere}55, inset 0 0 3cqw #0008` }}>
          {e.image ? <img src={e.image} alt="" draggable={false} /> : <Eau claire={amb.eauClaire} profonde={amb.eauProfonde} lumiere={amb.lumiere} />}
        </div>
      </div>
    );
  }
  if (e.type === "tele") return <div {...props} onClick={undefined} role={undefined} tabIndex={undefined}><Tele e={e} /></div>;
  if (e.type === "lecteur") return <div {...props} onClick={undefined} role={undefined} tabIndex={undefined}><Lecteur e={e} /></div>;
  if (e.type === "bouton") return <div {...props}><Bouton e={e} /></div>;
  if (e.type === "texte" || e.type === "neon") {
    const c = e.couleur || "#ffffff";
    return (
      <div {...props}>
        <div
          className={`texte${e.type === "neon" ? " neon" : ""}${e.clignote ? " clignote" : ""}`}
          style={{
            fontFamily: pile(e.police),
            // Taille réglée sur téléphone ; sur grand écran, elle suit la largeur du bloc.
            fontSize: `${(e.taille ?? 5) * (format === "large" ? e.large.l / (e.mobile.l || 1) : 1)}cqw`,
            color: e.type === "neon" ? "#fff6fa" : c,
            textShadow: e.type === "neon" ? `0 0 .06em #fff, 0 0 .18em ${c}, 0 0 .45em ${c}, 0 0 .9em ${c}` : undefined,
          }}
        >{e.texte}</div>
      </div>
    );
  }
  const src = e.image || (e.objet ? urlObjet(e.objet, e.couleur) : "");
  const ratio = !e.image && e.objet ? dessinObjet(e.objet).ratio : undefined;
  return (
    <div {...props}>
      {src && <img src={src} alt={actif ? "" : e.nom} draggable={false} style={ratio && p.h === undefined ? { aspectRatio: `1 / ${ratio}` } : undefined} />}
    </div>
  );
}
