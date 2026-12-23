'use client';

import { useEffect, useRef } from 'react';
import { brand } from '@/content';
import { asset } from '@/lib/asset';
import { clamp, easeOut, lerp, range } from '@/lib/math';
import { onFrame, prefersReducedMotion } from '@/lib/scroll';

/** Flowers grow out of the corner, the colours spread to their real proportions, the pages rise. Nothing is pinned. */
export function Brand() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const section = ref.current!;
    const floral = section.querySelector<HTMLElement>('.floral')!;
    const card = section.querySelector<HTMLElement>('.card')!;
    const bar = section.querySelector<HTMLElement>('.swatches')!;
    const pages = section.querySelector<HTMLElement>('.pages')!;
    return onFrame(() => {
      const vh = window.innerHeight;
      const box = section.getBoundingClientRect();
      if (box.bottom < -200 || box.top > vh + 200) return;
      // 0 when an element's top reaches the bottom of the screen, 1 after `span` of a screen.
      const entered = (el: HTMLElement, span: number) => clamp((vh - el.getBoundingClientRect().top) / (vh * span));
      const grow = easeOut(range(clamp((vh - box.top) / vh), 0.2, 1));
      floral.style.clipPath = `circle(${lerp(0, 150, grow)}% at 100% 0)`;
      card.style.setProperty('--rise', String(1 - easeOut(entered(card.parentElement!, 0.7))));
      bar.style.setProperty('--spread', String(easeOut(entered(bar.parentElement!, 0.6))));
      pages.style.setProperty('--rise', String(1 - easeOut(entered(pages.parentElement!, 0.7))));
    });
  }, []);

  return (
    <section className="brand" id="brand" ref={ref}>
      <img className="floral" src={asset('/img/adalyn-floral.webp')} alt="" width={650} height={560} loading="lazy" />
      <div className="panel-screen" data-panel>
      <div className="lead">
        <p className="label">{brand.label}</p>
        <h2>{brand.title}</h2>
      </div>
      <div className="adalyn">
        <img className="card" src={asset(brand.card.image)} alt={brand.card.alt} width={1003} height={648} loading="lazy" />
        <div>
          <h3>{brand.name}</h3>
          <p>{brand.body}</p>
        </div>
      </div>
      </div>
      <div className="panel-screen" data-panel>
      <div className="palette">
        <ul className="swatches" aria-label="Brand colors">
          {brand.colours.map((c) => <li key={c.hex} style={{ background: c.hex, flexGrow: c.share }} aria-label={c.name} />)}
        </ul>
        <p>{brand.coloursNote}</p>
      </div>
      <div>
        <div className="pages">
          {brand.pages.map((page) => (
            <img key={page.image} src={asset(page.image)} alt={page.alt} width={1200} height={675} loading="lazy" />
          ))}
        </div>
      </div>
      </div>
      <div className="event panel-screen" data-panel>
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
