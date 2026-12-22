'use client';

import { useEffect, useRef } from 'react';
import { hero, person } from '@/content';
import { onFrame } from '@/lib/scroll';

/** Takes over from the menu inside the opening scene. Hides on the way down, returns on the way up. */
export function SiteNav() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    let shown = false;
    let lastY = window.scrollY;
    let up = false;
    return onFrame(() => {
      const stage = document.getElementById('top');
      if (!stage || !ref.current) return;
      const y = window.scrollY;
      if (Math.abs(y - lastY) > 6) { up = y < lastY; lastY = y; }
      const next = up && stage.getBoundingClientRect().bottom < 80;
      if (next === shown) return;
      shown = next;
      ref.current.toggleAttribute('data-shown', next);
      ref.current.inert = !next;
    });
  }, []);

  return (
    <header className="sitenav" ref={ref} inert>
      <a href="#top">{person.name}</a>
      <nav aria-label="Sections">
        {hero.nav.map((item) => (
          <a key={item.id} href={`#${item.id}`}>{item.en}</a>
        ))}
      </nav>
    </header>
  );
}
