import { useEffect, useMemo, useState } from "react";
import { pile } from "../polices";
import { urlObjet } from "./objets";
import { useRadio, allumer, eteindre, volume } from "../radio/lecteur";
import { useEtat } from "../etat";
import { programmeDe } from "../donnees";
import type { ElementScene } from "../types";

/* ------------------------------------------------------------------ */
/** PALMA MOTEL TELEVISION : clips (muets) et photos en boucle, ou le logo seul. */
export function Tele({ e }: { e: ElementScene }) {
  const [logo, setLogo] = useState(!!e.logoSeul);
  const [i, setI] = useState(0);
  const medias = e.medias ?? [];
  const m = medias.length ? medias[i % medias.length] : null;
  useEffect(() => setLogo(!!e.logoSeul), [e.logoSeul]);
  useEffect(() => {
    if (!m || m.type !== "image" || medias.length < 2) return;
    const t = setTimeout(() => setI((n) => n + 1), 6000);
    return () => clearTimeout(t);
  }, [i, m?.url, medias.length]);
  const c = e.couleur || "#d15375";
  return (
    <div className="tele">
      <div className="ecran">
        {logo ? (
          <div className="tele-logo" style={{ background: useEtat.getState().config.fond || "#e4cdcd" }}>
            <img src={urlObjet("palmier-logo", c)} alt="" />
            <span style={{ color: c, fontFamily: pile("Yellowtail") }}>PalmaMotel</span>
          </div>
        ) : m ? (
          m.type === "video"
            ? <video key={m.url} src={m.url} autoPlay muted playsInline loop={medias.length < 2} onEnded={() => setI((n) => n + 1)} />
            : <img key={m.url} src={m.url} alt="" className="fondu" />
        ) : <CielPalmes />}
        <div className="grain" />
      </div>
      <button className="tele-camera" onClick={(ev) => { ev.stopPropagation(); setLogo(!logo); }} aria-label={logo ? "Revenir aux clips" : "Afficher le logo seul"}>
        <svg viewBox="0 0 24 16" fill="none" stroke={c} strokeWidth="1.6"><rect x="1" y="2" width="15" height="12" rx="2" /><path d="M16 6.5 23 3v10l-7-3.5" strokeLinejoin="round" /></svg>
      </button>
      <div className="tele-etiquette" style={{ fontFamily: pile(e.police || "Michroma", "sans-serif") }}>{e.texte}</div>
    </div>
  );
}

/** En attendant les clips de la marque : ciel bleu et palmes qui bougent dans le vent (dessinés). */
function CielPalmes() {
  const palmes = useMemo(() => {
    const frond = (x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, n: number, long: number) => {
      const pts: string[] = [`M${x0} ${y0} Q${cx} ${cy} ${x1} ${y1}`];
      for (let k = 1; k < n; k++) {
        const t = k / n;
        const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1;
        const y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1;
        const dx = 2 * (1 - t) * (cx - x0) + 2 * t * (x1 - cx), dy = 2 * (1 - t) * (cy - y0) + 2 * t * (y1 - cy);
        const lg = Math.hypot(dx, dy) || 1, nx = -dy / lg, ny = dx / lg;
        const L = long * Math.sin(Math.PI * (0.15 + t * 0.85)) + 4;
        pts.push(`M${x.toFixed(1)} ${y.toFixed(1)} l${(nx * L + dx / lg * L * 0.5).toFixed(1)} ${(ny * L + dy / lg * L * 0.5 + L * 0.35).toFixed(1)}`);
        pts.push(`M${x.toFixed(1)} ${y.toFixed(1)} l${(-nx * L + dx / lg * L * 0.5).toFixed(1)} ${(-ny * L + dy / lg * L * 0.5 + L * 0.35).toFixed(1)}`);
      }
      return pts.join(" ");
    };
    return [
      { d: frond(-10, -10, 60, 30, 120, 150, 26, 26), o: "0 0", w: 2.4, cl: "a" },
      { d: frond(-20, 40, 40, 70, 70, 190, 20, 22), o: "0 40px", w: 2.2, cl: "b" },
      { d: frond(330, 140, 260, 110, 200, 160, 18, 18), o: "330px 140px", w: 2, cl: "c" },
      { d: frond(340, 200, 290, 160, 230, 230, 16, 16), o: "340px 200px", w: 1.8, cl: "b" },
    ];
  }, []);
  return (
    <svg className="ciel-palmes" viewBox="0 0 320 240" preserveAspectRatio="xMidYMid slice">
      <defs><linearGradient id="ciel-tv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fc4f0" /><stop offset="1" stop-color="#c9dcf4" /></linearGradient></defs>
      <rect width="320" height="240" fill="url(#ciel-tv)" />
      {palmes.map((p, k) => (
        <path key={k} d={p.d} className={`palme ${p.cl}`} style={{ transformOrigin: p.o }} fill="none" stroke={k > 1 ? "#4f6b5e" : "#2f4a43"} strokeWidth={p.w} strokeLinecap="round" />
      ))}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/** Bouton encadré aux lettres « bombées » (les lettres du centre sont plus hautes). */
export function Bouton({ e }: { e: ElementScene }) {
  const lettres = [...(e.texte ?? "")];
  const nb = lettres.length;
  return (
    <div className={`bouton-deco${e.cadre ? " cadre" : ""}`} style={{ color: e.couleur, borderColor: e.couleur }}>
      <span className="lettres" style={{ fontFamily: pile(e.police, "Impact, sans-serif"), fontSize: `${e.taille ?? 30}cqw` }}>
        {lettres.map((l, k) => {
          const d = nb > 1 ? (k / (nb - 1)) * 2 - 1 : 0;
          // Effet bombé : les lettres du centre sont plus larges (vraie place) et plus hautes.
          const sx = e.gonfle ? 1 + 0.3 * (1 - d * d) : 1, sy = e.gonfle ? 1 + 0.6 * (1 - d * d) : 1;
          return <span key={k} style={{ fontSize: `${sx}em`, transform: `scaleY(${sy / sx})` }}>{l}</span>;
        })}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/** Lecteur : palmier-radio (ouvre les chaînes), lecture, son coupé. */
export function Lecteur({ e }: { e: ElementScene }) {
  const r = useRadio();
  const config = useEtat((s) => s.config);
  const set = useEtat((s) => s.set);
  const [avant, setAvant] = useState(0.8);
  const c = e.couleur || "#d15375";
  const muet = r.volume === 0;
  const stop = (f: () => void) => (ev: React.MouseEvent) => { ev.stopPropagation(); if (!useEtat.getState().edition) f(); };
  return (
    <div className={`lecteur${e.cadre ? " cadre" : ""}`} style={{ borderColor: c }}>
      <button className="lecteur-palmier" onClick={stop(() => set({ panneau: "radio" }))} aria-label="Les chaînes de Palma Motel Radio">
        <img src={urlObjet("palmier-ondes", c)} alt="" className={r.allumee ? "vibre" : ""} />
      </button>
      <button className="lecteur-play" onClick={stop(() => (r.allumee ? eteindre() : allumer(programmeDe(config))))} aria-label={r.allumee ? "Pause" : "Lancer la radio"}>
        <svg viewBox="0 0 40 44">{r.allumee ? <g fill={c}><rect x="6" y="4" width="10" height="36" rx="2" /><rect x="24" y="4" width="10" height="36" rx="2" /></g> : <path d="M4 2 L38 22 L4 42 Z" fill={c} />}</svg>
      </button>
      <button className="lecteur-son" onClick={stop(() => { if (muet) volume(avant || 0.8); else { setAvant(r.volume); volume(0); } })} aria-label={muet ? "Remettre le son" : "Couper le son"}>
        <svg viewBox="0 0 40 32" fill="none" stroke={c} strokeWidth="2" strokeLinejoin="round">
          <path d="M3 11h7l9-7v24l-9-7H3z" />
          {muet ? <path d="M26 11l8 10M34 11l-8 10" strokeLinecap="round" /> : <path d="M25 10q5 6 0 12M29 6q9 10 0 20" strokeLinecap="round" />}
        </svg>
      </button>
      {r.allumee && <div className="lecteur-titre" style={{ color: c }}>{r.titre}</div>}
    </div>
  );
}
