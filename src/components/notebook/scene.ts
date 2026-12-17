import { T } from '../../i18n/site';
/**
 * Quaderno ad anelli in three.js.
 * Disegna solo quando qualcosa si muove (nessun loop a vuoto) e libera le pagine lontane su mobile.
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Face, F, HOLES, MB, MR, MT, PH, PW, TH, TW, mergeBacks, type Action, type Imgs } from './art';
import type { Leaf } from './pages';

const U = 1.5 / 1000, W = PW * U, H = PH * U, FW = TW * U, FH = TH * U;
const CY = ((MT - MB) / 2) * U; // centro del foglio con margini rispetto al centro carta
const GAP = 0.015, CT = 0.035, NX = 30, NY = 6;

interface LeafState {
  t: number; target: number; vel: number; delay: number; dir: number; h: number;
  geo?: THREE.BufferGeometry; group: THREE.Group; mats: THREE.MeshStandardMaterial[]; faces: [Face | null, Face | null]; built: boolean; drawn: number;
}
export interface SceneState { turned: number; side: -1 | 1; single: boolean; mode: Mode }
export type Mode = 'turn' | 'orbit' | 'fan';

export class NotebookScene {
  private r: THREE.WebGLRenderer; private scene = new THREE.Scene(); private cam = new THREE.PerspectiveCamera(24, 1, 0.1, 60);
  private root = new THREE.Group(); private leaves: LeafState[] = []; private spine = new THREE.Group(); private raf = 0; private last = 0; private dead = false;
  private ray = new THREE.Raycaster(); private h0: number; private tex = new Set<THREE.Texture>(); private lastFace: Face | null = null; private lastMat!: THREE.MeshStandardMaterial; private lastMesh!: THREE.Mesh;
  private view = { x: 0, rx: 0, ry: 0, z: 8, tx: 0, trx: 0, try: 0, tz: 8 };
  private drag: { id: number; x: number; y: number; leaf: number; t0: number; moved: boolean; rx: number; ry: number; vx: number; lx: number } | null = null;
  private visible = true; private queue: number[] = []; private building = false; private job: Generator<void> | null = null; private jobLeaf = -2; private want: [number, -1 | 1] | null = null; private started = false; private k: number; private ro: ResizeObserver; private cleanup: (() => void)[] = [];
  state: SceneState = { turned: 0, side: -1, single: false, mode: 'turn' };

  constructor(private canvas: HTMLCanvasElement, private imgs: Imgs, private defs: Leaf[], private lastDef: (k: number) => Face,
    private o: { mobile: boolean; reduce: boolean; onState: (s: SceneState) => void; onAction: (a: Action) => void; onHover: (label: string) => void; onReady: () => void }) {
    this.k = o.mobile ? 0.85 : 1.1;
    const r = (this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }));
    r.setPixelRatio(Math.min(devicePixelRatio, o.mobile ? 1.5 : 2)); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    const pm = new THREE.PMREMGenerator(r), room = new RoomEnvironment(); this.scene.environment = pm.fromScene(room, 0.03).texture; this.scene.environmentIntensity = 0.42; pm.dispose(); room.dispose();
    const key = new THREE.DirectionalLight('#fff4e4', 2.15); key.position.set(-2.6, 3.1, 5.2); key.castShadow = true;
    const ms = o.mobile ? 1024 : 2048; key.shadow.mapSize.set(ms, ms); Object.assign(key.shadow.camera, { left: -2.5, right: 2.5, top: 2.1, bottom: -2.1, near: 1, far: 12 }); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.008; key.shadow.radius = o.mobile ? 4 : 7;
    this.scene.add(key, new THREE.HemisphereLight('#ffffff', '#cbb9a0', 0.85));

    const n = defs.length - 1; this.h0 = (n * GAP) / 2 + 0.028 + CT / 2;
    this.scene.add(this.root); this.hardware();
    defs.forEach((_, i) => this.leaves.push(this.makeLeaf(i, n)));
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: 0.34, color: '#1c130a' })); floor.position.z = -this.h0 - CT / 2 - 0.004; floor.receiveShadow = true; this.root.add(floor);

    const on = (t: EventTarget, e: string, f: any, op?: any) => { t.addEventListener(e, f, op); this.cleanup.push(() => t.removeEventListener(e, f, op)); };
    on(canvas, 'pointerdown', this.down); on(canvas, 'pointermove', this.move); on(canvas, 'pointerup', this.up); on(canvas, 'pointercancel', this.up); on(canvas, 'pointerleave', () => { if (!this.drag && this.state.mode === 'turn') { this.view.trx = this.view.try = 0; this.kick(); } o.onHover(''); });
    on(canvas, 'webglcontextlost', (e: Event) => e.preventDefault()); on(canvas, 'webglcontextrestored', () => { this.leaves.forEach((_, i) => this.free(i)); this.lastFace = null; this.job = null; this.jobLeaf = -2; this.schedule(); });
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(canvas.parentElement!);
    this.resize(); this.view.x = this.view.tx; this.view.z = this.view.tz; this.schedule();
  }

  // ───────── costruzione ─────────
  private faceTex(f: Face): [THREE.CanvasTexture, THREE.CanvasTexture] {
    const a = new THREE.CanvasTexture(f.color), b = new THREE.CanvasTexture(f.orm); a.colorSpace = THREE.SRGBColorSpace; a.anisotropy = 8; b.anisotropy = 4;
    for (const t of [a, b]) {
      if (f.back) { t.repeat.x = -1; t.offset.x = 1; }
      // dopo l'upload in GPU la copia su canvas non serve più: si libera subito la memoria
      t.onUpdate = () => { const c = t.image as HTMLCanvasElement; t.onUpdate = null as any; queueMicrotask(() => { c.width = c.height = 1; }); }; this.tex.add(t);
    }
    return [a, b];
  }
  private dress(m: THREE.MeshStandardMaterial, f: Face) {
    for (const t of [m.map, m.bumpMap]) if (t) { t.dispose(); this.tex.delete(t); }
    const [a, b] = this.faceTex(f); m.map = a; m.bumpMap = m.roughnessMap = m.metalnessMap = b; m.bumpScale = 2.2; m.roughness = 1; m.metalness = 1; m.color.set('#fff'); m.needsUpdate = true;
    const d = m.userData.depth as THREE.MeshDepthMaterial | undefined; if (d) { d.map = a; d.needsUpdate = true; m.userData.mesh.castShadow = true; }
  }
  private paperMat(side: THREE.Side) { return new THREE.MeshStandardMaterial({ side, color: '#e9e5da', roughness: 0.9, alphaTest: 0.6, alphaToCoverage: true }); }

  private slab(w: number, h: number, d: number, rad: number, m: THREE.Material) {
    const s = new THREE.Shape(), b = 0.006; w -= 2 * b; h -= 2 * b; s.moveTo(-w / 2 + rad, -h / 2); s.lineTo(w / 2 - rad, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + rad); s.lineTo(w / 2, h / 2 - rad); s.quadraticCurveTo(w / 2, h / 2, w / 2 - rad, h / 2); s.lineTo(-w / 2 + rad, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - rad); s.lineTo(-w / 2, -h / 2 + rad); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + rad, -h / 2);
    const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 6 }); g.translate(0, 0, -d / 2 + b); const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o;
  }
  private metal!: THREE.MeshStandardMaterial; private chrome!: THREE.MeshStandardMaterial;

  private hardware() {
    const b = new THREE.Texture(this.imgs['t-brushed'] as HTMLImageElement); b.wrapS = b.wrapT = THREE.MirroredRepeatWrapping; b.repeat.set(0.42, 0.8); b.colorSpace = THREE.SRGBColorSpace; b.anisotropy = 8; b.needsUpdate = true;
    const b2 = b.clone(); b2.colorSpace = THREE.NoColorSpace; b2.needsUpdate = true; this.tex.add(b); this.tex.add(b2);
    this.metal = new THREE.MeshStandardMaterial({ color: '#8a8c93', map: b, roughnessMap: b2, bumpMap: b2, bumpScale: 0.35, roughness: 0.95, metalness: 0.82, envMap: this.scene.environment, envMapIntensity: 0.72 });
    this.chrome = new THREE.MeshStandardMaterial({ color: '#d4d7dd', roughness: 0.2, metalness: 1 });
    const gray = new THREE.MeshStandardMaterial({ color: '#80838b', roughness: 0.38, metalness: 0.85 });
    // dorso (ruota di metà angolo con la copertina) + meccanismo ad anelli
    const sp = this.slab(this.h0 * 2 + CT, H + 0.084, CT, 0.02, this.metal); sp.position.z = -this.h0 + 0.004; this.spine.add(sp);
    const rail = this.slab(0.085, H * 0.93, 0.03, 0.03, gray); rail.position.z = -this.h0 + 0.035; this.spine.add(rail); this.root.add(this.spine);
    const ring = new THREE.TorusGeometry(0.094, 0.0095, 12, 40);
    for (const y of HOLES) { const m = new THREE.Mesh(ring, this.chrome); m.rotation.x = Math.PI / 2; m.position.y = H / 2 - y * H; m.castShadow = true; this.root.add(m); }
    // retrocopertina
    const bc = this.slab(W + 0.175, H + 0.09, CT, 0.05, this.metal); bc.position.set(W / 2 - 0.0125, 0, -this.h0); this.root.add(bc);
    this.lastMat = this.paperMat(THREE.FrontSide); const p = new THREE.Mesh(new THREE.PlaneGeometry(FW, FH), this.lastMat); p.position.set(FW / 2, CY, -this.h0 + CT / 2 + 0.003); p.receiveShadow = true; p.userData = { leaf: -1, side: 0 }; p.visible = false; this.lastMesh = p; this.root.add(p);
  }

  private makeLeaf(i: number, n: number): LeafState {
    const group = new THREE.Group(); this.root.add(group);
    const s: LeafState = { t: 0, target: 0, vel: 0, delay: 0, dir: 1, h: i === 0 ? this.h0 : ((n - 1) / 2 - (i - 1)) * GAP, group, mats: [this.paperMat(THREE.FrontSide), this.paperMat(THREE.BackSide)], faces: [null, null], built: false, drawn: -1 };
    if (i === 0) { this.cover(s); return s; }
    const g = (s.geo = new THREE.BufferGeometry()), cnt = (NX + 1) * (NY + 1), uv = new Float32Array(cnt * 2), idx: number[] = [];
    for (let y = 0, p = 0; y <= NY; y++) for (let x = 0; x <= NX; x++) { uv[p++] = x / NX; uv[p++] = 1 - y / NY; }
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const a = y * (NX + 1) + x, b = a + 1, c = a + NX + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(cnt * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(cnt * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 4); g.boundingBox = new THREE.Box3(new THREE.Vector3(-3, -3, -3), new THREE.Vector3(3, 3, 3));
    group.visible = false;
    s.mats.forEach((m, side) => { const o = new THREE.Mesh(g, m); m.shadowSide = THREE.DoubleSide; if (side === 0) { m.userData = { mesh: o, depth: (o.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaTest: 0.6 })) }; } o.receiveShadow = true; o.frustumCulled = false; o.userData = { leaf: i, side }; group.add(o); });
    return s;
  }

  private cover(s: LeafState) {
    const g = s.group, z = this.h0, top = z + CT / 2, b = this.slab(W + 0.175, H + 0.09, CT, 0.05, this.metal); b.position.set(W / 2 - 0.0125, 0, z); g.add(b);
    const art = new THREE.Mesh(new THREE.PlaneGeometry(W, H), s.mats[0]); art.position.set(W / 2, 0, top + 0.003); art.userData = { leaf: 0, side: 0, flat: true }; art.receiveShadow = true; g.add(art);
    const lin = new THREE.Mesh(new THREE.PlaneGeometry(FW, FH), s.mats[1]); lin.position.set(FW / 2, CY, z - CT / 2 - 0.003); lin.receiveShadow = true; lin.userData = { leaf: 0, side: 1 }; g.add(lin);
    // targhetta con lettere in rilievo
    const c = document.createElement('canvas'), e = document.createElement('canvas'); c.width = e.width = 1400; c.height = e.height = 330; const x = c.getContext('2d')!, y = e.getContext('2d')!;
    x.fillStyle = '#1a1a1d'; x.fillRect(0, 0, 1400, 330); y.fillStyle = 'rgb(60,120,190)'; y.fillRect(0, 0, 1400, 330);
    for (const [q, col] of [[x, '#e6e7ea'], [y, 'rgb(255,64,255)']] as const) { q.fillStyle = col; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = `900 112px ${F.WIDE}`; q.fillText('DANILO’S', 700, 108); q.fillText('NOTEBOOK', 700, 232); q.lineWidth = 5; q.strokeStyle = col; q.beginPath(); q.roundRect(26, 26, 1348, 278, 16); q.stroke(); }
    const tc = new THREE.CanvasTexture(c), te = new THREE.CanvasTexture(e); tc.colorSpace = THREE.SRGBColorSpace; tc.anisotropy = te.anisotropy = 8; this.tex.add(tc); this.tex.add(te);
    const pw = 1.16, ph = pw * (330 / 1400), py = H / 2 - 0.29, body = this.slab(pw + 0.03, ph + 0.03, 0.03, 0.025, new THREE.MeshStandardMaterial({ color: '#1d1d20', roughness: 0.45, metalness: 0.8 })); body.position.set(W / 2 + 0.06, py, top + 0.012); g.add(body);
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshStandardMaterial({ map: tc, bumpMap: te, roughnessMap: te, metalnessMap: te, bumpScale: 5, roughness: 1, metalness: 0.55 })); pl.position.set(W / 2 + 0.06, py, top + 0.0285); pl.receiveShadow = true; g.add(pl);
    // viti, cerniere, piega
    const sc = new THREE.CylinderGeometry(0.017, 0.019, 0.012, 20); sc.rotateX(Math.PI / 2); const slot = new THREE.BoxGeometry(0.024, 0.004, 0.004), dk = new THREE.MeshStandardMaterial({ color: '#0c0c0e', roughness: 0.6 });
    const screw = (sx: number, sy: number, z0: number, a: number) => { const m = new THREE.Mesh(sc, this.chrome); m.position.set(sx, sy, z0); m.castShadow = true; const l = new THREE.Mesh(slot, dk); l.position.set(sx, sy, z0 + 0.006); l.rotation.z = a; g.add(m, l); };
    ([[-0.045, 1, 0.4], [W + 0.015, 1, 1.2], [-0.045, -1, 2], [W + 0.015, -1, 0.9]] as const).forEach(([sx, s2, a]) => screw(sx, s2 * (H / 2 - 0.02), top + 0.005, a));
    const gray = new THREE.MeshStandardMaterial({ color: '#8f929a', roughness: 0.35, metalness: 0.9 });
    for (const hy of [0.42, -0.62]) { const m = this.slab(0.13, 0.16, 0.014, 0.012, gray); m.position.set(-0.045, hy, top + 0.006); g.add(m); screw(-0.045, hy + 0.04, top + 0.015, 0.7); screw(-0.045, hy - 0.04, top + 0.015, 2.2); }
    const fold = new THREE.Mesh(new THREE.BoxGeometry(0.008, H + 0.06, 0.002), dk); fold.position.set(0.1, 0, top + 0.001); g.add(fold);
  }

  // ───────── texture a richiesta ─────────
  private ready(i: number) { return i < 0 || i >= this.leaves.length || this.leaves[i].built; }
  /** Passi piccoli per costruire un foglio (o la pagina finale, i = -1): un pezzo di collage o un caricamento in GPU alla volta. */
  private *steps(i: number): Generator<void> {
    const faces = i < 0 ? [this.lastDef(this.k)] : [this.defs[i].front(this.k), this.defs[i].back(this.k)]; yield;
    for (const f of faces) while (f.ops.length) { f.ops.shift()!(); yield; }
    if (i > 0) { mergeBacks(faces[0], faces[1]); yield; }
    const mats = i < 0 ? [this.lastMat] : this.leaves[i].mats;
    for (let j = 0; j < faces.length; j++) { this.dress(mats[j], faces[j]); for (const t of [mats[j].map!, mats[j].bumpMap!]) { this.r.initTexture(t); yield; } }
    if (i < 0) { this.lastFace = faces[0]; this.lastMesh.visible = true; } else { const l = this.leaves[i]; l.faces = [faces[0], faces[1]]; l.built = true; this.show(i, true); }
    this.kick();
  }
  /** senza texture il foglio resta nascosto; della copertina si nascondono solo le due facce stampate */
  private show(i: number, v: boolean) { const g = this.leaves[i].group; if (i > 0) g.visible = v; else g.children.forEach((c) => { if (c.userData.leaf === 0) c.visible = v; }); }
  private free(i: number) {
    const l = this.leaves[i]; if (!l.built) return; l.built = false; l.faces = [null, null]; this.show(i, false);
    for (const m of l.mats) { for (const t of [m.map, m.bumpMap]) if (t) { t.dispose(); this.tex.delete(t); } m.map = m.bumpMap = m.roughnessMap = m.metalnessMap = null; m.metalness = 0; m.roughness = 0.9; m.color.set('#e9e5da'); m.needsUpdate = true; if (m.userData.mesh) m.userData.mesh.castShadow = false; }
  }
  private schedule() {
    const c = this.want?.[0] ?? this.state.turned, far = this.o.mobile ? 2 : 99, dist = (i: number) => Math.abs(i - c + 0.5);
    this.queue = this.leaves.map((_, i) => i).filter((i) => i !== this.jobLeaf && !this.leaves[i].built && dist(i) <= far).sort((a, b) => dist(a) - dist(b));
    if (!this.lastFace && this.jobLeaf !== -1 && (!this.o.mobile || c > this.leaves.length - 3)) this.queue.push(-1);
    if (!this.building) { this.building = true; this.idle(); }
  }
  private idle() { 'requestIdleCallback' in window ? requestIdleCallback(this.work, { timeout: 250 }) : setTimeout(() => this.work(), 12); }
  private work = (d?: IdleDeadline) => {
    if (this.dead) return;
    if (this.drag || (!this.want && this.leaves.some((l) => l.t !== l.target))) { setTimeout(() => this.idle(), 100); return; } // mai mentre si sfoglia
    const t0 = performance.now(), budget = d && !d.didTimeout ? Math.min(8, d.timeRemaining() - 3) : 5;
    do {
      if (!this.job) {
        if (this.o.mobile && !this.want) this.leaves.forEach((_, j) => { if (Math.abs(j - this.state.turned + 0.5) > 3) this.free(j); });
        const i = this.queue.shift(); if (i === undefined) { this.building = false; return; } this.jobLeaf = i; this.job = this.steps(i);
      }
      if (this.job.next().done) {
        this.job = null; this.jobLeaf = -2; if (!this.started && this.ready(0) && this.ready(1)) { this.started = true; this.o.onReady(); }
        if (this.want && this.ready(this.want[0] - 1) && this.ready(this.want[0])) { const [t, sd] = this.want; this.want = null; this.o.onHover(''); this.go(t, sd); break; }
      }
    } while (performance.now() - t0 < budget);
    this.idle();
  };

  // ───────── deformazione della carta ─────────
  private pose(i: number) {
    const l = this.leaves[i];
    if (i === 0) { l.group.rotation.y = -Math.PI * l.t; this.spine.rotation.y = (Math.PI / 2) * (1 - l.t); return; }
    const P = l.geo!.attributes.position as THREE.BufferAttribute, N = l.geo!.attributes.normal as THREE.BufferAttribute, p = P.array as Float32Array, n = N.array as Float32Array;
    const sw = Math.sin(Math.PI * l.t), ds = FW / NX, cs = Math.cos(Math.PI * l.t); let q = 0;
    for (let y = 0; y <= NY; y++) {
      const yy = FH / 2 + CY - (y / NY) * FH, tw = 0.16 * sw * l.dir * (yy / H); let px = 0, pz = 0;
      for (let x = 0; x <= NX; x++) {
        const s = x * ds, u = s / W, th = Math.PI * l.t + sw * (1.25 * l.dir * (u - 0.38) + tw * u), ct = Math.cos(th), st = Math.sin(th);
        if (x > 0) { px += ct * ds; pz += st * ds; }
        const e = (s - 0.27) / 0.2, g = 0.02 * Math.exp(-e * e) * cs, dg = (-2 * e / 0.2) * g, o = l.h + g;
        p[q] = px - st * o; p[q + 1] = yy; p[q + 2] = pz + ct * o;
        const nx = -st - dg * ct, nz = ct - dg * st, len = Math.hypot(nx, nz); n[q] = nx / len; n[q + 1] = 0; n[q + 2] = nz / len; q += 3;
      }
    }
    P.needsUpdate = N.needsUpdate = true;
  }

  // ───────── ciclo: gira solo finché c'è movimento ─────────
  kick() { if (!this.raf && !this.dead && this.visible) { this.last = performance.now(); this.raf = requestAnimationFrame(this.tick); } }
  setVisible(v: boolean) { this.visible = v; if (v) this.kick(); else { cancelAnimationFrame(this.raf); this.raf = 0; } }
  private tick = (now: number) => {
    this.raf = 0; const dt = Math.min(0.034, (now - this.last) / 1000 || 0.016); this.last = now; let busy = false;
    this.leaves.forEach((l, i) => {
      if (l.delay > 0) { l.delay -= dt; busy = true; }
      else if (l.t !== l.target && !(this.drag && this.drag.leaf === i)) {
        if (this.o.reduce) l.t = l.target;
        else { const w = 5.2; l.vel += (w * w * (l.target - l.t) - 2 * w * l.vel) * dt; l.t += l.vel * dt; if (Math.abs(l.target - l.t) < 0.0006 && Math.abs(l.vel) < 0.01) { l.t = l.target; l.vel = 0; } else busy = true; }
      }
      const key = l.t * 10 + l.dir; if (key !== l.drawn) { l.drawn = key; this.pose(i); }
    });
    const v = this.view, f = this.o.reduce ? 1 : 1 - Math.exp(-dt * 6);
    for (const [a, b] of [['x', 'tx'], ['rx', 'trx'], ['ry', 'try'], ['z', 'tz']] as const) { const d = v[b] - v[a]; if (Math.abs(d) > 0.0004) { v[a] += d * f; busy = true; } else v[a] = v[b]; }
    this.root.rotation.set(v.rx, v.ry, 0); this.root.position.set(0, 0, 0); this.cam.position.set(v.x, 0, v.z); this.cam.lookAt(v.x, 0, 0);
    if (this.state.mode !== 'turn') { this.cam.position.x = 0; this.cam.lookAt(0, 0, 0); this.root.position.x = -v.x; }
    this.r.render(this.scene, this.cam); if (busy) this.kick();
  };

  private resize() {
    const el = this.canvas.parentElement!, w = el.clientWidth, h = el.clientHeight; if (!w || !h) return;
    this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); const s = w / h < 1.05; if (s !== this.state.single) { this.state = { ...this.state, single: s }; this.o.onState(this.state); } this.frame(); this.kick();
  }
  /** inquadra: chiuso, apertura intera, oppure una pagina alla volta su schermi stretti */
  private frame() {
    const { turned, single, side, mode } = this.state, max = this.leaves.length, closed = turned === 0, v = this.view; const tan = Math.tan((this.cam.fov * Math.PI) / 360), solo = closed || (single && mode === 'turn');
    const w = mode === 'fan' ? 4.6 : solo ? W + (closed ? 0.62 : 0.3) : 2 * W + 0.62, h = H + (mode === 'turn' ? 0.5 : mode === 'fan' ? 1.55 : 1.15);
    v.tz = Math.max(h / 2 / tan, w / 2 / tan / this.cam.aspect) + this.h0; v.tx = closed ? W / 2 + 0.02 : mode === 'turn' && single ? side * (W / 2 + 0.045) : 0; void max;
  }

  // ───────── comandi ─────────
  go(turned: number, side: -1 | 1 = -1) {
    const max = this.leaves.length; turned = Math.max(0, Math.min(max, turned)); const prev = this.state.turned, fw = turned > prev; let d = 0;
    // salto lontano: prima si prepara la pagina d'arrivo, poi ci si muove
    if (!this.ready(turned - 1) || !this.ready(turned)) { this.want = [turned, side]; this.o.onHover(T('cerco la pagina…', 'finding the page…')); this.schedule(); return; } this.want = null;
    const order = this.leaves.map((_, i) => i); if (!fw) order.reverse();
    for (const i of order) { const l = this.leaves[i], t = i < turned ? 1 : 0; if (l.target !== t || l.t !== t) { if (l.target !== t || this.state.mode === 'fan') l.delay = d; d += 0.09; l.dir = t ? 1 : -1; l.target = t; } }
    this.state = { ...this.state, turned, side, mode: 'turn' }; this.view.trx = this.view.try = 0; this.frame(); this.o.onState(this.state); this.schedule(); this.kick();
  }
  step(d: 1 | -1) {
    const { turned, single, side } = this.state, max = this.leaves.length;
    if (single && turned > 0) { if (d === 1 && side === -1) return this.go(turned, 1); if (d === -1 && side === 1) return this.go(turned, -1); if (d === 1 && turned === max) return; }
    this.go(turned + d, single && d === -1 && turned - 1 > 0 ? 1 : -1);
  }
  setMode(m: Mode) {
    if (m === 'turn') return this.go(this.state.turned, this.state.side);
    let { turned } = this.state; const v = this.view;
    if (m === 'fan') { if (turned === 0) turned = 1; const shown = this.leaves.map((_, i) => i).filter((i) => i > 0 && this.leaves[i].built); this.leaves.forEach((l, i) => { l.dir = 1; l.delay = i * 0.04; const j = shown.indexOf(i); l.target = i === 0 ? 1 : j < 0 ? (i < turned ? 1 : 0) : 0.86 - 0.72 * (j / Math.max(1, shown.length - 1)); }); v.trx = -0.42; v.try = 0.12; }
    else { this.leaves.forEach((l, i) => { l.target = i < turned ? 1 : 0; }); v.trx = -0.38; v.try = 0.5; }
    this.state = { ...this.state, turned, mode: m }; this.frame(); this.o.onState(this.state); this.kick();
  }

  private at(e: PointerEvent) { const b = this.canvas.getBoundingClientRect(); return new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1); }
  private pick(e: PointerEvent) {
    this.ray.setFromCamera(this.at(e), this.cam); const hit = this.ray.intersectObjects(this.root.children, true).find((h) => h.object.userData.leaf !== undefined); if (!hit || !hit.uv) return null;
    const { leaf, side, flat } = hit.object.userData, f = leaf === -1 ? this.lastFace : this.leaves[leaf].faces[side as 0 | 1]; if (!f) return null;
    const u = side ? 1 - hit.uv.x : hit.uv.x, x = flat ? u * PW : u * TW - (side ? MR : 0), y = flat ? (1 - hit.uv.y) * PH : (1 - hit.uv.y) * TH - MT; return { leaf: leaf as number, hit: f.find(x, y), x, y };
  }
  private down = (e: PointerEvent) => {
    if (e.button) return; const { mode, turned } = this.state, nx = this.at(e).x, v = this.view; let leaf = -1;
    if (mode === 'turn') { const wx = v.x + nx * Math.tan((this.cam.fov * Math.PI) / 360) * this.cam.aspect * v.z; leaf = turned === 0 || wx > 0 ? turned : turned - 1; if (leaf >= this.leaves.length) leaf = -1; }
    this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, vx: 0, leaf, t0: leaf >= 0 ? this.leaves[leaf].t : 0, moved: false, rx: v.trx, ry: v.try }; 
  };
  private move = (e: PointerEvent) => {
    const d = this.drag, v = this.view, w = this.canvas.clientWidth;
    if (!d) {
      if (e.pointerType !== 'mouse') return; if (this.state.mode === 'turn') { const p = this.at(e); v.try = p.x * 0.07; v.trx = -p.y * 0.05; this.kick(); }
      const h = this.state.mode === 'turn' ? this.pick(e)?.hit : null; this.canvas.style.cursor = h ? 'pointer' : 'grab'; this.o.onHover(h?.label ?? ''); return;
    }
    if (d.id !== e.pointerId) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (!d.moved && Math.hypot(dx, dy) > 7) { d.moved = true; this.canvas.setPointerCapture(e.pointerId); } if (!d.moved) return;
    d.vx = d.vx * 0.6 + (e.clientX - d.lx) * 0.4; d.lx = e.clientX; this.canvas.style.cursor = 'grabbing';
    if (this.state.mode !== 'turn') { v.try = THREE.MathUtils.clamp(d.ry + dx * 0.008, -1.35, 1.35); v.trx = THREE.MathUtils.clamp(d.rx + dy * 0.006, -1.1, 0.5); }
    else if (d.leaf >= 0 && !(this.state.single && this.state.turned > 0)) { const l = this.leaves[d.leaf], half = w * (this.state.turned === 0 ? 0.6 : 0.62); l.dir = l.target ? -1 : 1; l.vel = 0; l.delay = 0; l.t = THREE.MathUtils.clamp(d.t0 - dx / half, 0.0001, 0.9999); }
    this.kick();
  };
  private up = (e: PointerEvent) => {
    const d = this.drag; if (!d || d.id !== e.pointerId) return; this.drag = null; this.canvas.style.cursor = 'grab'; const { mode, turned, single } = this.state;
    if (mode === 'turn' && d.moved) {
      if (e.type === 'pointercancel') { this.kick(); return; }
      if (single && turned > 0) { if (Math.abs(e.clientX - d.x) > 36) this.step(e.clientX < d.x ? 1 : -1); }
      else if (d.leaf >= 0) { const l = this.leaves[d.leaf], want = Math.abs(d.vx) > 4 ? d.vx < 0 : l.t > 0.4; this.go(want ? d.leaf + 1 : d.leaf); }
    } else if (!d.moved && e.type !== 'pointercancel') {
      if (mode === 'fan') this.setMode('turn'); else if (mode === 'turn') { const p = this.pick(e); if (p?.hit) this.o.onAction(p.hit.action); else if (p && !single) this.step(turned === 0 || d.leaf === turned ? 1 : -1); else if (p && turned === 0) this.step(1); }
    }
    this.kick();
  };

  dispose() {
    this.dead = true; cancelAnimationFrame(this.raf); this.ro.disconnect(); this.cleanup.forEach((f) => f()); this.tex.forEach((t) => t.dispose()); this.scene.environment?.dispose();
    this.scene.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.geometry.dispose(); (Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => x.dispose()); } }); this.r.dispose(); this.r.forceContextLoss();
  }
}
