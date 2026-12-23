'use client';

import { useCallback, useEffect, useRef } from 'react';
import { club } from '@/content';
import { asset } from '@/lib/asset';
import { clamp, range } from '@/lib/math';
import { prefersReducedMotion, useStage, type StageInfo } from '@/lib/scroll';

/** Scrolling down slides the cards sideways. */
export function Club() {
  const ref = useRef<HTMLElement>(null);
  const render = useCallback((stage: HTMLElement, p: number, { vw, vh }: StageInfo) => {
    const track = stage.querySelector<HTMLElement>('.track')!;
    const travel = Math.max(0, track.offsetLeft + track.scrollWidth - vw);
    const x = -range(p, 0.05, 0.95) * travel;
    track.style.transform = `translate3d(${x}px, 0, 0)`;
    // In landscape the heading sits beside the cards, so it leaves with them.
    stage.querySelector<HTMLElement>('.lead')!.style.transform = vh >= vw ? '' : `translate3d(${x}px, 0, 0)`;
    track.querySelectorAll<HTMLElement>('li').forEach((li) => {
      const off = (track.offsetLeft + li.offsetLeft + li.offsetWidth / 2 + x) / vw - 0.5;
      li.style.transform = `rotate(${clamp(off, -1, 1) * 1.6}deg)`;
    });
  }, []);
  useStage(ref, render);

  // The clip only plays while it is on screen.
  useEffect(() => {
    const video = ref.current!.querySelector('video');
    if (!video || prefersReducedMotion()) return;
    const watch = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => {});
      else video.pause();
    });
    watch.observe(video);
    return () => watch.disconnect();
  }, []);

  return (
    <section data-panel className="stage club" id="club" ref={ref} style={{ height: '360svh' }}>
      <div className="pin">
        <div className="lead">
          <h2>{club.title}</h2>
          <p>{club.body}</p>
        </div>
        <ul className="track">
          {club.cards.map((card) => (
            <li key={card.title} data-theme={card.theme}>
              {card.video ? (
                <video src={asset(card.video)} poster={asset(card.image)} muted loop playsInline preload="none" aria-label={card.alt} style={{ aspectRatio: card.ratio }} />
              ) : (
                <img src={asset(card.image)} alt={card.alt} loading="lazy" style={{ aspectRatio: card.ratio }} />
              )}
              <div className="words">
                {card.logo && <img src={asset(card.logo)} alt="" loading="lazy" />}
                <h3>{card.title}</h3>
                <p>{card.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
