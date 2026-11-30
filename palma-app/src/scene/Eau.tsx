import { useEffect, useRef } from "react";

/**
 * L'eau de la piscine, de nuit : fond carrelé, reflets lumineux (caustiques)
 * qui ondulent, et projecteur sous l'eau. Rendu WebGL, léger sur téléphone.
 */
const VERT = `attribute vec2 p; varying vec2 uv; void main(){ uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;
const FRAG = `precision mediump float;
varying vec2 uv;
uniform float t; uniform vec2 res;
uniform vec3 claire; uniform vec3 profonde; uniform vec3 lum;
float caustique(vec2 p){
  vec2 i = p; float c = 1.0; float inten = .005;
  for (int n = 0; n < 4; n++) {
    float tt = t * (1.0 - (3.5 / float(n + 1)));
    i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
    c += 1.0 / length(vec2(p.x / (sin(i.x + tt) / inten), p.y / (cos(i.y + tt) / inten)));
  }
  c /= 4.0;
  c = 1.17 - pow(c, 1.4);
  return pow(abs(c), 8.0);
}
void main(){
  vec2 q = uv; vec2 a = vec2(res.x / res.y, 1.0);
  vec2 p = q * a * 5.0;
  float c = caustique(mod(p * 1.3, 6.2831) - 250.0);
  // Carrelage
  vec2 g = fract(q * a * 14.0);
  float joint = smoothstep(0.0, 0.06, g.x) * smoothstep(0.0, 0.06, g.y) * smoothstep(1.0, 0.94, g.x) * smoothstep(1.0, 0.94, g.y);
  // Profondeur : plus sombre loin du projecteur.
  float spot = exp(-3.2 * length((q - vec2(0.5, 0.18)) * vec2(1.1, 1.6)));
  vec3 base = mix(profonde, claire, 0.25 + 0.75 * spot);
  base *= 0.86 + 0.14 * joint;
  vec3 col = base + lum * c * (0.35 + 0.65 * spot);
  // Bords plus sombres (profondeur, ombre de la margelle)
  float bord = smoothstep(0.0, 0.08, q.x) * smoothstep(1.0, 0.92, q.x) * smoothstep(0.0, 0.1, q.y) * smoothstep(1.0, 0.9, q.y);
  col *= 0.55 + 0.45 * bord;
  gl_FragColor = vec4(col, 1.0);
}`;

const rgb = (h: string): [number, number, number] => {
  const n = parseInt(h.replace("#", "").padEnd(6, "0").slice(0, 6), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

export function Eau({ claire, profonde, lumiere }: { claire: string; profonde: string; lumiere: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const couleurs = useRef({ claire, profonde, lumiere });
  couleurs.current = { claire, profonde, lumiere };

  useEffect(() => {
    const c = ref.current!;
    const gl = c.getContext("webgl", { antialias: false, premultipliedAlpha: false });
    if (!gl) return;
    const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    const lent = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const t0 = performance.now();
    const rendu = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.round(c.clientWidth * dpr)), h = Math.max(1, Math.round(c.clientHeight * dpr));
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; gl.viewport(0, 0, w, h); }
      const k = couleurs.current;
      gl.uniform1f(u("t"), ((performance.now() - t0) / 1000) * (lent ? 0.08 : 0.35));
      gl.uniform2f(u("res"), w, h);
      gl.uniform3fv(u("claire"), rgb(k.claire));
      gl.uniform3fv(u("profonde"), rgb(k.profonde));
      gl.uniform3fv(u("lum"), rgb(k.lumiere));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      raf = requestAnimationFrame(rendu);
    };
    rendu();
    return () => cancelAnimationFrame(raf);
  }, []);

  return <canvas ref={ref} style={{ width: "100%", height: "100%", display: "block" }} aria-hidden="true" />;
}
