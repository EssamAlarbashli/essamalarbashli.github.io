'use client';

import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import { card, person, ui } from '@/content';
import { chatUrl } from '@/lib/contact';
import { Pic } from './parts';

/** A business card that swims up out of the bottle in the pool. It leans toward the pointer and has two sides. */
export function Card({ from, onClose }: { from: HTMLElement | null; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  const [back, setBack] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useLayoutEffect(() => {
    const el = box.current!, spot = from?.getBoundingClientRect();
    if (spot) {
      el.style.setProperty('--from-x', `${spot.x - innerWidth / 2}px`);
      el.style.setProperty('--from-y', `${spot.y - innerHeight / 2}px`);
    }
    if (!el.open) el.showModal();
    el.focus();
  }, [from]);

  const leave = () => {
    if (leaving) return;
    setLeaving(true);
    setTimeout(onClose, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 260);
  };
  const lean = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const el = e.currentTarget, r = el.getBoundingClientRect();
    el.style.setProperty('--x', String((e.clientX - r.left) / r.width - 0.5));
    el.style.setProperty('--y', String((e.clientY - r.top) / r.height - 0.5));
  };
  const rest = (e: PointerEvent<HTMLDivElement>) => { e.currentTarget.style.setProperty('--x', '0'); e.currentTarget.style.setProperty('--y', '0'); };

  return (
    <dialog
      ref={box} tabIndex={-1} className="card" aria-label={`${person.name}, ${card.role}`} data-leaving={leaving || undefined}
      onCancel={(e) => { e.preventDefault(); leave(); }}
      onClick={(e) => { if (e.target === e.currentTarget) leave(); }}
    >
      <div className="lean" onPointerMove={lean} onPointerLeave={rest}>
        <div className="sides" data-back={back || undefined} onClick={(e) => { if (!(e.target as Element).closest('a')) setBack(!back); }}>
          <div className="front" inert={back}>
            <Pic src="/img/float/about.webp" alt="Essam as a pixel figure, waving from a swim ring" w={700} h={674} eager />
            <strong>{person.name}</strong>
            <p>{card.role}</p>
            <small>{card.place}</small>
          </div>
          <div className="back-side" inert={!back}>
            <Pic src="/img/float/about.webp" alt="" w={700} h={674} eager />
            <p>{card.back}</p>
            <div>
              <a href={`mailto:${person.email}`}>{person.email}</a>
              <span>{chatUrl() && <a href={chatUrl()!} target="_blank" rel="noreferrer">WhatsApp</a>}<a href={person.linkedin} target="_blank" rel="noreferrer">LinkedIn</a><a href={person.github} target="_blank" rel="noreferrer">GitHub</a></span>
            </div>
          </div>
        </div>
      </div>
      <div className="deck">
        <button onClick={() => setBack(!back)} aria-pressed={back}>{card.turn}</button>
        <a className="more" href={chatUrl() ?? `mailto:${person.email}`}>{chatUrl() ? card.chat : card.write}</a>
        <button className="shut" onClick={() => leave()} aria-label={ui.close}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
      </div>
    </dialog>
  );
}
