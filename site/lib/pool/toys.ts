import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/**
 * The floating objects, one per page. Each fits a circle of radius 1 seen from above
 * (the camera looks down the y axis, and -z is up on the screen).
 */
/** Flames and glows sit on their own layer, so they cast no shadow in the water. */
export const LIGHT_ONLY = 1;
export type Toy = { group: THREE.Group; tick?: (time: number, night: number) => void };

const plastic = (color: THREE.ColorRepresentation, roughness = 0.38, more: THREE.MeshPhysicalMaterialParameters = {}) =>
  new THREE.MeshPhysicalMaterial({ color, roughness, clearcoat: 0.6, clearcoatRoughness: 0.3, ...more });
const matte = (color: THREE.ColorRepresentation, roughness = 0.85) => new THREE.MeshStandardMaterial({ color, roughness });

function add(parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
/** Stands an upright model back so its front shows from above. */
function lean(angle: number, y = 0) {
  const group = new THREE.Group();
  const inner = new THREE.Group();
  inner.rotation.x = -angle;
  inner.position.y = y;
  group.add(inner);
  return { group, inner };
}
function drawn(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  draw(canvas.getContext('2d')!);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}

const picture = (src: string, glass: THREE.MeshBasicMaterial | THREE.MeshStandardMaterial) => new THREE.TextureLoader().load(src, (map) => {
  map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  glass.map = map; glass.color.set('#ffffff'); glass.needsUpdate = true;
});

/** Triangle Events: a stage with its lights on and the company's logo on the screen. */
function stage(logo: string): Toy {
  const { group, inner } = lean(0.98, 0.04);
  inner.position.y += 0.42; // keeps the foot of the screen above the water
  inner.position.z -= 0.08;
  inner.scale.setScalar(0.9);
  const black = plastic('#2a2433', 0.45, { clearcoat: 0.3 }), steel = new THREE.MeshStandardMaterial({ color: '#d9d6e2', metalness: 0.55, roughness: 0.35 });
  add(inner, new RoundedBoxGeometry(1.86, 0.2, 0.92, 4, 0.04), black, 0, -0.68, 0.16);
  add(inner, new RoundedBoxGeometry(1.7, 0.03, 0.8, 3, 0.01), plastic('#4b2a86', 0.35), 0, -0.57, 0.16);
  const strip = new THREE.MeshBasicMaterial({ color: '#ff8a3c', toneMapped: false });
  add(inner, new THREE.BoxGeometry(1.72, 0.045, 0.02), strip, 0, -0.64, 0.625);
  [0, 1].forEach((i) => add(inner, new RoundedBoxGeometry(0.62 - i * 0.12, 0.09, 0.14, 3, 0.02), black, 0, -0.74 - i * 0.001, 0.68 + i * 0.1));

  const bar = (ax: number, ay: number, bx: number, by: number, z: number, r = 0.017) => {
    const len = Math.hypot(bx - ax, by - ay);
    add(inner, new THREE.CylinderGeometry(r, r, len, 8), steel, (ax + bx) / 2, (ay + by) / 2, z).rotation.z = Math.atan2(ax - bx, by - ay);
  };
  const truss = (ax: number, ay: number, bx: number, by: number, steps: number) => {
    const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy), nx = (-dy / l) * 0.055, ny = (dx / l) * 0.055;
    [-0.05, 0.06].forEach((z) => [-1, 1].forEach((s) => bar(ax + nx * s, ay + ny * s, bx + nx * s, by + ny * s, z)));
    for (let k = 0; k < steps; k++) {
      const s = k % 2 ? 1 : -1, a = k / steps, b = (k + 1) / steps;
      bar(ax + dx * a + nx * s, ay + dy * a + ny * s, ax + dx * b - nx * s, ay + dy * b - ny * s, 0.06, 0.011);
    }
  };
  truss(-0.84, -0.58, -0.84, 0.86, 9); truss(0.84, -0.58, 0.84, 0.86, 9); truss(-0.9, 0.86, 0.9, 0.86, 12);

  add(inner, new RoundedBoxGeometry(1.5, 1.06, 0.07, 4, 0.02), black, 0, 0.13, -0.02);
  const screen = new THREE.MeshBasicMaterial({ color: '#0d0716', toneMapped: false });
  add(inner, new THREE.PlaneGeometry(1.42, 0.98), screen, 0, 0.13, 0.022).castShadow = false;
  picture(logo, screen);
  [-0.68, 0.68].forEach((x) => [0, 1].forEach((k) => {
    add(inner, new RoundedBoxGeometry(0.24, 0.2, 0.22, 4, 0.025), black, x, -0.45 + k * 0.21, 0.34);
    add(inner, new THREE.CylinderGeometry(0.07, 0.07, 0.02, 24), plastic('#57506a'), x, -0.45 + k * 0.21, 0.455).rotation.x = Math.PI / 2;
  }));
  const lamps = (['#ff9a3c', '#ff4f8a', '#a06bff', '#46a6ff'] as const).map((color, i) => {
    const arm = new THREE.Group();
    arm.position.set([-0.66, -0.5, 0.5, 0.66][i], 0.84, 0.1);
    add(arm, new THREE.CylinderGeometry(0.05, 0.075, 0.13, 18), black);
    const beam = add(arm, new THREE.CylinderGeometry(0.05, 0.24, 1.1, 24, 1, true), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }), 0, -0.6, 0);
    beam.castShadow = false; beam.layers.set(LIGHT_ONLY);
    add(arm, new THREE.SphereGeometry(0.052, 16, 12), new THREE.MeshBasicMaterial({ color, toneMapped: false }), 0, -0.06, 0).castShadow = false;
    arm.rotation.x = -0.35;
    inner.add(arm);
    return { arm, beam };
  });
  return {
    group,
    tick: (t, night) => lamps.forEach(({ arm, beam }, i) => {
      arm.rotation.z = (i < 2 ? 0.16 : -0.16) + Math.sin(t * 0.9 + i * 1.3) * 0.2;
      (beam.material as THREE.MeshBasicMaterial).opacity = 0.05 + night * 0.1;
    }),
  };
}

/** Hiking Seekers: a packed rucksack wearing the club's patch. */
function rucksack(patch: string): Toy {
  const { group, inner } = lean(1.0, 0.05);
  const cloth = matte('#5f7a45', 0.78), deep = matte('#435a31', 0.8), strap = matte('#33291f', 0.7), tan = matte('#c98a4b', 0.6);
  const metal = new THREE.MeshStandardMaterial({ color: '#e9d9b4', metalness: 0.8, roughness: 0.3 });
  add(inner, new RoundedBoxGeometry(1.06, 1.24, 0.56, 8, 0.2), cloth, 0, -0.18, 0);
  add(inner, new RoundedBoxGeometry(1.12, 0.42, 0.64, 8, 0.17), deep, 0, 0.36, 0.03);
  add(inner, new RoundedBoxGeometry(0.78, 0.56, 0.24, 8, 0.1), deep, 0, -0.42, 0.32);
  add(inner, new RoundedBoxGeometry(0.8, 0.16, 0.27, 6, 0.06), cloth, 0, -0.19, 0.325);
  [-0.3, 0.3].forEach((x) => {
    add(inner, new RoundedBoxGeometry(0.085, 0.62, 0.05, 3, 0.02), tan, x, 0.16, 0.36);
    add(inner, new RoundedBoxGeometry(0.15, 0.1, 0.05, 3, 0.02), metal, x, 0.02, 0.385);
  });
  add(inner, new RoundedBoxGeometry(0.24, 0.62, 0.34, 6, 0.09), deep, -0.6, -0.4, 0.04);
  add(inner, new RoundedBoxGeometry(0.24, 0.42, 0.34, 6, 0.09), deep, 0.6, -0.5, 0.04);
  add(inner, new THREE.CylinderGeometry(0.115, 0.115, 0.56, 28), plastic('#ff5a36', 0.3), 0.61, -0.2, 0.05);
  add(inner, new THREE.CylinderGeometry(0.07, 0.085, 0.12, 24), plastic('#f4f1ea', 0.4), 0.61, 0.13, 0.05);
  // The rolled mat on top, its layers showing at both ends.
  const mat = new THREE.Group();
  mat.position.set(0, 0.74, 0.02);
  mat.rotation.z = Math.PI / 2;
  add(mat, new THREE.CylinderGeometry(0.2, 0.2, 1.3, 36), matte('#ffb45e', 0.75));
  [0.16, 0.11, 0.055].forEach((r) => [-0.652, 0.652].forEach((y) => { add(mat, new THREE.TorusGeometry(r, 0.012, 8, 32), matte('#c97a2c'), 0, y, 0).rotation.x = Math.PI / 2; }));
  [-0.32, 0.32].forEach((y) => add(mat, new THREE.CylinderGeometry(0.212, 0.212, 0.08, 36), strap, 0, y, 0));
  inner.add(mat);
  const badge = new THREE.MeshStandardMaterial({ color: '#716f45', roughness: 0.8 });
  add(inner, new RoundedBoxGeometry(0.44, 0.37, 0.03, 4, 0.014), matte('#f1e6c8'), 0, -0.47, 0.445);
  add(inner, new THREE.PlaneGeometry(0.4, 0.33), badge, 0, -0.47, 0.463);
  picture(patch, badge);
  return { group };
}

/** Builds a figure from colored cubes, keeping only the faces that show. */
function voxels(at: (x: number, y: number, z: number) => string | null, [w, h, d]: [number, number, number], u: number) {
  const position: number[] = [], normal: number[] = [], color: number[] = [], c = new THREE.Color();
  const cell = (x: number, y: number, z: number) => (x < 0 || y < 0 || z < 0 || x >= w || y >= h || z >= d ? null : at(x, y, z));
  const sides = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) for (let z = 0; z < d; z++) {
    const paint = cell(x, y, z);
    if (!paint) continue;
    // A little unevenness from cube to cube keeps the pixels readable.
    const tone = 0.9 + 0.2 * (Math.abs(Math.sin(x * 12.9 + y * 78.2 + z * 37.7) * 43758.5) % 1);
    c.set(paint).multiplyScalar(tone);
    for (const n of sides) {
      if (cell(x + n[0], y + n[1], z + n[2])) continue;
      const axis = n.findIndex(Boolean), a = (axis + 1) % 3, b = (axis + 2) % 3, s = n[axis];
      const corner = (i: number, j: number) => { const p = [x - w / 2 + 0.5, y + 0.5, z - d / 2 + 0.5]; p[axis] += s / 2; p[a] += i / 2; p[b] += j / 2; return p.map((v) => v * u); };
      const q = [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)];
      (s > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]).forEach((k) => { position.push(...q[k]); normal.push(...n); color.push(c.r, c.g, c.b); });
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(color, 3));
  return g;
}

/** Club websites: an old monitor that flips through the four sites. */
function monitor(images: string[]): Toy {
  const { group, inner } = lean(1.05, 0.1);
  const shell = plastic('#efe6d6', 0.5, { clearcoat: 0.25 });
  add(inner, new RoundedBoxGeometry(1.62, 1.3, 0.5, 6, 0.13), shell);
  add(inner, new RoundedBoxGeometry(1.22, 0.95, 0.5, 6, 0.16), shell, 0, 0.02, -0.36);
  add(inner, new RoundedBoxGeometry(1.4, 1.0, 0.08, 5, 0.04), plastic('#26232c', 0.4), 0, 0.09, 0.235);
  const glass = new THREE.MeshBasicMaterial({ color: '#d9d9d9', toneMapped: false });
  add(inner, new RoundedBoxGeometry(1.24, 0.86, 0.04, 5, 0.02), glass, 0, 0.09, 0.27);
  add(inner, new THREE.CylinderGeometry(0.045, 0.045, 0.05, 20), plastic('#ff4f2e'), 0.6, -0.52, 0.25).rotation.x = Math.PI / 2;
  add(inner, new THREE.CylinderGeometry(0.03, 0.03, 0.05, 20), plastic('#c9bfae'), 0.46, -0.52, 0.25).rotation.x = Math.PI / 2;
  add(inner, new RoundedBoxGeometry(0.34, 0.05, 0.02, 3, 0.01), matte('#c9bfae'), -0.5, -0.52, 0.25);
  const maps: THREE.Texture[] = [];
  const loader = new THREE.TextureLoader();
  images.forEach((src, i) => loader.load(src, (map) => {
    map.colorSpace = THREE.SRGBColorSpace;
    maps[i] = map;
    if (!glass.map) { glass.map = map; glass.needsUpdate = true; }
  }));
  return { group, tick: (t) => { const next = maps[Math.floor(t / 2.6) % images.length]; if (next && glass.map) glass.map = next; } };
}

/** Brand design: a fan of color swatches. */
function swatches(colors: string[]): Toy {
  const group = new THREE.Group();
  const pin = new THREE.Vector3(0, 0, 0.74);
  const card = new RoundedBoxGeometry(0.5, 0.045, 1.52, 4, 0.02);
  colors.forEach((color, i) => {
    const arm = new THREE.Group();
    arm.position.set(pin.x, 0.05 + i * 0.05, pin.z);
    arm.rotation.y = (2 - i) * 0.33;
    const board = add(arm, card, matte('#fffdf8', 0.7), 0, 0, -0.66);
    add(board, new RoundedBoxGeometry(0.42, 0.012, 1.05, 3, 0.005), matte(color, 0.55), 0, 0.023, -0.18);
    [0.5, 0.57].forEach((z, k) => add(board, new THREE.BoxGeometry(k ? 0.18 : 0.3, 0.004, 0.022), matte('#8d8799'), k ? -0.11 : -0.05, 0.025, z - 0.02));
    group.add(arm);
  });
  add(group, new THREE.CylinderGeometry(0.075, 0.075, 0.36, 28), new THREE.MeshStandardMaterial({ color: '#c9a25d', metalness: 0.9, roughness: 0.28 }), pin.x, 0.14, pin.z - 0.02);
  return { group };
}

/** The horror game: the lighter the player carries, still burning. */
function lighter(): Toy {
  const { group, inner } = lean(1.0, 0.1);
  const steel = new THREE.MeshStandardMaterial({ color: '#b9b4bd', metalness: 1, roughness: 0.3 });
  const dark = new THREE.MeshStandardMaterial({ color: '#4b4652', metalness: 0.9, roughness: 0.45 });
  add(inner, new RoundedBoxGeometry(0.82, 0.86, 0.34, 6, 0.06), steel, 0, -0.42, 0);
  const lid = new THREE.Group();
  lid.position.set(-0.41, 0.02, 0);
  lid.rotation.z = 1.95;
  add(lid, new RoundedBoxGeometry(0.82, 0.46, 0.34, 6, 0.06), steel, 0.41, 0.23, 0);
  inner.add(lid);
  add(inner, new RoundedBoxGeometry(0.66, 0.12, 0.26, 4, 0.02), dark, 0, 0.05, 0);
  add(inner, new RoundedBoxGeometry(0.34, 0.34, 0.22, 4, 0.03), dark, -0.02, 0.22, 0);
  for (let i = 0; i < 3; i++) add(inner, new THREE.CylinderGeometry(0.026, 0.026, 0.24, 14), matte('#17141f'), -0.11 + i * 0.09, 0.24, 0).rotation.x = Math.PI / 2;
  add(inner, new THREE.CylinderGeometry(0.09, 0.09, 0.12, 24), dark, 0.24, 0.24, 0).rotation.x = Math.PI / 2;

  const profile = [[0, 0], [0.09, 0.05], [0.135, 0.15], [0.115, 0.29], [0.055, 0.46], [0, 0.62]].map(([x, y]) => new THREE.Vector2(x, y));
  const shape = new THREE.LatheGeometry(new THREE.SplineCurve(profile).getPoints(30).map((v) => new THREE.Vector2(Math.max(0, v.x), v.y)), 28);
  const fire = (color: string, opacity: number, s: number) => {
    const m = add(inner, shape, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, toneMapped: false }), -0.02, 0.36, 0);
    m.scale.setScalar(s); m.castShadow = false; m.layers.set(LIGHT_ONLY);
    return m;
  };
  const flames = [fire('#ff7a1a', 0.55, 1.2), fire('#ffb43c', 0.9, 0.92), fire('#fff3c8', 1, 0.55)];
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: drawn(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,170,70,.75)'); g.addColorStop(0.3, 'rgba(255,120,40,.25)'); g.addColorStop(1, 'rgba(255,90,20,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }),
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  }));
  halo.position.set(0, 0.6, 0.2);
  halo.layers.set(LIGHT_ONLY);
  inner.add(halo);
  const glow = new THREE.PointLight('#ff9a3c', 3, 6, 1.6);
  glow.position.set(0, 0.7, 0.4);
  inner.add(glow);
  return {
    group,
    tick: (t, night) => {
      const f = 1 + Math.sin(t * 11) * 0.06 + Math.sin(t * 17.3 + 1) * 0.05 + Math.sin(t * 4.1) * 0.05;
      flames.forEach((m, i) => { m.scale.y = [1.2, 0.92, 0.55][i] * f; m.rotation.z = Math.sin(t * 3.1 + i * 0.4) * 0.09; });
      glow.intensity = (0.7 + night * 3.2) * f;
      halo.scale.setScalar((1 + night * 1.4) * f);
    },
  };
}

/** About: Essam in pixels, waving from a swim ring. */
function essam(): Toy {
  const group = new THREE.Group();
  const skin = '#e8b893', shade = '#d39c78', hair = '#241d22', shine = '#3a3038', beard = '#7a5a49', coat = '#2c2a36', knit = '#8a4a36', cord = '#2f6bff';
  const paint = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72 });
  const u = 0.066;

  const face = [ // seen from the front, top row first
    'hhhhhhhhhhhh',
    'hhhhhhhhhhhh',
    'hhhhhhhhhhhh',
    'hsbbbssbbbsh',
    'hssssssssssh',
    'hswksssskwsh',
    'hswksssskwsh',
    'sssssddsssss',
    'gssmmmmmmssg',
    'ggsmwwwwmsgg',
    'gggsllllsggg',
    '.gggggggggg.',
  ];
  const ink: Record<string, string> = { h: hair, s: skin, b: '#1b1519', w: '#ffffff', k: '#2b1a14', d: shade, m: beard, l: '#b9685a', g: beard };
  const head = voxels((x, y, z) => {
    // Cube space with one spare cube on every side, for the volume of the hair.
    const fx = x - 1, fy = y, fz = z - 1, row = 11 - fy;
    const inside = fx >= 0 && fx < 12 && fy >= 0 && fy < 12 && fz >= 0 && fz < 10;
    const edge = (fx === 0 || fx === 11) && (fz === 0 || fz === 9);
    if (inside && !edge) {
      if (fz === 9) { const k = face[row][fx]; return k === '.' ? null : ink[k]; }
      if (fy >= 9 || fz < 5 && fy >= 3) return (x + z) % 5 ? hair : shine;
      if (fy <= 2 && fz >= 4) return beard;
      if (fy === 5 && (fx === 0 || fx === 11) && fz === 5) return shade;
      return fy >= 7 && fz < 7 ? hair : skin;
    }
    if (inside) return fy >= 8 ? hair : null;
    if (fz === 10) { // nose, and the fringe falling forward to one side
      if ((fx === 5 || fx === 6) && (fy === 4 || fy === 5)) return fy === 4 ? shade : skin;
      if (fy >= 10 && fx >= 1 && fx <= 10) return fx % 4 === 1 ? shine : hair;
      if (fy === 9 && fx >= 9 && fx <= 10) return hair;
      return null;
    }
    if (fy === 12 && fx >= 1 && fx <= 10 && fz >= 0 && fz <= 9) return (fx + fz * 2) % 7 < 2 ? shine : hair;
    if (fy === 13 && fx >= 3 && fx <= 9 && fz >= 3 && fz <= 9 && (fx + fz) % 6) return hair;
    if ((fx === -1 || fx === 12) && fy >= 6 && fy <= 11 && fz >= 1 && fz <= 7) return (fy + fz) % 4 ? hair : shine;
    if ((fx === -1 || fx === 12) && (fy === 4 || fy === 5) && fz === 5) return skin;
    return null;
  }, [14, 14, 12], u);

  const body = voxels((x, y, z) => {
    if (y === 10) return x >= 5 && x <= 10 && z >= 1 && z <= 5 ? knit : null;
    if (y === 9 && (x < 2 || x > 13)) return null;
    if ((x === 0 || x === 15) && (z === 0 || z === 6)) return null;
    if (z === 6) {
      const open = y >= 6 ? 3 : y >= 3 ? 2 : 1, m = Math.abs(x - 7.5);
      if (y >= 1 && Math.abs(m - (y - 1) * 0.42) < 0.55 && m < 3.6) return cord;
      if (y <= 1 && m < 1.6) return '#f4f1ea';
      if (m < open) return knit;
      if (m < open + 1) return '#4a4658';
    }
    return coat;
  }, [16, 11, 7], u);

  const figure = new THREE.Group();
  figure.rotation.x = -0.92;
  figure.position.set(0, -0.1, 0.6);
  add(figure, body, paint);
  const top = new THREE.Group();
  top.position.set(0, 10.6 * u, 0.02);
  add(top, head, paint);
  figure.add(top);
  const arm = voxels((x, y) => (y < 8 ? coat : y === 8 ? '#e8e4ee' : y >= 11 && (x === 0 || x === 3) && y === 12 ? null : skin), [4, 13, 4], u);
  const wave = new THREE.Group();
  wave.position.set(8.2 * u, 7.4 * u, 0);
  add(wave, arm, paint);
  figure.add(wave);
  const rest = new THREE.Group();
  rest.position.set(-8.4 * u, 8.6 * u, 0.02);
  rest.rotation.set(-0.75, 0, Math.PI - 0.5);
  add(rest, arm, paint);
  figure.add(rest);
  group.add(figure);

  const ring = new THREE.TorusGeometry(0.62, 0.21, 28, 90);
  ring.rotateX(-Math.PI / 2);
  const position = ring.attributes.position, colors = new Float32Array(position.count * 3), c = new THREE.Color();
  for (let i = 0; i < position.count; i++) {
    const a = Math.atan2(position.getZ(i), position.getX(i));
    c.set(Math.floor(((a + Math.PI) / (Math.PI * 2)) * 12) % 2 ? '#ffffff' : '#ff8fbd').toArray(colors, i * 3);
  }
  ring.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  add(group, ring, plastic('#ffffff', 0.25, { vertexColors: true, clearcoat: 1, clearcoatRoughness: 0.15 }), 0, 0.05, 0.36);
  return {
    group,
    tick: (t) => {
      const hello = Math.max(0, Math.sin(t * 0.7)); // waves for a while, then rests
      wave.rotation.z = -0.42 + Math.sin(t * 7) * 0.24 * hello;
      top.rotation.z = Math.sin(t * 0.8) * 0.06;
      top.rotation.y = Math.sin(t * 0.55) * 0.16;
    },
  };
}

/** Contact: a message in a bottle. */
function bottle(): Toy {
  const group = new THREE.Group();
  const inner = new THREE.Group();
  inner.rotation.set(0, 0.62, Math.PI / 2, 'YXZ');
  inner.position.y = 0.08;
  group.add(inner);
  const line = [[0, -0.86], [0.27, -0.86], [0.33, -0.8], [0.335, -0.66], [0.335, 0.12], [0.3, 0.32], [0.17, 0.5], [0.125, 0.62], [0.125, 0.84], [0.155, 0.86], [0.155, 0.93], [0.12, 0.94]].map(([x, y]) => new THREE.Vector2(x, y));
  const glass = new THREE.MeshPhysicalMaterial({ color: '#c9f2e4', roughness: 0.06, transparent: true, opacity: 0.36, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 2 });
  const body = add(inner, new THREE.LatheGeometry(line, 48), glass);
  body.renderOrder = 2;
  add(inner, new THREE.CylinderGeometry(0.115, 0.1, 0.24, 24), matte('#c08a57'), 0, 0.95, 0);
  const note = add(inner, new THREE.CylinderGeometry(0.17, 0.17, 0.98, 32, 1, false), matte('#fff6e2', 0.8), 0, -0.26, 0);
  note.rotation.z = 0.05;
  add(inner, new THREE.TorusGeometry(0.176, 0.022, 10, 36), plastic('#ff4f2e'), 0, -0.26, 0).rotation.x = Math.PI / 2;
  return { group };
}

/** For businesses: a small shop with its lights on. */
function shop(): Toy {
  const { group, inner } = lean(1.16, 0.16);
  inner.scale.setScalar(0.92);
  const wall = plastic('#fff4e0', 0.6, { clearcoat: 0.15 }), frame = plastic('#2b2a5e', 0.4), brass = new THREE.MeshStandardMaterial({ color: '#e0b45c', metalness: 0.8, roughness: 0.3 });
  const light = new THREE.MeshBasicMaterial({ color: '#ffd98a', toneMapped: false });
  add(inner, new RoundedBoxGeometry(1.62, 1.34, 0.72, 5, 0.05), wall, 0, -0.1, 0);
  add(inner, new RoundedBoxGeometry(1.76, 0.12, 0.86, 4, 0.04), frame, 0, 0.62, 0);
  add(inner, new RoundedBoxGeometry(1.8, 0.1, 1.0, 4, 0.03), matte('#c9c2d6'), 0, -0.8, 0.08);
  // The window, with things to sell in it.
  add(inner, new RoundedBoxGeometry(0.88, 0.7, 0.06, 4, 0.02), frame, -0.28, -0.26, 0.37);
  add(inner, new THREE.PlaneGeometry(0.78, 0.6), light, -0.28, -0.26, 0.405).castShadow = false;
  ([['#ff4f2e', -0.52, 0.2], ['#2f6bff', -0.28, 0.3], ['#3f9a62', -0.04, 0.16]] as const).forEach(([color, x, h]) => add(inner, new RoundedBoxGeometry(0.15, h, 0.08, 4, 0.025), plastic(color), x, -0.54 + h / 2, 0.44));
  // The door.
  add(inner, new RoundedBoxGeometry(0.42, 0.92, 0.06, 4, 0.02), frame, 0.5, -0.32, 0.37);
  add(inner, new THREE.PlaneGeometry(0.28, 0.42), light, 0.5, -0.14, 0.405).castShadow = false;
  add(inner, new THREE.SphereGeometry(0.035, 16, 12), brass, 0.36, -0.42, 0.42);
  // A striped awning, each stripe ending in a round edge.
  const awning = new THREE.Group();
  awning.position.set(0, 0.52, 0.34);
  awning.rotation.x = 1.02;
  for (let i = 0; i < 8; i++) {
    const cloth = plastic(i % 2 ? '#fffdf8' : '#ff4f2e', 0.55, { clearcoat: 0.1 }), x = (i - 3.5) * 0.222;
    add(awning, new THREE.BoxGeometry(0.222, 0.045, 0.36), cloth, x, 0, 0.18);
    const edge = add(awning, new THREE.CylinderGeometry(0.111, 0.111, 0.045, 24), cloth, x, 0, 0.36);
    edge.scale.z = 0.8;
  }
  inner.add(awning);
  return { group, tick: (t, night) => light.color.set('#ffd98a').multiplyScalar(0.92 + night * 0.12 + Math.sin(t * 1.7) * 0.03) };
}

export function makeToys(img: (name: string) => string): Record<string, Toy> {
  return {
    about: essam(),
    business: shop(),
    'triangle-events': stage(img('/img/wall/triangle-logo.webp')),
    'hiking-seekers': rucksack(img('/img/wall/hiking-patch.webp')),
    'club-websites': monitor(['arena', 'jammy', 'elevate', 'ignite'].map((n) => img(`/img/wall/${n}.webp`))),
    'brand-design': swatches(['#e9ddcb', '#c3d0e6', '#2e3f55', '#5d7e9c', '#b58e4c']),
    'horror-game': lighter(),
    contact: bottle(),
  };
}
