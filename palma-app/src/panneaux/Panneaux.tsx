import { useEffect, useState } from "react";
import { useEtat } from "../etat";
import { inscrire, programmeDe } from "../donnees";
import { pile } from "../polices";
import { useRadio, allumer, eteindre, suivante, volume } from "../radio/lecteur";
import { PROGRAMMES, type Programme } from "../types";
import { BANQUE } from "../banque";
import { urlObjet } from "../scene/objets";

/** Fenêtre qui s'ouvre quand on touche un objet de la scène. */
export function Panneaux() {
  const { panneau, set, config } = useEtat();
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") set({ panneau: null }); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  if (!panneau) return null;
  const titres: Record<string, string> = {
    radio: "Palma Motel Radio", cle: config.textes.cleTitre, carte: config.textes.carteTitre,
    reception: config.textes.receptionTitre, chambre: config.textes.chambreTitre, neon: config.textes.neonTitre,
    shop: config.textes.shopTitre, post: config.textes.postTitre, inscription: config.textes.inscriptionTitre,
  };
  return (
    <div className="voile" onClick={() => set({ panneau: null })}>
      <section className="panneau" role="dialog" aria-modal="true" aria-label={titres[panneau]} onClick={(e) => e.stopPropagation()} style={{ fontFamily: pile(config.policeTexte, "system-ui, sans-serif") }}>
        <header>
          <img src={urlObjet("palmier-logo", config.accent)} alt="" className="sceau" />
          <h2 style={{ fontFamily: pile(config.policeTitres) }}>{titres[panneau]}</h2>
          <button className="fermer" onClick={() => set({ panneau: null })} aria-label="Fermer">×</button>
        </header>
        <div className="corps">
          {panneau === "radio" && <Radio />}
          {(panneau === "cle" || panneau === "carte") && <Inscription type={panneau} />}
          {panneau === "shop" && <Shop />}
          {panneau === "post" && <Post />}
          {panneau === "inscription" && <Inscription type="cle" />}
          {panneau === "reception" && <Reception />}
          {panneau === "chambre" && <Chambre />}
          {panneau === "neon" && <CompteARebours grand />}
        </div>
      </section>
    </div>
  );
}

function Radio() {
  const config = useEtat((s) => s.config);
  const r = useRadio();
  const auto = programmeDe(config);
  const actif: Programme = r.allumee ? r.programme : auto;
  return (
    <div className="radio">
      <div className="cadran">
        <span className={`voyant${r.allumee ? " on" : ""}`} />
        <div>
          <div className="titre">{r.allumee ? r.titre : "Radio éteinte"}</div>
          <div className="artiste">{r.allumee ? r.artiste : `En ce moment : ${config.radio[auto].nom}`}</div>
        </div>
      </div>
      <div className="programmes" role="group" aria-label="Programme">
        {PROGRAMMES.map((p) => (
          <button key={p} aria-pressed={actif === p} onClick={() => allumer(p)}>
            <b>{config.radio[p].nom}</b><small>dès {config.ambiances[p].debut} h</small>
          </button>
        ))}
      </div>
      <div className="commandes">
        <button className="gros" onClick={() => (r.allumee ? eteindre() : allumer(actif))}>{r.allumee ? "Éteindre" : "Allumer la radio"}</button>
        {r.allumee && config.radio[actif].pistes.length > 1 && <button onClick={suivante}>Morceau suivant</button>}
      </div>
      <label className="volume">Volume<input type="range" min={0} max={1} step={0.01} value={r.volume} onChange={(e) => volume(Number(e.target.value))} /></label>
      {!config.radio[actif].pistes.length && <p className="note">Démo générée en direct en attendant les morceaux de Palma Motel Radio. L'équipe ajoute la vraie musique dans le mode décor.</p>}
    </div>
  );
}

function Inscription({ type, texte, source, bouton, merci, prenomDemande }: { type: "cle" | "carte"; texte?: string; source?: string; bouton?: string; merci?: string; prenomDemande?: boolean }) {
  const t = useEtat((s) => s.config.textes);
  const [email, setEmail] = useState("");
  const [prenom, setPrenom] = useState("");
  const [etat, setEtat] = useState<"saisie" | "envoi" | "ok">("saisie");
  const [erreur, setErreur] = useState<string | null>(null);
  if (etat === "ok") {
    return (
      <div className="merci">
        <img src={urlObjet(type === "cle" ? "cle" : "carte")} alt="" style={{ width: type === "cle" ? 90 : 180 }} />
        <p>{merci ?? (type === "cle" ? `Check-in fait${prenom ? `, ${prenom}` : ""}. Bienvenue au Palma Motel Club : on vous écrit avant l'ouverture.` : "C'est noté. La prochaine carte postale arrive vendredi.")}</p>
      </div>
    );
  }
  return (
    <form className="formulaire" onSubmit={async (e) => {
      e.preventDefault(); setErreur(null); setEtat("envoi");
      const err = await inscrire(email, prenom, source ?? type);
      if (err) { setErreur(err); setEtat("saisie"); } else setEtat("ok");
    }}>
      {texte !== "" && <p>{texte ?? (type === "cle" ? t.cleTexte : t.carteTexte)}</p>}
      {(prenomDemande ?? type === "cle") && <label>Prénom<input id="prenom" value={prenom} onChange={(e) => setPrenom(e.target.value)} autoComplete="given-name" /></label>}
      <label>E-mail<input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" inputMode="email" /></label>
      {erreur && <p className="erreur">{erreur}</p>}
      <button className="gros" disabled={etat === "envoi"}>{etat === "envoi" ? "Un instant…" : bouton ?? (type === "cle" ? "Faire mon check-in" : "Recevoir la newsletter")}</button>
      {!source?.startsWith("soiree") && <p className="note">Votre adresse sert uniquement aux nouvelles du motel. Désinscription en un clic.</p>}
    </form>
  );
}

export function CompteARebours({ grand = false }: { grand?: boolean }) {
  const lancement = useEtat((s) => s.config.lancement);
  const [, tic] = useState(0);
  useEffect(() => { const i = setInterval(() => tic((n) => n + 1), 1000); return () => clearInterval(i); }, []);
  const ms = Math.max(0, new Date(lancement).getTime() - Date.now());
  const j = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60;
  const date = new Date(lancement).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  return (
    <div className={`rebours${grand ? " grand" : ""}`}>
      <div className="chiffres" aria-label={`${j} jours, ${h} heures, ${m} minutes avant l'ouverture`}>
        {[[j, "jours"], [h, "heures"], [m, "min"], [s, "s"]].map(([v, l]) => <div key={l as string}><b>{String(v).padStart(2, "0")}</b><small>{l}</small></div>)}
      </div>
      <p>{ms ? `Ouverture du shop le ${date}.` : "Le shop est ouvert."}</p>
    </div>
  );
}

function Post() {
  const t = useEtat((s) => s.config.textes);
  const soirees = useEtat((s) => s.config.soirees);
  const [onglet, setOnglet] = useState<"news" | "magazine" | "soirees">("news");
  const [soiree, setSoiree] = useState<string | null>(null);
  return (
    <div className="post">
      <div className="programmes" role="tablist">
        {([["news", t.newsletterTitre], ["magazine", t.magazineTitre], ["soirees", t.soireesTitre]] as const).map(([k, l]) => (
          <button key={k} role="tab" aria-pressed={onglet === k} onClick={() => { setOnglet(k); setSoiree(null); }}><b>{l}</b></button>
        ))}
      </div>
      {onglet === "news" && <Inscription key="news" type="carte" texte={t.postTexte} />}
      {onglet === "magazine" && <Inscription key="mag" type="carte" source="magazine" texte={t.magazineTexte} prenomDemande bouton="Réserver mon exemplaire" merci="Exemplaire réservé. On vous écrit avant l'impression, avec le prix et la livraison." />}
      {onglet === "soirees" && !soiree && (
        <div className="pile">
          <p>{t.soireesTexte}</p>
          {soirees.length === 0 && <p className="note">Pas de soirée annoncée pour l'instant. Inscrivez-vous à la newsletter pour être prévenu.</p>}
          {soirees.map((s) => (
            <article key={s.id} className="soiree">
              <small>{s.date ? new Date(s.date).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "Date à venir"} · {s.lieu}</small>
              <h3>{s.titre}</h3>
              <p>{s.texte}</p>
              <button className="gros" onClick={() => setSoiree(s.id)}>Demander une invitation</button>
            </article>
          ))}
        </div>
      )}
      {onglet === "soirees" && soiree && <Inscription key={soiree} type="carte" source={`soiree:${soiree}`} texte={`Invitation : ${soirees.find((s) => s.id === soiree)?.titre ?? ""}`} prenomDemande bouton="Envoyer ma demande" merci="Demande reçue. Si une place se libère pour vous, l'invitation arrive par e-mail." />}
    </div>
  );
}

function Shop() {
  const t = useEtat((s) => s.config.textes);
  const set = useEtat((s) => s.set);
  return (
    <div className="reception">
      <p>{t.shopTexte}</p>
      <CompteARebours />
      <button className="gros" onClick={() => set({ panneau: "cle" })}>Entrer au Palma Motel Club</button>
    </div>
  );
}

function Reception() {
  const t = useEtat((s) => s.config.textes);
  const set = useEtat((s) => s.set);
  return (
    <div className="reception">
      <p>{t.receptionTexte}</p>
      <CompteARebours />
      <button className="gros" onClick={() => set({ panneau: "cle" })}>Réserver ma clé de chambre</button>
    </div>
  );
}

function Chambre() {
  const t = useEtat((s) => s.config.textes);
  return (
    <div className="chambre">
      {t.chambreTexte.split("\n").filter(Boolean).map((p, i) => <p key={i}>{p}</p>)}
      <h3>Sur la route</h3>
      <div className="album">
        {BANQUE.map((b) => (
          <figure key={b.fichier}>
            <img src={b.url} alt={b.nom} loading="lazy" />
            <figcaption>{b.nom}</figcaption>
          </figure>
        ))}
      </div>
      <p className="note">Photos : John Margolies, Library of Congress (domaine public).</p>
    </div>
  );
}
