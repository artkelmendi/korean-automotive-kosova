import * as THREE from "three";

/* An original, unbranded fastback: two lofted surfaces, lit only by studio softboxes.
   Front of the car points to +x. Units are metres. */

import type { CarState } from "./car-state";
export type { CarState };

const HL = 2.42, WHEELS = [1.5, -1.46], R = 0.375;
type K = [number, number][];
const interp = (k: K, x: number) => {
  let i = 0; while (i < k.length - 2 && x > k[i + 1][0]) i++;
  const m = (j: number) => { const a = k[Math.max(0, j - 1)], b = k[Math.min(k.length - 1, j + 1)]; return (b[1] - a[1]) / (b[0] - a[0]); };
  const [x0, y0] = k[i], [x1, y1] = k[i + 1], h = x1 - x0, t = Math.min(1, Math.max(0, (x - x0) / h)), t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * h * m(i) + (-2 * t3 + 3 * t2) * y1 + (t3 - t2) * h * m(i + 1);
};
const TOP: K = [[-2.42, 0.95], [-2.25, 0.995], [-1.9, 0.99], [-1, 0.96], [0, 0.94], [0.9, 0.945], [1.5, 0.885], [2, 0.775], [2.28, 0.685], [2.42, 0.62]];
const ROOF: K = [[-2.12, 0.95], [-1.85, 1.05], [-1.45, 1.19], [-1, 1.305], [-0.6, 1.355], [-0.2, 1.35], [0.2, 1.275], [0.6, 1.12], [0.95, 0.955], [1.15, 0.86]];
const BELT: K = [[-2.12, 0.5], [-1.8, 0.67], [-1.3, 0.79], [-0.6, 0.84], [0.3, 0.82], [0.9, 0.74], [1.15, 0.56]];
const bump = (x: number, c: number, w: number) => Math.exp(-(((x - c) / w) ** 2));
const pw = (v: number, e: number) => Math.pow(Math.max(0, v), e);

/** Lower body. u: tail to nose, v: -1 sill, 0 centre line, 1 other sill */
function body(u: number, v: number): [number, number, number] {
  const x = -HL * Math.cos(Math.PI * u), k = Math.abs(x / HL), end = pw(1 - k ** 8, 1 / 2.9);
  const W = end * (0.945 + 0.035 * (bump(x, WHEELS[0], 0.42) + bump(x, WHEELS[1], 0.5)));
  const yb = 0.2 + 0.12 * k ** 12, T = interp(TOP, x), S = T - 0.2, a = 1 - Math.abs(v), s = Math.sign(v) || 1;
  let y: number, z: number;
  if (a < 0.5) {
    const t = a / 0.5; y = yb + (S - yb) * t;
    z = W * (0.945 + 0.055 * Math.sin(Math.min(1, t * 1.15) * Math.PI / 2)) - end * (0.03 * bump(t, 0.42, 0.17) - 0.012 * bump(t, 0.8, 0.07));
  } else {
    const q = ((a - 0.5) / 0.5) * Math.PI / 2; z = W * pw(Math.cos(q), 0.6); y = S + (T - S) * pw(Math.sin(q), 0.6);
    y += 0.026 * Math.min(1, pw((x - 0.75) / 0.6, 1)) * end * (bump(z / (W + 1e-4), 0.62, 0.1) - 0.5 * bump(z / (W + 1e-4), 0, 0.42));
  }
  const rake = x > 0 ? -0.2 * k ** 10 * ((y - 0.52) / 0.35) ** 2 : 0.16 * k ** 10 * ((y - 0.86) / 0.4) ** 2;
  return [x + rake, y, z * s];
}
/** Half width of the body side at a given point */
const flank = (x: number, y: number) => { const u = Math.acos(-x / HL) / Math.PI, yb = 0.2 + 0.12 * Math.abs(x / HL) ** 12, t = (y - yb) / (interp(TOP, x) - 0.2 - yb); return Math.abs(body(u, 1 - 0.5 * Math.min(0.999, Math.max(0, t)))[2]); };
function cabin(u: number, v: number): [number, number, number] {
  const x = -0.485 - 1.635 * Math.cos(Math.PI * u), B = interp(BELT, x), H = interp(ROOF, x), q = (1 - Math.abs(v)) * Math.PI / 2;
  return [x, 0.8 + (H - 0.8) * pw(Math.sin(q), 0.8), B * pw(Math.cos(q), 0.8) * (Math.sign(v) || 1)];
}
type Surf = typeof body;

function loft(f: Surf, nu: number, nv: number) {
  const P: number[] = [], I: number[] = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) P.push(...f(i / nu, (j / nv) * 2 - 1));
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  const n = g.attributes.normal as THREE.BufferAttribute, v = new THREE.Vector3();
  for (const i of [0, nu]) for (let j = 0; j <= nv; j++) { const q = i * (nv + 1) + j; v.fromBufferAttribute(n, q).setZ(0).normalize(); n.setXYZ(q, v.x, v.y, 0); }
  return g;
}
function contours(f: Surf, nu: number, nv: number) {
  const P: number[] = [], D = 90;
  const seg = (a: number[], b: number[]) => { if (a[1] < 0.6 && WHEELS.some((w) => Math.hypot(a[0] - w, a[1] - R) < 0.43)) return; P.push(...a, ...b); };
  for (let i = 1; i < nu; i++) for (let k = 0; k < D; k++) seg(f(i / nu, (k / D) * 2 - 1), f(i / nu, ((k + 1) / D) * 2 - 1));
  for (let j = 0; j <= nv; j++) for (let k = 0; k < D; k++) seg(f(k / D, (j / nv) * 2 - 1), f((k + 1) / D, (j / nv) * 2 - 1));
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); return g;
}
const line = (pts: number[][], r: number, m: THREE.Material, closed = false) =>
  new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...(p as [number, number, number]))), closed), 160, r, 8, closed), m);

export class CarScene {
  private r: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private cam = new THREE.PerspectiveCamera(26, 1, 0.1, 60);
  private white = new THREE.MeshBasicMaterial({ color: "#fff", toneMapped: false });
  private red = new THREE.MeshBasicMaterial({ color: "#f00", toneMapped: false });
  private wire = new THREE.LineBasicMaterial({ color: "#dfe3ea", transparent: true, opacity: 0.34 });
  private solidCut = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 3);
  private wireCut = new THREE.Plane(new THREE.Vector3(1, 0, 0), -3);
  private wires: THREE.Object3D[] = [];
  private halo: THREE.Sprite[] = [];
  private slice = new THREE.LineLoop(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(121 * 3), 3)), new THREE.LineBasicMaterial({ color: "#fff", toneMapped: false }));
  private env!: THREE.WebGLRenderTarget;
  private raf = 0; private active = true; private ro: ResizeObserver; private last = 0; private quality = 1; private slow = 0; private count = 0; private aspect = 1;

  constructor(private canvas: HTMLCanvasElement, private s: CarState, onReady?: () => void) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    this.r.toneMapping = THREE.ACESFilmicToneMapping; this.r.localClippingEnabled = true;

    this.studio(); canvas.addEventListener("webglcontextrestored", this.studio);
    const car = this.build();
    const mirror = car.clone(); mirror.scale.y = -1;
    this.slice.frustumCulled = false; this.scene.add(car, mirror, this.floor(), this.slice);
    for (const [u, c, w] of [[1, "#ffffff", 1.25], [0, "#ff1a12", 1.3]] as const) for (const z of [-0.5, 0.5]) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glowTex(), color: c, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, depthTest: false }));
      sp.position.set(u ? 2.34 : -2.3, u ? 0.52 : 0.76, z); sp.scale.set(w, w * 0.5, 1); sp.userData.dir = u ? 1 : -1; this.halo.push(sp); this.scene.add(sp);
    }
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(canvas); this.resize();
    // Shaders compile in the background, so the page keeps moving meanwhile
    const start = () => { if (this.gone) return; this.compiled = true; if (this.active) this.raf = requestAnimationFrame(this.loop); onReady?.(); };
    this.r.compileAsync(this.scene, this.cam).then(start, start);
  }
  private compiled = false; private gone = false;
  setActive(on: boolean) { if (on === this.active) return; this.active = on; this.last = 0; if (!this.compiled) return; if (on) this.raf = requestAnimationFrame(this.loop); else cancelAnimationFrame(this.raf); }
  dispose() { this.gone = true; this.canvas.removeEventListener("webglcontextrestored", this.studio); cancelAnimationFrame(this.raf); this.active = false; this.ro.disconnect(); this.env.dispose(); this.scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); for (const x of m.material ? [m.material].flat() : []) x.dispose(); }); this.r.dispose(); }

  /** Also runs again if the phone drops the graphics context, which empties the baked lights. */
  private studio = () => {
    // The studio: nothing but softboxes in a black room
    const st = new THREE.Scene(), box = (w: number, h: number, x: number, y: number, z: number, i: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i, i * 1.04), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0.6, 0); st.add(m);
    };
    box(9, 0.34, 0, 5, 1.5, 22); box(9, 0.34, 0, 5, -1.5, 22); box(10, 0.35, 0, 2.6, 6, 30); box(10, 0.35, 0, 2.6, -6, 30); box(0.5, 3.4, 7, 2, 2.4, 14); box(0.5, 3.4, -7, 2, -2.4, 14); box(16, 1.4, 0, 0.5, 9, 0.7); box(16, 1.4, 0, 0.5, -9, 0.7);
    const pm = new THREE.PMREMGenerator(this.r); this.env = pm.fromScene(st, 0.012); pm.dispose();
    this.scene.environment = this.env.texture;
  };
  private glowTex() {
    const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d")!, g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,.55)"); g.addColorStop(0.25, "rgba(255,255,255,.14)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
  }
  private floor() {
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      vertexShader: `varying vec2 p; void main(){ p=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `varying vec2 p; void main(){ float r=length(p); float a=atan(p.y,p.x); float w=fwidth(r);
        float ring=1.-smoothstep(w,w*2.2,abs(r-3.05)); float t=abs(fract(a/6.28318*120.)-.5); float tick=smoothstep(.40,.44,t)*step(3.12,r)*step(r,3.24);
        float l=max(ring*.5,tick*.42); gl_FragColor=vec4(vec3(.02,.021,.025)+l*.75, max(mix(.86,0.,smoothstep(2.4,5.4,r)), l)); }`,
    });
    const f = new THREE.Mesh(new THREE.CircleGeometry(5.6, 96), m); f.rotation.x = -Math.PI / 2; f.position.y = 0.002; f.renderOrder = 1; return f;
  }
  private build() {
    const g = new THREE.Group(), cut = [this.solidCut];
    const paint = new THREE.MeshPhysicalMaterial({ color: "#07080a", metalness: 0.5, roughness: 0.34, envMapIntensity: 0.42, clearcoat: 1, clearcoatRoughness: 0.015, side: THREE.DoubleSide, clippingPlanes: cut });
    paint.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvP=position;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vP;").replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>
        if(abs(vP.z)>.45 && (length(vP.xy-vec2(1.5,.375))<.425 || length(vP.xy-vec2(-1.46,.375))<.425)) discard;`).replace("#include <lights_physical_fragment>", `#include <lights_physical_fragment>
        float fw=fwidth(vP.x)+fwidth(vP.y)*.4; float side=step(.3,vP.y)*step(.6,abs(vP.z));
        float d1=min(min(abs(vP.x-.78-(vP.y-.6)*.12), abs(vP.x+.42)), abs(vP.x+1.02+(vP.y-.6)*.35*step(.6,vP.y)));
        float d2=abs(vP.x-2.06+vP.z*vP.z*.16); float keep=1.-max(side*(1.-smoothstep(.003,.004+fw,d1)), step(.66,vP.y)*step(abs(vP.z),.8)*(1.-smoothstep(.003,.004+fw,d2)));
        material.diffuseColor*=keep; material.specularColor*=keep; material.clearcoat*=keep; material.diffuseContribution*=keep; material.specularColorBlended*=keep;`);
    };
    const glass = new THREE.MeshPhysicalMaterial({ color: "#020203", metalness: 0.2, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0, side: THREE.DoubleSide, clippingPlanes: cut });
    const dark = new THREE.MeshBasicMaterial({ color: "#030304", side: THREE.DoubleSide, clippingPlanes: cut });
    const chrome = new THREE.MeshStandardMaterial({ color: "#cfd3da", metalness: 1, roughness: 0.16, clippingPlanes: cut });
    const alloy = new THREE.MeshStandardMaterial({ color: "#6d727c", metalness: 1, roughness: 0.28, side: THREE.DoubleSide, clippingPlanes: cut });
    const tyre = new THREE.MeshStandardMaterial({ color: "#08080a", roughness: 0.75, clippingPlanes: cut });
    const trim = new THREE.MeshPhysicalMaterial({ color: "#050507", metalness: 0.4, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05, clippingPlanes: cut });
    const add = (m: THREE.Object3D, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); g.add(m); return m; };
    g.add(new THREE.Mesh(loft(body, 200, 96), paint), new THREE.Mesh(loft(cabin, 120, 72), glass));
    add(new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.5, 1.6), dark), 0.02, 0.5, 0); add(new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.4, 0.86), dark), 0, 0.44, 0);

    // Window line, lights
    const at = (x: number, h: number, s: number) => { const H = interp(ROOF, x), B = interp(BELT, x), q = Math.asin(Math.min(1, pw(h, 1.25))); return [x, 0.8 + (H - 0.8) * h, (B * pw(Math.cos(q), 0.8) + 0.004) * s]; };
    for (const s of [1, -1]) {
      const p: number[][] = []; for (let i = 0; i <= 22; i++) { const x = 0.6 - (i / 22) * 2.2; p.push(at(x, 0.17 / (interp(ROOF, x) - 0.8), s)); } for (let i = 22; i >= 0; i--) p.push(at(0.6 - (i / 22) * 2.2, 0.8, s));
      g.add(line(p, 0.0065, chrome, true));
      const mir = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 16), paint); mir.scale.set(0.75, 0.62, 1.25); add(mir, 0.6, 1.0, s * 1.0);
      const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.025, 0.2), dark); add(stalk, 0.6, 0.955, s * 0.9);
    }
    const strip = (from: number, to: number, a: number, r: number, m: THREE.Material, push: number) => { // follows the body around its nose or tail
      const p: number[][] = []; for (const s of [1, -1]) { const q: number[][] = []; for (let i = 0; i <= 24; i++) { const b = body(from + ((to - from) * i) / 24, s * a); q.push([b[0] + push, b[1], b[2] * 1.004]); } if (s < 0) q.reverse(); p.push(...(s < 0 ? q.slice(1) : q)); } g.add(line(p, r, m)); };
    strip(0.865, 1, 0.56, 0.011, this.white, 0.004); strip(0.135, 0, 0.55, 0.013, this.red, -0.004);
    strip(0.85, 1, 0.9, 0.008, chrome, 0.004);

    // Lower intake: a dark panel lying on the nose, with slats
    const mouth: Surf = (u, v) => { const p = body(0.885 + 0.115 * (1 - Math.abs(v)), (Math.sign(v) || 1) * (1 - 0.5 * (0.16 + 0.42 * u))); return [p[0] + 0.006, p[1], p[2] * 1.002]; };
    g.add(new THREE.Mesh(loft(mouth, 12, 60), dark));
    for (const h of [0.2, 0.4, 0.6, 0.8]) { const p: number[][] = []; for (let i = 0; i <= 60; i++) p.push(mouth(h, (i / 60) * 1.9 - 0.95)); g.add(line(p, 0.004, alloy)); }

    // Wheels
    for (const x of WHEELS) for (const s of [1, -1]) {
      const w = new THREE.Group();
      const prof = [[0.25, -0.12], [0.35, -0.125], [0.372, -0.105], [0.375, 0], [0.372, 0.105], [0.35, 0.125], [0.275, 0.12]].map(([a, b]) => new THREE.Vector2(a, b));
      const t = new THREE.Mesh(new THREE.LatheGeometry(prof, 64), tyre); t.rotation.x = Math.PI / 2; w.add(t);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.274, 0.012, 12, 72), alloy); rim.position.z = 0.118 * s; w.add(rim);
      const disc = new THREE.Mesh(new THREE.CircleGeometry(0.27, 48), dark); disc.position.z = 0.02 * s; w.add(disc);
      for (let i = 0; i < 10; i++) for (const o of [-0.055, 0.055]) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.235, 0.013, 0.022), alloy), a = (i / 10) * Math.PI * 2 + o; sp.position.set(Math.cos(a) * 0.155, Math.sin(a) * 0.155, 0.1 * s); sp.rotation.set(0, 0, a + o * 1.4); w.add(sp); }
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.03, 32), alloy); hub.rotation.x = Math.PI / 2; hub.position.z = 0.1 * s; w.add(hub);
      add(w, x, R, 0.785 * s);
      const well = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.42, 48, 1, true), dark); well.rotation.x = Math.PI / 2; add(well, x, R, 0.66 * s);
      // Rolled arch lip on the body surface
      const lip: number[][] = []; for (let i = 0; i <= 40; i++) { const a = -0.4 + (i / 40) * (Math.PI + 0.8), px = x + Math.cos(a) * 0.427, py = R + Math.sin(a) * 0.427; if (py > 0.215) lip.push([px, py, flank(px, py) * s]); }
      g.add(line(lip, 0.011, trim));
    }

    // The shop's own plate
    const c = document.createElement("canvas"); c.width = 512; c.height = 128; const k = c.getContext("2d")!;
    k.fillStyle = "#08090b"; k.fillRect(0, 0, 512, 128); k.strokeStyle = "#b9bec8"; k.lineWidth = 5; k.strokeRect(7, 7, 498, 114);
    k.strokeStyle = "#f4f5f7"; k.lineWidth = 17; k.translate(256 - 311 * 0.3, 64 - 299 * 0.3); k.scale(0.3, 0.3); for (const p of ["M210 160V306L404 158", "M210 438V376L390 239", "M306 303L417 438"]) k.stroke(new Path2D(p));
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
    for (const f of [1, -1]) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.13), new THREE.MeshBasicMaterial({ map: tx, clippingPlanes: cut, color: "#b5b8bf" })); pl.rotation.y = (f * Math.PI) / 2; add(pl, f > 0 ? 2.445 : -2.44, f > 0 ? 0.42 : 0.6, 0); }
    this.white.clippingPlanes = this.red.clippingPlanes = cut;

    // Measured drawing of the same surfaces
    this.wire.clippingPlanes = [this.wireCut];
    const wr = new THREE.Group(); wr.add(new THREE.LineSegments(contours(body, 46, 26), this.wire), new THREE.LineSegments(contours(cabin, 26, 18), this.wire));
    for (const x of WHEELS) for (const s of [1, -1]) for (const q of [0.275, 0.375]) { const e = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(new THREE.EllipseCurve(0, 0, q, q).getPoints(64)), this.wire); e.position.set(x, R, 0.95 * s); wr.add(e); }
    wr.name = "wire"; g.add(wr);
    return g;
  }
  private resize() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight; if (!w || !h) return;
    this.r.setPixelRatio(Math.min(window.devicePixelRatio, 1.75) * this.quality); this.r.setSize(w, h, false);
    this.aspect = this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
    if (!this.wires.length) this.scene.traverse((o) => { if (o.name === "wire") this.wires.push(o); });
  }
  private loop = (now: number) => {
    if (!this.active) return; this.raf = requestAnimationFrame(this.loop);
    const dt = this.last ? (now - this.last) / 1000 : 0.016; this.last = now;
    if (dt < 0.25) { this.slow += dt; this.count++; }
    if (this.count === 40) { if (this.slow / 40 > 0.022 && this.quality > 0.75) { this.quality -= 0.13; this.resize(); } this.slow = this.count = 0; }
    const s = this.s, d = s.dist * Math.max(1, 1.14 / this.aspect);
    // yaw 0 looks at the nose, PI/2 at the flank, PI at the tail
    this.cam.position.set(s.lookX + Math.cos(s.yaw) * Math.cos(s.pitch) * d, s.lookY + Math.sin(s.pitch) * d, Math.sin(s.yaw) * Math.cos(s.pitch) * d);
    this.cam.lookAt(s.lookX, s.lookY, 0);
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight; this.cam.setViewOffset(w, h, -s.shift * w, 0, w, h);
    this.scene.environmentIntensity = s.light; this.scene.environmentRotation.y = s.sweep;
    this.white.color.setScalar(0.03 + s.head * 1.2); this.red.color.setRGB(0.05 + s.head * 1.15, 0.004 + s.head * 0.05, 0.004 + s.head * 0.035);
    for (const q of this.halo) (q.material as THREE.SpriteMaterial).opacity = s.head * (s.scan > 0.98 ? 1 : 0) * Math.max(0, Math.cos(s.yaw) * (q.userData.dir as number)) ** 1.6 * 0.6;
    const x = -2.7 + s.scan * 5.4; this.solidCut.constant = x; this.wireCut.constant = -x; for (const q of this.wires) q.visible = s.scan < 0.999;
    this.slice.visible = Math.abs(x) < HL - 0.02;
    if (this.slice.visible) { const u = Math.acos(-x / HL) / Math.PI, p = this.slice.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i <= 120; i++) { const b = body(u, i / 60 - 1); p.setXYZ(i, x, b[1], b[2] * 1.002); } p.needsUpdate = true; }
    this.r.render(this.scene, this.cam);
  };
}
