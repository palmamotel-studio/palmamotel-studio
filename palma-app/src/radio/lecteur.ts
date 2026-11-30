import { create } from "zustand";
import type { Config, Piste, Programme } from "../types";

/**
 * PALMA MOTEL RADIO
 * - Joue les morceaux importés pour le programme en cours (apéro, minuit, beach club).
 * - Sans morceau importé : une boucle de démonstration générée en direct (pas de droits à payer),
 *   en attendant votre musique.
 * - Affiche le titre sur l'écran verrouillé du téléphone (Media Session).
 */
interface EtatRadio {
  allumee: boolean;
  programme: Programme;
  titre: string;
  artiste: string;
  volume: number;
  set: (e: Partial<Omit<EtatRadio, "set">>) => void;
}
export const useRadio = create<EtatRadio>((set) => ({ allumee: false, programme: "apero", titre: "", artiste: "", volume: 0.8, set: (e) => set(e) }));

let audio: HTMLAudioElement | null = null;
let indexPiste = 0;
let config: Config | null = null;
let demo: Demo | null = null;

function pistes(p: Programme): Piste[] { return config?.radio[p]?.pistes ?? []; }

export function configurerRadio(c: Config) { config = c; }

export async function allumer(p: Programme) {
  const r = useRadio.getState();
  r.set({ allumee: true, programme: p });
  const l = pistes(p);
  if (l.length) {
    demo?.stop(); demo = null;
    if (!audio) {
      audio = new Audio();
      audio.preload = "auto";
      audio.addEventListener("ended", () => suivante());
    }
    audio.volume = r.volume;
    indexPiste = indexPiste % l.length;
    jouerPiste(l[indexPiste]);
  } else {
    audio?.pause();
    if (!demo) demo = new Demo();
    demo.demarrer(p, r.volume);
    useRadio.getState().set({ titre: `${config?.radio[p]?.nom ?? "Palma Motel Radio"} — démo`, artiste: "Palma Motel Radio" });
    metadonnees(`${config?.radio[p]?.nom ?? ""} (démo)`, "Palma Motel Radio");
  }
}

function jouerPiste(piste: Piste) {
  if (!audio) return;
  audio.src = piste.url;
  audio.play().catch(() => useRadio.getState().set({ allumee: false }));
  useRadio.getState().set({ titre: piste.titre, artiste: piste.artiste });
  metadonnees(piste.titre, piste.artiste);
}

export function suivante() {
  const p = useRadio.getState().programme;
  const l = pistes(p);
  if (!l.length) return;
  indexPiste = (indexPiste + 1) % l.length;
  jouerPiste(l[indexPiste]);
}

export function eteindre() {
  audio?.pause();
  demo?.stop(); demo = null;
  useRadio.getState().set({ allumee: false });
}

export function volume(v: number) {
  useRadio.getState().set({ volume: v });
  if (audio) audio.volume = v;
  demo?.volume(v);
}

function metadonnees(titre: string, artiste: string) {
  const ms = (navigator as any).mediaSession;
  if (!ms || !(window as any).MediaMetadata) return;
  ms.metadata = new (window as any).MediaMetadata({ title: titre, artist: artiste, album: "Palma Motel Radio" });
  try {
    ms.setActionHandler("pause", () => eteindre());
    ms.setActionHandler("play", () => allumer(useRadio.getState().programme));
    ms.setActionHandler("nexttrack", () => suivante());
  } catch { /* navigateur limité */ }
}

/* ------------------------------------------------------------------ */
/** Boucle afro house de démonstration, synthétisée en direct (Web Audio). */
class Demo {
  private ctx = new AudioContext();
  private sortie = this.ctx.createGain();
  private minuterie = 0;
  private prochain = 0;
  private pas = 0;
  private tempo = 120;
  private bruit: AudioBuffer;
  private accords: number[][] = [];

  constructor() {
    const comp = this.ctx.createDynamicsCompressor();
    this.sortie.connect(comp).connect(this.ctx.destination);
    this.bruit = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate);
    const d = this.bruit.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  demarrer(p: Programme, v: number) {
    this.ctx.resume();
    this.volume(v);
    // Chaque programme a son tempo et ses accords (mineurs, chauds).
    const prog: Record<Programme, { tempo: number; accords: number[][] }> = {
      apero: { tempo: 116, accords: [[57, 60, 64, 67], [62, 65, 69, 72], [55, 59, 62, 65], [53, 57, 60, 64]] },
      minuit: { tempo: 123, accords: [[50, 53, 57, 60], [48, 52, 55, 59], [46, 50, 53, 57], [45, 48, 52, 55]] },
      beach: { tempo: 118, accords: [[52, 55, 59, 62], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 66]] },
    };
    this.tempo = prog[p].tempo;
    this.accords = prog[p].accords;
    this.pas = 0;
    this.prochain = this.ctx.currentTime + 0.1;
    clearInterval(this.minuterie);
    this.minuterie = window.setInterval(() => this.planifier(), 25);
  }

  volume(v: number) { this.sortie.gain.setTargetAtTime(v * 0.55, this.ctx.currentTime, 0.05); }

  stop() {
    clearInterval(this.minuterie);
    this.sortie.gain.setTargetAtTime(0, this.ctx.currentTime, 0.2);
    setTimeout(() => this.ctx.close(), 600);
  }

  private planifier() {
    const dt = 60 / this.tempo / 4; // double-croche
    while (this.prochain < this.ctx.currentTime + 0.12) {
      this.jouerPas(this.pas, this.prochain, dt);
      this.prochain += dt;
      this.pas = (this.pas + 1) % 64;
    }
  }

  private jouerPas(s: number, t: number, dt: number) {
    const ds = s % 16;
    if (ds % 4 === 0) this.kick(t);
    if (ds % 4 === 2) this.hat(t, 0.32, 0.05);
    if (ds % 2 === 1) this.hat(t, 0.06, 0.02);
    if ([3, 6, 10, 11, 14].includes(ds)) this.conga(t, ds === 10 ? 220 : ds === 14 ? 165 : 196);
    if (ds === 4 || ds === 12) this.clap(t);
    const acc = this.accords[Math.floor(s / 16) % this.accords.length];
    if (ds === 0 || ds === 7 || ds === 10) acc.forEach((n) => this.nappe(n, t, dt * (ds === 0 ? 6 : 2.5)));
    if ([0, 3, 8, 11, 14].includes(ds)) this.basse(acc[0] - 12, t, dt * 1.6);
  }

  private env(g: GainNode, t: number, a: number, peak: number, d: number) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  }
  private kick(t: number) {
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.18);
    this.env(g, t, 0.003, 0.9, 0.32); o.connect(g).connect(this.sortie); o.start(t); o.stop(t + 0.4);
  }
  private hat(t: number, niv: number, dur: number) {
    const s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    s.buffer = this.bruit; f.type = "highpass"; f.frequency.value = 8000;
    this.env(g, t, 0.001, niv * 0.35, dur); s.connect(f).connect(g).connect(this.sortie); s.start(t); s.stop(t + dur + 0.02);
  }
  private clap(t: number) {
    const s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    s.buffer = this.bruit; f.type = "bandpass"; f.frequency.value = 1500; f.Q.value = 0.8;
    this.env(g, t, 0.002, 0.22, 0.14); s.connect(f).connect(g).connect(this.sortie); s.start(t); s.stop(t + 0.2);
  }
  private conga(t: number, hz: number) {
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(hz * 1.5, t); o.frequency.exponentialRampToValueAtTime(hz, t + 0.04);
    this.env(g, t, 0.002, 0.22, 0.16); o.connect(g).connect(this.sortie); o.start(t); o.stop(t + 0.22);
  }
  private nappe(note: number, t: number, dur: number) {
    const o = this.ctx.createOscillator(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    o.type = "sawtooth"; o.frequency.value = 440 * Math.pow(2, (note - 69) / 12);
    f.type = "lowpass"; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(380, t + dur);
    this.env(g, t, 0.01, 0.05, dur); o.connect(f).connect(g).connect(this.sortie); o.start(t); o.stop(t + dur + 0.05);
  }
  private basse(note: number, t: number, dur: number) {
    const o = this.ctx.createOscillator(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    o.type = "triangle"; o.frequency.value = 440 * Math.pow(2, (note - 69) / 12);
    f.type = "lowpass"; f.frequency.value = 500;
    this.env(g, t, 0.005, 0.38, dur); o.connect(f).connect(g).connect(this.sortie); o.start(t); o.stop(t + dur + 0.05);
  }
}
