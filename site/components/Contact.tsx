'use client';

import { useCallback, useEffect, useRef } from 'react';
import { contact, person } from '@/content';
import { lerp, range, smooth } from '@/lib/math';
import { useStage } from '@/lib/scroll';

/** The name closes from wide open to edge to edge as the page ends. */
export function Contact() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const word = ref.current?.querySelector<HTMLElement>('.wordmark');
    const box = word?.parentElement;
    if (!word || !box) return;
    const fit = () => {
      word.style.fontSize = '100px';
      word.style.fontSize = `${(100 * box.clientWidth) / word.offsetWidth}px`;
    };
    fit();
    document.fonts?.ready.then(fit);
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  const render = useCallback((stage: HTMLElement, p: number) => {
    const k = smooth(range(p, 0.05, 0.95));
    const letters = stage.querySelectorAll<HTMLElement>('.wordmark span');
    const mid = (letters.length - 1) / 2;
    letters.forEach((el, i) => {
      const side = Math.abs(i - mid) / mid;
      el.style.transform = `translate3d(0, ${lerp(60 + side * 130, 0, k)}%, 0)`;
    });
  }, []);
  useStage(ref, render);

  return (
    <footer data-panel className="stage contact" id="contact" ref={ref} style={{ height: '130svh' }}>
      <div className="pin">
        <div className="ask">
          <h2>{contact.title}</h2>
          <p>{contact.body}</p>
          <a className="mail" href={`mailto:${person.email}`}>{person.email}</a>
          <p className="links">
            <a className="link" href={person.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
            <a className="link" href={person.github} target="_blank" rel="noreferrer">GitHub</a>
          </p>
        </div>
        <div className="sign" aria-hidden="true">
          <div className="wordmark">
            {[...person.name].map((c, i) => <span key={i}>{c === ' ' ? '\u00a0' : c}</span>)}
          </div>
        </div>
      </div>
    </footer>
  );
}
