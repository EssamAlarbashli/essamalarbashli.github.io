import type { CSSProperties } from 'react';
import { asset } from '@/lib/asset';

/** The work itself, behind the portrait: three tilted columns that drift up and down. */
const COLUMNS = [
  ['arena', 'hiking', 'elevate', 'triangle', 'ignite'],
  ['triangle-ar', 'arena', 'ignite', 'jammy', 'hiking'],
  ['ignite', 'jammy', 'hiking', 'elevate', 'triangle'],
];

export function Wall({ style }: { style: CSSProperties }) {
  return (
    <div className="wall" style={style} aria-hidden="true">
      <div className="wall-side" data-flip>
        <div className="columns">
          {COLUMNS.map((column, i) => (
            <div key={i}>
              {column.map((name) => <img key={name} src={asset(`/img/wall/${name}.webp`)} alt="" width={720} height={450} />)}
            </div>
          ))}
        </div>
        <i className="veil" /><i className="veil flipped" />
      </div>
    </div>
  );
}
