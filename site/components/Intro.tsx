'use client';

import { useCallback, useRef } from 'react';
import { intro } from '@/content';
import { range } from '@/lib/math';
import { useStage } from '@/lib/scroll';

/** One sentence that fills in, word by word, at reading speed. */
export function Intro() {
  const ref = useRef<HTMLElement>(null);
  const render = useCallback((el: HTMLElement, p: number) => {
    const words = el.querySelectorAll<HTMLElement>('p span');
    const at = range(p, 0.02, 0.8) * (words.length + 4);
    words.forEach((word, i) => { word.style.opacity = String(0.16 + 0.84 * range(at, i, i + 4)); });
  }, []);
  useStage(ref, render);

  return (
    <section className="stage intro" ref={ref} style={{ height: '220svh' }}>
      <div className="pin">
        <p>{intro.split(' ').map((word, i) => <span key={i}>{word} </span>)}</p>
      </div>
    </section>
  );
}
