'use client';

import { useEffect, useRef } from 'react';
import { brand } from '@/content';
import { asset } from '@/lib/asset';
import { clamp, easeOut, lerp, range } from '@/lib/math';
import { onFrame, prefersReducedMotion } from '@/lib/scroll';

/** The emblem's own outlines, exported from Figma, in the order they are drawn. */
const STROKES = [
  'M75 10C46 15 26 39.5 24 71C21.5 107.5 46.5 134.5 75 139C105.5 135 129 110 126.5 74',
  'M87.5 10C105 26 105.5 45.5 91 58C82 66 78.5 73 80.5 81.5C84 94 95 99.5 108.5 98C115.5 97 121 90.5 123.5 81.5',
  'M99 45.5C105 41.17 110.83 40.5 116.5 43.5',
  'M101 54C106.67 57.33 112.33 57.33 118 54',
  'M119 63.5L125 66.5L119.5 69.5',
  'M110 77C115.67 80.67 120.33 80.5 124 76.5',
  'M70 117V62.5',
  'M62.5 75C51.5 69.5 51.5 59.5 60.5 55.5C69.5 52 77.5 56.5 77.5 64C77.5 72 64.5 73.5 64.5 80C64.5 88 79 88 79 95.5C79 103.5 65.5 104.5 65.5 110.5',
  'M46 114.5C39.5 97 41 76 51.5 55.5',
  'M49.5 89.5C38.5 88.5 33.5 80.5 34.5 73C44 72.5 50.5 79.5 49.5 89.5Z',
  'M51.5 73C45 63 48 53.5 55.5 48.5C62.5 56.5 60 67 51.5 73Z',
  'M58.5 58.5C56.5 47 63.5 39 73.5 38.5C75 49 69 57 58.5 58.5Z',
  'M55 101.5C45.5 99.5 41.5 91.5 44.5 84C54 85 59.5 92.5 55 101.5Z',
];

/** Scrolling draws the emblem line by line, then the two cards slide apart. Nothing is pinned. */
export function Brand() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const board = ref.current!.querySelector<HTMLElement>('.adalyn')!;
    const strokes = [...board.querySelectorAll<SVGPathElement>('.emblem path')];
    const dot = board.querySelector<SVGCircleElement>('.emblem circle')!;
    const cards = [...board.querySelectorAll<HTMLElement>('.cards img')];
    return onFrame(() => {
      const vh = window.innerHeight;
      const box = board.getBoundingClientRect();
      if (box.bottom < -200 || box.top > vh + 200) return;
      // 0 when the top edge enters the screen, 1 when the middle reaches the middle.
      const p = clamp((vh - box.top) / (vh / 2 + box.height / 2));
      strokes.forEach((path, i) => {
        const at = 0.2 + (i / strokes.length) * 0.5;
        path.style.setProperty('--draw', String(range(p, at, at + 0.24)));
        // A round cap would show as a dot before the line starts.
        path.style.opacity = p > at ? '1' : '0';
      });
      dot.style.setProperty('--dot', String(easeOut(range(p, 0.86, 0.98))));
      const open = easeOut(range(p, 0.15, 0.95));
      cards.forEach((card, i) => {
        const side = i ? 1 : -1;
        card.style.transform = `translate3d(${lerp(-side * 10, 0, open)}%, ${lerp(-side * 24 + 10, 0, open)}%, 0) rotate(${lerp(side * 9, side * -2, open)}deg)`;
      });
    });
  }, []);

  return (
    <section className="brand" id="brand" ref={ref}>
      <div className="lead">
        <h2>{brand.title}</h2>
      </div>
      <div className="adalyn">
        <svg className="emblem" viewBox="14 2 122 145" role="img" aria-label={brand.emblemAlt}>
          {STROKES.map((d) => <path key={d} d={d} pathLength={1} />)}
          <circle cx="70" cy="51" r="5.5" />
        </svg>
        <div className="cards">
          {brand.cards.map((card) => (
            <img key={card.image} src={asset(card.image)} alt={card.alt} width={1384} height={770} loading="lazy" />
          ))}
        </div>
      </div>
      <div className="about">
        <div>
          <h3>{brand.name}</h3>
          <p>{brand.body}</p>
        </div>
        <ul className="swatches" aria-label="Brand colours">
          {brand.colours.map((c) => <li key={c.hex} style={{ background: c.hex }} aria-label={c.name} />)}
        </ul>
      </div>
      <div className="event">
        <div>
          <h3>{brand.event.name}</h3>
          <p>{brand.event.body}</p>
        </div>
        {brand.event.images.map((img) => (
          <img key={img.image} src={asset(img.image)} alt={img.alt} width={img.width} height={img.height} loading="lazy" />
        ))}
      </div>
    </section>
  );
}
