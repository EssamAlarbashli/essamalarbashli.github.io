import type { Layout, Spot, Words } from './pool';

/** Where the pool, the objects and the words go, in CSS pixels. */
export function homeLayout(w: number, h: number, ids: readonly string[]): Layout {
  const wide = w > h * 1.02;
  const mx = wide ? Math.max(18, w * 0.045) : 12;
  const top = wide ? 66 : 64, bottom = wide ? Math.max(18, h * 0.04) : 14;
  const pool = { x: mx, y: top, w: w - mx * 2, h: h - top - bottom };
  const size = wide ? Math.min(w * 0.058, h * 0.1) : Math.min(w * 0.125, h * 0.068);
  const spots: Record<string, Spot> = {};
  const work = ids.slice(1, -1), end = pool.y + pool.h;
  const corner = wide ? size * 1.02 : size * 0.9;
  spots[ids[0]] = { x: pool.x + corner * 1.75, y: pool.y + corner * 1.5, size: corner };
  spots[ids[ids.length - 1]] = { x: pool.x + pool.w - corner * 1.75, y: pool.y + corner * 1.5, size: corner };
  if (wide) {
    const gap = Math.min((pool.w - size * 0.6) / work.length, size * 3.05);
    work.forEach((id, i) => { spots[id] = { x: w / 2 + (i - (work.length - 1) / 2) * gap, y: end - size * 1.72, size }; });
  } else {
    const gap = pool.w / 3;
    work.forEach((id, i) => {
      const second = i > 2;
      spots[id] = { x: w / 2 + (second ? i - 4 : i - 1) * gap, y: end - size * (second ? 1.75 : 4.75), size };
    });
  }
  return { pool, radius: wide ? 34 : 28, depth: Math.min(pool.w, pool.h) * (wide ? 0.34 : 0.42), spots, words: true };
}

/** With a page open the pool narrows to a lane: beside it on wide screens, under it on tall ones. */
export function laneLayout(w: number, h: number, ids: readonly string[], active: string): Layout {
  const spots: Record<string, Spot> = {};
  const side = w > h * 1.02;
  const thick = side ? (w >= 1100 ? 108 : 82) : 74;
  const pool = side ? { x: w - thick - 18, y: 72, w: thick, h: h - 72 - 18 } : { x: 10, y: h - thick - 10, w: w - 20, h: thick };
  const gap = (side ? pool.h : pool.w) / ids.length;
  ids.forEach((id, i) => {
    const size = Math.min(thick * 0.34, gap * 0.4) * (id === active ? 1.16 : 1);
    const along = (i + 0.5) * gap;
    spots[id] = side ? { x: pool.x + thick / 2, y: pool.y + along, size } : { x: pool.x + along, y: pool.y + thick / 2, size };
  });
  return { pool, radius: side ? 30 : 26, depth: 80, spots, words: false };
}

export function homeWords(w: number, h: number, pool: Layout['pool'], title: string, lines: string[], font: string): Words {
  const wide = w > h * 1.02;
  let titleSize = wide ? Math.min(w * 0.082, h * 0.135) : w * 0.128;
  let lineSize = wide ? titleSize * 0.44 : titleSize * 0.5;
  const c = document.createElement('canvas').getContext('2d')!;
  const fit = (text: string, size: number, weight: number, room: number) => {
    c.font = `${weight} ${size}px ${font}`;
    return size * Math.min(1, room / c.measureText(text).width);
  };
  titleSize = fit(title, titleSize, 700, pool.w * (wide ? 0.62 : 0.84));
  lines.forEach((line) => { lineSize = fit(line, lineSize, 600, pool.w * (wide ? 0.7 : 0.86)); });
  const height = titleSize * 1.5 + lines.length * lineSize * 1.45;
  const middle = wide ? pool.y + pool.h * 0.43 : pool.y + pool.h * 0.37;
  return { title, lines, x: pool.x, y: middle - height / 2, w: pool.w, titleSize, lineSize };
}
