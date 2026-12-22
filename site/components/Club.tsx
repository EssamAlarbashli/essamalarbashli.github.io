'use client';

import { useCallback, useEffect, useRef } from 'react';
import { club } from '@/content';
import { asset } from '@/lib/asset';
import { clamp, range } from '@/lib/math';
import { prefersReducedMotion, useStage, type StageInfo } from '@/lib/scroll';

/** Scrolling down slides the cards sideways. */
export function Club() {
  const ref = useRef<HTMLElement>(null);
  const render = useCallback((stage: HTMLElement, p: number, { vw, small }: StageInfo) => {
    const track = stage.querySelector<HTMLElement>('.track')!;
    const travel = Math.max(0, track.offsetLeft + track.scrollWidth - vw);
    const x = -range(p, 0.05, 0.95) * travel;
    track.style.transform = `translate3d(${x}px, 0, 0)`;
    // On wide screens the heading sits beside the cards, so it leaves with them.
    stage.querySelector<HTMLElement>('.lead')!.style.transform = small ? '' : `translate3d(${x}px, 0, 0)`;
    track.querySelectorAll<HTMLElement>('li').forEach((li) => {
      const off = (track.offsetLeft + li.offsetLeft + li.offsetWidth / 2 + x) / vw - 0.5;
      li.style.transform = `rotate(${clamp(off, -1, 1) * 5}deg) translate3d(0, ${Math.abs(off) * 26}px, 0)`;
      li.querySelector('img')!.style.transform = `translate3d(${off * -34}px, 0, 0) scale(1.1)`;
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
    <section className="stage club" id="club" ref={ref} style={{ height: '310svh' }}>
      <div className="pin">
        <div className="lead">
          <h2>{club.title}</h2>
          <p>{club.body}</p>
        </div>
        <ul className="track">
          {club.cards.map((card) => (
            <li key={card.title} data-wide={card.video || card.second ? '' : undefined}>
              <div className="photo">
                <div><img src={asset(card.image)} alt={card.alt} loading="lazy" style={{ objectPosition: card.focus }} /></div>
                {card.video && <video src={asset(card.video)} poster={asset(card.poster!)} muted loop playsInline preload="none" aria-label="Short clip of talks at ARC’26" />}
                {card.second && <div className="second"><img src={asset(card.second)} alt={card.secondAlt} loading="lazy" /></div>}
              </div>
              <h3>{card.title}</h3>
              <p>{card.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
