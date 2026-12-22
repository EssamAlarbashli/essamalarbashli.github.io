import type { CSSProperties } from 'react';

/** The circles behind the portrait, centred on the face. Largest first, so each one covers the last. */
const RINGS = [5, 4, 3, 2, 1, 0];

export function Rings({ style }: { style: CSSProperties }) {
  return (
    <div className="rings" style={style} aria-hidden="true">
      <div className="target" data-flip>
        {RINGS.map((i) => <i key={i} style={{ '--i': i } as CSSProperties} />)}
        <span className="tag">Rings.tsx</span>
      </div>
    </div>
  );
}
