'use client';

import { useCallback, useRef } from 'react';
import { game } from '@/content';
import { asset } from '@/lib/asset';
import { lerp, range, smooth, windowed } from '@/lib/math';
import { useStage } from '@/lib/scroll';

/** The section starts in the dark. Scrolling lights the lighter, then the last ten seconds turn it red. */
export function Game() {
  const ref = useRef<HTMLElement>(null);
  const render = useCallback((stage: HTMLElement, p: number) => {
    const lit = smooth(range(p, 0, 0.4));
    const red = smooth(range(p, 0.6, 0.72));
    stage.style.setProperty('--light', `${lerp(16, 130, lit)}%`);
    stage.style.setProperty('--red', String(red));
    stage.querySelectorAll<HTMLElement>('.game-words > div').forEach((el, i) => {
      const o = i ? range(p, 0.7, 0.78) : windowed(p, -2, -1, 0.56, 0.64);
      el.style.opacity = String(o);
      el.style.visibility = o < 0.01 ? 'hidden' : 'visible';
    });
  }, []);
  useStage(ref, render);

  return (
    <section data-panel className="stage game" id="game" ref={ref} style={{ height: '210svh' }}>
      <div className="pin">
        <img className="lane" src={asset(game.dark.image)} alt={game.dark.alt} width={1536} height={864} loading="lazy" />
        <img className="alarm" src={asset(game.red.image)} alt={game.red.alt} width={1536} height={864} loading="lazy" />
        <div className="game-words">
          <div>
            <p className="label">{game.label}</p>
            <h2>{game.title}</h2>
            <p>{game.body}</p>
          </div>
          <div>
            <h3>{game.rule}</h3>
            <p>{game.team}</p>
            <p className="note">{game.stack}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
