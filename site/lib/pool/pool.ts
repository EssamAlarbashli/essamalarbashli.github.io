import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { clamp, lerp, smooth } from '../math';
import { fullscreenVertex, waterFragment, waterVertex, waveFragment } from './shaders';
import { LIGHT_ONLY, makeToys, type Toy } from './toys';

/** 100 CSS pixels at the water line are 1 world unit, so the layout below is written in pixels. */
const PX = 100;
const STEP = 1 / 60;
const FOV = 30;

export type Box = { x: number; y: number; w: number; h: number };
export type Spot = { x: number; y: number; size: number };
export type Layout = { pool: Box; radius: number; depth: number; spots: Record<string, Spot>; words: boolean };
export type Words = { title: string; lines: string[]; x: number; y: number; w: number; titleSize: number; lineSize: number };

type Floater = Toy & {
  id: string; x: number; z: number; vx: number; vz: number; y: number; vy: number;
  size: number; spin: number; vspin: number; phase: number; fromX: number; fromZ: number; hover: number; wait: number; wet: boolean; trail: number;
};
type Options = {
  canvas: HTMLCanvasElement;
  asset: (path: string) => string;
  night: boolean;
  calm: boolean;
  onPick: (id: string) => void;
  onHover: (id: string | null) => void;
  place: (id: string, x: number, y: number, size: number, shown: number) => void;
};

const NO_DROP = new THREE.Vector4(0, 0, 0, 0);   // a bare Vector4 has w = 1, which would dent the middle of the pool

export class Pool {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 200);
  private above = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 40);
  private water: THREE.ShaderMaterial;
  private waves: THREE.ShaderMaterial;
  private flat = new THREE.Scene();
  private flatCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private sim: THREE.WebGLRenderTarget[] = [];
  private shadows: THREE.WebGLRenderTarget;
  private silhouette = new THREE.MeshBasicMaterial({ color: '#fff', side: THREE.DoubleSide });
  private surface: THREE.Mesh;
  private sun = new THREE.DirectionalLight('#ffffff', 2);
  private sky = new THREE.HemisphereLight('#ffffff', '#3b4bd8', 0.6);
  private floaters: Floater[] = [];
  private drops: THREE.Vector4[] = Array.from({ length: 8 }, () => new THREE.Vector4());
  private queue: THREE.Vector4[] = [];
  private rect = new THREE.Vector4(0, 0, 1, 1);
  private from: Box | null = null;
  private layout!: Layout;
  private shift = 1;
  private night: number;
  private nightTo: number;
  private time = 0;
  private rest = 0;
  private last = 0;
  private raf = 0;
  private width = 1;
  private height = 1;
  private words: Words | null = null;
  private wordsShown = 0;
  private reveal = 0;
  private pointer = { x: 0, z: 0, inside: false };
  private held: { f: Floater; id: number; dx: number; dz: number; sx: number; sy: number; moved: boolean } | null = null;
  private hovered: Floater | null = null;
  private ratio = 0;
  private slow = 0;
  private quick = 0;
  private removers: (() => void)[] = [];

  constructor(private o: Options) {
    this.night = this.nightTo = o.night ? 1 : 0;
    this.renderer = new THREE.WebGLRenderer({ canvas: o.canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    const room = new RoomEnvironment();
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(room, 0.04).texture;
    pmrem.dispose();

    const float = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    this.sim = [new THREE.WebGLRenderTarget(4, 4, float), new THREE.WebGLRenderTarget(4, 4, float)];
    this.shadows = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });

    const shape = { uRect: { value: this.rect }, uRadius: { value: 0.3 } };
    this.waves = new THREE.ShaderMaterial({
      vertexShader: fullscreenVertex, fragmentShader: waveFragment, depthTest: false, depthWrite: false,
      uniforms: { ...shape, uPrev: { value: null }, uTexel: { value: new THREE.Vector2() }, uView: { value: new THREE.Vector2() }, uDrops: { value: this.drops } },
    });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.waves);
    quad.frustumCulled = false;
    this.flat.add(quad);

    const blank = new THREE.DataTexture(new Uint8Array(4), 1, 1);
    blank.needsUpdate = true;
    this.water = new THREE.ShaderMaterial({
      vertexShader: waterVertex, fragmentShader: waterFragment, toneMapped: false,
      uniforms: {
        ...shape, uSim: { value: null }, uShade: { value: this.shadows.texture }, uText: { value: blank },
        uView: this.waves.uniforms.uView, uCam: { value: this.camera.position }, uTime: { value: 0 }, uDepth: { value: 2 },
        uNight: { value: this.night }, uPixel: { value: 0.01 }, uReveal: { value: 0 }, uWords: { value: 0 },
        uTextRect: { value: new THREE.Vector4(0, 0, 1, 1) }, uTiles: { value: new THREE.Vector3(0.05, 0.03, 1) },
      },
    });
    const plane = new THREE.PlaneGeometry(1, 1);
    plane.rotateX(-Math.PI / 2);
    this.surface = new THREE.Mesh(plane, this.water);
    this.surface.frustumCulled = false;
    this.scene.add(this.surface);

    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.bias = -0.0006;
    this.sun.shadow.normalBias = 0.02;
    this.sun.shadow.radius = 3;
    this.scene.add(this.sun, this.sun.target, this.sky);

    const toys = makeToys(o.asset);
    Object.entries(toys).forEach(([id, toy], i) => {
      this.scene.add(toy.group);
      this.floaters.push({ ...toy, id, x: 0, z: 0, vx: 0, vz: 0, y: 0, vy: 0, size: 0.5, spin: 0, vspin: 0, phase: i * 1.7, fromX: 0, fromZ: 0, hover: 0, wait: 0, wet: true, trail: 0 });
    });
    this.camera.layers.enable(LIGHT_ONLY);
    this.camera.up.set(0, 0, -1);
    this.above.up.set(0, 0, -1);
    this.listen();
  }

  // ---------- layout ----------

  resize(width: number, height: number) {
    this.width = width; this.height = height;
    const w = width / PX, h = height / PX;
    this.camera.aspect = width / height;
    this.camera.position.set(0, h / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2)), 0);
    this.camera.lookAt(0, 0, 0);
    this.camera.updateProjectionMatrix();
    Object.assign(this.above, { left: -w / 2, right: w / 2, top: h / 2, bottom: -h / 2 });
    this.above.position.set(0, 20, 0);
    this.above.lookAt(0, 0, 0);
    this.above.updateProjectionMatrix();
    this.surface.scale.set(w, 1, h);
    const s = this.sun.shadow.camera, reach = Math.max(w, h) / 2 + 1;
    Object.assign(s, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 40 });
    s.updateProjectionMatrix();
    this.sun.position.set(0.3, 1, -0.42).multiplyScalar(18);

    const cell = Math.max(5, Math.sqrt((width * height) / 60000));
    const sw = Math.round(width / cell), sh = Math.round(height / cell);
    this.sim.forEach((t) => t.setSize(sw, sh));
    this.waves.uniforms.uTexel.value.set(1 / sw, 1 / sh);
    this.waves.uniforms.uView.value.set(w, h);
    this.shadows.setSize(Math.round(width / 2), Math.round(height / 2));
    this.setRatio(this.ratio || Math.min(devicePixelRatio, 2));
    this.renderer.setSize(width, height, false);
  }

  private setRatio(ratio: number) {
    this.ratio = ratio;
    this.renderer.setPixelRatio(ratio);
    this.water.uniforms.uPixel.value = 1 / PX / ratio;
  }

  /** The pool changes shape and the objects swim to their new places. `drop` lets them fall in from above. */
  arrange(layout: Layout, how: 'drop' | 'swim' | 'jump') {
    const first = !this.layout;
    this.from = first || how === 'jump' ? null : this.box();
    this.shift = this.from && !this.o.calm ? 0 : 1;
    this.layout = layout;
    if (this.shift === 1) this.setBox(layout.pool, layout.radius, layout.depth);
    this.floaters.forEach((f, i) => {
      const to = this.home(f);
      if (how === 'swim' && !this.o.calm) { f.fromX = f.x; f.fromZ = f.z; return; }
      Object.assign(f, { x: to.x, z: to.z, vx: 0, vz: 0, size: to.size, y: 0, vy: 0, wet: true, wait: 0 });
      if (how === 'drop' && !this.o.calm) Object.assign(f, { y: 14, wet: false, wait: 0.5 + i * 0.17, vspin: (i % 2 ? 1 : -1) * 2.5 });
    });
    if (how === 'jump' || this.o.calm) { this.reveal = 1.6; this.wordsShown = layout.words ? 1 : 0; }
  }
  private home(f: Floater) {
    const s = this.layout.spots[f.id];
    // An object this layout leaves out shrinks away where it is.
    if (!s) return { x: f.x, z: f.z, size: 0 };
    return { x: (s.x - this.width / 2) / PX, z: (s.y - this.height / 2) / PX, size: s.size / PX };
  }
  private box(): Box {
    const r = this.rect;
    return { x: (r.x - r.z) * PX + this.width / 2, y: (r.y - r.w) * PX + this.height / 2, w: r.z * 2 * PX, h: r.w * 2 * PX };
  }
  private setBox(b: Box, radius: number, depth: number) {
    this.rect.set((b.x + b.w / 2 - this.width / 2) / PX, (b.y + b.h / 2 - this.height / 2) / PX, b.w / 2 / PX, b.h / 2 / PX);
    this.waves.uniforms.uRadius.value = radius / PX;
    this.water.uniforms.uDepth.value = depth / PX;
  }

  /** Draws the greeting once; the shader then lays it in tiles on the floor. */
  write(words: Words, depth: number, font: string) {
    this.words = words;
    const pad = 12, scale = Math.min(2, 3000 / words.w);
    const h = words.titleSize * 1.5 + words.lines.length * words.lineSize * 1.45 + pad;
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(words.w * scale); canvas.height = Math.ceil(h * scale);
    const c = canvas.getContext('2d')!;
    c.scale(scale, scale);
    c.fillStyle = '#000'; c.fillRect(0, 0, words.w, h);
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    c.font = `700 ${words.titleSize}px ${font}`;
    c.fillText(words.title, words.w / 2, words.titleSize);
    c.font = `600 ${words.lineSize}px ${font}`;
    words.lines.forEach((line, i) => c.fillText(line, words.w / 2, words.titleSize * 1.5 + words.lineSize * (0.9 + i * 1.45)));
    const map = new THREE.CanvasTexture(canvas);
    map.minFilter = THREE.LinearFilter; map.generateMipmaps = false;
    this.water.uniforms.uText.value = map;
    // The floor is further away than the surface, so the words are laid larger to look the size asked for.
    const k = 1 + depth / PX / 1.33 / this.camera.position.y;
    const w = (words.w / PX) * k, x = ((words.x + words.w / 2 - this.width / 2) / PX) * k - w / 2;
    this.water.uniforms.uTextRect.value.set(x, ((words.y - this.height / 2) / PX) * k, w, (h / PX) * k);
    this.water.uniforms.uTiles.value.set((Math.max(2.6, words.titleSize / 17) / PX) * k, (Math.max(2, words.lineSize / 13) / PX) * k, ((words.titleSize * 1.42) / PX) * k);
  }

  setNight(on: boolean) { this.nightTo = on ? 1 : 0; if (this.o.calm) this.night = this.nightTo; }

  drop(x: number, z: number, radius: number, strength: number) { if (this.queue.length < 40) this.queue.push(new THREE.Vector4(x, z, radius, strength)); }

  // ---------- pointer ----------

  private listen() {
    const { canvas } = this.o;
    const on = <K extends keyof WindowEventMap>(target: Window | HTMLElement, type: K, fn: (e: WindowEventMap[K]) => void) => {
      target.addEventListener(type, fn as EventListener);
      this.removers.push(() => target.removeEventListener(type, fn as EventListener));
    };
    const at = (e: PointerEvent) => ({ x: (e.clientX - this.width / 2) / PX, z: (e.clientY - this.height / 2) / PX });
    const find = (x: number, z: number) => {
      let best: Floater | null = null, near = 1.12;
      this.floaters.forEach((f) => { const d = Math.hypot(f.x - x, f.z - z) / f.size; if (f.wet && f.size > 0.03 && d < near) { near = d; best = f; } });
      return best as Floater | null;
    };
    const hover = (f: Floater | null) => {
      if (f === this.hovered) return;
      this.hovered = f;
      canvas.style.cursor = f ? 'pointer' : '';
      this.o.onHover(f?.id ?? null);
    };
    on(canvas, 'pointerdown', (e) => {
      if (this.held || e.button) return;
      const p = at(e), f = find(p.x, p.z);
      if (!f) { if (this.inside(p.x, p.z)) this.drop(p.x, p.z, 0.32, 0.16); return; }
      this.held = { f, id: e.pointerId, dx: f.x - p.x, dz: f.z - p.z, sx: e.clientX, sy: e.clientY, moved: false };
      canvas.setPointerCapture(e.pointerId);
    });
    on(canvas, 'pointermove', (e) => {
      const p = at(e), was = this.pointer;
      const speed = Math.hypot(p.x - was.x, p.z - was.z);
      const inside = this.inside(p.x, p.z);
      if (inside && was.inside && !this.held) this.drop(p.x, p.z, 0.17, Math.min(speed * 0.10, 0.035));
      this.pointer = { ...p, inside };
      const h = this.held;
      if (!h || e.pointerId !== h.id) { if (e.pointerType === 'mouse') hover(find(p.x, p.z)); return; }
      if (!h.moved && Math.hypot(e.clientX - h.sx, e.clientY - h.sy) > 7) { h.moved = true; canvas.style.cursor = 'grabbing'; }
    });
    const release = (e: PointerEvent) => {
      const h = this.held;
      if (!h || e.pointerId !== h.id) return;
      this.held = null;
      canvas.style.cursor = this.hovered ? 'pointer' : '';
      if (!h.moved && e.type === 'pointerup') { this.drop(h.f.x, h.f.z, h.f.size * 1.2, 0.14); this.o.onPick(h.f.id); }
    };
    on(canvas, 'pointerup', release);
    on(canvas, 'pointercancel', release);
    on(canvas, 'pointerleave', () => { hover(null); this.pointer.inside = false; });
  }
  private inside(x: number, z: number) { const r = this.rect; return Math.abs(x - r.x) < r.z && Math.abs(z - r.y) < r.w; }

  /** Lets a focused button light up its object the way a pointer does. */
  point(id: string | null) { this.hovered = this.floaters.find((f) => f.id === id) ?? null; }

  // ---------- time ----------

  /** Builds every shader up front, so nothing stutters when the first object lands. */
  async ready() {
    this.floaters.forEach((f) => { f.group.visible = true; });
    await this.renderer.compileAsync(this.scene, this.camera);
  }

  start() {
    const loop = (now: number) => {
      this.raf = requestAnimationFrame(loop);
      const took = this.last ? Math.max(0, now - this.last) : 0;
      const dt = Math.min(took / 1000, 0.05);
      this.last = now;
      if (document.hidden) return;
      this.advance(dt);
      this.draw();
      this.pace(took);
    };
    this.raf = requestAnimationFrame(loop);
  }

  /** Lowers the resolution when frames take too long, and only then. */
  private pace(ms: number) {
    if (ms > 200) return;
    this.slow = ms > 24 ? this.slow + 1 : Math.max(0, this.slow - 0.5);
    if (this.slow > 45 && this.ratio > 0.75 && this.quick < 4) {
      this.slow = 0; this.quick++;
      this.setRatio(Math.max(0.75, this.ratio * 0.8));
      this.renderer.setSize(this.width, this.height, false);
    }
  }

  advance(seconds: number) {
    this.rest += seconds;
    while (this.rest >= STEP) { this.rest -= STEP; this.step(STEP); }
  }

  private step(dt: number) {
    this.time += dt;
    const t = this.time;
    this.night += (this.nightTo - this.night) * (1 - Math.exp(-dt * 5));

    if (this.shift < 1) {
      this.shift = Math.min(1, this.shift + dt / 0.85);
      const k = 1 - (1 - this.shift) ** 4, a = this.from!, b = this.layout.pool;
      const u = this.waves.uniforms.uRadius.value * PX, d = this.water.uniforms.uDepth.value * PX;
      this.setBox({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), w: lerp(a.w, b.w, k), h: lerp(a.h, b.h, k) }, lerp(u, this.layout.radius, k), lerp(d, this.layout.depth, k));
    }

    const landed = this.floaters.some((f) => f.wet);
    this.wordsShown = clamp(this.wordsShown + (this.layout.words && landed ? dt * 2.5 : -dt * 5));
    if (this.layout.words && landed) this.reveal = Math.min(1.6, this.reveal + dt * 0.85);
    else if (!this.wordsShown) this.reveal = Math.max(this.reveal, 1.6);

    this.floaters.forEach((f) => this.float(f, t, dt));
    this.collide();
    this.floaters.forEach((f) => this.pose(f, t));

    for (let i = 0; i < 8; i++) this.drops[i].copy(this.queue.shift() ?? NO_DROP);
    if (!this.o.calm && Math.random() < dt * 0.5) {
      const r = this.rect;
      this.drop(r.x + (Math.random() * 2 - 1) * r.z, r.y + (Math.random() * 2 - 1) * r.w, 0.1, 0.03);
    }
    this.waves.uniforms.uPrev.value = this.sim[0].texture;
    this.renderer.setRenderTarget(this.sim[1]);
    this.renderer.render(this.flat, this.flatCamera);
    this.renderer.setRenderTarget(null);
    this.sim.reverse();
  }

  private float(f: Floater, t: number, dt: number) {
    const to = this.home(f);
    f.size += (to.size - f.size) * (1 - Math.exp(-dt * 7));
    f.hover += ((f === this.hovered || f === this.held?.f ? 1 : 0) - f.hover) * (1 - Math.exp(-dt * 12));
    f.spin += f.vspin * dt;

    if (!f.wet) {
      if ((f.wait -= dt) > 0) return;
      f.vy -= 26 * dt;
      f.y += f.vy * dt;
      if (f.y <= 0) {
        f.wet = true; f.y = 0; f.vy = Math.max(f.vy * 0.12, -1.6);
        this.drop(f.x, f.z, f.size * 1.5, 0.3);
      }
      return;
    }
    f.vy += (-f.y * 60 - f.vy * 5) * dt;
    f.y += f.vy * dt;
    f.vspin += (-Math.sin(f.spin) * 7 - f.vspin * 2.2) * dt;

    const h = this.held;
    if (h?.f === f && h.moved) {
      const x = this.pointer.x + h.dx, z = this.pointer.z + h.dz;
      f.vx += ((x - f.x) * 160 - f.vx * 20) * dt;
      f.vz += ((z - f.z) * 160 - f.vz * 20) * dt;
    } else if (this.shift < 1) {
      // While the pool changes shape the objects travel with it, so none is left on the deck.
      const k = 1 - (1 - this.shift) ** 4;
      f.vx = (lerp(f.fromX, to.x, k) - f.x) / dt; f.vz = (lerp(f.fromZ, to.z, k) - f.z) / dt;
    } else {
      const drift = this.o.calm ? 0 : Math.min(f.size, 0.6) * 0.13;
      const x = to.x + Math.sin(t * 0.45 + f.phase) * drift, z = to.z + Math.cos(t * 0.38 + f.phase * 1.3) * drift;
      f.vx += ((x - f.x) * 9 - f.vx * 3.6) * dt;
      f.vz += ((z - f.z) * 9 - f.vz * 3.6) * dt;
    }
    f.x += f.vx * dt; f.z += f.vz * dt;
    const r = this.rect, m = f.size * 0.92;
    if (h?.f === f || this.shift === 1) {
      const x = clamp(f.x, r.x - Math.max(0, r.z - m), r.x + Math.max(0, r.z - m)), z = clamp(f.z, r.y - Math.max(0, r.w - m), r.y + Math.max(0, r.w - m));
      if (x !== f.x) { f.vx *= -0.4; f.x = x; }
      if (z !== f.z) { f.vz *= -0.4; f.z = z; }
    }
    const speed = Math.hypot(f.vx, f.vz);
    f.trail += speed * dt;
    if (f.trail > 0.16) { f.trail = 0; this.drop(f.x + f.vx * 0.06, f.z + f.vz * 0.06, f.size * 0.8, Math.min(speed * 0.022, 0.07)); }
  }

  private collide() {
    const all = this.floaters;
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
      const a = all[i], b = all[j];
      if (!a.wet || !b.wet || this.shift < 1 || Math.min(a.size, b.size) < 0.03) continue;
      const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1e-4, gap = (a.size + b.size) * 0.86 - d;
      if (gap <= 0) continue;
      const nx = dx / d, nz = dz / d;
      const wa = this.held?.f === a ? 0 : this.held?.f === b ? 1 : 0.5;
      a.x -= nx * gap * wa; a.z -= nz * gap * wa;
      b.x += nx * gap * (1 - wa); b.z += nz * gap * (1 - wa);
      const hit = (b.vx - a.vx) * nx + (b.vz - a.vz) * nz;
      if (hit < 0) {
        a.vx += nx * hit * 0.8; a.vz += nz * hit * 0.8; b.vx -= nx * hit * 0.8; b.vz -= nz * hit * 0.8;
        a.vspin += hit * 0.6; b.vspin -= hit * 0.6;
      }
    }
  }

  private pose(f: Floater, t: number) {
    const sway = this.o.calm ? 0 : 1, g = f.group;
    g.visible = this.shown(f);
    g.position.set(f.x, f.y + Math.sin(t * 1.5 + f.phase) * 0.025 * sway + f.hover * 0.12, f.z);
    g.rotation.set(
      Math.sin(t * 1.1 + f.phase) * 0.05 * sway + clamp(f.vz * 0.10, -0.35, 0.35),
      f.spin + Math.sin(t * 0.5 + f.phase) * 0.05 * sway,
      Math.cos(t * 0.95 + f.phase) * 0.05 * sway - clamp(f.vx * 0.10, -0.35, 0.35),
      'YXZ',
    );
    g.scale.setScalar(f.size * (1 + f.hover * 0.07));
    f.tick?.(t, this.night);
    this.o.place(f.id, f.x * PX + this.width / 2, f.z * PX + this.height / 2, f.size * PX, f.wet && f.size > 0.03 ? 1 : 0);
  }
  private shown(f: Floater) { return f.y < 13.5 && f.size > 0.01; }

  draw() {
    const { renderer: r, scene, water } = this, n = smooth(this.night);
    r.setRenderTarget(this.shadows);
    r.setClearColor(0, 1);
    this.surface.visible = false;
    scene.overrideMaterial = this.silhouette;
    const env = scene.environment;
    scene.environment = null;
    r.shadowMap.autoUpdate = false;
    // High in the air an object is far from the water, so its shadow is not there yet.
    this.floaters.forEach((f) => { f.group.visible = f.y < 3 && this.shown(f); });
    r.render(scene, this.above);
    this.floaters.forEach((f) => { f.group.visible = this.shown(f); });
    r.shadowMap.autoUpdate = true;
    scene.overrideMaterial = null;
    scene.environment = env;
    this.surface.visible = true;
    r.setRenderTarget(null);

    scene.environmentIntensity = lerp(0.62, 0.34, n);
    this.sun.intensity = lerp(2.5, 1.15, n);
    this.sun.color.set('#fff6e8').lerp(new THREE.Color('#c9c2ff'), n);
    this.sky.intensity = lerp(0.9, 0.7, n);
    this.sky.groundColor.set('#5a86ff').lerp(new THREE.Color('#ff86b8'), n);
    water.uniforms.uSim.value = this.sim[0].texture;
    water.uniforms.uTime.value = this.time;
    water.uniforms.uNight.value = n;
    water.uniforms.uReveal.value = this.reveal;
    water.uniforms.uWords.value = this.wordsShown;
    r.render(scene, this.camera);
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.removers.forEach((off) => off());
    this.scene.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); ([] as THREE.Material[]).concat(o.material).forEach((m) => m.dispose()); } });
    this.sim.forEach((t) => t.dispose());
    this.shadows.dispose();
    this.renderer.dispose();
  }
}
