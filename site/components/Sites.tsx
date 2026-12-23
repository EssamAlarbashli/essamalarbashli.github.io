'use client';

import { useEffect, useRef } from 'react';
import { sites } from '@/content';
import { asset } from '@/lib/asset';
import { clamp, easeOut, lerp, range, smooth } from '@/lib/math';
import { onFrame, prefersReducedMotion } from '@/lib/scroll';

/** Two sites to a screen. */
const ROWS = [sites.items.slice(0, 2), sites.items.slice(2)];

/** Nothing is pinned here. Each site scrolls inside its own frame as the frame crosses the screen. */
export function Sites() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const cards = [...ref.current!.querySelectorAll<HTMLElement>('li')].map((el) => ({
      el,
      view: el.querySelector<HTMLElement>('.browser')!,
      film: el.querySelector<HTMLImageElement>('img')!,
    }));
    const still = prefersReducedMotion();
    return onFrame(() => {
      const vh = window.innerHeight;
      cards.forEach(({ el, view, film }) => {
        const box = el.getBoundingClientRect();
        if (box.bottom < -100 || box.top > vh + 200) return;
        // 0 when the card's top reaches the bottom of the screen, 1 when its bottom leaves the top.
        const p = clamp((vh - box.top) / (vh + box.height));
        const spare = Math.max(0, film.offsetHeight - view.clientHeight);
        film.style.transform = `translate3d(0, ${-smooth(range(p, 0.38, 0.8)) * spare}px, 0)`;
        const enter = still ? 1 : easeOut(range(p, 0, 0.32));
        view.style.transform = `perspective(1400px) rotateX(${lerp(16, 0, enter)}deg) translate3d(0, ${lerp(60, 0, enter)}px, 0)`;
      });
    });
  }, []);

  return (
    <section className="sites" id="sites" ref={ref}>
      {ROWS.map((row, i) => (
      <div className="panel-screen" data-panel key={i}>
      {i === 0 && <div className="lead">
        <p className="label">{sites.label}</p>
        <h1>{sites.title}</h1>
        <p>{sites.body}</p>
      </div>}
      <ul>
        {row.map((site) => (
          <li key={site.title}>
            <div className="browser">
              <img src={asset(site.image)} alt={site.alt} width={1280} height={site.height} loading="lazy" />
            </div>
            <h3>{site.title}</h3>
            <p>{site.body}</p>
            <p className="part">{site.part}</p>
            <p className="note">{site.stack}</p>
            {site.url && <a className="link visit" href={site.url} target="_blank" rel="noreferrer">{site.urlLabel}</a>}
          </li>
        ))}
      </ul>
      </div>
      ))}
    </section>
  );
}
