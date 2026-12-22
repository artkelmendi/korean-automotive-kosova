import * as THREE from "three";

/* A container ship crossing from grey dusk in Korea through the night to a pale morning off Durrës.
   Everything is geometry: hull lofted from sections, boxes instanced, sea and sky shaded. */

const L = 96, B = 16, STERN = -L / 2;
const PALETTE = ["#0c0d10", "#17191d", "#25282e", "#3c4047", "#8a9099", "#e6e8ec", "#101216"];

type Key = { p: number; hor: string; zen: string; deep: string; shal: string; sun: string; el: number; az: number; key: number; fill: number; night: number };
const SKY: Key[] = [
  { p: 0.0, hor: "#80868f", zen: "#15181d", deep: "#07090b", shal: "#222830", sun: "#e6eaf0", el: 11, az: 235, key: 3.0, fill: 1.0, night: 0.15 },
  { p: 0.16, hor: "#99a0aa", zen: "#2a3038", deep: "#090c10", shal: "#2c343d", sun: "#f4f6fa", el: 40, az: 150, key: 3.4, fill: 1.2, night: 0 },
  { p: 0.4, hor: "#8d949e", zen: "#262b33", deep: "#07090c", shal: "#27303a", sun: "#f4f6fa", el: 55, az: 120, key: 3.4, fill: 1.2, night: 0 },
  { p: 0.51, hor: "#5b616b", zen: "#101318", deep: "#050608", shal: "#1b2027", sun: "#dfe5ee", el: 8, az: 20, key: 2.6, fill: 0.8, night: 0.4 },
  { p: 0.61, hor: "#1c2027", zen: "#030406", deep: "#030405", shal: "#12161b", sun: "#c4d0e4", el: 30, az: 60, key: 1.2, fill: 0.5, night: 1 },
  { p: 0.75, hor: "#747a84", zen: "#14171c", deep: "#06080a", shal: "#20262d", sun: "#eceff4", el: 6, az: 335, key: 2.4, fill: 0.9, night: 0.5 },
  { p: 1.0, hor: "#a9afb8", zen: "#343a43", deep: "#0a0d11", shal: "#303943", sun: "#ffffff", el: 17, az: 325, key: 3.2, fill: 1.2, night: 0.1 },
];

/** Camera path: position, look-at. Ship points to +x. */
const CAM: [number, number[], number[]][] = [
  [0.0, [98, 13, 58], [6, 11, 0]],
  [0.2, [44, 26, 88], [4, 9, 0]],
  [0.38, [-4, 122, 24], [-2, 0, 5]],
  [0.51, [-84, 50, 66], [-4, 4, 6]],
  [0.62, [-100, 20, 52], [2, 8, 8]],
  [0.78, [-136, 40, 34], [40, 4, 4]],
  [1.0, [-150, 62, 12], [70, -8, 4]],
];

const smooth = (t: number) => t * t * (3 - 2 * t);
const rnd = (s: number) => { const x = Math.sin(s * 127.1) * 43758.5453; return x - Math.floor(x); };

/** Tileable fractal noise baked once: r = value, g/b = slope, a = one fine octave. 8 noise cells per tile. */
function bakeNoise() {
  const N = 256, CELLS = 8, v = new Float32Array(N * N), fine = new Float32Array(N * N);
  const cell = (x: number, y: number, n: number, o: number) => rnd(((x + n) % n) + ((y + n) % n) * 57.3 + o * 911.7);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let a = 0.5, n = CELLS;
    for (let o = 0; o < 4; o++) {
      const u = (x / N) * n, w = (y / N) * n, i = Math.floor(u), k = Math.floor(w), fx = smooth(u - i), fy = smooth(w - k);
      const top = cell(i, k, n, o) * (1 - fx) + cell(i + 1, k, n, o) * fx, bot = cell(i, k + 1, n, o) * (1 - fx) + cell(i + 1, k + 1, n, o) * fx;
      const val = top * (1 - fy) + bot * fy;
      v[y * N + x] += a * val; if (o === 2) fine[y * N + x] = val;
      a *= 0.5; n *= 2;
    }
  }
  const h = THREE.DataUtils.toHalfFloat, d = new Uint16Array(N * N * 4), at = (x: number, y: number) => v[((y + N) % N) * N + ((x + N) % N)];
  const s = (N / CELLS) / 6; // slope over +-3 texels, per noise cell
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = (y * N + x) * 4;
    d[i] = h(at(x, y)); d[i + 1] = h((at(x + 3, y) - at(x - 3, y)) * s); d[i + 2] = h((at(x, y + 3) - at(x, y - 3)) * s); d[i + 3] = h(fine[y * N + x]);
  }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat, THREE.HalfFloatType);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}
const NOISE = /* glsl */ `uniform sampler2D uN;
  float h21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
  vec4 nz(vec2 p){ return texture2D(uN, p*.125); }`;

export class JourneyScene {
  private r: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private cam = new THREE.PerspectiveCamera(36, 1, 0.5, 2600);
  private ship = new THREE.Group();
  private sun = new THREE.DirectionalLight("#fff", 3);
  private hemi = new THREE.HemisphereLight("#fff", "#234", 1);
  private korea = new THREE.Group();
  private durres = new THREE.Group();
  private glow: THREE.MeshStandardMaterial[] = [];
  private u = {
    uT: { value: 0 }, uOff: { value: 0 }, uHor: { value: new THREE.Color() }, uZen: { value: new THREE.Color() },
    uDeep: { value: new THREE.Color() }, uShal: { value: new THREE.Color() }, uSunC: { value: new THREE.Color() },
    uSun: { value: new THREE.Vector3() }, uNight: { value: 0 }, uN: { value: bakeNoise() },
  };
  private land: THREE.ShaderMaterial[] = [];
  private target = 0;
  private p = -1;
  private off = 0;
  private raf = 0;
  private quality = 1;
  private slow = 0;
  private count = 0;
  private last = 0;
  private active = true;
  private ro: ResizeObserver;
  private a = new THREE.Color();
  private size = new THREE.Vector2(1, 1);

  constructor(private canvas: HTMLCanvasElement, private calm: boolean) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    this.r.toneMapping = THREE.ACESFilmicToneMapping;
    this.r.toneMappingExposure = 1.05;
    this.r.shadowMap.enabled = true;
    this.r.shadowMap.type = THREE.PCFShadowMap;

    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1536, 1536);
    const c = this.sun.shadow.camera;
    c.left = -60; c.right = 60; c.top = 50; c.bottom = -50; c.near = 10; c.far = 320;
    this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.08;
    this.scene.add(this.sun, this.sun.target, this.hemi, this.ship);

    this.buildSky(); this.buildSea(); this.buildShip(); this.buildCoasts();

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(canvas.parentElement!);
    this.resize();
    this.raf = requestAnimationFrame(this.loop);
  }

  setProgress(p: number, jump = false) { this.target = p; if (jump || this.p < 0) this.p = p; }
  setActive(on: boolean) {
    if (on === this.active) return;
    this.active = on;
    if (on) { this.last = 0; this.raf = requestAnimationFrame(this.loop); } else cancelAnimationFrame(this.raf);
  }
  dispose() {
    cancelAnimationFrame(this.raf); this.active = false; this.ro.disconnect();
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      for (const x of m.material ? [m.material].flat() : []) x.dispose();
    });
    this.u.uN.value.dispose();
    this.r.dispose();
  }

  private resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas.parentElement!;
    if (!w || !h) return;
    this.r.setPixelRatio(Math.min(window.devicePixelRatio, w < 820 ? 1.5 : 1.75) * this.quality);
    this.r.setSize(w, h, false);
    this.size.set(w, h);
    this.cam.aspect = w / h;
    this.cam.fov = w / h < 0.9 ? 54 : 36;
    this.cam.updateProjectionMatrix();
  }

  private std(color: string, o: THREE.MeshStandardMaterialParameters = {}) {
    return new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0.05, ...o });
  }
  private box(w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, g: THREE.Object3D) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; g.add(b); return b;
  }
  private tex(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
    const e = document.createElement("canvas"); e.width = w; e.height = h; draw(e.getContext("2d")!);
    const t = new THREE.CanvasTexture(e); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }

  /* ---------- sky ---------- */
  private buildSky() {
    const m = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, uniforms: this.u,
      vertexShader: `varying vec3 vD; void main(){ vD=normalize(position); vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }`,
      fragmentShader: `varying vec3 vD; uniform vec3 uHor,uZen,uSunC,uSun; uniform float uNight,uT; ${NOISE}
        void main(){ vec3 d=normalize(vD); float y=max(d.y,0.);
          vec3 c=mix(uHor,uZen,pow(smoothstep(0.,.75,y),.55));
          float s=max(dot(d,uSun),0.);
          c+=uSunC*(pow(s,6.)*.16+pow(s,60.)*.35+smoothstep(.9995,.9998,s)*mix(3.,1.2,uNight));
          float cl=nz(vec2(d.x,d.z)/(y+.16)*1.5+uT*.004).r; cl=smoothstep(.52,.95,cl)*smoothstep(.02,.2,y);
          c=mix(c,mix(uHor*1.12,vec3(1.),.35)*(1.-uNight*.8),cl*.5);
          vec2 g=d.xz/(y+.35)*95.; float st=step(.9925,h21(floor(g)))*smoothstep(.45,.0,length(fract(g)-.5));
          c+=st*uNight*uNight*smoothstep(.05,.35,y);
          gl_FragColor=vec4(c,1.); 
          #include <colorspace_fragment>
        }`,
    });
    const s = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), m);
    s.frustumCulled = false; s.renderOrder = -1; this.scene.add(s);
  }

  /* ---------- sea ---------- */
  private buildSea() {
    // Dense near the ship, stretched to the horizon
    const g = new THREE.PlaneGeometry(2, 2, 200, 200); g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const f = (v: number) => Math.sign(v) * (Math.abs(v) * 170 + Math.pow(Math.abs(v), 5) * 1500);
      pos.setX(i, f(pos.getX(i))); pos.setZ(i, f(pos.getZ(i)));
    }
    const m = new THREE.ShaderMaterial({
      uniforms: this.u,
      vertexShader: `uniform float uT,uOff; varying vec3 vW; varying float vH; varying vec2 vS;
        const int N=5;
        vec3 wave(int i){ return i==0?vec3(.10,.045,.55): i==1?vec3(-.07,.13,.38): i==2?vec3(.19,-.11,.22): i==3?vec3(.05,.31,.12): vec3(-.33,.2,.08); }
        void main(){ vec3 p=position; vec2 q=vec2(p.x+uOff,p.z); float h=0.; vec2 s=vec2(0.);
          for(int i=0;i<N;i++){ vec3 w=wave(i); float k=length(w.xy); float a=dot(q,w.xy)+uT*sqrt(9.8*k)*.62; h+=w.z*sin(a); s+=w.z*w.xy*cos(a); }
          float f=1.-smoothstep(120.,520.,length(p.xz)); p.y=h*f; vH=h*f; vS=s*f; vW=p;
          gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
      fragmentShader: `uniform float uT,uOff,uNight; uniform vec3 uHor,uZen,uDeep,uShal,uSunC,uSun; varying vec3 vW; varying float vH; varying vec2 vS; ${NOISE}
        void main(){
          vec2 q=vec2(vW.x+uOff,vW.z); float dist=length(cameraPosition-vW); float det=1.-smoothstep(80.,620.,dist);
          vec4 A=nz(q*.42+vec2(uT*.35,uT*.18)), C=nz(q.yx*1.02-vec2(uT*.4,uT*.55));
          float n0=A.r+.42*C.r; vec2 gr=A.gb+C.bg*.95;
          vec3 N=normalize(vec3(-vS.x-gr.x*.34*det,1.,-vS.y-gr.y*.34*det));
          vec3 V=normalize(cameraPosition-vW); float nv=max(dot(N,V),0.);
          float F=.03+.97*pow(1.-nv,4.2);
          vec3 R=reflect(-V,N); R.y=abs(R.y);
          vec3 sky=mix(uHor,uZen,pow(smoothstep(0.,.75,R.y),.55));
          vec3 body=mix(uDeep,uShal,smoothstep(-1.1,1.4,vH)*.75+n0*.18);
          vec3 c=mix(body,sky,F*.85);
          float s=max(dot(R,uSun),0.);
          c+=uSunC*(pow(s,340.)*3.2*(1.-smoothstep(.45,.75,uSun.y)*.9)+pow(s,28.)*.16)*(1.-uNight*.45);
          // --- wake: bow wave, hull wash, stern trail (ship sits at the origin)
          float x=vW.x, z=abs(vW.z); float n=nz(q*.55).r, nf=nz(q*1.7+3.).r;
          float t=clamp((x-6.)/42.,0.,1.); float hb=8.*(1.-pow(t,2.4));
          float inX=smoothstep(-50.,-46.,x)*smoothstep(50.,46.,x);
          float hug=exp(-max(z-hb,0.)*.75)*inX*smoothstep(.36,.62,nf+t*.22);
          float bx=46.-x; float arm=1.5+bx*.27; float on=smoothstep(0.,7.,bx);
          float v=exp(-pow((z-arm)/(1.+bx*.024),2.))*on*exp(-bx*.012)*smoothstep(.4,.72,n*.5+nf*.6)*.85;
          float sx=-46.-x; float tr=smoothstep(0.,5.,sx)*exp(-sx*.0085)*(1.-smoothstep(4.5+sx*.03,8.5+sx*.075,z+(n-.5)*6.));
          float turb=tr*smoothstep(.3,.72,nf*.65+n*.45+exp(-sx*.05)*.3);
          c=mix(c,mix(uShal,vec3(1.),.22)*(1.-uNight*.7),tr*.5);
          float cap=smoothstep(.75,1.35,vH)*smoothstep(.52,.74,C.a*.45+nf*.6)*det*.4;
          float foam=clamp(hug*1.1+v+turb*.95+cap,0.,1.);
          vec3 fc=mix(vec3(.97),uHor,.22)*(1.-uNight*.72);
          c=mix(c,fc,foam);
          float fog=1.-exp(-pow(dist/760.,2.));
          c=mix(c,uHor,clamp(fog,0.,1.));
          gl_FragColor=vec4(c,1.);
          #include <colorspace_fragment>
        }`,
    });
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; this.scene.add(mesh);
  }

  /* ---------- ship ---------- */
  private hull() {
    const NX = 72, NY = 12, Y0 = -3.2, Y1 = 7.2;
    const half = (u: number, v: number) => {
      const bow = 0.58 + 0.12 * v; // sections stay full further forward near the deck: flare
      const t = Math.max(0, (u - bow) / (1 - bow));
      const st = Math.min(1, 0.78 + u * 2.4 + v * 0.1);
      return (B / 2) * (1 - Math.pow(t, 2.1)) * st * (0.86 + 0.14 * Math.min(1, v * 2.2));
    };
    const top = (u: number) => Y1 + 2.6 * Math.pow(Math.max(0, (u - 0.84) / 0.16), 1.4);
    const at = (u: number, v: number, s: number) => {
      const rake = Math.pow(Math.max(0, (u - 0.6) / 0.4), 2) * (v - 0.35) * 7;
      return [STERN + u * (L - 4) + rake, Y0 + v * (top(u) - Y0), s * half(u, v)] as const;
    };
    const P: number[] = [], C: number[] = [], I: number[] = [];
    const red = new THREE.Color("#2b2e34"), navy = new THREE.Color("#08090b"), white = new THREE.Color("#eceef2");
    const push = (p: readonly number[], c: THREE.Color) => { P.push(p[0], p[1], p[2]); C.push(c.r, c.g, c.b); return P.length / 3 - 1; };
    for (const s of [1, -1]) {
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
        const v0 = j / NY, v1 = (j + 1) / NY, u0 = i / NX, u1 = (i + 1) / NX;
        const c = v1 <= 0.42 ? red : v1 <= 0.5 ? white : navy;
        const q = [at(u0, v0, s), at(u1, v0, s), at(u1, v1, s), at(u0, v1, s)].map((p) => push(p, c));
        if (s > 0) I.push(q[0], q[1], q[2], q[0], q[2], q[3]); else I.push(q[0], q[2], q[1], q[0], q[3], q[2]);
      }
      
    }
    for (let j = 0; j < NY; j++) { // transom
      const v0 = j / NY, v1 = (j + 1) / NY, c = v1 <= 0.42 ? red : v1 <= 0.5 ? white : navy;
      const q = [at(0, v0, -1), at(0, v0, 1), at(0, v1, 1), at(0, v1, -1)].map((p) => push(p, c));
      I.push(q[0], q[1], q[2], q[0], q[2], q[3]);
    }
    const deck = new THREE.Color("#1d2025");
    for (let i = 0; i < NX; i++) {
      const lo = (p: readonly number[]) => [p[0], p[1] - 0.7, p[2]] as const;
      const q = [at(i / NX, 1, 1), at((i + 1) / NX, 1, 1), at((i + 1) / NX, 1, -1), at(i / NX, 1, -1)].map((p) => push(lo(p), deck));
      I.push(q[0], q[1], q[2], q[0], q[2], q[3]);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3));
    g.setIndex(I); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.1, side: THREE.DoubleSide }));
    m.castShadow = m.receiveShadow = true;
    this.ship.add(m);
  }

  private buildShip() {
    this.hull();
    // Lettering on both sides of the hull
    const word = this.tex(2048, 200, (c) => {
      c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "middle";
      const f = getComputedStyle(document.body).fontFamily;
      c.font = `800 168px ${f}`; c.fontStretch = "expanded"; c.fillText("KOREA → KOSOVË", 1024, 108, 1960);
    });
    for (const s of [1, -1]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(37, 3.6), new THREE.MeshStandardMaterial({ map: word, transparent: true, roughness: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
      m.position.set(-14, 4.55, s * (B / 2 + 0.06)); if (s < 0) m.rotation.y = Math.PI;
      this.ship.add(m);
    }

    // Containers
    const CW = 6.05, CH = 2.5, CD = 2.36;
    const skin = this.tex(256, 128, (c) => {
      c.fillStyle = "#fff"; c.fillRect(0, 0, 256, 128);
      for (let x = 0; x < 256; x += 12) { const g = c.createLinearGradient(x, 0, x + 12, 0); g.addColorStop(0, "#fff"); g.addColorStop(0.45, "#c9c9c9"); g.addColorStop(0.6, "#a4a4a4"); g.addColorStop(1, "#fff"); c.fillStyle = g; c.fillRect(x, 0, 12, 128); }
      c.fillStyle = "#d6d6d6"; c.fillRect(0, 0, 256, 9); c.fillRect(0, 119, 256, 9); c.fillRect(0, 0, 9, 128); c.fillRect(247, 0, 9, 128);
    });
    const spots: [number, number, number, number][] = [];
    const bays = [-21.5, -15.2, -8.9, -2.6, 3.7, 10, 16.3, 22.6, 28.9];
    bays.forEach((x, b) => {
      const rows = b > 7 ? 4 : b > 6 ? 5 : 6;
      const max = [5, 5, 4, 5, 5, 4, 4, 3, 2][b];
      for (let r = 0; r < rows; r++) {
        const tall = Math.max(1, max - (rnd(b * 9 + r * 3.7) > 0.62 ? 1 : 0) - (rnd(b * 5.3 + r) > 0.88 ? 1 : 0));
        for (let k = 0; k < tall; k++) spots.push([x, 7.9 + CH / 2 + k * CH, (r - (rows - 1) / 2) * 2.46, b * 100 + r * 10 + k]);
      }
    });
    const inst = new THREE.InstancedMesh(new THREE.BoxGeometry(CW, CH - 0.05, CD), new THREE.MeshStandardMaterial({ map: skin, roughness: 0.6, metalness: 0.08 }), spots.length);
    const m4 = new THREE.Matrix4();
    spots.forEach(([x, y, z, s], i) => { inst.setMatrixAt(i, m4.makeTranslation(x, y, z)); inst.setColorAt(i, this.a.set(PALETTE[Math.floor(rnd(s + 4.2) * PALETTE.length)])); });
    inst.castShadow = inst.receiveShadow = true; this.ship.add(inst);

    // K marks on some outer containers
    const mark = this.tex(256, 256, (c) => {
      c.strokeStyle = "#fff"; c.lineWidth = 17; c.translate(-180, -170); c.beginPath();
      c.moveTo(210, 180); c.lineTo(210, 306); c.lineTo(388, 170); c.moveTo(210, 420); c.lineTo(210, 376); c.lineTo(390, 239); c.moveTo(306, 303); c.lineTo(402, 420); c.stroke();
    });
    const markM = new THREE.MeshStandardMaterial({ map: mark, transparent: true, roughness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
    for (const s of [1, -1]) {
      for (const [x, k] of [[-15.2, 2], [3.7, 1], [16.3, 2]]) {
        const p = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 2.05), markM);
        p.position.set(x, 7.9 + CH / 2 + k * CH, s * (2.5 * 2.46 + CD / 2 + 0.02)); if (s < 0) p.rotation.y = Math.PI;
        this.ship.add(p);
      }
    }

    // Accommodation tower
    const white = this.std("#f1f3f6"), dark = this.std("#141a28", { roughness: 0.2, metalness: 0.4 }), flame = this.std("#131519"), steel = this.std("#c9ced8");
    const win = this.std("#1a2233", { roughness: 0.2, emissive: new THREE.Color("#ffd28a"), emissiveIntensity: 0 });
    this.glow.push(win);
    const S = this.ship, X = -33.5;
    this.box(9.5, 14.5, 13, white, X, 13.6, 0, S);
    for (let f = 0; f < 5; f++) {
      const y = 9.2 + f * 2.55;
      for (const s of [1, -1]) for (let k = 0; k < 4; k++) this.box(1.1, 0.95, 0.1, win, X - 3.2 + k * 2.15, y, s * 6.52, S);
      for (let k = 0; k < 6; k++) { this.box(0.1, 0.95, 1, win, X + 4.78, y, -4.6 + k * 1.85, S); this.box(0.1, 0.95, 1, win, X - 4.78, y, -4.6 + k * 1.85, S); }
      this.box(10.2, 0.16, 14, steel, X, y - 1.22, 0, S);
    }
    this.box(8, 2.7, 18.5, white, X + 0.6, 22.2, 0, S);
    this.box(8.12, 1.15, 18.6, dark, X + 0.65, 22.55, 0, S);
    this.box(8.6, 0.3, 19, white, X + 0.6, 23.7, 0, S);
    this.box(0.5, 6, 0.5, steel, X + 1, 26.6, 0, S); this.box(0.35, 0.35, 5, steel, X + 1, 27.6, 0, S); this.box(0.4, 0.5, 3.6, white, X + 1, 29.4, 0, S);
    // Funnel with the K
    this.box(5, 12, 6.5, flame, X - 8.6, 13.4, 0, S); this.box(5.1, 1.7, 6.6, dark, X - 8.6, 20, 0, S);
    for (const z of [-1.5, 0, 1.5]) this.box(0.7, 1.6, 0.7, dark, X - 8.6, 21.4, z, S);
    for (const s of [1, -1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), markM); p.position.set(X - 8.6, 16, s * 3.27); if (s < 0) p.rotation.y = Math.PI; S.add(p); }
    // Lifeboats, hatch frames, foremast
    for (const s of [1, -1]) { const b = new THREE.Mesh(new THREE.CapsuleGeometry(1.05, 3.4, 6, 14), steel); b.rotation.z = Math.PI / 2; b.position.set(X, 12.4, s * 7.7); b.castShadow = true; S.add(b); }
    for (let b = 0; b < 8; b++) this.box(0.35, 8.5 - b * 0.55, 15 - (b > 5 ? 3 : 0), steel, -18.35 + b * 6.3, 10.5 - b * 0.25, 0, S);
    this.box(0.5, 9, 0.5, white, 40.5, 12.5, 0, S); this.box(3.4, 0.9, 3, steel, 38, 8.5, 0, S);
    // Running lights
    const lamp = (c: string, x: number, y: number, z: number) => { const m = this.std(c, { emissive: new THREE.Color(c), emissiveIntensity: 0 }); this.glow.push(m); const b = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 8), m); b.position.set(x, y, z); S.add(b); };
    lamp("#fff2cf", 40.5, 17.2, 0); lamp("#fff2cf", X + 1, 30, 0); lamp("#fff2cf", X + 1, 22, 9.6); lamp("#ff3a2a", X + 1, 22, -9.6);
  }

  /* ---------- coasts ---------- */
  private ridge(w: number, h: number, seed: number, tint: string, haze: number) {
    const n = 180, s = new THREE.Shape(); s.moveTo(-w / 2, -6);
    for (let i = 0; i <= n; i++) {
      const u = i / n; let y = 0, a = 1, f = 2.2;
      for (let o = 0; o < 6; o++) { const k = u * f + seed * (o + 1), i0 = Math.floor(k), t = smooth(k - i0); y += a * (rnd(i0 + o * 31 + seed) * (1 - t) + rnd(i0 + 1 + o * 31 + seed) * t); a *= 0.5; f *= 2.1; }
      s.lineTo(-w / 2 + u * w, h * (y / 1.95) * Math.pow(Math.sin(Math.PI * u), 0.5));
    }
    s.lineTo(w / 2, -6);
    const m = new THREE.ShaderMaterial({
      uniforms: { ...this.u, uTint: { value: new THREE.Color(tint) }, uHaze: { value: haze } }, side: THREE.DoubleSide,
      vertexShader: `varying float vY; varying vec3 vW; void main(){ vY=position.y; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
      fragmentShader: `uniform vec3 uTint,uHor,uDeep; uniform float uHaze,uNight; varying float vY; varying vec3 vW;
        void main(){ vec3 c=mix(uTint,uDeep,.35)*(1.-uNight*.75); float d=length(vW-cameraPosition);
          float f=clamp(uHaze+ (1.-exp(-pow(d/1100.,2.)))*.7 + smoothstep(26.,0.,vY)*.3,0.,1.); c=mix(c,uHor,f); gl_FragColor=vec4(c,1.);
          #include <colorspace_fragment>
        }`,
    });
    this.land.push(m);
    return new THREE.Mesh(new THREE.ShapeGeometry(s), m);
  }
  private crane(color: string) {
    const g = new THREE.Group(), m = this.std(color), d = this.std("#252b3a");
    for (const x of [-6, 6]) for (const z of [-7, 7]) this.box(1.1, 34, 1.1, m, x, 17, z, g);
    for (const z of [-7, 7]) { this.box(13, 1.2, 1.2, m, 0, 12, z, g); this.box(13, 1.2, 1.2, m, 0, 33, z, g); }
    this.box(3.4, 1.6, 74, m, 0, 34.5, 14, g);
    this.box(4.6, 3.6, 7, d, 0, 37, -12, g);
    this.box(1, 17, 1, m, 0, 43, 0, g);
    for (const [z, r, len] of [[21, 1.18, 47], [-10, -0.86, 27]]) { const b = this.box(0.35, 0.35, len, d, 0, 43, z, g); b.rotation.x = r > 0 ? 0.36 : -0.7; }
    g.traverse((o) => { o.castShadow = false; });
    return g;
  }
  private quay(g: THREE.Object3D, x: number, z: number, land: 1 | -1, colors: string[]) {
    const q = new THREE.Group(), stone = this.std("#33373e", { roughness: 0.95 });
    this.box(1100, 5, 330, stone, 420 * land, 0.6, -130, q); // the pier runs back towards its own coast
    colors.forEach((c, i) => { const k = this.crane(c); k.position.set(-84 + i * 56, 3, 22); q.add(k); });
    const geo = new THREE.BoxGeometry(6, 2.5, 2.4), m4 = new THREE.Matrix4(), at: number[][] = [];
    for (let c = 0; c < 46; c++) for (let r = 0; r < 9; r++) {
      if (c % 6 === 5 || r % 5 === 4) continue; // lanes for the trucks
      const tall = 1 + Math.floor(rnd(c * 3.3 + r * 1.7) * 4);
      for (let k = 0; k < tall; k++) at.push([-118 + c * 6.4, 4.35 + k * 2.5, 2 - r * 3.4]);
    }
    const im = new THREE.InstancedMesh(geo, this.std("#fff"), at.length);
    at.forEach(([a, b, c], i) => { im.setMatrixAt(i, m4.makeTranslation(a, b, c)); im.setColorAt(i, this.a.set(PALETTE[Math.floor(rnd(i * 1.37) * PALETTE.length)])); });
    q.add(im); q.position.set(x, 0, z); g.add(q);
  }
  private buildCoasts() {
    this.quay(this.korea, -30, -66, -1, ["#c3c8d0", "#24272d", "#8a9099", "#c3c8d0"]);
    const put = (g: THREE.Object3D, r: THREE.Mesh, x: number, z: number, ry: number) => { r.position.set(x, 0, z); r.rotation.y = ry; g.add(r); };
    put(this.korea, this.ridge(900, 95, 3.1, "#23272e", 0.25), -160, -330, 0);
    put(this.korea, this.ridge(1200, 150, 7.7, "#3b4049", 0.45), -260, -480, 0.1);
    this.scene.add(this.korea);
    // Albania: mountains straight ahead, port on the port side
    put(this.durres, this.ridge(900, 90, 11.3, "#15181c", 0.12), 330, 40, -Math.PI / 2);
    put(this.durres, this.ridge(1300, 175, 5.9, "#282c33", 0.3), 460, -40, -Math.PI / 2);
    put(this.durres, this.ridge(1700, 260, 2.4, "#434952", 0.5), 620, 60, -Math.PI / 2);
    this.quay(this.durres, 190, -74, 1, ["#c3c8d0", "#24272d", "#8a9099", "#c3c8d0"]);
    this.scene.add(this.durres);
  }

  /* ---------- frame ---------- */
  private keys<T extends { p: number }>(list: T[], p: number) {
    let i = 0; while (i < list.length - 2 && p > list[i + 1].p) i++;
    const a = list[i], b = list[i + 1];
    return [a, b, THREE.MathUtils.clamp((p - a.p) / (b.p - a.p), 0, 1)] as const;
  }
  private camPts = CAM.map(([, a]) => new THREE.Vector3(...(a as [number, number, number])));
  private aimPts = CAM.map(([, , a]) => new THREE.Vector3(...(a as [number, number, number])));
  private camCurve = new THREE.CatmullRomCurve3(this.camPts, false, "centripetal");
  private aimCurve = new THREE.CatmullRomCurve3(this.aimPts, false, "centripetal");
  private v = new THREE.Vector3();
  private w = new THREE.Vector3();

  private loop = (now: number) => {
    if (!this.active) return;
    this.raf = requestAnimationFrame(this.loop);
    const real = this.last ? (now - this.last) / 1000 : 0.016, dt = Math.min(real, 0.05);
    this.last = now;
    // Keep it fluid on modest GPUs: if a stretch of frames averages under ~45 fps, render fewer pixels
    if (real < 0.25) { this.slow += real; this.count++; }
    if (this.count === 40) {
      if (this.slow / 40 > 0.022 && this.quality > 0.6) { this.quality -= 0.13; this.resize(); }
      this.slow = this.count = 0;
    }
    const before = this.p;
    this.p += (this.target - this.p) * (this.calm ? 1 : 1 - Math.exp(-Math.min(real, 0.3) * 6));
    if (!this.calm) this.u.uT.value += dt;
    this.off += dt * (this.calm ? 0 : 9) + (this.p - before) * 520;
    this.u.uOff.value = this.off;
    this.frame(this.p);
  };

  private frame(p: number) {
    const u = this.u, t = u.uT.value;
    // light and colour of the hour
    const [a, b, k0] = this.keys(SKY, p), k = smooth(k0), mix = THREE.MathUtils.lerp;
    const col = (c: THREE.Color, x: string, y: string) => c.set(x).lerp(this.a.set(y), k);
    col(u.uHor.value, a.hor, b.hor); col(u.uZen.value, a.zen, b.zen); col(u.uDeep.value, a.deep, b.deep); col(u.uShal.value, a.shal, b.shal); col(u.uSunC.value, a.sun, b.sun);
    const el = THREE.MathUtils.degToRad(mix(a.el, b.el, k)), az = THREE.MathUtils.degToRad(mix(a.az, b.az, k));
    u.uSun.value.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
    const night = u.uNight.value = mix(a.night, b.night, k);
    this.sun.color.copy(u.uSunC.value); this.sun.intensity = mix(a.key, b.key, k);
    this.hemi.color.copy(u.uZen.value).lerp(this.a.set("#fff"), 0.45); this.hemi.groundColor.copy(u.uShal.value); this.hemi.intensity = mix(a.fill, b.fill, k) * 1.7;
    this.glow.forEach((m) => { m.emissiveIntensity = night * 2.6; });

    // swell
    this.ship.position.y = Math.sin(t * 0.7) * 0.35;
    this.ship.rotation.set(Math.sin(t * 0.52) * 0.012, 0, Math.sin(t * 0.63 + 1) * 0.009);

    // coasts slide by
    this.korea.position.x = -p * 2600; this.korea.visible = p < 0.3;
    // (Durrës rises out of the night and is reached at 70%)
    this.durres.position.x = Math.max(0, 1 - (p - 0.5) / 0.3) * 1000; this.durres.visible = p > 0.5;

    // camera
    const [c0, c1, ck] = this.keys(CAM.map(([q], i) => ({ p: q, i })), p);
    const s = (c0.i + (c1.i - c0.i) * ck) / (CAM.length - 1);
    // param by control-point index so the timing in CAM is respected
    this.camCurve.getPoint(s, this.v); this.aimCurve.getPoint(s, this.w);
    if (this.cam.aspect < 0.9) this.v.sub(this.w).multiplyScalar(1.22).add(this.w);
    if (!this.calm) this.v.y += Math.sin(t * 0.4) * 0.5;
    this.cam.position.copy(this.v); this.cam.lookAt(this.w);
    // On wide screens slide the picture right, clear of the captions
    const { x: vw, y: vh } = this.size;
    this.cam.setViewOffset(vw, vh, vw / vh > 1.2 ? -vw * 0.1 * smooth(THREE.MathUtils.clamp((p - 0.4) / 0.1, 0, 1)) : 0, 0, vw, vh);
    // Photographer's cheat: key light leans from the sun towards the lens, so colours never go muddy
    this.w.copy(this.v).normalize().multiplyScalar(0.85).add(u.uSun.value); this.w.y = Math.max(this.w.y, 0.55);
    this.sun.position.copy(this.w).normalize().multiplyScalar(150);
    this.r.render(this.scene, this.cam);
  }
}
