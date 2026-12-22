import type { CSSProperties } from 'react';

/*
 * The tiles behind the portrait: shapes, arrows and one letter from each alphabet.
 * Each entry is [shape, ground, ink, quarter turns]. Four to a row; the last row sits at the bottom.
 */
const C = { b: '#2740e8', r: '#ff4f2e', p: '#ffb9d6', k: '#17150f', w: '#ffffff', g: '#0f7a55' };
const SHAPES: Record<string, string> = {
  quarter: 'M0 0H100A100 100 0 0 1 0 100Z',
  halves: 'M0 0A50 50 0 0 0 100 0ZM0 50A50 50 0 0 0 100 50Z',
  arrow: 'M10 38H50V12L92 50L50 88V62H10Z',
  bars: 'M0 0H14V100H0ZM28 0H42V100H28ZM56 0H70V100H56ZM84 0H98V100H84Z',
  leaf: 'M0 0H50A50 50 0 0 1 100 50V100H50A50 50 0 0 1 0 50Z',
  dot: 'M50 14A36 36 0 1 0 50 86A36 36 0 1 0 50 14Z',
  corner: 'M0 100L100 0V100Z',
};
const TILES: [string, keyof typeof C, keyof typeof C, number][] = [
  ['leaf', 'p', 'r', 0], ['quarter', 'b', 'w', 1], ['bars', 'w', 'k', 0], ['dot', 'g', 'p', 0],
  ['E', 'k', 'w', 0], ['halves', 'r', 'p', 0], ['quarter', 'p', 'b', 2], ['ع', 'b', 'w', 0],
  ['arrow', 'b', 'w', 0], ['corner', 'w', 'r', 0], ['leaf', 'g', 'w', 1], ['arrow', 'r', 'k', 0],
  ['quarter', 'r', 'k', 3], ['dot', 'p', 'b', 0], ['bars', 'b', 'p', 1], ['halves', 'p', 'g', 1],
  ['bars', 'w', 'b', 1], ['leaf', 'b', 'p', 0], ['corner', 'r', 'w', 1], ['quarter', 'g', 'w', 0],
];

export function Pattern() {
  return (
    <div className="clip"><div className="tiles">
      {TILES.map(([shape, ground, ink, turns], i) => {
        const kind = !SHAPES[shape] ? 'letter' : shape === 'arrow' ? 'arrow' : 'shape';
        return (
          <svg key={i} viewBox="0 0 100 100" style={{ background: C[ground], '--i': (i * 7) % 20 } as CSSProperties}>
            <g className={kind}>
              {kind === 'letter'
                ? <text x="50" y={shape === 'E' ? 80 : 62} textAnchor="middle" fill={C[ink]} fontSize={shape === 'E' ? 86 : 82}>{shape}</text>
                : <path d={SHAPES[shape]} fill={C[ink]} transform={`rotate(${turns * 90} 50 50)`} />}
            </g>
          </svg>
        );
      })}
    </div></div>
  );
}
