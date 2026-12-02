import { useEffect, useRef, useState } from "react";
import { useEtat } from "../etat";
import { publierConfig, envoyerFichier, supabase, MEMBRES, connexion } from "../donnees";
import { POLICES_GOOGLE, chargerPolices } from "../polices";
import { BANQUE } from "../banque";
import { PROGRAMMES, type Media, type Action, type ElementScene, type Objet, type Pose, type Programme, type Textes } from "../types";
import { configurerRadio } from "../radio/lecteur";

const OBJETS: [Objet, string][] = [["palmier-logo", "Palmier du logo"], ["palmier-ondes", "Palmier radio"], ["palmier", "Palmier"], ["palmier-argent", "Palmier argent"], ["batiment", "Façade du motel"], ["radio", "Radio"], ["cle", "Clé"], ["carte", "Carte postale"], ["porte", "Porte"], ["reception", "Panneau réception"], ["transat", "Transat"], ["cocktail", "Cocktail"], ["lune", "Lune"]];
const ACTIONS: [Action | "", string][] = [["", "Rien"], ["inscription", "Check-in (inscription au club)"], ["shop", "Shop"], ["post", "Post (newsletter)"], ["radio", "La radio (chaînes)"], ["cle", "Clé de chambre (liste d'attente)"], ["carte", "Carte postale (newsletter)"], ["reception", "Réception (boutique)"], ["chambre", "La chambre (univers)"], ["neon", "Compte à rebours"]];
const nouvelId = () => "e" + Math.random().toString(36).slice(2, 9);

/** Bouton discret d'accès au mode décor (connexion de l'équipe). */
export function AccesEquipe() {
  const { edition, set } = useEtat();
  const [ouvert, setOuvert] = useState(false);
  const [email, setEmail] = useState("");
  const [mdp, setMdp] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [lienEnvoye, setLienEnvoye] = useState(false);
  if (edition) return null;
  async function envoyerLien() {
    setErreur(null);
    const e = email.trim().toLowerCase();
    if (!MEMBRES.includes(e)) { setErreur("Cette adresse n'a pas accès au mode décor."); return; }
    const { error } = await supabase.auth.signInWithOtp({ email: e, options: { emailRedirectTo: location.origin + location.pathname, shouldCreateUser: true } });
    if (error) setErreur(/rate|security/i.test(error.message) ? "Trop de liens envoyés. Réessaie dans une heure." : `Envoi impossible : ${error.message}`);
    else setLienEnvoye(true);
  }
  async function entrer() {
    const { data } = await supabase.auth.getSession();
    if (data.session && MEMBRES.includes(data.session.user.email ?? "")) { set({ edition: true, panneau: null }); return; }
    setOuvert(true);
  }
  return (
    <>
      <button className="acces-equipe" onClick={entrer} aria-label="Mode décor (équipe)">✎</button>
      {ouvert && (
        <div className="voile" onClick={() => setOuvert(false)}>
          <form className="panneau petit" onClick={(e) => e.stopPropagation()} onSubmit={async (e) => {
            e.preventDefault(); setErreur(null);
            const err = await connexion(email, mdp);
            if (err) setErreur(err); else { setOuvert(false); set({ edition: true, panneau: null }); }
          }}>
            <header><h2>Mode décor</h2><button type="button" className="fermer" onClick={() => setOuvert(false)} aria-label="Fermer">×</button></header>
            <div className="corps formulaire">
              <p>Réservé à l'équipe (michel, martin, palma.motel.corp). Même e-mail et mot de passe que le studio de mock-ups.</p>
              <label>E-mail<input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
              <label>Mot de passe<input type="password" autoComplete="current-password" value={mdp} onChange={(e) => setMdp(e.target.value)} /></label>
              {erreur && <p className="erreur">{erreur}</p>}
              <button className="gros">Entrer</button>
              {lienEnvoye
                ? <p className="note">Lien envoyé à {email}. Ouvre-le sur cet appareil, puis touche de nouveau ✎.</p>
                : <button type="button" className="lien" onClick={envoyerLien}>Première fois ou mot de passe oublié ? Recevoir un lien de connexion par e-mail</button>}
            </div>
          </form>
        </div>
      )}
    </>
  );
}

/** Le mode décor : poignées sur la scène + barre d'outils + inspecteur. */
export function Editeur() {
  const { edition, config, format, selection, set, modifier, annuler, retablir, passe, futur, modifie, programmeForce, marquerPublie } = useEtat();
  const [message, setMessage] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);
  const [onglet, setOnglet] = useState<"element" | "ambiances" | "textes" | "polices" | "radio">("element");
  const glisse = useRef<{ mode: "deplacer" | "taille" | "rotation"; id: string; depart: { x: number; y: number }; pose: Pose; rect: DOMRect; taille?: number } | null>(null);
  const [, redessiner] = useState(0);
  const [replie, setReplie] = useState(false);

  useEffect(() => { chargerPolices(config); configurerRadio(config); }, [config]);
  useEffect(() => {
    if (!edition) return;
    // Sélection et déplacement directement sur la scène.
    const scene = document.querySelector(".scene") as HTMLElement | null;
    if (!scene) return;
    const bas = (e: PointerEvent) => {
      const cible = (e.target as HTMLElement).closest("[data-id]") as HTMLElement | null;
      if (!cible) { set({ selection: null }); return; }
      const id = cible.dataset.id!;
      const el = useEtat.getState().config.elements.find((x) => x.id === id)!;
      set({ selection: id });
      setOnglet("element");
      glisse.current = { mode: "deplacer", id, depart: { x: e.clientX, y: e.clientY }, pose: { ...el[useEtat.getState().format] }, rect: scene.getBoundingClientRect() };
      e.preventDefault();
    };
    scene.addEventListener("pointerdown", bas);
    const bouge = (e: PointerEvent) => {
      const g = glisse.current;
      if (!g) return;
      const f = useEtat.getState().format;
      const dx = ((e.clientX - g.depart.x) / g.rect.width) * 100, dy = ((e.clientY - g.depart.y) / g.rect.height) * 100;
      modifier((c) => {
        const el = c.elements.find((x) => x.id === g.id);
        if (!el) return;
        const p = el[f];
        if (g.mode === "deplacer") {
          let x = g.pose.x + dx; const y = g.pose.y + dy;
          if (Math.abs(x - 50) < 0.8) x = 50; // aimant au centre
          p.x = Math.round(x * 10) / 10; p.y = Math.round(y * 10) / 10;
        } else if (g.mode === "taille") {
          const cx = g.rect.left + (g.pose.x / 100) * g.rect.width, cy = g.rect.top + (g.pose.y / 100) * g.rect.height;
          const d0 = Math.hypot(g.depart.x - cx, g.depart.y - cy) || 1, d1 = Math.hypot(e.clientX - cx, e.clientY - cy);
          const k = d1 / d0;
          p.l = Math.max(1, Math.round(g.pose.l * k * 10) / 10);
          if (g.pose.h !== undefined) p.h = Math.max(1, Math.round(g.pose.h * k * 10) / 10);
          if ((el.type === "texte" || el.type === "neon") && g.taille && f === "mobile") el.taille = Math.max(0.5, Math.round(g.taille * k * 10) / 10);
        } else {
          const cx = g.rect.left + (g.pose.x / 100) * g.rect.width, cy = g.rect.top + (g.pose.y / 100) * g.rect.height;
          let a = (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI + 90;
          a = Math.round(a);
          if (Math.abs(a) < 3) a = 0;
          p.r = a;
        }
      }, "glisse-" + g.id + g.mode);
      redessiner((n) => n + 1);
    };
    const fin = () => { glisse.current = null; };
    window.addEventListener("pointermove", bouge);
    window.addEventListener("pointerup", fin);
    return () => { scene.removeEventListener("pointerdown", bas); window.removeEventListener("pointermove", bouge); window.removeEventListener("pointerup", fin); };
  }, [edition]);

  if (!edition) return null;
  const el = config.elements.find((e) => e.id === selection) || null;
  const toast = (m: string) => { setMessage(m); setTimeout(() => setMessage(null), 3500); };
  const majEl = (f: (e: ElementScene) => void, g?: string) => modifier((c) => { const e = c.elements.find((x) => x.id === selection); if (e) f(e); }, g);

  function ajouter(base: Partial<ElementScene>) {
    const e: ElementScene = {
      id: nouvelId(), nom: "Nouvel élément", type: "objet", z: Math.max(0, ...config.elements.map((x) => x.z)) + 1, visible: true,
      mobile: { x: 50, y: 50, l: 30, r: 0 }, large: { x: 50, y: 50, l: 12, r: 0 }, ...base,
    } as ElementScene;
    modifier((c) => { c.elements.push(e); });
    set({ selection: e.id });
    setOnglet("element");
  }

  async function importer(f: File, dossier: "images" | "polices" | "musique") {
    setEnvoi(true);
    try { return await envoyerFichier(f, dossier); }
    catch (e: any) { toast(e?.message || "Envoi impossible."); return null; }
    finally { setEnvoi(false); }
  }

  async function publier() {
    setEnvoi(true);
    const err = await publierConfig(config);
    setEnvoi(false);
    if (err) toast(err); else { marquerPublie(); toast("Publié : l'appli de tout le monde est à jour."); }
  }

  // Poignées autour de l'élément sélectionné.
  const scene = document.querySelector(".scene") as HTMLElement | null;
  const noeud = el && scene ? (scene.querySelector(`[data-id="${el.id}"]`) as HTMLElement | null) : null;
  const r = noeud?.getBoundingClientRect();
  const poignee = (mode: "taille" | "rotation") => (e: React.PointerEvent) => {
    e.stopPropagation(); e.preventDefault();
    if (!el || !scene) return;
    glisse.current = { mode, id: el.id, depart: { x: e.clientX, y: e.clientY }, pose: { ...el[format] }, rect: scene.getBoundingClientRect(), taille: el.taille };
  };

  return (
    <>
      {el && r && (
        <div className="cadre-selection" style={{ left: r.left, top: r.top, width: r.width, height: r.height }}>
          <span className="poignee taille" onPointerDown={poignee("taille")} aria-label="Agrandir ou réduire" />
          <span className="poignee rotation" onPointerDown={poignee("rotation")} aria-label="Tourner" />
        </div>
      )}

      <div className="barre-decor">
        <b>Mode décor</b>
        <div className="seg" role="group" aria-label="Format">
          <button aria-pressed={format === "mobile"} onClick={() => set({ format: "mobile" })}>Téléphone</button>
          <button aria-pressed={format === "large"} onClick={() => set({ format: "large" })}>Grand écran</button>
        </div>
        <select aria-label="Moment de la nuit" value={programmeForce ?? ""} onChange={(e) => set({ programmeForce: (e.target.value || null) as Programme | null })}>
          <option value="">Selon l'heure</option>
          {PROGRAMMES.map((p) => <option key={p} value={p}>{config.ambiances[p].nom}</option>)}
        </select>
        <button onClick={annuler} disabled={!passe.length}>↶</button>
        <button onClick={retablir} disabled={!futur.length}>↷</button>
        <button className="primaire" onClick={publier} disabled={envoi || !modifie}>{envoi ? "…" : modifie ? "Publier" : "Publié"}</button>
        <button onClick={() => set({ edition: false, selection: null, programmeForce: null })}>Quitter</button>
      </div>

      <aside className={`inspecteur${replie ? " replie" : ""}`}>
        <nav className="onglets">
          {([["element", el ? "Élément" : "Ajouter"], ["ambiances", "Ambiances"], ["textes", "Textes"], ["polices", "Polices"], ["radio", "Radio"]] as const).map(([k, l]) => (
            <button key={k} aria-pressed={onglet === k && !replie} onClick={() => { setOnglet(k); setReplie(false); }}>{l}</button>
          ))}
          <button className="replier" onClick={() => setReplie(!replie)} aria-label={replie ? "Déplier les réglages" : "Replier les réglages"}>{replie ? "▴" : "▾"}</button>
        </nav>
        <div className="contenu-inspecteur">
          {onglet === "element" && !el && (
            <div className="pile">
              <p className="note">Touche un élément de la scène pour le modifier, ou ajoute-en un :</p>
              <div className="grille-ajout">
                <button onClick={() => ajouter({ nom: "Télé", type: "tele", texte: "PALMA MOTEL TELEVISION", couleur: config.accent, medias: [], mobile: { x: 50, y: 50, l: 82, h: 30, r: 0 }, large: { x: 50, y: 50, l: 25, h: 30, r: 0 } })}>Télé</button>
                <button onClick={() => ajouter({ nom: "Bouton", type: "bouton", texte: "NEW", police: "Anton", couleur: config.accent, taille: 30, gonfle: true, cadre: true, mobile: { x: 50, y: 50, l: 31, h: 14, r: 0 }, large: { x: 50, y: 50, l: 9.3, h: 14, r: 0 } })}>Bouton</button>
                <button onClick={() => ajouter({ nom: "Lecteur radio", type: "lecteur", couleur: config.accent, cadre: true, mobile: { x: 50, y: 50, l: 74, h: 17, r: 0 }, large: { x: 50, y: 50, l: 22, h: 17, r: 0 } })}>Lecteur radio</button>
                <button onClick={() => ajouter({ nom: "Texte", type: "texte", texte: "Votre texte", police: config.policeTitres, couleur: "#ffffff", taille: 6, mobile: { x: 50, y: 50, l: 80, r: 0 }, large: { x: 50, y: 50, l: 40, r: 0 } })}>Texte</button>
                <button onClick={() => ajouter({ nom: "Néon", type: "neon", texte: "OPEN", police: "Monoton", couleur: "#ff5c8a", taille: 8, mobile: { x: 50, y: 50, l: 70, r: 0 }, large: { x: 50, y: 50, l: 30, r: 0 } })}>Néon</button>
                {OBJETS.map(([o, n]) => <button key={o} onClick={() => ajouter({ nom: n, type: "objet", objet: o })}>{n}</button>)}
                <label className="bouton-fichier">Importer une image<input type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; const u = await importer(f, "images"); if (u) ajouter({ nom: f.name.replace(/\.[^.]+$/, ""), type: "image", image: u }); }} /></label>
              </div>
              <h4>Banque d'images</h4>
              <div className="grille-banque">
                {BANQUE.map((b) => <button key={b.fichier} onClick={() => ajouter({ nom: b.nom, type: "image", image: b.url, mobile: { x: 50, y: 50, l: 60, r: -4 }, large: { x: 50, y: 50, l: 18, r: -4 } })}><img src={b.url} alt={b.nom} loading="lazy" /></button>)}
              </div>
            </div>
          )}

          {onglet === "element" && el && (
            <div className="pile">
              <label>Nom<input value={el.nom} onChange={(e) => majEl((x) => { x.nom = e.target.value; }, "nom")} /></label>
              {(el.type === "texte" || el.type === "neon" || el.type === "bouton" || el.type === "tele") && (
                <>
                  <label>Texte<input value={el.texte ?? ""} onChange={(e) => majEl((x) => { x.texte = e.target.value; }, "texte")} /></label>
                  <label>Police<select value={el.police ?? ""} onChange={(e) => majEl((x) => { x.police = e.target.value; })}>
                    {[...config.polices.map((p) => p.nom), ...POLICES_GOOGLE].map((p) => <option key={p}>{p}</option>)}
                  </select></label>
                  <label>Taille du texte ({el.taille ?? 5})<input type="range" min={1} max={el.type === "bouton" ? 60 : 25} step={0.1} value={el.taille ?? 5} onChange={(e) => majEl((x) => { x.taille = Number(e.target.value); }, "taille")} /></label>
                </>
              )}
              {el.type !== "piscine" && <label>Couleur<input type="color" value={el.couleur ?? "#ffffff"} onChange={(e) => majEl((x) => { x.couleur = e.target.value; }, "couleur")} /></label>}
              {(el.type === "objet" || el.type === "image" || el.type === "piscine") && (
                <div className="pile">
                  <span className="etiquette">Image</span>
                  <div className="rangee">
                    <label className="bouton-fichier">Importer<input type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; const u = await importer(f, "images"); if (u) majEl((x) => { x.image = u; if (x.type === "objet") x.type = "image"; }); }} /></label>
                    {el.image && <button onClick={() => majEl((x) => { x.image = undefined; if (x.objet) x.type = "objet"; })}>{el.objet ? "Remettre le dessin" : el.type === "piscine" ? "Remettre l'eau animée" : "Retirer"}</button>}
                  </div>
                  <details><summary>Prendre dans la banque d'images</summary>
                    <div className="grille-banque">{BANQUE.map((b) => <button key={b.fichier} onClick={() => majEl((x) => { x.image = b.url; if (x.type === "objet") x.type = "image"; })}><img src={b.url} alt={b.nom} loading="lazy" /></button>)}</div>
                  </details>
                </div>
              )}
              {el.type === "tele" && (
                <div className="pile">
                  <span className="etiquette">Clips et photos (en boucle, sans son)</span>
                  {(el.medias ?? []).map((m, i) => (
                    <div key={m.url + i} className="rangee media">
                      {m.type === "video" ? <video src={m.url} muted /> : <img src={m.url} alt="" />}
                      <button disabled={i === 0} onClick={() => majEl((x) => { const l = x.medias!; [l[i - 1], l[i]] = [l[i], l[i - 1]]; })} aria-label="Avancer">↑</button>
                      <button onClick={() => majEl((x) => { x.medias!.splice(i, 1); })} aria-label="Retirer">×</button>
                    </div>
                  ))}
                  <label className="bouton-fichier">Importer des clips ou des photos<input type="file" accept="video/*,image/*" multiple hidden onChange={async (e) => {
                    const fs = [...(e.target.files || [])]; e.target.value = "";
                    for (const f of fs) { const u = await importer(f, "images"); if (u) { const m: Media = { type: f.type.startsWith("video") ? "video" : "image", url: u }; majEl((x) => { x.medias = [...(x.medias ?? []), m]; }); } }
                  }} /></label>
                  <details><summary>Ajouter une photo de la banque d'images</summary>
                    <div className="grille-banque">{BANQUE.map((b) => <button key={b.fichier} onClick={() => majEl((x) => { x.medias = [...(x.medias ?? []), { type: "image", url: b.url }]; })}><img src={b.url} alt={b.nom} loading="lazy" /></button>)}</div>
                  </details>
                  <p className="note">Sans clip, la télé montre le ciel et les palmes animés. MP4 (H.264) conseillé, quelques secondes, moins de 20 Mo.</p>
                </div>
              )}
              {el.type !== "tele" && el.type !== "lecteur" && <label>Quand on le touche<select value={el.action ?? ""} onChange={(e) => majEl((x) => { x.action = (e.target.value || null) as Action | null; })}>
                {ACTIONS.map(([a, l]) => <option key={a} value={a}>{l}</option>)}
              </select></label>}
              <div className="rangee">
                <label>X<input type="number" step={0.5} value={el[format].x} onChange={(e) => majEl((x) => { x[format].x = Number(e.target.value); }, "x")} /></label>
                <label>Y<input type="number" step={0.5} value={el[format].y} onChange={(e) => majEl((x) => { x[format].y = Number(e.target.value); }, "y")} /></label>
                <label>Largeur<input type="number" step={0.5} value={el[format].l} onChange={(e) => majEl((x) => { x[format].l = Number(e.target.value); }, "l")} /></label>
                <label>Rotation<input type="number" step={1} value={el[format].r} onChange={(e) => majEl((x) => { x[format].r = Number(e.target.value); }, "r")} /></label>
              </div>
              <label>Opacité ({Math.round((el.opacite ?? 1) * 100)} %)<input type="range" min={0.05} max={1} step={0.05} value={el.opacite ?? 1} onChange={(e) => majEl((x) => { x.opacite = Number(e.target.value); }, "op")} /></label>
              <div className="rangee">
                {el.type === "bouton" && <label className="case"><input type="checkbox" checked={!!el.gonfle} onChange={(e) => majEl((x) => { x.gonfle = e.target.checked; })} />Lettres bombées</label>}
                {(el.type === "bouton" || el.type === "lecteur") && <label className="case"><input type="checkbox" checked={!!el.cadre} onChange={(e) => majEl((x) => { x.cadre = e.target.checked; })} />Cadre</label>}
                {el.type === "tele" && <label className="case"><input type="checkbox" checked={!!el.logoSeul} onChange={(e) => majEl((x) => { x.logoSeul = e.target.checked; })} />Logo seul</label>}
                {el.type === "neon" && <label className="case"><input type="checkbox" checked={!!el.clignote} onChange={(e) => majEl((x) => { x.clignote = e.target.checked; })} />Grésille</label>}
                <label className="case"><input type="checkbox" checked={!!el.flotte} onChange={(e) => majEl((x) => { x.flotte = e.target.checked; })} />Bouge doucement</label>
              </div>
              <div className="rangee">
                <button onClick={() => majEl((x) => { x.z = Math.max(...config.elements.map((y) => y.z)) + 1; })}>Au premier plan</button>
                <button onClick={() => majEl((x) => { x.z = Math.min(...config.elements.map((y) => y.z)) - 1; })}>À l'arrière-plan</button>
              </div>
              <button onClick={() => majEl((x) => { x[format === "mobile" ? "large" : "mobile"] = { ...x[format] }; })}>Copier cette position sur l'autre format</button>
              <div className="rangee">
                <button onClick={() => { const c = { ...structuredClone(el), id: nouvelId(), nom: el.nom + " (copie)" }; c[format].x += 4; c[format].y += 4; modifier((cf) => { cf.elements.push(c); }); set({ selection: c.id }); }}>Dupliquer</button>
                <button className="danger" onClick={() => { modifier((c) => { c.elements = c.elements.filter((x) => x.id !== el.id); }); set({ selection: null }); }}>Supprimer</button>
              </div>
            </div>
          )}

          {onglet === "ambiances" && (
            <div className="pile">
              {PROGRAMMES.map((p) => {
                const a = config.ambiances[p];
                const m = (f: (x: typeof a) => void, g?: string) => modifier((c) => f(c.ambiances[p]), g);
                return (
                  <fieldset key={p}>
                    <legend><input value={a.nom} onChange={(e) => m((x) => { x.nom = e.target.value; }, "an" + p)} /></legend>
                    <label>Commence à<input type="number" min={0} max={23} value={a.debut} onChange={(e) => m((x) => { x.debut = Number(e.target.value); })} /> h</label>
                    <div className="rangee couleurs">
                      {([["cielHaut", "Ciel haut"], ["cielBas", "Horizon"], ["eauClaire", "Eau claire"], ["eauProfonde", "Eau profonde"], ["lumiere", "Lumière"]] as const).map(([k, l]) => (
                        <label key={k}>{l}<input type="color" value={a[k]} onChange={(e) => m((x) => { x[k] = e.target.value; }, k + p)} /></label>
                      ))}
                    </div>
                    <label>Étoiles<input type="range" min={0} max={1} step={0.05} value={a.etoiles} onChange={(e) => m((x) => { x.etoiles = Number(e.target.value); }, "et" + p)} /></label>
                    <button onClick={() => set({ programmeForce: p })}>Voir cette ambiance</button>
                  </fieldset>
                );
              })}
            </div>
          )}

          {onglet === "textes" && (
            <div className="pile">
              {(Object.keys(config.textes) as (keyof Textes)[]).map((k) => (
                <label key={k}>{({ chambreTitre: "Chambre : titre", chambreTexte: "Chambre : texte", cleTitre: "Clé : titre", cleTexte: "Clé : texte", carteTitre: "Carte postale : titre", carteTexte: "Carte postale : texte", receptionTitre: "Réception : titre", receptionTexte: "Réception : texte", neonTitre: "Compte à rebours : titre", shopTitre: "Shop : titre", shopTexte: "Shop : texte", postTitre: "Post : titre", postTexte: "Post : texte (newsletter)", inscriptionTitre: "Check-in : titre", newsletterTitre: "Post : onglet newsletter", magazineTitre: "Post : onglet magazine", magazineTexte: "Magazine : texte", soireesTitre: "Post : onglet invitations", soireesTexte: "Invitations : texte" } as Record<string, string>)[k]}
                  {k.endsWith("Texte") ? <textarea value={config.textes[k]} onChange={(e) => modifier((c) => { c.textes[k] = e.target.value; }, k)} /> : <input value={config.textes[k]} onChange={(e) => modifier((c) => { c.textes[k] = e.target.value; }, k)} />}
                </label>
              ))}
              <h4>Soirées (onglet Invitations de Post)</h4>
              {config.soirees.map((so, i) => (
                <fieldset key={so.id}>
                  <label>Titre<input value={so.titre} onChange={(e) => modifier((c) => { c.soirees[i].titre = e.target.value; }, "st" + so.id)} /></label>
                  <label>Date<input type="datetime-local" value={so.date} onChange={(e) => modifier((c) => { c.soirees[i].date = e.target.value; })} /></label>
                  <label>Lieu<input value={so.lieu} onChange={(e) => modifier((c) => { c.soirees[i].lieu = e.target.value; }, "sl" + so.id)} /></label>
                  <label>Texte<textarea value={so.texte} onChange={(e) => modifier((c) => { c.soirees[i].texte = e.target.value; }, "sx" + so.id)} /></label>
                  <button className="danger" onClick={() => modifier((c) => { c.soirees.splice(i, 1); })}>Retirer cette soirée</button>
                </fieldset>
              ))}
              <button onClick={() => modifier((c) => { c.soirees.push({ id: nouvelId(), titre: "Nouvelle soirée", date: "", lieu: "Lieu dévoilé aux invités", texte: "" }); })}>Ajouter une soirée</button>
              <label>Date et heure du drop<input type="datetime-local" value={config.lancement.slice(0, 16)} onChange={(e) => modifier((c) => { c.lancement = e.target.value + ":00"; })} /></label>
              <label>Couleur du fond<input type="color" value={config.fond || "#e4cdcd"} onChange={(e) => modifier((c) => { c.fond = e.target.value; }, "fond")} /></label>
              {config.fond && <button onClick={() => modifier((c) => { c.fond = undefined; })}>Remplacer le fond uni par le ciel selon l'heure</button>}
              {!config.fond && <button onClick={() => modifier((c) => { c.fond = "#e4cdcd"; })}>Revenir au fond rose</button>}
              <label>Couleur d'accent<input type="color" value={config.accent} onChange={(e) => modifier((c) => { c.accent = e.target.value; }, "acc")} /></label>
            </div>
          )}

          {onglet === "polices" && (
            <div className="pile">
              <label>Police des titres<select value={config.policeTitres} onChange={(e) => modifier((c) => { c.policeTitres = e.target.value; })}>{[...config.polices.map((p) => p.nom), ...POLICES_GOOGLE].map((p) => <option key={p}>{p}</option>)}</select></label>
              <label>Police des textes<select value={config.policeTexte} onChange={(e) => modifier((c) => { c.policeTexte = e.target.value; })}>{[...config.polices.map((p) => p.nom), ...POLICES_GOOGLE].map((p) => <option key={p}>{p}</option>)}</select></label>
              <label className="bouton-fichier">Importer ma police (.woff2, .otf, .ttf)<input type="file" accept=".woff2,.woff,.otf,.ttf" hidden onChange={async (e) => {
                const f = e.target.files?.[0]; e.target.value = ""; if (!f) return;
                const u = await importer(f, "polices");
                if (u) { const nom = f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "); modifier((c) => { c.polices.push({ nom, url: u }); }); toast(`Police « ${nom} » ajoutée : choisis-la dans les listes.`); }
              }} /></label>
              {config.polices.map((p) => <div key={p.url} className="rangee"><span style={{ fontFamily: `"${p.nom}"` }}>{p.nom} — Palma Motel</span><button onClick={() => modifier((c) => { c.polices = c.polices.filter((x) => x.url !== p.url); })}>Retirer</button></div>)}
            </div>
          )}

          {onglet === "radio" && (
            <div className="pile">
              <p className="note">Ajoute les morceaux de chaque programme (MP3 ou M4A). Utilise uniquement de la musique dont vous avez les droits.</p>
              {PROGRAMMES.map((p) => (
                <fieldset key={p}>
                  <legend><input value={config.radio[p].nom} onChange={(e) => modifier((c) => { c.radio[p].nom = e.target.value; }, "rn" + p)} /></legend>
                  {config.radio[p].pistes.map((t, i) => (
                    <div key={t.url} className="rangee">
                      <input value={t.titre} aria-label="Titre" onChange={(e) => modifier((c) => { c.radio[p].pistes[i].titre = e.target.value; }, "pt" + t.url)} />
                      <input value={t.artiste} aria-label="Artiste" onChange={(e) => modifier((c) => { c.radio[p].pistes[i].artiste = e.target.value; }, "pa" + t.url)} />
                      <button onClick={() => modifier((c) => { c.radio[p].pistes.splice(i, 1); })} aria-label="Retirer">×</button>
                    </div>
                  ))}
                  <label className="bouton-fichier">Ajouter des morceaux<input type="file" accept="audio/*" multiple hidden onChange={async (e) => {
                    const fs = [...(e.target.files || [])]; e.target.value = "";
                    for (const f of fs) { const u = await importer(f, "musique"); if (u) modifier((c) => { c.radio[p].pistes.push({ titre: f.name.replace(/\.[^.]+$/, ""), artiste: "Palma Motel Radio", url: u }); }); }
                  }} /></label>
                </fieldset>
              ))}
            </div>
          )}
        </div>
      </aside>
      {message && <div className="toast" role="status">{message}</div>}
      {envoi && <div className="toast">Envoi en cours…</div>}
    </>
  );
}
