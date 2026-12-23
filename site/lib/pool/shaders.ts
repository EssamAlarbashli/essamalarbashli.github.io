/** All lengths in the scene are world units: 100 CSS pixels at the water line are 1 unit. */

export const fullscreenVertex = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const poolShape = /* glsl */ `
uniform vec4 uRect;   // centre x, centre z, half width, half height
uniform float uRadius;
float edge(vec2 p) {
  vec2 q = abs(p - uRect.xy) - uRect.zw + uRadius;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
}`;

/** One step of the wave equation. r: height, g: velocity, ba: slope. */
export const waveFragment = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uPrev;
uniform vec2 uTexel, uView;
uniform vec4 uDrops[8];   // x, z, radius, strength
${poolShape}
float at(vec2 offset, float own) {
  vec2 uv = vUv + offset * uTexel;
  // Waves bounce off the walls.
  return edge((uv - 0.5) * uView) > 0.0 ? own : texture2D(uPrev, uv).r;
}
void main() {
  vec4 s = texture2D(uPrev, vUv);
  vec2 p = (vUv - 0.5) * uView;
  if (edge(p) > 0.0) { gl_FragColor = vec4(0.0); return; }
  float l = at(vec2(-1, 0), s.r), r = at(vec2(1, 0), s.r), u = at(vec2(0, -1), s.r), d = at(vec2(0, 1), s.r);
  float mean = (l + r + u + d) * 0.25;
  s.g += (mean - s.r) * 1.1;
  s.g *= 0.984;
  s.r = mix(s.r + s.g, mean, 0.07) * 0.998;   // a little thickness, so small jitter dies out first
  for (int i = 0; i < 8; i++) {
    float k = max(0.0, 1.0 - length(p - uDrops[i].xy) / max(uDrops[i].z, 1e-4));
    s.r -= uDrops[i].w * k * k * (3.0 - 2.0 * k);
  }
  s.ba = vec2(r - l, d - u) * 0.5 / (uTexel * uView);
  gl_FragColor = s;
}`;

export const waterVertex = /* glsl */ `
varying vec2 vPos;
void main() { vec4 world = modelMatrix * vec4(position, 1.0); vPos = world.xz; gl_Position = projectionMatrix * viewMatrix * world; }`;

/** The deck, the pool and everything under the water, traced per pixel through the moving surface. */
export const waterFragment = /* glsl */ `
precision highp float;
varying vec2 vPos;
uniform sampler2D uSim, uShade, uText;
uniform vec2 uView;
uniform vec3 uCam;
uniform float uTime, uDepth, uNight, uPixel, uReveal, uWords;
uniform vec4 uTextRect;   // left, top, width, height on the floor
uniform vec3 uTiles;      // tile size of the first line, of the rest, and where they meet
${poolShape}

const vec3 LIGHT = vec3(0.30, 1.0, -0.42);

float hash(vec2 p) { p = fract(p * vec2(234.34, 435.345)); p += dot(p, p + 34.23); return fract(p.x * p.y); }
vec2 hash2(vec2 p) { float n = hash(p); return vec2(n, hash(p + n * 17.0 + 3.1)); }

// Light gathers along the borders between drifting cells.
float web(vec2 p, float t) {
  vec2 c = floor(p), f = fract(p);
  float a = 8.0, b = 8.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 o = vec2(x, y), h = hash2(c + o);
    vec2 d = o + 0.5 + 0.42 * sin(t + 6.2831 * h) - f;
    float m = dot(d, d);
    if (m < a) { b = a; a = m; } else if (m < b) b = m;
  }
  return sqrt(b) - sqrt(a);
}
float caustics(vec2 p) {
  p += 0.17 * vec2(sin(p.y * 1.7 + uTime * 0.5), cos(p.x * 1.5 - uTime * 0.43));
  p += 0.085 * vec2(sin(p.y * 4.3 - uTime * 0.7 + p.x), cos(p.x * 4.7 + uTime * 0.6 - p.y));
  p += 0.035 * vec2(cos(p.y * 9.1 + uTime), sin(p.x * 8.3 - uTime * 1.1));
  float a = web(p * 0.86, uTime * 0.62), b = web(p * 1.45 + 7.3, uTime * -0.5);
  float la = 1.0 - smoothstep(0.0, 0.17, a), lb = 1.0 - smoothstep(0.0, 0.2, b);
  return la * la * 0.9 + lb * lb * 0.20 + (1.0 - smoothstep(0.0, 0.55, a)) * 0.24;
}
float shade(vec2 p, float r) {
  vec2 uv = p / uView * vec2(1, -1) + 0.5, k = r / uView;   // drawn by a camera, so z runs the other way
  float s = texture2D(uShade, uv).r * 2.0;
  s += texture2D(uShade, uv + k * vec2(1, 0.4)).r + texture2D(uShade, uv + k * vec2(-0.4, 1)).r;
  s += texture2D(uShade, uv + k * vec2(-1, -0.4)).r + texture2D(uShade, uv + k * vec2(0.4, -1)).r;
  s += texture2D(uShade, uv + k * 0.6 * vec2(-1, 1)).r + texture2D(uShade, uv + k * 0.6 * vec2(1, -1)).r;
  return s / 8.0;
}
vec3 lamps(vec2 q, float y) {
  bool tall = uRect.w > uRect.z;
  vec2 h = tall ? uRect.wz : uRect.zw;
  vec2 o = tall ? (q - uRect.xy).yx : q - uRect.xy;
  float glow = 0.0;
  for (int i = -1; i <= 1; i++) {
    vec3 d = vec3(o.x - float(i) * h.x * 0.6, (y - uDepth * 0.38) * 1.4, h.y - abs(o.y));
    float m = dot(d, d);
    glow += 0.05 / (m + 0.012) + 0.5 * exp(-m * 0.9);
  }
  return vec3(1.0, 0.52, 0.72) * min(glow, 3.0);
}

void main() {
  vec2 p = vPos;
  float d = edge(p);
  float aa = uPixel;

  // ----- the deck
  vec3 deck = mix(vec3(0.953, 0.941, 0.918), vec3(0.086, 0.075, 0.118), uNight);
  vec3 stone = mix(vec3(1.0), vec3(0.165, 0.145, 0.215), uNight);
  vec3 col = mix(deck, stone, smoothstep(0.115 + aa, 0.115 - aa, d));
  col *= 1.0 - mix(0.10, 0.4, uNight) * smoothstep(0.10, 0.0, abs(d - 0.115) * 2.2);
  col += vec3(0.75, 0.30, 0.52) * uNight * 0.16 * exp(-max(d, 0.0) * 2.4);
  if (d > aa) { gl_FragColor = vec4(col, 1.0); return; }

  // ----- the surface
  vec4 s = texture2D(uSim, p / uView + 0.5);
  float t = uTime;
  vec2 slope = s.ba * 0.42;
  slope /= 1.0 + length(slope) * 2.4;
  slope += 0.020 * vec2(cos(p.x * 2.1 + p.y * 0.8 + t * 1.1) + cos(p.x * 1.1 - p.y * 2.4 - t * 0.8),
                        cos(p.y * 2.3 - p.x * 0.7 + t * 0.9) + cos(p.y * 1.2 + p.x * 2.0 - t * 1.2));
  vec3 n = normalize(vec3(-slope.x, 1.0, -slope.y));
  vec3 view = normalize(vec3(p.x, 0.0, p.y) - uCam);
  vec3 r = refract(view, n, 0.75);

  // ----- follow the bent ray to a wall or the floor
  float toFloor = uDepth / -r.y, run = max(length(r.xz), 1e-3), dist = 0.0;
  vec2 q = p;
  for (int i = 0; i < 14; i++) {
    float room = -edge(q);
    if (room < 0.004) break;
    dist = min(dist + room / run, toFloor);
    q = p + r.xz * dist;
    if (dist >= toFloor) break;
  }
  float y = min(-r.y * dist, uDepth);
  bool onFloor = dist >= toFloor - 1e-3;

  vec3 sunny = mix(vec3(0.17, 0.41, 1.0), vec3(0.105, 0.225, 0.70), uNight);
  vec3 shadowy = mix(vec3(0.06, 0.17, 0.72), vec3(0.035, 0.085, 0.38), uNight);
  vec3 deep = mix(vec3(0.05, 0.15, 0.66), vec3(0.03, 0.055, 0.29), uNight);
  vec3 bright = mix(vec3(0.62, 0.84, 1.0), vec3(0.50, 0.66, 1.0), uNight);

  vec2 up = q + LIGHT.xz * y;   // where this light came through the surface
  float lit = smoothstep(0.02, -0.16, edge(up));
  float covered = shade(up, 0.10);
  vec2 stir = texture2D(uSim, up / uView + 0.5).ba;
  float light = caustics(up + stir * 0.35) + clamp(-dot(stir, vec2(0.6)), -0.15, 0.5);

  if (onFloor) {
    col = mix(shadowy, sunny, lit);
    col += (bright - col) * light * mix(0.62, 0.5, uNight) * lit * (1.0 - covered);
    col *= 1.0 - 0.45 * covered * lit;
    col *= 0.72 + 0.28 * smoothstep(0.0, 0.7, -edge(q));

    // ----- words laid in small tiles
    vec2 f = q - uTextRect.xy;
    if (uWords > 0.0 && f.x > 0.0 && f.y > 0.0 && f.x < uTextRect.z && f.y < uTextRect.w) {
      float size = f.y < uTiles.z ? uTiles.x : uTiles.y;
      vec2 cell = floor(f / size), in01 = fract(f / size) - 0.5;
      float ink = texture2D(uText, (cell + 0.5) * size / uTextRect.zw * vec2(1, -1) + vec2(0, 1)).r;
      float soft = aa * 1.2 / size;
      vec2 g = smoothstep(0.46 + soft, 0.46 - soft, abs(in01));
      float seed = hash(cell + 0.5);
      float laid = smoothstep(seed * 0.8, seed * 0.8 + 0.2, uReveal - f.x / uTextRect.z * 0.5);
      vec3 tile = mix(vec3(1.0), vec3(1.0, 0.90, 0.95), uNight) * (0.9 + 0.2 * seed);
      tile = mix(tile, tile * 0.72, covered * lit) + light * 0.10 * lit;
      col = mix(col, tile, step(0.42, ink) * mix(g.x * g.y, 1.0, 0.25) * laid * uWords);
    }
  } else {
    vec2 e = vec2(0.01, 0.0);
    vec2 wall = normalize(vec2(edge(q + e.xy) - edge(q - e.xy), edge(q + e.yx) - edge(q - e.yx)));
    float facing = clamp(dot(-wall, normalize(LIGHT.xz)) * 0.5 + 0.5, 0.0, 1.0);
    col = mix(shadowy, sunny, facing * 0.8);
    col += bright * light * 0.16 * facing * (1.0 - y / uDepth);
    col *= 1.0 - 0.32 * y / uDepth;
    col += bright * 0.22 * smoothstep(0.10, 0.0, y);
  }
  col += lamps(q, y) * mix(vec3(0.0), vec3(0.42, 0.40, 0.50), uNight);
  col = mix(col, deep, (1.0 - exp(-dist * 0.10)));

  // ----- light on the surface, and the water line round each object
  float near = shade(p + slope * 0.5, 0.16), wide = shade(p + slope * 0.8, 0.30);
  col *= 1.0 - 0.30 * wide;
  col += bright * 0.13 * near * (0.7 + 6.0 * abs(slope.x + slope.y));
  col += bright * clamp(-dot(slope, vec2(0.55, -0.75)), -0.25, 0.6) * 0.55;
  vec3 half_ = normalize(normalize(LIGHT) - view);
  col += vec3(1.0, 0.98, 0.95) * pow(max(dot(n, half_), 0.0), 700.0) * mix(0.9, 0.6, uNight);
  col *= 1.0 - 0.42 * smoothstep(-0.10, 0.0, d);

  vec3 rim = mix(vec3(0.86), vec3(0.22, 0.18, 0.28), uNight);
  col = mix(col, rim, smoothstep(-aa, aa, d));
  col += (hash(gl_FragCoord.xy) - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
}`;
